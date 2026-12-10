(() => {
  'use strict';

  const uzNumber = new Intl.NumberFormat('uz-UZ');
  const collator = new Intl.Collator('uz', { numeric: true });
  const money = value => uzNumber.format(Math.round(Number(value) || 0)) + ' so‘m';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').toLowerCase().replace(/[‘’ʻʼ`']/g, '').replace(/\s+/g, ' ').trim();

  const CAMPUSES = [
    {
      id: 'main',
      name: 'Asosiy o‘quv binosi (1-korpus)',
      badge: 'Markaziy kampus',
      address: 'Toshkent sh., Chilonzor tumani, Islom Karimov ko‘chasi, 49-uy',
      metro: 'Xalqlar do‘stligi (3 daqiqa) · O‘zbekiston (6 daqiqa)',
      faculties: 'Iqtisodiyot, Moliya va buxgalteriya hisobi, Korporativ boshqaruv, Raqamli iqtisodiyot, Rektorat',
      hours: 'Dushanba–Shanba · 08:30 – 18:00',
      coords: '41.3095,69.2452',
      svgX: 195,
      svgY: 138
    },
    {
      id: 'joint',
      name: 'Qo‘shma ta’lim va xalqaro dasturlar korpusi',
      badge: 'Xalqaro dasturlar',
      address: 'Toshkent sh., Shayxontohur / Islom Karimov ko‘chasi, 49A-uy',
      metro: 'Xalqlar do‘stligi (5 daqiqa)',
      faculties: 'TDIU–IMC Krems, TDIU–PDU, TDIU–UrDIU va xalqaro qo‘shma ta’lim dasturlari',
      hours: 'Dushanba–Juma · 09:00 – 18:00',
      coords: '41.3106,69.2478',
      svgX: 280,
      svgY: 112
    },
    {
      id: 'tourism',
      name: 'Menejment va Turizm o‘quv binosi (2–3-korpuslar)',
      badge: 'O‘quv binosi',
      address: 'Toshkent sh., Islom Karimov ko‘chasi, 49-uy (Sharqiy qanot)',
      metro: 'Xalqlar do‘stligi · Milliy bog‘ (7 daqiqa)',
      faculties: 'Menejment, Xalqaro turizm, Bank ishi va audit, Marketing yo‘nalishlari',
      hours: 'Dushanba–Shanba · 08:30 – 20:30',
      coords: '41.3084,69.2435',
      svgX: 135,
      svgY: 185
    },
    {
      id: 'evening',
      name: 'Kechki, Sirtqi va Masofaviy ta’lim markazi',
      badge: 'Sirtqi va Kechki',
      address: 'Toshkent sh., Bunyodkor shoh ko‘chasi / Novza hududi',
      metro: 'Novza (5 daqiqa) · Chilonzor',
      faculties: 'Sirtqi ta’lim fakulteti, Kechki ta’lim bo‘limi, Masofaviy ta’lim va 2-mutaxassislik',
      hours: 'Dushanba–Shanba · 09:00 – 21:00',
      coords: '41.2921,69.2225',
      svgX: 90,
      svgY: 245
    }
  ];

  function renderStipendComparison(root, app) {
    if (!root) return;
    const entries = app.data
      .map((row, id) => ({ ...row, id }))
      .filter(row => !row.groupId && Number.isFinite(row.fee))
      .sort((a, b) => collator.compare(a.name, b.name) || a.course - b.course || collator.compare(a.form, b.form));

    const current = app.getSelected?.();
    const initialRow = (current?.row && !current.row.groupId) ? { ...current.row, id: current.id } : entries[0];

    const STIPEND_PRESETS = [
      { key: 'base', label: 'Bazaviy stipendiya (569 670 so‘m/oy)', monthly: 569670 },
      { key: 'excellent', label: 'A’lo stipendiya (+20% — 683 604 so‘m/oy)', monthly: 683604 },
      { key: 'custom', label: 'Boshqa miqdor (qo‘lda)', monthly: null }
    ];

    root.innerHTML = `
      <div class="portal-stack">
        <p class="meta portal-lead">Stipendiyasiz va stipendiyali kontrakt turlarini yillik to‘lov, oylik qaytim hamda 4 bosqichli to‘lov jadvali bo‘yicha solishtiring.</p>

        <div class="portal-selector-panel">
          <div class="group-combobox" data-stipend-combo>
            <label class="group-combobox-label" for="stipendSearchInput">Yo‘nalish yoki shifr bo‘yicha tezkor qidirish</label>
            <div class="group-combobox-box">
              <input id="stipendSearchInput" type="text" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="stipendSearchList" placeholder="Masalan: Iqtisodiyot, 60410100, Moliya…" data-stipend-search>
              <button type="button" class="group-combobox-clear" aria-label="Qidiruvni tozalash" data-stipend-clear hidden>×</button>
              <button type="button" class="group-combobox-toggle" aria-label="Ro‘yxatni ochish" data-stipend-toggle>▾</button>
            </div>
            <div id="stipendSearchList" class="group-combobox-menu" role="listbox" hidden data-stipend-menu></div>
          </div>

          <div class="portal-cascade-grid">
            <label class="portal-field">
              <span>Ta’lim turi</span>
              <select data-stipend-degree></select>
            </label>
            <label class="portal-field portal-cascade-major">
              <span>Yo‘nalish</span>
              <select data-stipend-name></select>
            </label>
            <label class="portal-field">
              <span>Ta’lim shakli</span>
              <select data-stipend-form></select>
            </label>
            <label class="portal-field">
              <span>Kurs</span>
              <select data-stipend-course></select>
            </label>
          </div>
        </div>

        <div class="portal-controls-row portal-stipend-inputs">
          <label class="portal-field portal-field-grow">
            <span>Stipendiya turi</span>
            <select data-stipend-preset>
              ${STIPEND_PRESETS.map(p => `<option value="${p.key}">${p.label}</option>`).join('')}
            </select>
          </label>
          <label class="portal-field">
            <span>Oylik stipendiya (so‘m)</span>
            <input type="number" min="0" max="10000000" step="1000" inputmode="numeric" value="569670" data-stipend-monthly>
          </label>
        </div>

        <div class="stipend-compare-grid">
          <article class="bento-card portal-glass-card">
            <span class="portal-kicker">1-variant · Asosiy</span>
            <h3>Stipendiyasiz kontrakt</h3>
            <strong class="portal-big-num" data-without-total>—</strong>
            <p class="meta">Yillik sof o‘qish to‘lovi. Stipendiya ajratilmaydi, dastlabki kontrakt yuklamasi pastroq.</p>
            <dl class="portal-dl">
              <div><dt>Choraklik (25%)</dt><dd data-without-q>—</dd></div>
              <div><dt>Yillik stipendiya qaytimi</dt><dd>0 so‘m</dd></div>
              <div><dt>Sof yillik xarajat</dt><dd data-without-net>—</dd></div>
            </dl>
          </article>

          <article class="bento-card portal-glass-card portal-highlight-card">
            <span class="portal-kicker portal-kicker-blue">2-variant · Stipendiyali</span>
            <h3>Stipendiyali kontrakt</h3>
            <strong class="portal-big-num portal-emerald" data-with-total>—</strong>
            <p class="meta">Shartnomaga 12 oylik stipendiya jamg‘armasi qo‘shiladi va har oy talaba kartasiga qaytariladi.</p>
            <dl class="portal-dl">
              <div><dt>Choraklik (25%)</dt><dd data-with-q>—</dd></div>
              <div><dt>12 oyda qaytadigan stipendiya</dt><dd class="portal-emerald" data-stipend-return>—</dd></div>
              <div><dt>Sof yillik xarajat (qaytimdan so‘ng)</dt><dd data-with-net>—</dd></div>
            </dl>
          </article>
        </div>

        <div class="bento-card portal-schedule-compare">
          <div class="portal-card-head">
            <div>
              <h3>Bosqichma-bosqich to‘lovlar farqi</h3>
              <span class="meta" data-stipend-selected-meta></span>
            </div>
            <button type="button" class="action" data-open-calc>Asosiy kalkulyatorda ochish</button>
          </div>
          <div class="tablewrap">
            <table class="portal-table">
              <thead>
                <tr>
                  <th>Bosqich</th>
                  <th>Muddat</th>
                  <th class="num">Stipendiyasiz</th>
                  <th class="num">Stipendiyali</th>
                  <th class="num">Farq (ustama)</th>
                </tr>
              </thead>
              <tbody data-stipend-rows></tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const comboBox = root.querySelector('[data-stipend-combo]');
    const searchInput = root.querySelector('[data-stipend-search]');
    const clearBtn = root.querySelector('[data-stipend-clear]');
    const toggleBtn = root.querySelector('[data-stipend-toggle]');
    const menuEl = root.querySelector('[data-stipend-menu]');

    const degreeSel = root.querySelector('[data-stipend-degree]');
    const nameSel = root.querySelector('[data-stipend-name]');
    const formSel = root.querySelector('[data-stipend-form]');
    const courseSel = root.querySelector('[data-stipend-course]');

    const presetSel = root.querySelector('[data-stipend-preset]');
    const monthlyInput = root.querySelector('[data-stipend-monthly]');
    const rowsEl = root.querySelector('[data-stipend-rows]');
    const selectedMetaEl = root.querySelector('[data-stipend-selected-meta]');
    const openBtn = root.querySelector('[data-open-calc]');

    let selectedEntry = initialRow || entries[0];
    let activeMenuIdx = -1;
    let visibleMenuEntries = [];

    function syncCascade(startLevel, targetEntry = null) {
      const steps = [
        [degreeSel, 'degree', v => v],
        [nameSel, 'name', v => v],
        [formSel, 'form', v => v],
        [courseSel, 'course', v => v + '-kurs']
      ];

      let pool = entries;
      steps.forEach(([sel, key, labelFn], idx) => {
        const previousVal = targetEntry ? String(targetEntry[key]) : sel.value;
        if (idx >= startLevel) {
          const vals = [...new Set(pool.map(r => String(r[key])))].sort(collator.compare);
          sel.replaceChildren();
          for (const val of vals) sel.add(new Option(labelFn(val), val));
          sel.value = vals.includes(previousVal) ? previousVal : (vals[0] ?? '');
          sel.disabled = vals.length === 0;
        }
        pool = pool.filter(r => String(r[key]) === sel.value);
      });

      selectedEntry = pool[0] || entries[0];
      if (selectedEntry && document.activeElement !== searchInput) {
        searchInput.value = `${selectedEntry.name} (${selectedEntry.code})`;
        clearBtn.hidden = false;
      }
      renderComparison();
    }

    function renderComparison() {
      const row = selectedEntry;
      if (!row) return;
      const monthly = Math.max(0, Number(monthlyInput.value) || 0);
      const surcharge = Math.round(monthly * 12);
      const baseFee = row.fee;
      const withFee = baseFee + surcharge;

      selectedMetaEl.textContent = `${row.name} · ${row.code} · ${row.degree} · ${row.form} · ${row.course}-kurs`;

      root.querySelector('[data-without-total]').textContent = money(baseFee);
      root.querySelector('[data-without-q]').textContent = money(baseFee * 0.25);
      root.querySelector('[data-without-net]').textContent = money(baseFee);

      root.querySelector('[data-with-total]').textContent = money(withFee);
      root.querySelector('[data-with-q]').textContent = money(withFee * 0.25);
      root.querySelector('[data-stipend-return]').textContent = money(surcharge);
      root.querySelector('[data-with-net]').textContent = money(withFee - surcharge);

      const s1 = app.computeSchedule(baseFee);
      const s2 = app.computeSchedule(withFee);
      rowsEl.innerHTML = s1.map((step, i) => `
        <tr>
          <td>${step.percent}% bosqich</td>
          <td>${app.datefmt(step.due)}</td>
          <td class="num">${money(step.amount)}</td>
          <td class="num">${money(s2[i].amount)}</td>
          <td class="num portal-blue">+${money(s2[i].amount - step.amount)}</td>
        </tr>
      `).join('');
    }

    function closeSearchMenu() {
      menuEl.hidden = true;
      searchInput.setAttribute('aria-expanded', 'false');
      activeMenuIdx = -1;
    }

    function renderSearchMenu(queryText, open = true) {
      const q = norm(queryText);
      const words = q.split(/\s+/).filter(Boolean);
      visibleMenuEntries = entries.filter(r => {
        if (!words.length) return true;
        const hay = norm(`${r.name} ${r.code} ${r.degree} ${r.form} ${r.course}-kurs`);
        return words.every(w => hay.includes(w));
      }).slice(0, 60);

      if (!visibleMenuEntries.length) {
        menuEl.innerHTML = '<div class="group-combobox-empty">Mos yo‘nalish topilmadi.</div>';
      } else {
        menuEl.innerHTML = visibleMenuEntries.map((r, idx) => {
          const isSel = selectedEntry && r.id === selectedEntry.id;
          const isFocused = idx === activeMenuIdx;
          return `
            <button type="button" role="option" class="group-combobox-option ${isSel ? 'is-selected' : ''} ${isFocused ? 'is-focused' : ''}" aria-selected="${isSel}" data-stipend-idx="${idx}">
              <span class="group-combobox-row-top">
                <strong>${esc(r.name)}</strong>
                <span class="group-combobox-fee">${esc(money(r.fee))}</span>
              </span>
              <span class="group-combobox-row-sub">${esc(r.code)} · ${esc(r.degree)} · ${esc(r.form)} · ${r.course}-kurs</span>
            </button>
          `;
        }).join('');
      }
      if (open) {
        menuEl.hidden = false;
        searchInput.setAttribute('aria-expanded', 'true');
      }
    }

    searchInput.addEventListener('focus', () => {
      searchInput.select();
      renderSearchMenu('', true);
    });
    searchInput.addEventListener('input', () => {
      clearBtn.hidden = !searchInput.value;
      activeMenuIdx = -1;
      renderSearchMenu(searchInput.value, true);
    });
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearBtn.hidden = true;
      searchInput.focus();
      renderSearchMenu('', true);
    });
    toggleBtn.addEventListener('click', () => {
      if (menuEl.hidden) {
        searchInput.focus();
        renderSearchMenu('', true);
      } else {
        closeSearchMenu();
      }
    });
    menuEl.addEventListener('click', event => {
      const btn = event.target.closest('[data-stipend-idx]');
      if (!btn) return;
      const picked = visibleMenuEntries[Number(btn.dataset.stipendIdx)];
      if (picked) {
        closeSearchMenu();
        searchInput.blur();
        syncCascade(0, picked);
      }
    });
    searchInput.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (menuEl.hidden) renderSearchMenu(searchInput.value, true);
        if (visibleMenuEntries.length) {
          activeMenuIdx = Math.min(visibleMenuEntries.length - 1, activeMenuIdx + 1);
          renderSearchMenu(searchInput.value, true);
          menuEl.querySelector('.is-focused')?.scrollIntoView({ block: 'nearest' });
        }
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (!menuEl.hidden && visibleMenuEntries.length) {
          activeMenuIdx = Math.max(0, activeMenuIdx - 1);
          renderSearchMenu(searchInput.value, true);
          menuEl.querySelector('.is-focused')?.scrollIntoView({ block: 'nearest' });
        }
      } else if (event.key === 'Enter' && !menuEl.hidden) {
        const idx = activeMenuIdx >= 0 ? activeMenuIdx : (visibleMenuEntries.length === 1 ? 0 : -1);
        if (idx >= 0 && visibleMenuEntries[idx]) {
          event.preventDefault();
          const picked = visibleMenuEntries[idx];
          closeSearchMenu();
          searchInput.blur();
          syncCascade(0, picked);
        }
      } else if (event.key === 'Escape') {
        closeSearchMenu();
      }
    });
    document.addEventListener('click', event => {
      if (!comboBox.contains(event.target)) closeSearchMenu();
    });

    [degreeSel, nameSel, formSel, courseSel].forEach((sel, idx) => {
      sel.addEventListener('change', () => syncCascade(idx + 1));
    });

    presetSel.addEventListener('change', () => {
      const found = STIPEND_PRESETS.find(p => p.key === presetSel.value);
      if (found && found.monthly !== null) {
        monthlyInput.value = String(found.monthly);
      }
      renderComparison();
    });

    monthlyInput.addEventListener('input', () => {
      const val = Number(monthlyInput.value);
      const matched = STIPEND_PRESETS.find(p => p.monthly === val);
      presetSel.value = matched ? matched.key : 'custom';
      renderComparison();
    });

    openBtn.addEventListener('click', () => {
      if (selectedEntry && Number.isInteger(selectedEntry.id)) {
        app.openInCalculator({ id: selectedEntry.id });
      }
    });

    window.addEventListener('tsue:selection', event => {
      const sel = event.detail;
      if (sel?.row && !sel.row.groupId && sel.id !== null) {
        const matched = entries.find(e => e.id === sel.id);
        if (matched) syncCascade(0, matched);
      }
    });

    syncCascade(0, initialRow);
  }

  function renderCampuses(root) {
    if (!root) return;
    let activeId = CAMPUSES[0].id;

    root.innerHTML = `
      <div class="portal-stack">
        <p class="meta portal-lead">Toshkent davlat iqtisodiyot universitetining asosiy o‘quv binolari, fakultetlar joylashuvi va yaqin metro bekatlari.</p>
        <div class="campus-layout">
          <div class="campus-map-card bento-card">
            <div class="portal-card-head">
              <h3>Toshkent shahridagi o‘quv binolari sxemasi</h3>
              <span class="meta">Nuqtani tanlang</span>
            </div>
            <div class="campus-svg-wrap">
              <svg viewBox="0 0 420 300" class="campus-svg" role="img" aria-label="TDIU kampuslari joylashuv sxemasi">
                <defs>
                  <linearGradient id="canalGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#bfdbfe" stop-opacity="0.55"/>
                    <stop offset="100%" stop-color="#93c5fd" stop-opacity="0.3"/>
                  </linearGradient>
                </defs>
                <rect x="0" y="0" width="420" height="300" rx="14" fill="transparent"/>
                <path d="M 10 270 Q 150 220 230 155 T 410 60" stroke="#cbd5e1" stroke-width="10" stroke-linecap="round" fill="none"/>
                <path d="M 35 120 L 395 160" stroke="#e2e8f0" stroke-width="7" stroke-linecap="round" fill="none"/>
                <path d="M 210 20 L 245 280" stroke="#e2e8f0" stroke-width="6" stroke-linecap="round" fill="none"/>
                <path d="M 25 250 Q 120 190 215 110" stroke="url(#canalGrad)" stroke-width="14" stroke-linecap="round" fill="none"/>
                <text x="275" y="182" class="campus-map-label">Islom Karimov ko‘chasi</text>
                <text x="28" y="218" class="campus-map-label">Bunyodkor shoh ko‘chasi</text>
                <g class="campus-metro">
                  <circle cx="165" cy="112" r="5" fill="#16A34A"/>
                  <text x="174" y="115">M: Xalqlar do‘stligi</text>
                  <circle cx="290" cy="148" r="5" fill="#16A34A"/>
                  <text x="299" y="151">M: O‘zbekiston</text>
                  <circle cx="62" cy="264" r="5" fill="#16A34A"/>
                  <text x="71" y="267">M: Novza</text>
                </g>
                <g data-campus-pins></g>
              </svg>
            </div>
            <div class="campus-detail-box" data-campus-detail></div>
          </div>

          <div class="campus-list" data-campus-list></div>
        </div>
      </div>
    `;

    const pinsEl = root.querySelector('[data-campus-pins]');
    const detailEl = root.querySelector('[data-campus-detail]');
    const listEl = root.querySelector('[data-campus-list]');

    function render() {
      const selected = CAMPUSES.find(c => c.id === activeId) || CAMPUSES[0];

      pinsEl.innerHTML = CAMPUSES.map((c, idx) => {
        const isActive = c.id === selected.id;
        return `
          <g class="campus-pin ${isActive ? 'is-active' : ''}" data-select-campus="${c.id}" tabindex="0" role="button" aria-label="${c.name}">
            <circle cx="${c.svgX}" cy="${c.svgY}" r="${isActive ? 17 : 13}" fill="${isActive ? '#1D4ED8' : '#ffffff'}" stroke="#1D4ED8" stroke-width="2.5"/>
            <text x="${c.svgX}" y="${c.svgY + 4}" text-anchor="middle" fill="${isActive ? '#ffffff' : '#1D4ED8'}" font-size="11" font-weight="700">${idx + 1}</text>
          </g>
        `;
      }).join('');

      detailEl.innerHTML = `
        <div class="campus-detail-head">
          <strong>${selected.name}</strong>
          <span class="meta">${selected.badge}</span>
        </div>
        <p class="meta"><strong>Manzil:</strong> ${selected.address}</p>
        <p class="meta"><strong>Yaqin metro:</strong> ${selected.metro}</p>
        <p class="meta"><strong>Fakultetlar / bo‘limlar:</strong> ${selected.faculties}</p>
        <p class="meta"><strong>Ish vaqti:</strong> ${selected.hours}</p>
        <div class="section-actions">
          <a class="action" href="https://maps.google.com/?q=${selected.coords}" target="_blank" rel="noopener noreferrer">Google Maps’da ochish</a>
          <a class="action secondary" href="https://yandex.uz/maps/?pt=${selected.coords.split(',').reverse().join(',')}&z=16&l=map" target="_blank" rel="noopener noreferrer">Yandex Maps</a>
        </div>
      `;

      listEl.innerHTML = CAMPUSES.map((c, idx) => `
        <button type="button" class="bento-card campus-item ${c.id === selected.id ? 'is-active' : ''}" data-select-campus="${c.id}" aria-pressed="${c.id === selected.id}">
          <span class="campus-item-num">${idx + 1}</span>
          <span class="campus-item-body">
            <strong>${c.name}</strong>
            <span class="meta">${c.address}</span>
            <span class="meta">Metro: ${c.metro}</span>
          </span>
        </button>
      `).join('');
    }

    root.addEventListener('click', event => {
      const btn = event.target.closest('[data-select-campus]');
      if (!btn) return;
      activeId = btn.dataset.selectCampus;
      render();
    });

    root.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const pin = event.target.closest('[data-select-campus]');
      if (!pin) return;
      event.preventDefault();
      activeId = pin.dataset.selectCampus;
      render();
    });

    render();
  }

  function renderTariffTable(root, app) {
    if (!root) return;
    const entries = app.data.map((row, id) => ({ ...row, id })).filter(row => !row.groupId && Number.isFinite(row.fee));
    const distinct = key => [...new Set(entries.map(r => r[key]))].sort(collator.compare);

    root.innerHTML = `
      <div class="portal-stack">
        <p class="meta portal-lead">${app.rateTable.academicYear} o‘quv yili uchun TDIU Kengashi tasdiqlagan barcha rasmiy kontrakt narxlari jadvali.</p>
        <div class="portal-table-filters">
          <label class="portal-field portal-field-grow">
            <span>Qidiruv (yo‘nalish yoki shifr)</span>
            <input type="search" placeholder="Masalan: Iqtisodiyot, 60410100" data-table-query>
          </label>
          <label class="portal-field">
            <span>Ta’lim darajasi</span>
            <select data-table-degree><option value="">Barchasi</option></select>
          </label>
          <label class="portal-field">
            <span>Ta’lim shakli</span>
            <select data-table-form><option value="">Barchasi</option></select>
          </label>
          <label class="portal-field">
            <span>Kurs</span>
            <select data-table-course><option value="">Barchasi</option></select>
          </label>
          <label class="portal-field">
            <span>Saralash</span>
            <select data-table-sort>
              <option value="name">Alifbo bo‘yicha</option>
              <option value="fee-asc">Arzonidan qimmatiga</option>
              <option value="fee-desc">Qimmatidan arzoniga</option>
            </select>
          </label>
        </div>

        <div class="portal-table-bar">
          <span class="meta" data-table-count></span>
          <button type="button" class="action secondary" data-table-csv>Jadvalni CSV yuklash</button>
        </div>

        <div class="bento-card portal-table-card">
          <div class="tablewrap">
            <table class="portal-table">
              <thead>
                <tr>
                  <th>Shifr</th>
                  <th>Yo‘nalish nomi</th>
                  <th>Daraja</th>
                  <th>Shakl</th>
                  <th>Kurs</th>
                  <th class="num">Yillik kontrakt</th>
                  <th class="num">25% bosqich</th>
                  <th>Amal</th>
                </tr>
              </thead>
              <tbody data-table-body></tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const qInput = root.querySelector('[data-table-query]');
    const degreeSel = root.querySelector('[data-table-degree]');
    const formSel = root.querySelector('[data-table-form]');
    const courseSel = root.querySelector('[data-table-course]');
    const sortSel = root.querySelector('[data-table-sort]');
    const countEl = root.querySelector('[data-table-count]');
    const bodyEl = root.querySelector('[data-table-body]');
    const csvBtn = root.querySelector('[data-table-csv]');

    for (const v of distinct('degree')) degreeSel.add(new Option(v, v));
    for (const v of distinct('form')) formSel.add(new Option(v, v));
    for (const v of distinct('course')) courseSel.add(new Option(v + '-kurs', String(v)));

    let visibleRows = [];

    function update() {
      const q = qInput.value.trim().toLowerCase();
      visibleRows = entries.filter(r =>
        (!q || r.name.toLowerCase().includes(q) || String(r.code).toLowerCase().includes(q)) &&
        (!degreeSel.value || r.degree === degreeSel.value) &&
        (!formSel.value || r.form === formSel.value) &&
        (!courseSel.value || String(r.course) === courseSel.value)
      );

      if (sortSel.value === 'fee-asc') visibleRows.sort((a, b) => a.fee - b.fee || collator.compare(a.name, b.name));
      else if (sortSel.value === 'fee-desc') visibleRows.sort((a, b) => b.fee - a.fee || collator.compare(a.name, b.name));
      else visibleRows.sort((a, b) => collator.compare(a.name, b.name) || a.course - b.course);

      countEl.textContent = `${uzNumber.format(visibleRows.length)} ta tarif ko‘rsatilmoqda`;

      if (!visibleRows.length) {
        bodyEl.innerHTML = '<tr><td colspan="8" class="empty">Mos keladigan tarif topilmadi.</td></tr>';
        return;
      }

      bodyEl.innerHTML = visibleRows.map(r => `
        <tr>
          <td class="portal-mono">${r.code}</td>
          <td><strong>${r.name}</strong></td>
          <td>${r.degree}</td>
          <td>${r.form}</td>
          <td>${r.course}-kurs</td>
          <td class="num portal-emerald"><strong>${money(r.fee)}</strong></td>
          <td class="num">${money(r.fee * 0.25)}</td>
          <td><button type="button" class="action secondary portal-row-btn" data-open-id="${r.id}">Tanlash</button></td>
        </tr>
      `).join('');
    }

    bodyEl.addEventListener('click', event => {
      const btn = event.target.closest('[data-open-id]');
      if (!btn) return;
      app.openInCalculator({ id: Number(btn.dataset.openId), details: true });
    });

    csvBtn.addEventListener('click', () => {
      const quote = v => '"' + String(v).replaceAll('"', '""') + '"';
      const lines = [['Shifr', 'Yo‘nalish', 'Daraja', 'Shakl', 'Kurs', 'Yillik kontrakt (so‘m)'],
        ...visibleRows.map(r => [r.code, r.name, r.degree, r.form, r.course, r.fee])];
      const url = URL.createObjectURL(new Blob(['\uFEFF', lines.map(l => l.map(quote).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tdiu-kontrakt-narxlari.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    [qInput, degreeSel, formSel, courseSel, sortSel].forEach(el => {
      el.addEventListener(el === qInput ? 'input' : 'change', update);
    });

    update();
  }

  function wireHeaderControls() {
    const langSelect = document.getElementById('language');
    const langButtons = [...document.querySelectorAll('[data-lang-pill]')];
    const faqBtn = document.getElementById('faqOpenButton');
    const faqDialog = document.getElementById('faqDialog');
    const faqClose = document.getElementById('faqCloseButton');

    function syncLangButtons() {
      if (!langSelect) return;
      for (const btn of langButtons) {
        btn.setAttribute('aria-pressed', String(btn.dataset.langPill === langSelect.value));
      }
    }

    for (const btn of langButtons) {
      btn.addEventListener('click', () => {
        if (!langSelect) return;
        langSelect.value = btn.dataset.langPill;
        langSelect.dispatchEvent(new Event('change', { bubbles: true }));
        syncLangButtons();
      });
    }

    if (langSelect) {
      langSelect.addEventListener('change', syncLangButtons);
      syncLangButtons();
    }

    if (faqBtn && faqDialog) {
      faqBtn.addEventListener('click', () => {
        faqDialog.showModal();
        faqBtn.setAttribute('aria-expanded', 'true');
      });
      faqDialog.addEventListener('close', () => {
        faqBtn.setAttribute('aria-expanded', 'false');
      });
      faqDialog.addEventListener('click', event => {
        if (event.target === faqDialog) faqDialog.close();
      });
    }

    if (faqClose && faqDialog) {
      faqClose.addEventListener('click', () => faqDialog.close());
    }
  }

  window.addEventListener('tsue:ready', event => {
    const app = event.detail;
    renderStipendComparison(document.getElementById('stipendiyaRoot'), app);
    renderTariffTable(document.getElementById('narxlarRoot'), app);
    const langSelect = document.getElementById('language');
    if (langSelect) {
      for (const btn of document.querySelectorAll('[data-lang-pill]')) {
        btn.setAttribute('aria-pressed', String(btn.dataset.langPill === langSelect.value));
      }
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      renderCampuses(document.getElementById('kampuslarRoot'));
      wireHeaderControls();
    });
  } else {
    renderCampuses(document.getElementById('kampuslarRoot'));
    wireHeaderControls();
  }
})();
