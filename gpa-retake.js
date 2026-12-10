(() => {
  'use strict';

  const STORAGE_KEY = 'tsue-gpa-retake-v1';
  const DEFAULT_CONTRACT = 10000000;
  const PASS_THRESHOLDS = [60, 56, 55];

  const PRESETS = [
    { key: 'bak-kunduzgi', label: 'Bakalavriat — Kunduzgi (4 yil, 240 kredit)', credits: 60 },
    { key: 'bak-sirtqi', label: 'Bakalavriat — Sirtqi (5 yil, 240 kredit)', credits: 48 },
    { key: 'bak-kechki-45', label: 'Bakalavriat — Kechki (4.5 yil, 240 kredit)', credits: 53.3 },
    { key: 'bak-kechki-5', label: 'Bakalavriat — Kechki (5 yil, 240 kredit)', credits: 48 },
    { key: 'bak-masofaviy', label: 'Bakalavriat — Masofaviy (4 yil, 240 kredit)', credits: 60 },
    { key: 'qisqa-2mut', label: 'Qisqartirilgan / 2-mutaxassislik (3 yil, 180 kredit)', credits: 60 },
    { key: 'magistratura', label: 'Magistratura (1–2 yil)', credits: 60 }
  ];

  const DEFAULT_SUBJECTS = [
    { id: 's1', name: 'Mikroiqtisodiyot', credits: 6, score: 92 },
    { id: 's2', name: 'Oliy matematika', credits: 6, score: 83 },
    { id: 's3', name: 'Buxgalteriya hisobi', credits: 6, score: 74 },
    { id: 's4', name: 'Xorijiy til', credits: 6, score: 65 },
    { id: 's5', name: 'Axborot texnologiyalari', credits: 6, score: 54 }
  ];

  const uzNumber = new Intl.NumberFormat('uz-UZ');
  const formatMoney = value => uzNumber.format(Math.round(Number(value) || 0)) + ' so‘m';
  const formatCredits = value => {
    const n = Number(value) || 0;
    return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, '');
  };

  function clampScore(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return 0;
    return Math.min(100, Math.max(0, num));
  }

  function sanitizeCredits(value) {
    const num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return 0;
    return Math.min(240, num);
  }

  function getGradePoint(score, passThreshold = 60) {
    const cleanScore = clampScore(score);
    const threshold = PASS_THRESHOLDS.includes(Number(passThreshold)) ? Number(passThreshold) : 60;
    if (cleanScore >= 90) return 5;
    if (cleanScore >= 71) return 4;
    if (cleanScore >= threshold) return 3;
    return 2;
  }

  function resolveAnnualCredits(state) {
    if (state.creditMode === 'subjects') {
      const semCredits = (state.subjects || []).reduce((sum, item) => sum + sanitizeCredits(item.credits), 0);
      return Math.round(semCredits * 2 * 10) / 10;
    }
    if (state.creditMode === 'custom') {
      const custom = Number(state.customCredits);
      return Number.isFinite(custom) && custom > 0 ? Math.min(300, custom) : 0;
    }
    const preset = PRESETS.find(item => item.key === state.presetKey) || PRESETS[0];
    return preset.credits;
  }

  function computeSimulation(state) {
    const passThreshold = PASS_THRESHOLDS.includes(Number(state.passThreshold)) ? Number(state.passThreshold) : 60;
    const contractRaw = Number(state.contractAmount);
    const contractAmount = Number.isFinite(contractRaw) && contractRaw >= 0 ? contractRaw : 0;
    const annualCredits = resolveAnnualCredits(state);
    const creditPrice = annualCredits > 0 ? contractAmount / annualCredits : 0;
    const semesterCredits = (state.subjects || []).reduce((sum, item) => sum + sanitizeCredits(item.credits), 0);

    let totalWeightedPoints = 0;
    let totalCredits = 0;
    let failedCount = 0;
    let failedCredits = 0;

    const evaluatedSubjects = (state.subjects || []).map(subject => {
      const credits = sanitizeCredits(subject.credits);
      const score = clampScore(subject.score);
      const grade = getGradePoint(score, passThreshold);
      const isRetake = grade === 2;
      const retakeCost = isRetake ? credits * creditPrice : 0;

      if (credits > 0) {
        totalCredits += credits;
        totalWeightedPoints += credits * grade;
        if (isRetake) {
          failedCount += 1;
          failedCredits += credits;
        }
      }

      return {
        ...subject,
        credits,
        score,
        grade,
        isRetake,
        retakeCost
      };
    });

    const gpa = totalCredits > 0 ? totalWeightedPoints / totalCredits : 0;
    const totalRetakeCost = failedCredits * creditPrice;

    return {
      passThreshold,
      contractAmount,
      annualCredits,
      semesterCredits,
      creditPrice,
      totalCredits,
      subjectCount: evaluatedSubjects.length,
      gpa,
      failedCount,
      failedCredits,
      totalRetakeCost,
      subjects: evaluatedSubjects
    };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      PRESETS,
      PASS_THRESHOLDS,
      DEFAULT_CONTRACT,
      getGradePoint,
      resolveAnnualCredits,
      computeSimulation
    };
  }

  if (typeof document === 'undefined') return;

  function makeId() {
    return 'sub-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function readSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;

      const creditMode = ['preset', 'subjects', 'custom'].includes(parsed.creditMode) ? parsed.creditMode : 'preset';
      const presetKey = PRESETS.some(p => p.key === parsed.presetKey) ? parsed.presetKey : PRESETS[0].key;
      const customCredits = Number.isFinite(Number(parsed.customCredits)) && Number(parsed.customCredits) > 0
        ? Number(parsed.customCredits)
        : 60;
      const contractAmount = Number.isFinite(Number(parsed.contractAmount)) && Number(parsed.contractAmount) >= 0
        ? Math.round(Number(parsed.contractAmount))
        : DEFAULT_CONTRACT;
      const contractManual = Boolean(parsed.contractManual);
      const passThreshold = PASS_THRESHOLDS.includes(Number(parsed.passThreshold)) ? Number(parsed.passThreshold) : 60;
      const subjects = Array.isArray(parsed.subjects)
        ? parsed.subjects
            .filter(item => item && typeof item === 'object')
            .map(item => ({
              id: typeof item.id === 'string' && item.id ? item.id : makeId(),
              name: typeof item.name === 'string' ? item.name : '',
              credits: Number.isFinite(Number(item.credits)) ? Number(item.credits) : 6,
              score: Number.isFinite(Number(item.score)) ? clampScore(item.score) : 0
            }))
        : DEFAULT_SUBJECTS.map(s => ({ ...s, id: makeId() }));

      return {
        creditMode,
        presetKey,
        customCredits,
        contractAmount,
        contractManual,
        passThreshold,
        subjects
      };
    } catch {
      return null;
    }
  }

  function createInitialState() {
    const saved = readSavedState();
    if (saved) return saved;
    const calcFee = window.TSUEApp?.getSelected?.()?.row?.fee;
    return {
      creditMode: 'preset',
      presetKey: PRESETS[0].key,
      customCredits: 60,
      contractAmount: Number.isFinite(Number(calcFee)) && Number(calcFee) > 0 ? Math.round(Number(calcFee)) : DEFAULT_CONTRACT,
      contractManual: false,
      passThreshold: 60,
      subjects: DEFAULT_SUBJECTS.map(s => ({ ...s, id: makeId() }))
    };
  }

  function persistState(state, silent = false) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    if (!silent) {
      window.dispatchEvent(new CustomEvent('tsue:gpa-change', { detail: state }));
    }
  }

  function initSimulator(root) {
    if (!root || root.dataset.gpaRetakeReady === 'true') return;
    root.dataset.gpaRetakeReady = 'true';

    let state = createInitialState();
    let calcSelection = window.TSUEApp?.getSelected?.() || null;

    root.innerHTML = `
      <div class="gpa-shell">
        <p class="meta gpa-intro">Semestr fanlari bo‘yicha joriy GPA (5 ballik tizimda), 1 kredit narxi va qarzdorlik (Retake) to‘lovini real vaqt rejimida hisoblang.</p>

        <div class="gpa-summary-grid" aria-live="polite">
          <article class="bento-card gpa-summary-card">
            <span class="gpa-card-label">Joriy GPA</span>
            <strong class="gpa-card-value" data-summary="gpa">0.00 / 5.00</strong>
            <span class="gpa-card-sub" data-summary="gpaSub">0 ta fan · 0 kredit</span>
          </article>
          <article class="bento-card gpa-summary-card">
            <span class="gpa-card-label">1 kredit narxi</span>
            <strong class="gpa-card-value" data-summary="creditPrice">0 so‘m</strong>
            <span class="gpa-card-sub" data-summary="creditPriceSub">60 kredit/yil asosida</span>
          </article>
          <article class="bento-card gpa-summary-card">
            <span class="gpa-card-label">Qarzdorlik (Retake)</span>
            <strong class="gpa-card-value" data-summary="retakeInfo">0 ta fan · 0 kredit</strong>
            <span class="gpa-card-sub" data-summary="thresholdSub">O‘tish bali: 60 ball</span>
          </article>
          <article class="bento-card gpa-summary-card gpa-retake-total-card" data-summary-card="retake">
            <span class="gpa-card-label">Jami Retake to‘lovi</span>
            <strong class="gpa-card-value" data-summary="retakeTotal">0 so‘m</strong>
            <span class="gpa-card-sub" data-summary="retakeSub">Qarzdorlik yo‘q</span>
          </article>
        </div>

        <div class="gpa-controls-grid">
          <section class="bento-card gpa-control-card" aria-labelledby="gpaCreditHeading">
            <div class="gpa-card-head">
              <h3 id="gpaCreditHeading">1. Yillik kreditni aniqlash</h3>
              <span class="gpa-effective-pill" data-annual-badge>60 kredit/yil</span>
            </div>
            <div class="gpa-mode-tabs" role="group" aria-label="Yillik kreditni aniqlash usuli">
              <button type="button" class="action secondary" data-credit-mode="preset">Ta’lim shakli</button>
              <button type="button" class="action secondary" data-credit-mode="subjects">Fanlarimdan aniqla</button>
              <button type="button" class="action secondary" data-credit-mode="custom">Qo‘lda kiritish</button>
            </div>
            <div class="gpa-mode-pane" data-mode-pane="preset">
              <label class="gpa-field">
                <span>Ta’lim shakli va davomiyligi</span>
                <select data-preset-select>
                  ${PRESETS.map(p => `<option value="${p.key}">${p.label} → ${formatCredits(p.credits)} kredit/yil</option>`).join('')}
                </select>
              </label>
            </div>
            <div class="gpa-mode-pane" data-mode-pane="subjects" hidden>
              <p class="gpa-mode-explain" data-subjects-credit-explain>Semestr fanlari jami × 2 = yillik kredit</p>
            </div>
            <div class="gpa-mode-pane" data-mode-pane="custom" hidden>
              <label class="gpa-field">
                <span>Yillik kreditlar sonini kiriting</span>
                <input type="number" min="1" max="300" step="0.1" inputmode="decimal" data-custom-credits placeholder="Masalan: 60">
              </label>
            </div>
          </section>

          <section class="bento-card gpa-control-card" aria-labelledby="gpaContractHeading">
            <div class="gpa-card-head">
              <h3 id="gpaContractHeading">2. Kontrakt va o‘tish bali</h3>
            </div>
            <label class="gpa-field">
              <span>Yillik bazaviy (stipendiyasiz) kontrakt (so‘m)</span>
              <input type="number" min="0" max="500000000" step="10000" inputmode="numeric" data-contract-input placeholder="10000000">
            </label>
            <div class="gpa-contract-meta">
              <span class="meta" data-contract-formatted>10 000 000 so‘m</span>
              <button type="button" class="action secondary gpa-sync-btn" data-sync-calc hidden>Kalkulyatordan olish</button>
            </div>
            <div class="gpa-threshold-wrap">
              <span class="gpa-field-title">Minimal o‘tish bali</span>
              <div class="gpa-threshold-group" role="group" aria-label="Minimal o‘tish bali">
                ${PASS_THRESHOLDS.map(val => `<button type="button" class="action secondary" data-threshold="${val}">${val} ball</button>`).join('')}
              </div>
              <p class="meta gpa-scale-note" data-scale-note>Baholash: 90–100 → 5 · 71–89 → 4 · 60–70 → 3 · &lt;60 → 2 (Retake)</p>
            </div>
          </section>
        </div>

        <section class="bento-card gpa-subjects-card" aria-labelledby="gpaSubjectsHeading">
          <div class="gpa-subjects-top">
            <div>
              <h3 id="gpaSubjectsHeading">3. Semestr fanlari ro‘yxati</h3>
              <p class="meta">Har bir fan nomi, krediti va 0–100 oraliqdagi balini kiriting yoki tahrirlang.</p>
            </div>
            <div class="gpa-subjects-tools">
              <button type="button" class="action secondary" data-restore-samples>Namuna fanlar</button>
              <button type="button" class="action secondary" data-clear-subjects>Tozalash</button>
            </div>
          </div>

          <form class="gpa-add-form" data-add-form novalidate>
            <label class="gpa-add-name">
              <span>Yangi fan nomi</span>
              <input type="text" maxlength="80" placeholder="Masalan: Moliya" data-new-name>
            </label>
            <label class="gpa-add-credits">
              <span>Kredit</span>
              <input type="number" min="0.5" max="60" step="0.5" inputmode="decimal" value="6" data-new-credits>
            </label>
            <label class="gpa-add-score">
              <span>Ball (0–100)</span>
              <input type="number" min="0" max="100" step="1" inputmode="numeric" value="75" data-new-score>
            </label>
            <button type="submit" class="action gpa-add-btn">+ Fan qo‘shish</button>
          </form>

          <div class="gpa-subject-list" data-subject-list></div>
          <div class="gpa-empty-state" data-empty-state hidden>
            <p>Hozircha fanlar kiritilmagan. Yuqoridagi forma orqali fan qo‘shing yoki «Namuna fanlar» tugmasini bosing.</p>
          </div>
        </section>
      </div>
    `;

    const els = {
      gpa: root.querySelector('[data-summary="gpa"]'),
      gpaSub: root.querySelector('[data-summary="gpaSub"]'),
      creditPrice: root.querySelector('[data-summary="creditPrice"]'),
      creditPriceSub: root.querySelector('[data-summary="creditPriceSub"]'),
      retakeInfo: root.querySelector('[data-summary="retakeInfo"]'),
      thresholdSub: root.querySelector('[data-summary="thresholdSub"]'),
      retakeTotal: root.querySelector('[data-summary="retakeTotal"]'),
      retakeSub: root.querySelector('[data-summary="retakeSub"]'),
      retakeCard: root.querySelector('[data-summary-card="retake"]'),
      annualBadge: root.querySelector('[data-annual-badge]'),
      modeButtons: [...root.querySelectorAll('[data-credit-mode]')],
      modePanes: [...root.querySelectorAll('[data-mode-pane]')],
      presetSelect: root.querySelector('[data-preset-select]'),
      subjectsCreditExplain: root.querySelector('[data-subjects-credit-explain]'),
      customCredits: root.querySelector('[data-custom-credits]'),
      contractInput: root.querySelector('[data-contract-input]'),
      contractFormatted: root.querySelector('[data-contract-formatted]'),
      syncCalcBtn: root.querySelector('[data-sync-calc]'),
      thresholdButtons: [...root.querySelectorAll('[data-threshold]')],
      scaleNote: root.querySelector('[data-scale-note]'),
      restoreSamplesBtn: root.querySelector('[data-restore-samples]'),
      clearSubjectsBtn: root.querySelector('[data-clear-subjects]'),
      addForm: root.querySelector('[data-add-form]'),
      newName: root.querySelector('[data-new-name]'),
      newCredits: root.querySelector('[data-new-credits]'),
      newScore: root.querySelector('[data-new-score]'),
      subjectList: root.querySelector('[data-subject-list]'),
      emptyState: root.querySelector('[data-empty-state]')
    };

    const rowMap = new Map();

    function updateCalcSyncButton() {
      const calcFee = calcSelection?.row?.fee;
      const hasCalcFee = Number.isFinite(Number(calcFee)) && Number(calcFee) > 0;
      const isDifferent = hasCalcFee && Math.round(Number(calcFee)) !== Math.round(Number(state.contractAmount));
      els.syncCalcBtn.hidden = !isDifferent;
      if (isDifferent) {
        const programme = calcSelection.row.name ? `${calcSelection.row.name}: ` : '';
        els.syncCalcBtn.textContent = `Kalkulyatordan olish (${formatMoney(calcFee)})`;
        els.syncCalcBtn.title = `${programme}${formatMoney(calcFee)}`;
      }
    }

    function updateOutputs() {
      const sim = computeSimulation(state);

      // Summary cards
      els.gpa.textContent = `${sim.gpa.toFixed(2)} / 5.00`;
      els.gpaSub.textContent = `${sim.subjectCount} ta fan · ${formatCredits(sim.totalCredits)} kredit`;

      els.creditPrice.textContent = sim.annualCredits > 0 ? formatMoney(sim.creditPrice) : '—';
      els.creditPriceSub.textContent = sim.annualCredits > 0
        ? `${formatCredits(sim.annualCredits)} kredit/yil asosida`
        : 'Yillik kreditni 0 dan katta kiriting';

      els.retakeInfo.textContent = `${sim.failedCount} ta fan · ${formatCredits(sim.failedCredits)} kredit`;
      els.thresholdSub.textContent = `O‘tish bali: ${sim.passThreshold} ball`;

      els.retakeTotal.textContent = formatMoney(sim.totalRetakeCost);
      const hasRetakeCost = sim.totalRetakeCost > 0 || sim.failedCount > 0;
      els.retakeCard.classList.toggle('is-danger', hasRetakeCost);
      els.retakeCard.classList.toggle('is-ok', !hasRetakeCost);
      els.retakeSub.textContent = sim.failedCount > 0
        ? `${sim.failedCount} ta qarzdor fan uchun to‘lov`
        : 'Barcha fanlardan o‘tilgan';

      // Credit finder indicators
      els.annualBadge.textContent = `${formatCredits(sim.annualCredits)} kredit/yil`;
      els.subjectsCreditExplain.textContent = sim.semesterCredits > 0
        ? `Semestr kreditlari: ${formatCredits(sim.semesterCredits)} × 2 = ${formatCredits(sim.annualCredits)} kredit/yil`
        : 'Semestr fanlari kiritilganda jami kredit avtomatik 2 ga ko‘paytiriladi (hozirda 0 × 2 = 0).';

      // Mode buttons & panes
      for (const btn of els.modeButtons) {
        btn.setAttribute('aria-pressed', String(btn.dataset.creditMode === state.creditMode));
      }
      for (const pane of els.modePanes) {
        pane.hidden = pane.dataset.modePane !== state.creditMode;
      }

      // Passing thresholds & contract readout
      for (const btn of els.thresholdButtons) {
        btn.setAttribute('aria-pressed', String(Number(btn.dataset.threshold) === sim.passThreshold));
      }
      els.scaleNote.textContent = `Baholash: 90–100 → 5 · 71–89 → 4 · ${sim.passThreshold}–70 → 3 · <${sim.passThreshold} → 2 (Retake)`;
      els.contractFormatted.textContent = formatMoney(sim.contractAmount);
      updateCalcSyncButton();

      // Update existing subject rows in place without breaking focus
      els.emptyState.hidden = sim.subjects.length > 0;
      els.clearSubjectsBtn.disabled = sim.subjects.length === 0;

      for (const evaluated of sim.subjects) {
        const refs = rowMap.get(evaluated.id);
        if (!refs) continue;
        refs.row.classList.toggle('is-retake', evaluated.isRetake);
        refs.row.classList.toggle('is-passed', !evaluated.isRetake);
        refs.badge.classList.toggle('is-retake', evaluated.isRetake);
        refs.badge.classList.toggle('is-passed', !evaluated.isRetake);
        refs.badge.textContent = evaluated.isRetake
          ? `Retake: ${formatMoney(evaluated.retakeCost)}`
          : `Baho: ${evaluated.grade}`;
        refs.gradeHint.textContent = evaluated.isRetake
          ? `Baho: 2 · ${formatCredits(evaluated.credits)} kredit`
          : `${evaluated.score} ball · ${formatCredits(evaluated.credits)} kredit`;
      }
    }

    function createSubjectRow(subject) {
      const row = document.createElement('div');
      row.className = 'gpa-subject-row';
      row.dataset.subjectId = subject.id;

      const nameWrap = document.createElement('label');
      nameWrap.className = 'gpa-row-field gpa-row-name';
      const nameLabel = document.createElement('span');
      nameLabel.textContent = 'Fan nomi';
      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.maxLength = 80;
      nameInput.placeholder = 'Fan nomi';
      nameInput.value = subject.name;
      nameWrap.append(nameLabel, nameInput);

      const creditsWrap = document.createElement('label');
      creditsWrap.className = 'gpa-row-field gpa-row-credits';
      const creditsLabel = document.createElement('span');
      creditsLabel.textContent = 'Kredit';
      const creditsInput = document.createElement('input');
      creditsInput.type = 'number';
      creditsInput.min = '0.5';
      creditsInput.max = '60';
      creditsInput.step = '0.5';
      creditsInput.inputMode = 'decimal';
      creditsInput.value = String(subject.credits);
      creditsWrap.append(creditsLabel, creditsInput);

      const scoreWrap = document.createElement('label');
      scoreWrap.className = 'gpa-row-field gpa-row-score';
      const scoreLabel = document.createElement('span');
      scoreLabel.textContent = 'Ball (0–100)';
      const scoreInput = document.createElement('input');
      scoreInput.type = 'number';
      scoreInput.min = '0';
      scoreInput.max = '100';
      scoreInput.step = '1';
      scoreInput.inputMode = 'numeric';
      scoreInput.value = String(subject.score);
      scoreWrap.append(scoreLabel, scoreInput);

      const statusBox = document.createElement('div');
      statusBox.className = 'gpa-row-status';
      const badge = document.createElement('span');
      badge.className = 'gpa-status-badge';
      const gradeHint = document.createElement('span');
      gradeHint.className = 'gpa-row-submeta';
      statusBox.append(badge, gradeHint);

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'action secondary gpa-delete-btn';
      deleteBtn.textContent = 'O‘chirish';
      deleteBtn.setAttribute('aria-label', `${subject.name || 'Fanni'} o‘chirish`);

      nameInput.addEventListener('input', () => {
        subject.name = nameInput.value;
        deleteBtn.setAttribute('aria-label', `${subject.name || 'Fanni'} o‘chirish`);
        persistState(state);
      });

      creditsInput.addEventListener('input', () => {
        const val = Number(creditsInput.value);
        subject.credits = Number.isFinite(val) && val >= 0 ? Math.min(240, val) : 0;
        persistState(state);
        updateOutputs();
      });

      scoreInput.addEventListener('input', () => {
        const raw = scoreInput.value.trim();
        const val = raw === '' ? 0 : Number(raw);
        subject.score = Number.isFinite(val) ? clampScore(val) : 0;
        persistState(state);
        updateOutputs();
      });

      scoreInput.addEventListener('blur', () => {
        const clamped = clampScore(scoreInput.value);
        subject.score = clamped;
        scoreInput.value = String(clamped);
        persistState(state);
        updateOutputs();
      });

      deleteBtn.addEventListener('click', () => {
        state.subjects = state.subjects.filter(item => item.id !== subject.id);
        rowMap.delete(subject.id);
        row.remove();
        persistState(state);
        updateOutputs();
      });

      row.append(nameWrap, creditsWrap, scoreWrap, statusBox, deleteBtn);
      rowMap.set(subject.id, { row, badge, gradeHint, nameInput, creditsInput, scoreInput });
      return row;
    }

    function renderAllSubjects() {
      rowMap.clear();
      els.subjectList.replaceChildren(...state.subjects.map(createSubjectRow));
      updateOutputs();
    }

    function syncStaticControls() {
      els.presetSelect.value = state.presetKey;
      els.customCredits.value = String(state.customCredits);
      els.contractInput.value = String(state.contractAmount);
    }

    // Mode switch handlers
    for (const btn of els.modeButtons) {
      btn.addEventListener('click', () => {
        state.creditMode = btn.dataset.creditMode;
        persistState(state);
        updateOutputs();
      });
    }

    els.presetSelect.addEventListener('change', () => {
      state.presetKey = els.presetSelect.value;
      persistState(state);
      updateOutputs();
    });

    els.customCredits.addEventListener('input', () => {
      const val = Number(els.customCredits.value);
      state.customCredits = Number.isFinite(val) && val > 0 ? Math.min(300, val) : 0;
      persistState(state);
      updateOutputs();
    });

    els.contractInput.addEventListener('input', () => {
      const raw = els.contractInput.value.trim();
      const val = raw === '' ? 0 : Number(raw);
      state.contractAmount = Number.isFinite(val) && val >= 0 ? Math.round(val) : 0;
      state.contractManual = true;
      persistState(state);
      updateOutputs();
    });

    els.syncCalcBtn.addEventListener('click', () => {
      const calcFee = calcSelection?.row?.fee;
      if (!Number.isFinite(Number(calcFee)) || Number(calcFee) <= 0) return;
      state.contractAmount = Math.round(Number(calcFee));
      state.contractManual = false;
      els.contractInput.value = String(state.contractAmount);
      persistState(state);
      updateOutputs();
    });

    for (const btn of els.thresholdButtons) {
      btn.addEventListener('click', () => {
        state.passThreshold = Number(btn.dataset.threshold);
        persistState(state);
        updateOutputs();
      });
    }

    els.addForm.addEventListener('submit', event => {
      event.preventDefault();
      const name = els.newName.value.trim() || `Fan ${state.subjects.length + 1}`;
      const credits = sanitizeCredits(els.newCredits.value) || 6;
      const score = clampScore(els.newScore.value === '' ? 0 : els.newScore.value);
      const subject = { id: makeId(), name, credits, score };
      state.subjects.push(subject);
      const rowEl = createSubjectRow(subject);
      els.subjectList.append(rowEl);
      els.newName.value = '';
      els.newCredits.value = '6';
      els.newScore.value = '75';
      els.newName.focus();
      persistState(state);
      updateOutputs();
    });

    els.restoreSamplesBtn.addEventListener('click', () => {
      state.subjects = DEFAULT_SUBJECTS.map(s => ({ ...s, id: makeId() }));
      persistState(state);
      renderAllSubjects();
    });

    els.clearSubjectsBtn.addEventListener('click', () => {
      state.subjects = [];
      persistState(state);
      renderAllSubjects();
    });

    function handleCalculatorSync(detail) {
      calcSelection = detail || window.TSUEApp?.getSelected?.() || null;
      const calcFee = calcSelection?.row?.fee;
      if (!state.contractManual && Number.isFinite(Number(calcFee)) && Number(calcFee) > 0) {
        state.contractAmount = Math.round(Number(calcFee));
        els.contractInput.value = String(state.contractAmount);
        persistState(state);
      }
      updateOutputs();
    }

    window.addEventListener('tsue:ready', event => handleCalculatorSync(event.detail?.getSelected?.()));
    window.addEventListener('tsue:selection', event => handleCalculatorSync(event.detail));

    window.TSUEGpaRetake = {
      getState() {
        return {
          creditMode: state.creditMode,
          presetKey: state.presetKey,
          customCredits: Number(state.customCredits) > 0 ? Math.min(300, Number(state.customCredits)) : 60,
          contractAmount: Math.max(0, Math.min(500000000, Math.round(Number(state.contractAmount) || 0))),
          contractManual: Boolean(state.contractManual),
          passThreshold: PASS_THRESHOLDS.includes(Number(state.passThreshold)) ? Number(state.passThreshold) : 60,
          subjects: (state.subjects || []).slice(0, 30).map(item => ({
            id: String(item.id || makeId()).slice(0, 64),
            name: String(item.name || '').slice(0, 120),
            credits: sanitizeCredits(item.credits),
            score: clampScore(item.score)
          }))
        };
      },
      applyState(remote) {
        if (!remote || typeof remote !== 'object') return false;
        const creditMode = ['preset', 'subjects', 'custom'].includes(remote.creditMode) ? remote.creditMode : state.creditMode;
        const presetKey = PRESETS.some(p => p.key === remote.presetKey) ? remote.presetKey : state.presetKey;
        const customRaw = Number(remote.customCredits);
        const customCredits = Number.isFinite(customRaw) && customRaw > 0 ? Math.min(300, customRaw) : state.customCredits;
        const contractRaw = Number(remote.contractAmount);
        const contractAmount = Number.isFinite(contractRaw) && contractRaw >= 0 ? Math.min(500000000, Math.round(contractRaw)) : state.contractAmount;
        const contractManual = typeof remote.contractManual === 'boolean' ? remote.contractManual : state.contractManual;
        const passThreshold = PASS_THRESHOLDS.includes(Number(remote.passThreshold)) ? Number(remote.passThreshold) : state.passThreshold;
        const subjects = Array.isArray(remote.subjects)
          ? remote.subjects
              .filter(item => item && typeof item === 'object')
              .slice(0, 30)
              .map(item => ({
                id: typeof item.id === 'string' && item.id ? item.id.slice(0, 64) : makeId(),
                name: typeof item.name === 'string' ? item.name.slice(0, 120) : '',
                credits: sanitizeCredits(item.credits),
                score: clampScore(item.score)
              }))
          : state.subjects;

        state = { creditMode, presetKey, customCredits, contractAmount, contractManual, passThreshold, subjects };
        persistState(state, true);
        syncStaticControls();
        renderAllSubjects();
        return true;
      }
    };

    syncStaticControls();
    renderAllSubjects();
  }

  function boot() {
    const root = document.getElementById('gpaRetakeRoot');
    if (root) initSimulator(root);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
