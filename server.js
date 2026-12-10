const path = require('path');
const express = require('express');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const SHEET_CACHE_TTL_MS = 5 * 60 * 1000;
const FORCE_REFRESH_COOLDOWN_MS = 10 * 1000;
let sheetCache = null;
let lastForcedAt = 0;

function readEnv(names) {
  for (const name of names) {
    const val = typeof process.env[name] === 'string' ? process.env[name].trim() : '';
    if (val) return val;
  }
  return '';
}

function isAllowedGoogleSheetUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    if (host !== 'docs.google.com') return false;
    if (!parsed.pathname.startsWith('/spreadsheets/')) return false;
    return true;
  } catch {
    return false;
  }
}

function buildSheetCandidateUrls() {
  const csvUrl = readEnv(['VITE_GOOGLE_SHEETS_CSV_URL', 'GOOGLE_SHEETS_CSV_URL']);
  const sheetId = readEnv(['VITE_GOOGLE_SHEET_ID', 'GOOGLE_SHEET_ID']);
  const gid = readEnv(['VITE_GOOGLE_SHEET_GID', 'GOOGLE_SHEET_GID']);
  const sheetName = readEnv(['VITE_GOOGLE_SHEET_NAME', 'GOOGLE_SHEET_NAME']);

  const urls = [];
  if (csvUrl) {
    if (!isAllowedGoogleSheetUrl(csvUrl)) {
      return { configured: true, urls: [], invalidConfig: 'Invalid Google Sheets URL host or protocol' };
    }
    urls.push(csvUrl);
  }

  if (sheetId) {
    if (!/^[a-zA-Z0-9_-]{10,120}$/.test(sheetId)) {
      return { configured: true, urls: [], invalidConfig: 'Invalid Google Sheet ID format' };
    }
    const gviz = new URL(`https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq`);
    gviz.searchParams.set('tqx', 'out:csv');
    if (sheetName) gviz.searchParams.set('sheet', sheetName);
    else if (gid && /^\d+$/.test(gid)) gviz.searchParams.set('gid', gid);
    urls.push(gviz.href);

    const exportUrl = new URL(`https://docs.google.com/spreadsheets/d/${sheetId}/export`);
    exportUrl.searchParams.set('format', 'csv');
    if (gid && /^\d+$/.test(gid)) exportUrl.searchParams.set('gid', gid);
    urls.push(exportUrl.href);
  }

  return {
    configured: Boolean(csvUrl || sheetId),
    urls,
    signature: JSON.stringify([csvUrl, sheetId, gid, sheetName]),
    invalidConfig: null
  };
}

function looksLikeCsv(text, contentType) {
  if (!text || typeof text !== 'string') return false;
  const trimmed = text.replace(/^\uFEFF/, '').trim();
  if (!trimmed) return false;
  if (/^\s*<(?:!doctype|html|head|body|script)\b/i.test(trimmed)) return false;
  if (contentType && /text\/html/i.test(contentType)) return false;
  const lines = trimmed.split(/\r?\n/).filter(Boolean);
  return lines.length >= 2 && lines[0].includes(',');
}

app.use((req, res, next) => {
  const base = path.basename(req.path);
  if (
    req.path === '/server.js' ||
    req.path === '/package.json' ||
    req.path === '/package-lock.json' ||
    req.path === '/bun.lock' ||
    base.startsWith('.env')
  ) {
    return res.status(404).end();
  }
  next();
});

app.get('/api/sheets-data', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const config = buildSheetCandidateUrls();

  if (!config.configured) {
    return res.json({ configured: false, source: 'local' });
  }

  if (config.invalidConfig || !config.urls.length) {
    return res.json({
      configured: true,
      source: 'fallback',
      error: config.invalidConfig || 'No valid Google Sheets URL configured'
    });
  }

  const now = Date.now();
  const forceRefresh = req.query.refresh === '1' && (now - lastForcedAt > FORCE_REFRESH_COOLDOWN_MS);
  if (!forceRefresh && sheetCache && sheetCache.signature === config.signature && (now - sheetCache.cachedAt < SHEET_CACHE_TTL_MS)) {
    return res.json({
      configured: true,
      source: 'google-sheets',
      cached: true,
      fetchedAt: sheetCache.fetchedAt,
      csvText: sheetCache.csvText
    });
  }

  if (forceRefresh) lastForcedAt = now;

  let lastError = 'Sheet unavailable';
  for (const targetUrl of config.urls) {
    try {
      const response = await fetch(targetUrl, {
        signal: AbortSignal.timeout(7000),
        headers: { Accept: 'text/csv,text/plain;q=0.9,*/*;q=0.8' }
      });
      if (!response.ok) {
        lastError = `HTTP ${response.status}`;
        continue;
      }
      const contentType = response.headers.get('content-type') || '';
      const csvText = await response.text();
      if (!looksLikeCsv(csvText, contentType)) {
        lastError = 'Sheet response is not readable CSV (ensure public/published sharing)';
        continue;
      }
      const fetchedAt = new Date().toISOString();
      sheetCache = {
        signature: config.signature,
        cachedAt: Date.now(),
        fetchedAt,
        csvText
      };
      return res.json({
        configured: true,
        source: 'google-sheets',
        cached: false,
        fetchedAt,
        csvText
      });
    } catch (err) {
      lastError = err?.name === 'TimeoutError' ? 'Request timed out' : (err?.message || 'Fetch error');
    }
  }

  return res.json({
    configured: true,
    source: 'fallback',
    error: lastError
  });
});

