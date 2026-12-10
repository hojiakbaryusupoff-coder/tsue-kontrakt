(() => {
  'use strict';
  const uzMoney = new Intl.NumberFormat('uz-UZ');
  const collator = new Intl.Collator('uz', { numeric: true });
  const money = value => uzMoney.format(Math.round(value)) + ' so‘m';

  const HOMOGLYPHS = { А:'A',В:'B',С:'C',Е:'E',Н:'H',І:'I',К:'K',М:'M',О:'O',Р:'P',Т:'T',Х:'X',У:'Y' };
  const normCode = v => String(v || '').normalize('NFKC').toUpperCase().replace(/[АВСЕНІКМОРТХУ]/g, ch => HOMOGLYPHS[ch] || ch).replace(/[^\p{L}\p{N}]/gu, '');
  const normText = v => String(v || '').toLowerCase().replace(/[‘’ʻʼ`']/g, '').replace(/\s+/g, ' ').trim();
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function academicFilters(root, app, config, onSelect) {
    const opts = typeof config === 'boolean' ? { firstYear: config } : (config || {});
    const firstYear = Boolean(opts.firstYear);
    const records = window.TSUEGroupCatalogue(app.data, app.groups);
    const mapped = new Set(records.map(record => record.id));
    app.data.forEach((row, id) => {
      if (!mapped.has(id)) records.push({ ...row, id, faculty: 'Fakulteti ko‘rsatilmagan' });
    });

    const columns = [
      ['degree', 'Ta’lim turi'],
      ['faculty', 'Fakultet'],
      ['form', 'Ta’lim shakli'],
      ['course', 'Kurs'],
      ['name', 'Yo‘nalish'],
      ['id', 'Tarif varianti']
    ];
    const filters = root.querySelector('[data-filters]');
    const eligible = records.filter(row =>
      (!firstYear || (row.course === 1 && row.degree === 'Bakalavriat')) &&
      (!opts.filter || opts.filter(row))
    );

    // Deduplicate group records (covers both groupId billingFees and group-linked catalogue tariffs)
    const seenGroups = new Set();
    const byGroup = [];
    for (const row of eligible) {
      if (!row.group && !row.groupId) continue;
      const groupCode = row.groupLabel || row.code;
      const sig = `${groupCode}::${row.id ?? 'null'}::${row.name}`;
      if (seenGroups.has(sig)) continue;
      seenGroups.add(sig);
      byGroup.push({
        ...row,
        groupCode,
        facultyLabel: row.faculty || 'Fakulteti ko‘rsatilmagan',
        searchCode: normCode(groupCode),
        searchText: normText(`${groupCode} ${row.faculty || ''} ${row.name || ''} ${row.form || ''} ${row.degree || ''}`)
      });
    }
    byGroup.sort((a, b) => collator.compare(a.groupCode, b.groupCode) || collator.compare(a.name, b.name));

    let selectedGroupSig = '';
    let comboEl = null;
    let groupInput = null;
    let groupClearBtn = null;
    let groupMenu = null;
    let groupMetaEl = null;
    let activeComboIdx = -1;
    let currentMatches = [];

    if (byGroup.length) {
      comboEl = document.createElement('div');
      comboEl.className = 'group-combobox';
      const uid = 'gc-' + Math.random().toString(36).slice(2, 7);
      comboEl.innerHTML = `
        <label class="group-combobox-label" for="${uid}-input">Guruh bo‘yicha qidirish va tanlash</label>
        <div class="group-combobox-box">
          <input id="${uid}-input" type="text" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${uid}-list" placeholder="Guruh kodi (masalan: FFT-41/26), fakultet yoki yo‘nalish yozing…">
          <button type="button" class="group-combobox-clear" aria-label="Guruh tanlovini tozalash" hidden>×</button>
          <button type="button" class="group-combobox-toggle" aria-label="Guruhlar ro‘yxatini ochish">▾</button>
        </div>
        <span class="meta group-combobox-meta" data-group-count></span>
        <div id="${uid}-list" class="group-combobox-menu" role="listbox" hidden></div>
      `;
      filters.append(comboEl);
      groupInput = comboEl.querySelector('input');
      groupClearBtn = comboEl.querySelector('.group-combobox-clear');
      groupMenu = comboEl.querySelector('.group-combobox-menu');
      groupMetaEl = comboEl.querySelector('[data-group-count]');
    }

    const selects = columns.map(([key, title], index) => {
      const label = document.createElement('label');
      const select = document.createElement('select');
      label.append(title, select);
      filters.append(label);
      select.addEventListener('change', () => {
        if (selectedGroupSig) {
          const picked = byGroup.find(g => `${g.groupCode}::${g.id ?? 'null'}` === selectedGroupSig);
          const changedVal = select.value;
          if (!picked || (changedVal && String(picked[key]) !== changedVal)) {
            selectedGroupSig = '';
            if (groupInput) {
              groupInput.value = '';
              groupClearBtn.hidden = true;
            }
          }
        }
        refresh(index + 1);
      });
      return select;
    });

    const selectByKey = Object.fromEntries(columns.map(([key], i) => [key, selects[i]]));

    function getFilteredGroups(queryStr = '') {
      const d = selectByKey.degree?.value || '';
      const f = selectByKey.faculty?.value || '';
      const fm = selectByKey.form?.value || '';
      const c = selectByKey.course?.value || '';
      const base = byGroup.filter(row =>
        (!d || row.degree === d) &&
        (!f || row.facultyLabel === f) &&
        (!fm || row.form === fm) &&
        (!c || String(row.course) === c)
      );
      const qCode = normCode(queryStr);
      const qWords = normText(queryStr).split(/\s+/).filter(Boolean);
      if (!qCode && !qWords.length) return base;

      return base.filter(row => {
        if (qCode && row.searchCode.includes(qCode)) return true;
        return qWords.every(w => row.searchText.includes(w));
      }).sort((a, b) => {
        const aStarts = qCode && a.searchCode.startsWith(qCode) ? 0 : 1;
        const bStarts = qCode && b.searchCode.startsWith(qCode) ? 0 : 1;
        return aStarts - bStarts || collator.compare(a.groupCode, b.groupCode);
      });
    }

    function updateGroupMeta() {
      if (!groupMetaEl) return;
      const poolCount = getFilteredGroups('').length;
      if (selectedGroupSig) {
        const picked = byGroup.find(g => `${g.groupCode}::${g.id ?? 'null'}` === selectedGroupSig);
        if (picked) {
          groupMetaEl.textContent = `Tanlangan guruh: ${picked.groupCode} · ${picked.facultyLabel} · ${picked.form} · ${picked.id != null ? money(picked.fee) : 'Tarif kiritilmagan'}`;
          return;
        }
      }
      groupMetaEl.textContent = poolCount
        ? `${poolCount} ta guruh mos kelmoqda — kod, fakultet yoki yo‘nalish bo‘yicha qidiring.`
        : 'Tanlangan filtrlarga mos guruh topilmadi; yo‘nalishni quyidagi ro‘yxatlardan tanlang.';
    }

    function closeGroupMenu() {
      if (!groupMenu || !groupInput) return;
      groupMenu.hidden = true;
      groupInput.setAttribute('aria-expanded', 'false');
      activeComboIdx = -1;
    }

    function renderGroupMenu(open = true) {
      if (!groupMenu || !groupInput) return;
      const q = selectedGroupSig ? '' : groupInput.value;
      currentMatches = getFilteredGroups(q).slice(0, 60);
      if (!currentMatches.length) {
        groupMenu.innerHTML = '<div class="group-combobox-empty">Mos guruh topilmadi. Filtrlarni tozalab ko‘ring.</div>';
      } else {
        groupMenu.innerHTML = currentMatches.map((row, idx) => {
          const sig = `${row.groupCode}::${row.id ?? 'null'}`;
          const isSelected = sig === selectedGroupSig;
          const isActive = idx === activeComboIdx;
          const details = [
            row.facultyLabel,
            row.name && row.name !== row.groupCode ? row.name : '',
            row.degree,
            row.form,
            row.course + '-kurs'
          ].filter(Boolean).join(' · ');
          return `
            <button type="button" role="option" class="group-combobox-option ${isSelected ? 'is-selected' : ''} ${isActive ? 'is-focused' : ''}" aria-selected="${isSelected}" data-combo-idx="${idx}">
              <span class="group-combobox-row-top">
                <strong>${esc(row.groupCode)}</strong>
                <span class="group-combobox-fee">${row.id != null ? esc(money(row.fee)) : 'Tarif kiritilmagan'}</span>
              </span>
              <span class="group-combobox-row-sub">${esc(details)}</span>
            </button>
          `;
        }).join('');
      }
      if (open) {
        groupMenu.hidden = false;
        groupInput.setAttribute('aria-expanded', 'true');
      }
    }

    function applyGroupSelection(record) {
      if (!record) return;
      selectedGroupSig = `${record.groupCode}::${record.id ?? 'null'}`;
      if (groupInput) {
        groupInput.value = record.groupCode;
        groupClearBtn.hidden = false;
      }
      closeGroupMenu();

      // Synchronize all cascading filter dropdowns to the selected group without hiding them
      let candidates = eligible;
      columns.forEach(([key], index) => {
        const select = selects[index];
        const options = new Map();
        for (const row of candidates) {
          const value = String(row[key]);
          const label = key === 'id'
            ? (row.id === null ? 'Tarif kiritilmagan' : row.code + ' · ' + money(row.fee))
            : key === 'course' ? value + '-kurs' : value;
          options.set(value, label);
        }
        if (firstYear && key === 'course') {
          select.replaceChildren(new Option('1-kurs', '1'));
          select.disabled = true;
        } else if (opts.lockedForm && key === 'form') {
          select.replaceChildren(new Option(opts.lockedForm, opts.lockedForm));
          select.disabled = true;
        } else {
          select.replaceChildren(new Option('Tanlang', ''));
          for (const [value, label] of [...options].sort((a, b) => collator.compare(a[1], b[1]))) {
            select.add(new Option(label, value));
          }
          select.disabled = !options.size;
        }
        const targetVal = String(record[key]);
        if ([...select.options].some(o => o.value === targetVal)) {
          select.value = targetVal;
        }
        if (key === 'id') select.parentElement.hidden = options.size < 2;
        candidates = candidates.filter(row => String(row[key]) === select.value);
      });

      updateGroupMeta();
      if (record.id != null && app.data[record.id]) {
        onSelect({ id: record.id, row: app.data[record.id], group: record });
      } else {
        onSelect(null);
        if (record.id === null) {
          const out = root.querySelector('.feature-output');
          if (out) out.textContent = 'Bu tanlov uchun bazaviy tarif hali kiritilmagan.';
        }
      }
    }

    function refresh(start) {
      let candidates = eligible;
      columns.forEach(([key], index) => {
        const select = selects[index];
        const options = new Map();
        for (const row of candidates) {
          const value = String(row[key]);
          const label = key === 'id'
            ? (row.id === null ? 'Tarif kiritilmagan' : row.code + ' · ' + money(row.fee))
            : key === 'course' ? value + '-kurs' : value;
          options.set(value, label);
        }
        if (firstYear && key === 'course') {
          select.replaceChildren(new Option('1-kurs', '1'));
          select.disabled = true;
        } else if (opts.lockedForm && key === 'form') {
          select.replaceChildren(new Option(opts.lockedForm, opts.lockedForm));
          select.disabled = true;
        } else if (index >= start) {
          select.replaceChildren(new Option('Tanlang', ''));
          for (const [value, label] of [...options].sort((a, b) => collator.compare(a[1], b[1]))) {
            select.add(new Option(label, value));
          }
          select.disabled = !options.size;
          if (options.size === 1) select.selectedIndex = 1;
        }
        if (key === 'id') select.parentElement.hidden = options.size < 2;
        candidates = candidates.filter(row => String(row[key]) === select.value);
      });

      updateGroupMeta();
      const record = candidates[0];
      onSelect(record?.id != null ? { id: record.id, row: app.data[record.id], group: record } : null);
      if (record && record.id === null) {
        const out = root.querySelector('.feature-output');
        if (out) out.textContent = 'Bu tanlov uchun bazaviy tarif hali kiritilmagan.';
      }
    }

    if (comboEl) {
      const toggleBtn = comboEl.querySelector('.group-combobox-toggle');

      groupInput.addEventListener('focus', () => {
        renderGroupMenu(true);
      });

      groupInput.addEventListener('input', () => {
        selectedGroupSig = '';
        groupClearBtn.hidden = !groupInput.value;
        activeComboIdx = -1;
        renderGroupMenu(true);
      });

      groupClearBtn.addEventListener('click', () => {
        selectedGroupSig = '';
        groupInput.value = '';
        groupClearBtn.hidden = true;
        refresh(0);
        groupInput.focus();
        renderGroupMenu(true);
      });

      toggleBtn.addEventListener('click', () => {
        if (groupMenu.hidden) {
          groupInput.focus();
          renderGroupMenu(true);
        } else {
          closeGroupMenu();
        }
      });

      groupMenu.addEventListener('click', event => {
        const btn = event.target.closest('[data-combo-idx]');
        if (!btn) return;
        const chosen = currentMatches[Number(btn.dataset.comboIdx)];
        if (chosen) applyGroupSelection(chosen);
      });

      groupInput.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          if (groupMenu.hidden) renderGroupMenu(true);
          if (currentMatches.length) {
            activeComboIdx = Math.min(currentMatches.length - 1, activeComboIdx + 1);
            renderGroupMenu(true);
            groupMenu.querySelector('.is-focused')?.scrollIntoView({ block: 'nearest' });
          }
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          if (!groupMenu.hidden && currentMatches.length) {
            activeComboIdx = Math.max(0, activeComboIdx - 1);
            renderGroupMenu(true);
            groupMenu.querySelector('.is-focused')?.scrollIntoView({ block: 'nearest' });
          }
        } else if (event.key === 'Enter' && !groupMenu.hidden) {
          const targetIdx = activeComboIdx >= 0 ? activeComboIdx : (currentMatches.length === 1 ? 0 : -1);
          if (targetIdx >= 0 && currentMatches[targetIdx]) {
            event.preventDefault();
            applyGroupSelection(currentMatches[targetIdx]);
          }
        } else if (event.key === 'Escape') {
          closeGroupMenu();
        }
      });

      document.addEventListener('click', event => {
        if (!comboEl.contains(event.target)) closeGroupMenu();
      });
    }

    refresh(0);
  }

  function superContract(root, app) {
    root.innerHTML = `
      <p class="meta">Guruh kodi, fakultet yoki yo‘nalishni tanlang va shartnomada ko‘rsatilgan barobarni kiriting. Tugmalar hisoblash ssenariylarini ko‘rsatadi.</p>
      <div class="feature-fields" data-filters></div>
      <div class="feature-fields">
        <label>Bazaviy kontrakt (1×) <input type="text" readonly data-base-fee value="Tanlanmagan"></label>
        <label>Barobar <input type="number" min="1" max="100" step="any" value="1" inputmode="decimal" data-factor-input></label>
      </div>
      <fieldset><legend>4,05 ballgacha · ssenariylar</legend><div class="section-actions" data-low></div></fieldset>
      <fieldset><legend>4,05 balldan ortiq · ssenariylar</legend><div class="section-actions" data-high></div></fieldset>
      <p class="feature-output" aria-live="polite"></p>
      <p class="meta"><a href="https://gov.uz/oz/advice/65/document/4191" target="_blank" rel="noopener noreferrer">Super-kontrakt bo‘yicha rasmiy ma’lumot</a></p>`;
    const input = root.querySelector('[data-factor-input]');
    const baseFeeInput = root.querySelector('[data-base-fee]');
    const output = root.querySelector('.feature-output');
    let selected = null;
    function render() {
      baseFeeInput.value = selected?.row ? money(selected.row.fee) : 'Tanlanmagan';
      output.textContent = selected && input.value && input.validity.valid
        ? `Taxminiy jami (${Number(input.value)}×) · ${money(selected.row.fee * Number(input.value))}`
        : 'Hisoblash uchun guruh yoki yo‘nalishni tanlang va barobarni kiriting.';
      for (const button of root.querySelectorAll('[data-factor]')) {
        button.setAttribute('aria-pressed', String(Boolean(input.value) && Number(input.value) === Number(button.dataset.factor)));
      }
    }
    for (const [key, factors] of [['low', [1, 1.5, 2, 2.5]], ['high', [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]]]) {
      for (const factor of factors) {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'action secondary'; button.dataset.factor = factor;
        button.textContent = factor.toFixed(1).replace('.', ',') + '×';
        button.addEventListener('click', () => { input.value = String(factor); render(); });
        root.querySelector('[data-' + key + ']').append(button);
      }
    }
    input.addEventListener('input', render);
    academicFilters(root, app, true, value => { selected = value; render(); });
  }

  function retake(root, app, unitOnly = false) {
    root.innerHTML = `
      <p class="meta">Bir kredit narxi stipendiyasiz yillik kontraktni yillik kreditlar soniga bo‘lish orqali hisoblanadi.</p>
      <div class="feature-fields" data-filters></div><div class="feature-fields">
        <label>Yillik kreditlar <input type="number" min="1" max="180" step="1" value="60"></label>
        ${unitOnly ? '' : `<label>Har bir fan krediti <input type="number" min="0.5" max="180" step="0.5" value="6"></label>
        <label>Qarzdor fanlar soni <input type="number" min="1" max="100" step="1" value="1"></label>`}
      </div>
      <p class="feature-output" aria-live="polite"></p>
      <button type="button" class="action secondary" data-open-calc>Asosiy kalkulyatorda ochish</button>
      <p class="meta"><a href="https://lex.uz/docs/-5193564" target="_blank" rel="noopener noreferrer">Vazirlar Mahkamasining 824-son qarori</a></p>`;
    const fields = [...root.querySelectorAll('.feature-fields input[type="number"]')];
    const output = root.querySelector('.feature-output');
    const button = root.querySelector('[data-open-calc]');
    let rate = null;
    function render() {
      button.disabled = !rate;
      if (!rate || fields.some(input => !input.value || !input.validity.valid)) {
        output.textContent = 'Tarif va kredit sonlarini kiriting.';
        return;
      }
      const [annual, credits, subjects] = fields.map(input => Number(input.value));
      const unit = rate.row.fee / annual;
      output.textContent = '1 kredit · ' + money(unit) + (unitOnly ? '' : ' | Qayta o‘qish jami · ' + money(unit * credits * subjects));
    }
    fields.forEach(input => input.addEventListener('input', render));
    button.addEventListener('click', () => rate && app.openInCalculator({ id: rate.id }));
    academicFilters(root, app, false, value => { rate = value; render(); });
  }

  function loan(root, app) {
    const banks = [
      { name: 'Agrobank', badge: '0% / 14%', desc: 'Xotin-qizlar uchun 0%, standart kredit 14%. Muddat: o‘qish + 7 yil.', href: 'https://agrobank.uz/' },
      { name: 'SQB (Sanoatqurilishbank)', badge: 'Imtiyozli', desc: 'Kunduzgi ta’lim talabalari uchun 7 yilgacha, 7-oydan qaytarish.', href: 'https://sqb.uz/' },
      { name: 'Asakabank', badge: '0% / 14%', desc: 'Davlat dasturi asosida barcha OTMlarning kunduzgi yo‘nalishlari uchun.', href: 'https://asakabank.uz/' },
      { name: 'Xalq banki', badge: 'Respublika bo‘ylab', desc: 'Barcha hududiy filiallarda rasmiylashtirish va qulay grafik.', href: 'https://xb.uz/' },
      { name: 'Ipoteka-bank', badge: '100% kontrakt', desc: 'Kontrakt summasini to‘liq qoplash va qulay oylik to‘lovlar.', href: 'https://www.ipotekabank.uz/' },
      { name: 'O‘zmilliybank (NBU)', badge: '0% / MB stavka', desc: 'O‘qish davri + 6 oy imtiyozli davr, 84 oygacha qaytarish muddati.', href: 'https://nbu.uz/' },
      { name: 'Hamkorbank', badge: 'Tezkor ariza', desc: 'Talabalar va ota-onalar uchun tezkor ko‘rib chiqish shartlari.', href: 'https://hamkorbank.uz/' },
      { name: 'Turonbank', badge: 'Imtiyozli', desc: 'Bakalavriat va magistratura kunduzgi talabalari uchun ta’lim krediti.', href: 'https://turonbank.uz/' }
    ];
    root.innerHTML = `
      <p class="meta">Bir xil yillik summa asosida hisoblanadi. Annuitet qarz qaytarish bosqichini taxmin qiladi. O‘qish davridagi foiz va aniq jadval bank shartlariga bog‘liq.</p>
      <div class="feature-fields" data-filters></div>
      <div class="feature-fields">
        <label>Kredit rejimi <select data-mode><option value="standard">Standart</option><option value="zero">Xotin-qizlar uchun · 0%</option></select></label>
        <label>Yillik stavka (%) <input data-rate type="number" min="0" max="100" step="any" value="14"></label>
        <label>O‘qish yillari <input data-years type="number" min="1" max="10" value="4"></label>
        <label>Qaytarish oylari <input data-months type="number" min="1" max="360" value="84"></label>
      </div>
      <p class="feature-output" aria-live="polite"></p>
      <p class="meta">Rasmiy tartibda asosiy qarzni qaytarish o‘qish tugaganidan keyingi yettinchi oydan boshlanadi. <a href="https://gov.uz/oz/edu/news/view/214742" target="_blank" rel="noopener noreferrer">Ta’lim krediti tartibi</a> · <a href="https://cbu.uz/" target="_blank" rel="noopener noreferrer">Markaziy bank stavkasi</a></p>
      <div class="loan-guide">
        <div class="bento-card loan-steps-card">
          <h3>Ta’lim kreditini olish bo‘yicha qisqa yo‘riqnoma</h3>
          <ol>
            <li><strong>Kimlar olishi mumkin:</strong> Kunduzgi ta’limda kontrakt asosida o‘qiydigan barcha kurs talabalari.</li>
            <li><strong>Shartlari:</strong> Standart stavka — Markaziy bank asosiy stavkasi (14%); xotin-qizlar uchun — <strong>0% foizsiz</strong>. Qaytarish o‘qish tugagach 7-oydan boshlanib 7 yilga bo‘linadi.</li>
            <li><strong>Kerakli hujjatlar:</strong> ID karta/pasport, to‘lov-kontrakt shartnomasi, birgalikda qarz oluvchi (ota-ona/kafil) daromad ma’lumotnomasi (ijtimoiy reestrdagi oilalarga kafil shart emas).</li>
            <li><strong>Ariza yuborish:</strong> OneID orqali <code>my.gov.uz</code> ga kiring, bankni tanlang va shartnoma imzolang — mablag‘ to‘g‘ridan-to‘g‘ri TDIU hisobiga o‘tkaziladi.</li>
          </ol>
          <div class="section-actions">
            <a class="action" href="https://my.gov.uz/uz/service/677" target="_blank" rel="noopener noreferrer">my.gov.uz orqali ariza berish</a>
          </div>
        </div>
        <div>
          <h3>Eng ommabop banklardagi ta’lim kreditlari</h3>
          <div class="bank-ads-grid">
            ${banks.map(bank => `
              <article class="bento-card bank-ad-card">
                <div class="bank-ad-head">
                  <strong>${bank.name}</strong>
                  <span class="bank-ad-badge">${bank.badge}</span>
                </div>
                <p>${bank.desc}</p>
                <a class="action secondary" href="${bank.href}" target="_blank" rel="noopener noreferrer">Batafsil / Ariza</a>
              </article>
            `).join('')}
          </div>
          <p class="meta">Eslatma: foiz stavkalari va bank shartlari o‘zgarishi mumkin, yakuniy shartlarni tanlangan bank sahifasidan tekshiring.</p>
        </div>
      </div>`;
    const mode = root.querySelector('[data-mode]'), rate = root.querySelector('[data-rate]');
    const years = root.querySelector('[data-years]'), months = root.querySelector('[data-months]');
    const output = root.querySelector('.feature-output');
    let selection = null;
    function render() {
      rate.disabled = mode.value === 'zero';
      if (!selection || [years, months, ...(rate.disabled ? [] : [rate])].some(input => !input.value || !input.validity.valid)) {
        output.textContent = 'Ta’lim turi, fakultet, kurs va yo‘nalishni tanlang.';
        return;
      }
      const principal = selection.row.fee * Number(years.value);
      const monthlyRate = rate.disabled ? 0 : Number(rate.value) / 1200;
      const term = Number(months.value);
      const payment = monthlyRate ? principal * monthlyRate / (-Math.expm1(-term * Math.log1p(monthlyRate))) : principal / term;
      output.textContent = '1 yillik kontrakt ' + money(selection.row.fee) + ' · Oyiga taxminan ' + money(payment) + ' · Jami asosiy qarz ' + money(principal);
    }
    [rate, years, months].forEach(input => input.addEventListener('input', render));
    mode.addEventListener('change', render);
    academicFilters(root, app, { filter: row => row.form === 'Kunduzgi', lockedForm: 'Kunduzgi' }, value => { selection = value; render(); });
  }

  function tax(root) {
    root.innerHTML = `
      <p>Soliq kodeksining 378-moddasi 16-bandiga ko‘ra, kontrakt uchun yo‘naltirilgan soliqqa tortilgan daromad bo‘yicha avval ushlangan daromad solig‘ini qaytarish mumkin. Kontrakt summasi o‘z holicha qoladi.</p>
      <h3>Kim ariza bera oladi?</h3>
      <ul><li>O‘z kontraktini to‘lagan talaba.</li><li>Farzandining kontraktini to‘lagan ota yoki ona.</li><li>26 yoshga to‘lmagan turmush o‘rtog‘ining kontraktini to‘lagan shaxs.</li></ul>
      <h3>Bitta PDF uchun hujjatlar</h3>
      <ul><li>To‘lov-kontrakt shartnomasi.</li><li>Arizaga tegishli to‘lov cheklari yoki bank to‘lov hujjatlari.</li></ul>
      <h3>Ariza yuborish</h3>
      <ol>
        <li>Soliq ilovasi yoki <a href="https://my3.soliq.uz/" target="_blank" rel="noopener noreferrer">my3.soliq.uz</a> dagi shaxsiy kabinetingizga kiring.</li>
        <li>Soliq imtiyozini qaytarish xizmatidan tegishli yil uchun deklaratsiyani to‘ldiring va bitta PDFni ilova qiling.</li>
        <li>Deklaratsiya ko‘rib chiqilgach, ortiqcha to‘langan soliqni qaytarish uchun ariza yuboring.</li>
      </ol>
      <p class="meta"><a href="https://gov.uz/oz/soliq/news/view/124167" target="_blank" rel="noopener noreferrer">Soliq qo‘mitasi yo‘riqnomasi</a> · <a href="https://gov.uz/oz/tertu/news/view/46704" target="_blank" rel="noopener noreferrer">378-modda bo‘yicha izoh</a></p>`;
  }

  window.addEventListener('tsue:ready', event => {
    for (const [id, render] of [['superRoot', superContract], ['retakeRoot', retake], ['creditModuleRoot', (root, app) => retake(root, app, true)], ['loanRoot', loan], ['taxRoot', tax]]) {
      render(document.getElementById(id), event.detail);
    }
  });
})();
