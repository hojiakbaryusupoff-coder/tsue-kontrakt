(() => {
  'use strict';

  const SESSION_CACHE_KEY = 'tsue-sheets-dataset-v1';
  const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
  const CSV_HEADERS = [
    'record_type',
    'group_key',
    'group_code',
    'faculty',
    'code',
    'name',
    'tariff_name',
    'degree',
    'form',
    'course',
    'fee',
    'old',
    'billing_fees',
    'page',
    'row',
    'academic_year',
    'published_on'
  ];

  const HEADER_ALIASES = {
    record_type: 'record_type',
    recordtype: 'record_type',
    type: 'record_type',
    turi: 'record_type',
    yozuv_turi: 'record_type',

    group_key: 'group_key',
    groupkey: 'group_key',
    guruh_key: 'group_key',
    guruh_kaliti: 'group_key',

    group_code: 'group_code',
    groupcode: 'group_code',
    group: 'group_code',
    guruh: 'group_code',
    guruh_kodi: 'group_code',

    faculty: 'faculty',
    fakultet: 'faculty',

    code: 'code',
    shifr: 'code',
    yonalish_kodi: 'code',
    tariff_code: 'code',

    name: 'name',
    major: 'name',
    yonalish: 'name',
    yonalish_nomi: 'name',
    mutaxassislik: 'name',
    programme: 'name',

    tariff_name: 'tariff_name',
    tariffname: 'tariff_name',
    tarif_nomi: 'tariff_name',

    degree: 'degree',
    daraja: 'degree',
    talim_darajasi: 'degree',
    talim_turi: 'degree',

    form: 'form',
    shakl: 'form',
    talim_shakli: 'form',
    study_mode: 'form',

    course: 'course',
    kurs: 'course',
    year: 'course',

    fee: 'fee',
    kontrakt: 'fee',
    narx: 'fee',
    summa: 'fee',
    yillik_kontrakt: 'fee',
    yillik_kontrakt_som: 'fee',

    old: 'old',
    old_fee: 'old',
    avvalgi: 'old',
    avvalgi_tarif: 'old',
    avvalgi_narx: 'old',

    billing_fees: 'billing_fees',
    billingfees: 'billing_fees',
    billing: 'billing_fees',

    page: 'page',
    bet: 'page',

    row: 'row',
    qator: 'row',

    academic_year: 'academic_year',
    academicyear: 'academic_year',
    oquv_yili: 'academic_year',

    published_on: 'published_on',
    publishedon: 'published_on',
    sana: 'published_on'
  };

  let memoryCache = null;
  let lastMeta = { source: 'local', fetchedAt: null, tariffCount: 0, groupCount: 0 };

  function normHeader(raw) {
    return String(raw || '')
      .replace(/^\uFEFF/, '')
      .toLowerCase()
      .replace(/[‘’ʻʼ`'()]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  function parseCsv(csvText) {
    const clean = String(csvText || '').replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQuotes) {
        if (ch === '"') {
          if (clean[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        if (clean[i + 1] === '\n') i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else if (ch === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }

    const nonEmpty = rows.filter(r => r.some(cell => String(cell || '').trim() !== ''));
    if (nonEmpty.length < 2) return [];

    const headers = nonEmpty[0].map(h => {
      const key = normHeader(h);
      return HEADER_ALIASES[key] || key;
    });

    const records = [];
    for (let i = 1; i < nonEmpty.length; i++) {
      const cells = nonEmpty[i];
      const rec = {};
      for (let c = 0; c < headers.length; c++) {
        const col = headers[c];
        if (col) rec[col] = String(cells[c] ?? '').trim();
      }
      records.push(rec);
    }
    return records;
  }

  function parseMoney(raw) {
    if (raw === null || raw === undefined) return null;
    const str = String(raw).trim();
    if (!str) return null;
    const digits = str.replace(/so['‘’ʻʼ`]?m|uzs|сўм/gi, '').replace(/[\s,_]/g, '');
    if (!/^\d+(?:\.\d+)?$/.test(digits)) return null;
    const num = Math.round(Number(digits));
    return Number.isFinite(num) && num >= 0 ? num : null;
  }

  function parseCourse(raw) {
    const match = String(raw || '').match(/\d+/);
    if (!match) return 1;
    const num = Number(match[0]);
    return Number.isInteger(num) && num >= 1 && num <= 10 ? num : 1;
  }

  function parseBillingFees(raw) {
    const str = String(raw || '').trim();
    if (!str) return [];
    return str
      .split(/[|;]+/)
      .map(part => parseMoney(part))
      .filter(n => Number.isFinite(n) && n > 0);
  }

  function cloneData(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function mapCsvToDataset(csvText, localRateTable, localGroups) {
    const rows = parseCsv(csvText);
    if (!rows.length) {
      throw new Error('Sheet has no valid rows');
    }

    const tariffs = [];
    const tariffSig = new Set();
    const groups = {};
    let academicYear = localRateTable.academicYear;
    let publishedOn = localRateTable.publishedOn;

    const addTariff = item => {
      const sig = JSON.stringify([item.code, item.name, item.course, item.degree, item.form]);
      if (tariffSig.has(sig)) return;
      tariffSig.add(sig);
      tariffs.push(item);
    };

    const ensureGroup = (groupKey, groupCode, faculty) => {
      if (!groups[groupKey]) {
        groups[groupKey] = {
          code: groupCode || groupKey,
          faculty: faculty || '',
          courses: [],
          profiles: []
        };
      }
      return groups[groupKey];
    };

    const pendingGroupRows = [];

    for (const r of rows) {
      if (r.academic_year) academicYear = r.academic_year;
      if (r.published_on) publishedOn = r.published_on;

      const typeNorm = String(r.record_type || '').toLowerCase();
      const hasGroup = Boolean(r.group_key || r.group_code);
      const isGroup =
        typeNorm === 'guruh' || typeNorm === 'group' || typeNorm === 'guruhlar' ||
        (!typeNorm && hasGroup);
      const isTariff =
        typeNorm === 'tarif' || typeNorm === 'tariff' || typeNorm === 'tariflar' ||
        (!typeNorm && !hasGroup);

      if (isTariff) {
        const fee = parseMoney(r.fee);
        if (!r.name || !Number.isFinite(fee) || fee <= 0) continue;
        const course = parseCourse(r.course);
        const oldFee = parseMoney(r.old);
        const pageNum = r.page ? Number(r.page) : null;
        const rowNum = r.row ? Number(r.row) : null;
        addTariff({
          code: r.code || '',
          name: r.name,
          course,
          degree: r.degree || 'Bakalavriat',
          form: r.form || 'Kunduzgi',
          fee,
          old: Number.isFinite(oldFee) ? oldFee : null,
          page: Number.isFinite(pageNum) ? pageNum : null,
          row: Number.isFinite(rowNum) ? rowNum : null
        });
      } else if (isGroup) {
        pendingGroupRows.push(r);
      }
    }

    const hadExplicitTariffs = tariffs.length > 0;
    const baseTariffs = hadExplicitTariffs ? tariffs : cloneData(localRateTable.tariffs);
    const activeTariffs = [...baseTariffs];
    const activeSig = new Set(activeTariffs.map(t => JSON.stringify([t.code, t.name, t.course, t.degree, t.form])));

    for (const r of pendingGroupRows) {
      const groupCode = r.group_code || r.group_key;
      const groupKey = r.group_key || String(groupCode).toUpperCase();
      if (!groupKey || !groupCode) continue;

      const course = parseCourse(r.course);
      const degree = r.degree || 'Bakalavriat';
      const form = r.form || 'Kunduzgi';
      const major = r.name || '';
      const tariffCode = r.code || '';
      const tariffName = r.tariff_name || major;

      const entry = ensureGroup(groupKey, groupCode, r.faculty || '');
      if (!entry.courses.includes(course)) {
        entry.courses.push(course);
        entry.courses.sort((a, b) => a - b);
      }

      const billingFees = parseBillingFees(r.billing_fees);
      const rowFee = parseMoney(r.fee);
      const hasExplicitTariffLink = Boolean(tariffCode && tariffName);

      if (hasExplicitTariffLink && !billingFees.length) {
        const tk = [tariffCode, tariffName, course, degree, form];
        const sig = JSON.stringify(tk);
        if (!activeSig.has(sig) && Number.isFinite(rowFee) && rowFee > 0) {
          activeSig.add(sig);
          activeTariffs.push({
            code: tariffCode,
            name: tariffName,
            course,
            degree,
            form,
            fee: rowFee,
            old: parseMoney(r.old),
            page: null,
            row: null
          });
        }
        entry.profiles.push({
          course,
          major,
          degree,
          form,
          tariffKeys: [tk]
        });
      } else {
        const fees = billingFees.length
          ? billingFees
          : (Number.isFinite(rowFee) && rowFee > 0 ? [rowFee] : []);
        entry.profiles.push({
          course,
          major,
          degree,
          form,
          tariffKeys: [],
          billingFees: fees
        });
      }
    }

    const finalGroups = Object.keys(groups).length > 0 ? groups : cloneData(localGroups);
    if (!activeTariffs.length) {
      throw new Error('Mapped tariff dataset is empty');
    }

    return {
      rateTable: {
        academicYear,
        previousYear: localRateTable.previousYear,
        publishedOn,
        installments: cloneData(localRateTable.installments),
        tariffs: activeTariffs
      },
      groups: finalGroups
    };
  }

  function readSessionCache() {
    try {
      const raw = sessionStorage.getItem(SESSION_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      if (Date.now() - Number(parsed.cachedAt || 0) > CACHE_TTL_MS) return null;
      if (!parsed.rateTable?.tariffs?.length || !parsed.groups) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function writeSessionCache(payload) {
    memoryCache = payload;
    try {
      sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors on large datasets in constrained browsers
    }
  }

  async function readJson(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return response.json();
  }

  async function loadDataset({ forceRefresh = false } = {}) {
    if (!forceRefresh && memoryCache && (Date.now() - memoryCache.cachedAt < CACHE_TTL_MS)) {
      lastMeta = {
        source: memoryCache.source,
        fetchedAt: memoryCache.fetchedAt,
        tariffCount: memoryCache.rateTable.tariffs.length,
        groupCount: Object.keys(memoryCache.groups).length
      };
      return { rateTable: memoryCache.rateTable, groups: memoryCache.groups, meta: lastMeta };
    }

    if (!forceRefresh) {
      const cached = readSessionCache();
      if (cached) {
        memoryCache = cached;
        lastMeta = {
          source: cached.source,
          fetchedAt: cached.fetchedAt,
          tariffCount: cached.rateTable.tariffs.length,
          groupCount: Object.keys(cached.groups).length
        };
        return { rateTable: cached.rateTable, groups: cached.groups, meta: lastMeta };
      }
    }

    const [localRateTable, localGroups] = await Promise.all([
      readJson('./tariflar.json'),
      readJson('./guruhlar.json')
    ]);

    try {
      const endpoint = forceRefresh ? './api/sheets-data?refresh=1' : './api/sheets-data';
      const resp = await fetch(endpoint, { signal: AbortSignal.timeout(7500) });
      if (resp.ok) {
        const sheetResp = await resp.json();
        if (sheetResp?.configured && sheetResp.source === 'google-sheets' && sheetResp.csvText) {
          const mapped = mapCsvToDataset(sheetResp.csvText, localRateTable, localGroups);
          const payload = {
            source: 'google-sheets',
            fetchedAt: sheetResp.fetchedAt || new Date().toISOString(),
            cachedAt: Date.now(),
            rateTable: mapped.rateTable,
            groups: mapped.groups
          };
          writeSessionCache(payload);
          lastMeta = {
            source: 'google-sheets',
            fetchedAt: payload.fetchedAt,
            tariffCount: mapped.rateTable.tariffs.length,
            groupCount: Object.keys(mapped.groups).length
          };
          return { rateTable: mapped.rateTable, groups: mapped.groups, meta: lastMeta };
        }
      }
    } catch (err) {
      console.warn('Google Sheets unavailable, using built-in local dataset.', err);
    }

    const fallbackPayload = {
      source: 'local',
      fetchedAt: null,
      cachedAt: Date.now(),
      rateTable: localRateTable,
      groups: localGroups
    };
    writeSessionCache(fallbackPayload);
    lastMeta = {
      source: 'local',
      fetchedAt: null,
      tariffCount: localRateTable.tariffs.length,
      groupCount: Object.keys(localGroups).length
    };
    return { rateTable: localRateTable, groups: localGroups, meta: lastMeta };
  }

  function csvCell(value) {
    const str = String(value ?? '');
    return `"${str.replaceAll('"', '""')}"`;
  }

  async function buildBuiltinCsv() {
    const [localRateTable, localGroups] = await Promise.all([
      readJson('./tariflar.json'),
      readJson('./guruhlar.json')
    ]);

    const lines = [CSV_HEADERS];

    localRateTable.tariffs.forEach((t, idx) => {
      lines.push([
        'tarif',
        '',
        '',
        '',
        t.code ?? '',
        t.name ?? '',
        '',
        t.degree ?? '',
        t.form ?? '',
        t.course ?? '',
        t.fee ?? '',
        t.old ?? '',
        '',
        t.page ?? '',
        t.row ?? '',
        idx === 0 ? (localRateTable.academicYear ?? '') : '',
        idx === 0 ? (localRateTable.publishedOn ?? '') : ''
      ]);
    });

    for (const [groupKey, group] of Object.entries(localGroups)) {
      for (const profile of group.profiles || []) {
        const keys = profile.tariffKeys || [];
        if (keys.length) {
          for (const tk of keys) {
            const [tkCode, tkName] = tk;
            lines.push([
              'guruh',
              groupKey,
              group.code ?? groupKey,
              group.faculty ?? '',
              tkCode ?? '',
              profile.major ?? '',
              tkName && tkName !== profile.major ? tkName : '',
              profile.degree ?? '',
              profile.form ?? '',
              profile.course ?? '',
              '',
              '',
              '',
              '',
              '',
              '',
              ''
            ]);
          }
        } else {
          const fees = profile.billingFees || [];
          lines.push([
            'guruh',
            groupKey,
            group.code ?? groupKey,
            group.faculty ?? '',
            '',
            profile.major ?? '',
            '',
            profile.degree ?? '',
            profile.form ?? '',
            profile.course ?? '',
            fees.length === 1 ? fees[0] : '',
            '',
            fees.join('|'),
            '',
            '',
            '',
            ''
          ]);
        }
      }
    }

    return '\uFEFF' + lines.map(row => row.map(csvCell).join(',')).join('\r\n');
  }

  async function exportCurrentDataCsv() {
    const csv = await buildBuiltinCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tdiu-google-sheets-tariflar-guruhlar.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function clearCache() {
    memoryCache = null;
    try {
      sessionStorage.removeItem(SESSION_CACHE_KEY);
    } catch {}
  }

  window.TSUESheets = {
    CSV_HEADERS,
    parseCsv,
    mapCsvToDataset,
    loadDataset,
    buildBuiltinCsv,
    exportCurrentDataCsv,
    clearCache,
    getMeta: () => ({ ...lastMeta })
  };
})();