function sanitizeCalText(value, maxLen = 120) {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function icsEscape(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');
}

function foldIcsLine(line) {
  const encoder = new TextEncoder();
  let folded = '';
  let part = '';
  for (const char of line) {
    if (encoder.encode(part + char).length > 75) {
      folded += part + '\r\n';
      part = ' ';
    }
    part += char;
  }
  return folded + part;
}

function formatUzMoney(amount) {
  return new Intl.NumberFormat('uz-UZ').format(Math.round(amount)) + ' so‘m';
}

app.get('/api/calendar.ics', (req, res) => {
  const DEFAULT_DATES = ['2026-11-15', '2026-12-31', '2027-03-01', '2027-05-01'];
  const DEFAULT_PERCENTS = [25, 50, 75, 100];

  const group = sanitizeCalText(req.query.group, 80);
  const program = sanitizeCalText(req.query.program, 140);
  const discount = req.query.discount === '1';

  const rawDates = typeof req.query.dates === 'string' && req.query.dates.trim()
    ? req.query.dates.split(',').slice(0, 8)
    : DEFAULT_DATES;
  const rawAmounts = typeof req.query.amounts === 'string' && req.query.amounts.trim()
    ? req.query.amounts.split(',').slice(0, 8)
    : [];
  const rawPercents = typeof req.query.percents === 'string' && req.query.percents.trim()
    ? req.query.percents.split(',').slice(0, 8)
    : DEFAULT_PERCENTS.map(String);

  const events = [];
  for (let i = 0; i < rawDates.length; i++) {
    const due = sanitizeCalText(rawDates[i], 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(due)) continue;
    const startObj = new Date(due + 'T00:00:00Z');
    if (!Number.isFinite(startObj.getTime())) continue;
    const endObj = new Date(startObj.getTime());
    endObj.setUTCDate(endObj.getUTCDate() + 1);

    const startCompact = due.replaceAll('-', '');
    const endCompact = endObj.toISOString().slice(0, 10).replaceAll('-', '');

    const pctRaw = Number(rawPercents[i] ?? DEFAULT_PERCENTS[i] ?? Math.round(((i + 1) * 100) / rawDates.length));
    const pct = Number.isFinite(pctRaw) && pctRaw > 0 && pctRaw <= 100 ? Math.round(pctRaw) : 25;

    const amtRaw = Number(rawAmounts[i]);
    const hasAmount = rawAmounts[i] !== undefined && rawAmounts[i] !== '' && Number.isFinite(amtRaw) && amtRaw >= 0 && amtRaw <= 1e10;

    const targetLabel = group || program || 'TDIU';
    const summaryTitle = `TDIU Kontrakt to‘lovi (${pct}%) — ${targetLabel}`;
    const descParts = [
      group ? `Guruh: ${group}` : '',
      program ? `Yo‘nalish: ${program}` : '',
      hasAmount ? `Bosqich to‘lovi (${pct}%): ${formatUzMoney(amtRaw)}` : `To‘lov bosqichi: ${pct}%`,
      `Muddat: ${due.split('-').reverse().join('.')}`,
      discount ? '30% taxminiy chegirma inobatga olingan.' : '',
      'Umumiy reja. Shartnomangizdagi muddatlar ustuvor.'
    ].filter(Boolean);

    const safeUidKey = (group || program || 'tdiu').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'tdiu';
    events.push({
      uid: `tsue-${safeUidKey}-${pct}-${startCompact}@tsue-tuition`,
      startCompact,
      endCompact,
      summaryTitle,
      description: descParts.join('\n')
    });
  }

  if (!events.length) {
    return res.status(400).type('text/plain; charset=utf-8').send('Invalid calendar parameters');
  }

  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z/, 'Z');
  const calName = group ? `TDIU Kontrakt (${group})` : (program ? `TDIU Kontrakt (${program})` : 'TDIU Kontrakt muddatlari');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TSUE Tuition Calculator//Payment Schedule//UZ',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape(calName)}`,
    'X-WR-TIMEZONE:Asia/Tashkent'
  ];

  for (const ev of events) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ev.startCompact}`,
      `DTEND;VALUE=DATE:${ev.endCompact}`,
      `SUMMARY:${icsEscape(ev.summaryTitle)}`,
      `DESCRIPTION:${icsEscape(ev.description)}`,
      'BEGIN:VALARM',
      'TRIGGER:-P3D',
      'ACTION:DISPLAY',
      `DESCRIPTION:${icsEscape(ev.summaryTitle + ' (3 kun qoldi)')}`,
      'END:VALARM',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  const body = lines.map(foldIcsLine).join('\r\n') + '\r\n';

  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', 'inline; filename="tdiu-kontrakt-kalendar.ics"');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.send(body);
});

app.use(express.static(__dirname, {
  extensions: ['html'],
}));

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});

