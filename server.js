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

app.use(express.static(__dirname, {
  extensions: ['html'],
}));

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});

