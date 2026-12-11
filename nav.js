(() => {
  'use strict';

  const RAIL_STORAGE_KEY = 'tsue-rail-collapsed';

  const PRIMARY_ITEMS = [
    { id: 'kalkulyator', label: 'To‘lov-kontrakt', mobileLabel: 'Kontrakt', mobileBar: true, hash: '#kalkulyator', tabs: [
      { hash: '#kalkulyator', label: 'Tezkor hisob' },
      { hash: '#bosqichma-bosqich', label: 'Bosqichma-bosqich tanlash' },
      { hash: '#tolov-kuzatuvchisi', label: 'To‘lov kuzatuvchisi' }
    ] },
    { id: 'grant-prognozi', label: 'Grant prognozi', mobileLabel: 'Grant', mobileBar: true, hash: '#grant-prognozi' },
    { id: 'kredit-modul', label: 'Kredit-modul', mobileLabel: 'Kredit-modul', mobileBar: true, hash: '#kredit-modul-asosiy', tabs: [
      { hash: '#kredit-modul-asosiy', label: 'Kredit-modul' },
      { hash: '#gpa-retake', label: 'GPA va Retake' },
      { hash: '#kredit-modul', label: 'Retake tezkor hisobi' }
    ] },
    { id: 'stipendiya-taqqoslash', label: 'Stipendiya taqqoslash', mobileLabel: 'Stipendiya', mobileBar: true, hash: '#stipendiya-taqqoslash' },
    { id: 'super-kontrakt', label: 'Super-kontrakt', mobileLabel: 'Super-kontrakt', hash: '#super-kontrakt' },
    { id: 'narxlar-jadvali', label: 'Ma’lumotlar va Imtiyozlar', hash: '#narxlar-jadvali', tabs: [
      { hash: '#narxlar-jadvali', label: 'Narxlar jadvali' },
      { hash: '#soliq-imtiyozi', label: '12% soliq imtiyozi' },
      { hash: '#talim-krediti', label: 'Ta’lim krediti' },
      { hash: '#statistika', label: 'Statistika' }
    ] }
  ];

  const SECONDARY_ITEMS = [
    { id: 'shaxsiy-kabinet', label: 'Shaxsiy kabinet', hash: '#shaxsiy-kabinet', badge: 'Tez orada' },
    { id: 'fanlar-va-kreditlar', label: 'Fanlar va kreditlar bazasi', hash: '#fanlar-va-kreditlar', badge: 'Tez orada' },
    { id: 'dars-jadvali', label: 'Dars jadvali', hash: '#dars-jadvali', badge: 'Tez orada' },
    { id: 'kampuslar-xaritasi', label: 'Kampuslar xaritasi', hash: '#kampuslar-xaritasi', badge: 'Tez orada' }
  ];

  const ALL_ITEMS = [...PRIMARY_ITEMS, ...SECONDARY_ITEMS];
  const ROUTES = ALL_ITEMS.flatMap(item =>
    (item.tabs || [{ hash: item.hash, label: item.label }]).map(tab => ({ ...tab, parent: item }))
  );

  const icons = {
    'kalkulyator': 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M2 10h20 M6 15h4',
    'gpa-retake': 'M4 19h16 M4 15l4-4 4 3 6-7 M16 7h2v2',
    'grant-prognozi': 'M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01z',
    'shaxsiy-kabinet': 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    'stipendiya-taqqoslash': 'M12 3v18 M17 7.5a3.5 3.5 0 0 0-3.5-2.5h-3a3 3 0 0 0 0 6h3a3 3 0 0 1 0 6h-3.5A3.5 3.5 0 0 1 6.5 14',
    'super-kontrakt': 'M4 3h11l4 4v6 M4 3v18h8 M15 3v5h5 M14 17h8 M18 13v8',
    'narxlar-jadvali': 'M3 5h18v14H3z M3 10h18 M9 10v9 M15 10v9',
    'tolov-kuzatuvchisi': 'M5 3h14v18l-3-2-4 2-4-2-3 2z M8 8h8 M8 12h6',
    'talim-krediti': 'M2 9l10-6 10 6z M5 11v7 M10 11v7 M15 11v7 M20 11v7 M2 21h20',
    'soliq-imtiyozi': 'M5 19 19 5 M8 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M20 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    'statistika': 'M3 3v18h18 M7 17v-5 M12 17V7 M17 17v-8',
    'bosqichma-bosqich': 'M2 8l10-5 10 5-10 5z M6 11v5q6 5 12 0v-5 M22 8v8',
    'kredit-modul': 'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10',
    'fanlar-va-kreditlar': 'M4 3h7a3 3 0 0 1 3 3v15a4 4 0 0 0-4-2H4z M14 6a3 3 0 0 1 3-3h5v16h-5a4 4 0 0 0-3 2',
    'dars-jadvali': 'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 14h3 M14 14h2 M8 17h3',
    'kampuslar-xaritasi': 'M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'
  };

  function makeIcon(dPath, className = 'rail-icon') {
    const ns = 'http://www.w3.org/2000/svg';
    const glyph = document.createElementNS(ns, 'svg');
    glyph.setAttribute('class', className);
    glyph.setAttribute('viewBox', '0 0 24 24');
    glyph.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', dPath);
    glyph.append(path);
    return glyph;
  }

  function buildNavItem(item, drawer) {
    const node = document.createElement('a');
    node.className = 'section-menu-item';
    node.href = item.hash;
    node.title = item.badge ? `${item.label} (${item.badge})` : item.label;
    node.setAttribute('aria-label', item.badge ? `${item.label} — ${item.badge}` : item.label);
    node.addEventListener('click', () => {
      if (drawer && drawer.open) drawer.close();
    });
    const label = document.createElement('span');
    label.className = 'rail-label';
    label.textContent = item.label;
    node.append(makeIcon(icons[item.id] || icons.kalkulyator), label);
    if (item.badge) {
      const badge = document.createElement('span');
      badge.className = 'rail-badge';
      badge.textContent = item.badge;
      node.append(badge);
    }
    return node;
  }

  const drawer = document.getElementById('sectionDrawer');
  const menuButton = document.getElementById('sectionMenuButton');
  const headerPageTitle = document.getElementById('headerPageTitle');
  const headerThemeBtn = document.getElementById('headerThemeBtn');
  const headerLogoSrc = document.querySelector('.site-header .university-mark')?.src || '';

  // Full-height desktop left sidebar rail (top-0, 100dvh) with TSUE brand & collapse button
  const rail = document.createElement('aside');
  rail.className = 'navigation-rail';
  rail.setAttribute('aria-label', 'Asosiy bo‘limlar');

  const railBrandHeader = document.createElement('div');
  railBrandHeader.className = 'rail-brand-header';

  const railBrandLink = document.createElement('a');
  railBrandLink.className = 'rail-brand-link';
  railBrandLink.href = '#kalkulyator';
  railBrandLink.setAttribute('aria-label', 'Toshkent davlat iqtisodiyot universiteti — Bosh sahifa');

  if (headerLogoSrc) {
    const logoImg = document.createElement('img');
    logoImg.className = 'university-mark rail-brand-mark';
    logoImg.src = headerLogoSrc;
    logoImg.width = 36;
    logoImg.height = 36;
    logoImg.alt = 'TDIU logotipi';
    railBrandLink.append(logoImg);
  }

  const railBrandText = document.createElement('span');
  railBrandText.className = 'rail-brand-title';
  railBrandText.dataset.i18n = 'university';
  railBrandText.textContent = 'Toshkent davlat iqtisodiyot universiteti';
  railBrandLink.append(railBrandText);

  const collapseBtn = document.createElement('button');
  collapseBtn.type = 'button';
  collapseBtn.id = 'railCollapseBtn';
  collapseBtn.className = 'rail-collapse-btn';
  const collapseText = document.createElement('span');
  collapseText.className = 'rail-collapse-text';
  collapseText.textContent = 'Yig‘ish';
  collapseBtn.append(makeIcon('M15 6l-6 6 6 6', 'rail-icon rail-collapse-icon'), collapseText);

  function setRailCollapsed(collapsed) {
    document.body.dataset.rail = collapsed ? 'collapsed' : 'expanded';
    collapseBtn.setAttribute('aria-expanded', String(!collapsed));
    collapseBtn.setAttribute('aria-label', collapsed ? 'Yon menyuni kengaytirish' : 'Yon menyuni yig‘ish');
    collapseBtn.title = collapsed ? 'Menyuni kengaytirish' : 'Menyuni yig‘ish';
    try { localStorage.setItem(RAIL_STORAGE_KEY, collapsed ? '1' : '0'); } catch {}
  }

  let initialCollapsed = false;
  try { initialCollapsed = localStorage.getItem(RAIL_STORAGE_KEY) === '1'; } catch {}
  setRailCollapsed(initialCollapsed);

  collapseBtn.addEventListener('click', () => {
    setRailCollapsed(document.body.dataset.rail !== 'collapsed');
  });

  railBrandHeader.append(railBrandLink, collapseBtn);

  const primaryTitle = document.createElement('div');
  primaryTitle.className = 'rail-section-title';
  primaryTitle.textContent = 'Asosiy bo‘limlar';

  const primaryNav = document.createElement('nav');
  primaryNav.className = 'rail-group';
  primaryNav.setAttribute('aria-label', 'Asosiy bo‘limlar');
  primaryNav.dataset.sectionMenu = '';
  for (const item of PRIMARY_ITEMS) primaryNav.append(buildNavItem(item, drawer));

  const secondaryTitle = document.createElement('div');
  secondaryTitle.className = 'rail-section-title rail-section-secondary';
  secondaryTitle.textContent = 'Rejadagi bo‘limlar';

  const secondaryNav = document.createElement('nav');
  secondaryNav.className = 'rail-group';
  secondaryNav.setAttribute('aria-label', 'Rejadagi bo‘limlar');
  secondaryNav.dataset.sectionMenu = '';
  for (const item of SECONDARY_ITEMS) secondaryNav.append(buildNavItem(item, drawer));

  function buildAdminContact() {
    const existing = document.getElementById('reportLink');
    const link = document.createElement('a');
    link.className = 'admin-contact-card';
    link.href = existing.href;
    link.target = existing.target;
    link.rel = existing.rel;

    const badge = document.createElement('span');
    badge.className = 'admin-contact-icon';
    badge.append(makeIcon('M4 4h16v12H9l-5 4z M8 9h8 M8 12h5'));
    const copy = document.createElement('span');
    copy.className = 'admin-contact-copy';
    const title = document.createElement('strong');
    const subtitle = document.createElement('span');
    copy.append(title, subtitle);
    link.append(badge, copy);

    const translations = {
      uz: ['Adminga murojaat', 'Taklif yoki savolingiz bo‘lsa, bemalol yozing'],
      ru: ['Написать администратору', 'Если есть предложения или вопросы, смело пишите'],
      en: ['Contact admin', 'Feel free to reach out with suggestions or questions']
    };
    function syncLanguage() {
      const [heading, description] = translations[document.documentElement.lang] || translations.uz;
      title.textContent = heading;
      subtitle.textContent = description;
      link.title = heading;
      link.setAttribute('aria-label', heading);
    }
    syncLanguage();
    new MutationObserver(syncLanguage).observe(document.documentElement, {
      attributes: true, attributeFilter: ['lang']
    });
    return link;
  }

  function buildRailInstallButton() {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'railInstallBtn';
    btn.className = 'section-menu-item';
    btn.style.width = '100%';
    btn.style.background = 'transparent';
    btn.style.cursor = 'pointer';
    btn.style.textAlign = 'left';
    const label = document.createElement('span');
    label.className = 'rail-label';
    btn.append(makeIcon('M12 3v12 M7 10l5 5 5-5 M5 19h14'), label);
    const labels = {
      uz: 'Ilovani o‘rnatish',
      ru: 'Установить приложение',
      en: 'Install app'
    };
    function syncLang() {
      const text = labels[document.documentElement.lang] || labels.uz;
      label.textContent = text;
      btn.title = text;
      btn.setAttribute('aria-label', text);
    }
    syncLang();
    new MutationObserver(syncLang).observe(document.documentElement, {
      attributes: true, attributeFilter: ['lang']
    });
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (isStandalone) btn.hidden = true;
    btn.addEventListener('click', () => {
      if (typeof window.TSUETriggerInstall === 'function') window.TSUETriggerInstall();
    });
    return btn;
  }

  function buildRailApkLink() {
    const link = document.createElement('a');
    link.id = 'railApkLink';
    link.className = 'section-menu-item';
    link.href = 'https://github.com/hojiakbaryusupoff-coder/tsue-kontrakt/releases/latest/download/Student-Accountant.apk';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('download', 'Student-Accountant.apk');
    const label = document.createElement('span');
    label.className = 'rail-label';
    link.append(makeIcon('M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M12 18h.01 M9 9l3 3 3-3 M12 6v6'), label);
    const labels = {
      uz: 'Android (.apk) yuklab olish',
      ru: 'Скачать Android (.apk)',
      en: 'Download Android (.apk)'
    };
    function syncLang() {
      const text = labels[document.documentElement.lang] || labels.uz;
      label.textContent = text;
      link.title = text;
      link.setAttribute('aria-label', text);
    }
    syncLang();
    new MutationObserver(syncLang).observe(document.documentElement, {
      attributes: true, attributeFilter: ['lang']
    });
    return link;
  }

  rail.append(railBrandHeader, primaryTitle, primaryNav, secondaryTitle, secondaryNav, buildRailInstallButton(), buildRailApkLink(), buildAdminContact());
  drawer.before(rail);

  // Mobile slide-over drawer navigation (includes Super-kontrakt and Tez orada items)
  const drawerMenu = drawer.querySelector('[data-section-menu]');
  if (drawerMenu) {
    const pTitle = document.createElement('span');
    pTitle.className = 'drawer-sub-label';
    pTitle.textContent = 'Asosiy bo‘limlar';
    drawerMenu.append(pTitle);
    for (const item of PRIMARY_ITEMS) {
      drawerMenu.append(buildNavItem(item, drawer));
    }
    const sTitle = document.createElement('span');
    sTitle.className = 'drawer-sub-label drawer-sub-spaced';
    sTitle.textContent = 'Rejadagi bo‘limlar';
    drawerMenu.append(sTitle);
    for (const item of SECONDARY_ITEMS) {
      drawerMenu.append(buildNavItem(item, drawer));
    }
  }

  drawer.querySelector('.section-drawer-inner').append(buildAdminContact());

  // Mobile bottom navigation bar: strictly 5 items (Kontrakt, Grant, Kredit-modul, Stipendiya, Menyu)
  const mobileBar = document.createElement('nav');
  mobileBar.className = 'mobile-bottom-nav';
  mobileBar.setAttribute('aria-label', 'Mobil navigatsiya');
  mobileBar.dataset.sectionMenu = '';
  for (const item of PRIMARY_ITEMS.filter(entry => entry.mobileBar)) {
    const link = document.createElement('a');
    link.className = 'section-menu-item mobile-nav-item';
    link.href = item.hash;
    link.setAttribute('aria-label', item.label);
    const label = document.createElement('span');
    label.className = 'mobile-nav-label';
    label.textContent = item.mobileLabel;
    link.append(makeIcon(icons[item.id] || icons.kalkulyator), label);
    mobileBar.append(link);
  }
  const moreBtn = document.createElement('button');
  moreBtn.type = 'button';
  moreBtn.className = 'section-menu-item mobile-nav-item mobile-more-btn';
  moreBtn.setAttribute('aria-label', 'Barcha bo‘limlar menyusi');
  const moreLabel = document.createElement('span');
  moreLabel.className = 'mobile-nav-label';
  moreLabel.textContent = 'Menyu';
  moreBtn.append(makeIcon('M4 7h16 M4 12h16 M4 17h16'), moreLabel);
  moreBtn.addEventListener('click', () => openDrawer());
  mobileBar.append(moreBtn);
  document.body.append(mobileBar);

  // Live floating, draggable & dismissible AI Yordamchi assistant widget
  const AI_POS_KEY = 'tsue-ai-widget-pos-v1';
  const AI_MINIMIZED_KEY = 'tsue-ai-widget-min-v1';
  const AI_HISTORY_KEY = 'tsue-ai-chat-history-v1';

  const QUICK_QUESTIONS = [
    {
      label: 'Retake narxi qanday hisoblanadi?',
      answer(ctx) {
        const credits = ctx?.form && String(ctx.form).toLowerCase().includes('sirtqi') ? 48
          : (ctx?.form && String(ctx.form).toLowerCase().includes('kechki') ? 48 : 60);
        const fmtSum = val => new Intl.NumberFormat('uz-UZ').format(Math.round(val)) + ' so‘m';
        let extra = '';
        if (ctx?.annualBaseFee) {
          const perCredit = ctx.annualBaseFee / credits;
          extra = `\n\nSizning tanlovingiz (${ctx.group || ctx.program || 'joriy tarif'}) bo‘yicha:\n• Yillik bazaviy kontrakt: ${fmtSum(ctx.annualBaseFee)}\n• 1 kredit narxi (~${credits} kredit/yil): ${fmtSum(perCredit)}\n• Masalan, 6 kreditlik fan retake: ${fmtSum(perCredit * 6)}`;
        }
        return `Retake (qayta o‘qish) narxi quyidagi formula bilan hisoblanadi:\n1 kredit narxi = Yillik bazaviy kontrakt / Yillik kreditlar soni\nRetake summasi = 1 kredit narxi × Fan krediti\n\nOdatda kunduzgi ta’limda yillik kredit 60 ta, sirtqi va 5 yillik kechki ta’limda 48 ta bo‘ladi.${extra}`;
      }
    },
    {
      label: 'To‘lov muddatlari qachon?',
      answer() {
        return 'TDIU shartnoma to‘lovlari 4 ta bosqichda amalga oshiriladi:\n• 25% — 15-noyabrgacha\n• 50% — 31-dekabrgacha\n• 75% — 1-martgacha\n• 100% — 1-maygacha\n\nIzoh: Bu umumiy reja bo‘lib, shaxsiy shartnomangizdagi sanalar ustuvor hisoblanadi.';
      }
    },
    {
      label: 'Stipendiya qancha?',
      answer() {
        return 'Hozirgi stipendiya miqdorlari:\n• Bazaviy stipendiya: oyiga 609 584 so‘m (12 oyda 7 315 008 so‘m)\n• A’lo stipendiya (+20%): oyiga 731 501 so‘m\n\n"Stipendiya taqqoslash" bo‘limida stipendiyali va stipendiyasiz kontrakt farqini batafsil ko‘rishingiz mumkin.';
      }
    },
    {
      label: 'GPA 5 necha ball?',
      answer() {
        return 'Kredit-modul tizimidagi baholash mezonlari:\n• 90–100 ball — 5 (A’lo)\n• 71–89 ball — 4 (Yaxshi)\n• 60–70 ball — 3 (Qoniqarli)\n• 60 balldan past — Retake (qarzdorlik)\n\n"Kredit-modul (GPA va Retake)" bo‘limida fanlaringiz ballini kiritib umumiy GPA ni hisoblashingiz mumkin.';
      }
    }
  ];

  function collectAppContext() {
    const app = window.TSUEApp;
    const sel = app && typeof app.getSelected === 'function' ? app.getSelected() : null;
    const row = sel?.row || null;
    const ctx = {
      section: document.body.dataset.section || 'kalkulyator'
    };
    const groupInput = document.getElementById('group')?.value?.trim();
    if (sel?.group || groupInput) ctx.group = sel?.group || groupInput;
    if (row?.name) ctx.program = row.name;
    const degreeVal = row?.degree || document.getElementById('degree')?.value;
    const formVal = row?.form || document.getElementById('form')?.value;
    const courseVal = row?.course || document.getElementById('course')?.value;
    if (degreeVal) ctx.degree = String(degreeVal);
    if (formVal) ctx.form = String(formVal);
    if (courseVal) ctx.course = String(courseVal);
    if (row?.fee) {
      const discountEl = document.getElementById('discount');
      const discounted = Boolean(discountEl?.checked);
      ctx.discounted = discounted;
      ctx.annualBaseFee = discounted ? Math.round(row.fee * 0.7) : Math.round(row.fee);
    }
    if (sel?.total) ctx.annualTotalFee = Math.round(sel.total);
    return ctx;
  }

  function loadStoredPosition() {
    try {
      const raw = localStorage.getItem(AI_POS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Number.isFinite(parsed?.left) && Number.isFinite(parsed?.top)) {
        return { left: parsed.left, top: parsed.top };
      }
    } catch {}
    return null;
  }

  function loadHistory() {
    try {
      const raw = sessionStorage.getItem(AI_HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed
          .filter(m => m && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim())
          .slice(-6);
      }
    } catch {}
    return [];
  }

  function saveHistory(items) {
    try {
      sessionStorage.setItem(AI_HISTORY_KEY, JSON.stringify(items.slice(-6)));
    } catch {}
  }

  const floatingWrap = document.createElement('div');
  floatingWrap.className = 'floating-ai-wrap';

  const pillWrap = document.createElement('div');
  pillWrap.className = 'floating-ai-pill-wrap';

  const floatingBtn = document.createElement('button');
  floatingBtn.type = 'button';
  floatingBtn.id = 'floatingAiBtn';
  floatingBtn.className = 'floating-ai-btn';
  floatingBtn.setAttribute('aria-expanded', 'false');
  floatingBtn.setAttribute('aria-controls', 'floatingAiCard');
  floatingBtn.setAttribute('aria-label', 'AI Yordamchi chatini ochish');

  const btnIcon = makeIcon('M12 3l1.8 4.6L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.9L12 3z M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z', 'floating-ai-icon');
  const btnText = document.createElement('span');
  btnText.className = 'floating-ai-label';
  btnText.textContent = 'AI Yordamchi';
  const btnPulse = document.createElement('span');
  btnPulse.className = 'floating-ai-live-dot';
  btnPulse.setAttribute('aria-hidden', 'true');
  floatingBtn.append(btnIcon, btnText, btnPulse);

  const dismissBtn = document.createElement('button');
  dismissBtn.type = 'button';
  dismissBtn.id = 'floatingAiDismiss';
  dismissBtn.className = 'floating-ai-dismiss';
  dismissBtn.setAttribute('aria-label', 'AI tugmasini chetga yashirish');
  dismissBtn.title = 'Yashirish';
  dismissBtn.textContent = '×';

  pillWrap.append(floatingBtn, dismissBtn);

  // Minimized right-edge restore tab
  const edgeTab = document.createElement('button');
  edgeTab.type = 'button';
  edgeTab.id = 'floatingAiEdgeTab';
  edgeTab.className = 'floating-ai-edge-tab';
  edgeTab.setAttribute('aria-label', 'AI Yordamchini qayta ochish');
  edgeTab.title = 'AI Yordamchi';
  edgeTab.hidden = true;
  const edgeIcon = makeIcon('M12 3l1.8 4.6L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.9L12 3z', 'floating-ai-edge-icon');
  const edgeLabel = document.createElement('span');
  edgeLabel.textContent = 'AI';
  edgeTab.append(edgeIcon, edgeLabel);

  // Glassmorphic chat popover
  const floatingCard = document.createElement('div');
  floatingCard.id = 'floatingAiCard';
  floatingCard.className = 'floating-ai-card';
  floatingCard.setAttribute('role', 'dialog');
  floatingCard.setAttribute('aria-label', 'AI Yordamchi suhbati');
  floatingCard.hidden = true;

  const cardHead = document.createElement('div');
  cardHead.className = 'floating-ai-card-head';

  const cardTitleWrap = document.createElement('div');
  cardTitleWrap.className = 'floating-ai-head-brand';
  const headIcon = makeIcon('M12 3l1.8 4.6L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.9L12 3z M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z', 'floating-ai-head-icon');
  const headTextGroup = document.createElement('div');
  headTextGroup.className = 'floating-ai-head-titles';
  const headTitle = document.createElement('strong');
  headTitle.textContent = 'AI Yordamchi';
  const headSub = document.createElement('span');
  headSub.textContent = 'TDIU virtual maslahatchi';
  headTextGroup.append(headTitle, headSub);
  cardTitleWrap.append(headIcon, headTextGroup);

  const headActions = document.createElement('div');
  headActions.className = 'floating-ai-head-actions';
  const clearChatBtn = document.createElement('button');
  clearChatBtn.type = 'button';
  clearChatBtn.className = 'floating-ai-clear';
  clearChatBtn.setAttribute('aria-label', 'Suhbatni tozalash');
  clearChatBtn.title = 'Tozalash';
  clearChatBtn.textContent = 'Tozalash';
  const cardClose = document.createElement('button');
  cardClose.type = 'button';
  cardClose.className = 'floating-ai-close';
  cardClose.setAttribute('aria-label', 'Suhbat oynasini yopish');
  cardClose.textContent = '×';
  headActions.append(clearChatBtn, cardClose);
  cardHead.append(cardTitleWrap, headActions);

  const chipsWrap = document.createElement('div');
  chipsWrap.className = 'floating-ai-chips';
  chipsWrap.setAttribute('aria-label', 'Tezkor savollar');

  const messagesBox = document.createElement('div');
  messagesBox.className = 'floating-ai-messages';
  messagesBox.setAttribute('aria-live', 'polite');

  const form = document.createElement('form');
  form.className = 'floating-ai-form';
  const inputWrap = document.createElement('div');
  inputWrap.className = 'floating-ai-input-wrap';
  const chatInput = document.createElement('input');
  chatInput.type = 'text';
  chatInput.id = 'floatingAiInput';
  chatInput.className = 'floating-ai-input';
  chatInput.maxLength = 300;
  chatInput.placeholder = 'Savolingizni yozing...';
  chatInput.autocomplete = 'off';
  chatInput.setAttribute('aria-label', 'AI Yordamchiga savol yozish');

  const sendBtn = document.createElement('button');
  sendBtn.type = 'submit';
  sendBtn.className = 'floating-ai-send';
  sendBtn.setAttribute('aria-label', 'Yuborish');
  sendBtn.append(makeIcon('M22 2L11 13 M22 2l-7 20-4-9-9-4 20-7z', 'floating-ai-send-icon'));

  const charHint = document.createElement('div');
  charHint.className = 'floating-ai-char-hint';
  charHint.hidden = true;

  inputWrap.append(chatInput, sendBtn);
  form.append(inputWrap, charHint);
  floatingCard.append(cardHead, chipsWrap, messagesBox, form);

  let chatHistory = loadHistory();
  let isSending = false;

  function renderMessages() {
    messagesBox.replaceChildren();
    if (!chatHistory.length) {
      const welcome = document.createElement('div');
      welcome.className = 'floating-ai-msg is-model is-welcome';
      welcome.textContent = 'Assalomu alaykum! Men TDIU To‘lov-kontrakt, stipendiya va kredit-modul bo‘yicha virtual maslahatchiman. Savolingizni yozing yoki yuqoridagi tezkor tugmalardan birini tanlang.';
      messagesBox.append(welcome);
    } else {
      for (const item of chatHistory) {
        const bubble = document.createElement('div');
        bubble.className = `floating-ai-msg ${item.role === 'user' ? 'is-user' : 'is-model'}`;
        bubble.textContent = item.text;
        messagesBox.append(bubble);
      }
    }
    if (isSending) {
      const typing = document.createElement('div');
      typing.className = 'floating-ai-msg is-model floating-ai-typing';
      typing.setAttribute('aria-label', 'Javob yozilmoqda');
      for (let i = 0; i < 3; i++) {
        const dot = document.createElement('span');
        dot.className = 'floating-ai-typing-dot';
        typing.append(dot);
      }
      messagesBox.append(typing);
    }
    clearChatBtn.hidden = chatHistory.length === 0;
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  function pushChatMessage(role, text) {
    chatHistory.push({ role, text: String(text || '').trim() });
    if (chatHistory.length > 6) {
      chatHistory = chatHistory.slice(-6);
    }
    saveHistory(chatHistory);
    renderMessages();
  }

  for (const chip of QUICK_QUESTIONS) {
    const chipBtn = document.createElement('button');
    chipBtn.type = 'button';
    chipBtn.className = 'floating-ai-chip';
    chipBtn.textContent = chip.label;
    chipBtn.addEventListener('click', () => {
      if (isSending) return;
      const ctx = collectAppContext();
      pushChatMessage('user', chip.label);
      pushChatMessage('model', chip.answer(ctx));
    });
    chipsWrap.append(chipBtn);
  }

  renderMessages();

  function positionAiPopover() {
    if (floatingCard.hidden) return;
    const btnRect = pillWrap.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 10;

    floatingCard.style.maxHeight = `${Math.max(240, vh - margin * 2)}px`;
    const cardW = Math.min(352, vw - margin * 2);
    floatingCard.style.width = `${cardW}px`;
    const cardRect = floatingCard.getBoundingClientRect();
    const cardH = Math.min(cardRect.height || 430, vh - margin * 2);

    const spaceAbove = btnRect.top - margin;
    const spaceBelow = vh - btnRect.bottom - margin;
    let top;
    if (spaceAbove >= cardH + 10 || spaceAbove >= spaceBelow) {
      top = Math.max(margin, btnRect.top - cardH - 10);
    } else {
      top = Math.min(vh - cardH - margin, btnRect.bottom + 10);
    }

    let left = btnRect.right - cardW;
    if (left < margin) left = margin;
    if (left + cardW > vw - margin) left = vw - cardW - margin;

    floatingCard.style.left = `${Math.round(left)}px`;
    floatingCard.style.top = `${Math.round(top)}px`;
  }

  function applyClampedPosition(left, top, save = false) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = pillWrap.getBoundingClientRect();
    const width = rect.width || 168;
    const height = rect.height || 46;
    const minTop = 8;
    const maxTop = Math.max(minTop, vh - height - 8);
    const minLeft = 8;
    const maxLeft = Math.max(minLeft, vw - width - 8);

    const clampedLeft = Math.round(Math.min(maxLeft, Math.max(minLeft, left)));
    const clampedTop = Math.round(Math.min(maxTop, Math.max(minTop, top)));

    floatingWrap.style.left = `${clampedLeft}px`;
    floatingWrap.style.top = `${clampedTop}px`;
    floatingWrap.style.right = 'auto';
    floatingWrap.style.bottom = 'auto';
    floatingWrap.dataset.positioned = '1';

    if (save) {
      try {
        localStorage.setItem(AI_POS_KEY, JSON.stringify({ left: clampedLeft, top: clampedTop }));
      } catch {}
    }
    positionAiPopover();
  }

  function setFloatingAiOpen(open) {
    floatingCard.hidden = !open;
    floatingBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      renderMessages();
      requestAnimationFrame(() => {
        positionAiPopover();
        chatInput.focus();
      });
    }
  }

  function setMinimized(minimized) {
    if (minimized) {
      setFloatingAiOpen(false);
    }
    floatingWrap.hidden = minimized;
    edgeTab.hidden = !minimized;
    try {
      localStorage.setItem(AI_MINIMIZED_KEY, minimized ? '1' : '0');
    } catch {}
    if (!minimized) {
      requestAnimationFrame(() => {
        const saved = loadStoredPosition();
        if (saved) applyClampedPosition(saved.left, saved.top, false);
      });
    }
  }

  // Draggable pointer support (mouse + touch) on pillWrap
  let dragState = null;
  let suppressClickUntil = 0;

  pillWrap.addEventListener('pointerdown', event => {
    if (event.target.closest('.floating-ai-dismiss')) return;
    if (event.button && event.button !== 0) return;
    const rect = pillWrap.getBoundingClientRect();
    dragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originLeft: rect.left,
      originTop: rect.top,
      moved: false
    };
  });

  window.addEventListener('pointermove', event => {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    const dx = event.clientX - dragState.startX;
    const dy = event.clientY - dragState.startY;
    if (!dragState.moved && Math.hypot(dx, dy) > 6) {
      dragState.moved = true;
      pillWrap.dataset.dragging = '1';
      try {
        pillWrap.setPointerCapture(dragState.pointerId);
      } catch {}
    }
    if (dragState.moved) {
      applyClampedPosition(dragState.originLeft + dx, dragState.originTop + dy, false);
    }
  });

  function finishDrag(event) {
    if (!dragState || (event.pointerId !== undefined && event.pointerId !== dragState.pointerId)) return;
    const wasMoved = dragState.moved;
    const pid = dragState.pointerId;
    dragState = null;
    delete pillWrap.dataset.dragging;
    try {
      if (pillWrap.hasPointerCapture(pid)) pillWrap.releasePointerCapture(pid);
    } catch {}
    if (wasMoved) {
      suppressClickUntil = Date.now() + 260;
      const rect = pillWrap.getBoundingClientRect();
      applyClampedPosition(rect.left, rect.top, true);
    }
  }

  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);

  floatingBtn.addEventListener('click', event => {
    event.stopPropagation();
    if (Date.now() < suppressClickUntil) return;
    setFloatingAiOpen(floatingCard.hidden);
  });

  dismissBtn.addEventListener('click', event => {
    event.stopPropagation();
    setMinimized(true);
    edgeTab.focus();
  });

  edgeTab.addEventListener('click', () => {
    setMinimized(false);
    floatingBtn.focus();
  });

  clearChatBtn.addEventListener('click', () => {
    chatHistory = [];
    saveHistory(chatHistory);
    renderMessages();
    chatInput.focus();
  });

  cardClose.addEventListener('click', () => {
    setFloatingAiOpen(false);
    floatingBtn.focus();
  });

  chatInput.addEventListener('input', () => {
    const len = chatInput.value.length;
    if (len >= 220) {
      charHint.hidden = false;
      charHint.textContent = `${len}/300`;
    } else {
      charHint.hidden = true;
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (isSending) return;
    const message = chatInput.value.trim();
    if (!message) return;

    const historyToSend = chatHistory.slice(-6);
    chatInput.value = '';
    charHint.hidden = true;
    isSending = true;
    sendBtn.disabled = true;
    pushChatMessage('user', message);

    try {
      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          history: historyToSend,
          appContext: collectAppContext()
        })
      });
      const data = await response.json().catch(() => ({}));
      isSending = false;
      sendBtn.disabled = false;

      if (!response.ok || !data?.reply) {
        const fallback = data?.message || 'Hozir javob olishning imkoni bo‘lmadi. Tezkor savollar tugmalaridan foydalanishingiz yoki birozdan so‘ng qayta urinib ko‘rishingiz mumkin.';
        pushChatMessage('model', fallback);
      } else {
        pushChatMessage('model', data.reply);
      }
    } catch {
      isSending = false;
      sendBtn.disabled = false;
      pushChatMessage('model', 'Internet aloqasi yoki server bilan qisqa uzilish yuz berdi. Birozdan so‘ng qayta urinib ko‘ring.');
    }
  });

  document.addEventListener('click', event => {
    if (!floatingCard.hidden && !floatingWrap.contains(event.target) && !floatingCard.contains(event.target)) {
      setFloatingAiOpen(false);
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !floatingCard.hidden) {
      setFloatingAiOpen(false);
      floatingBtn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (floatingWrap.dataset.positioned === '1' && !floatingWrap.hidden) {
      const rect = pillWrap.getBoundingClientRect();
      applyClampedPosition(rect.left, rect.top, false);
    } else if (!floatingCard.hidden) {
      positionAiPopover();
    }
  });

  floatingWrap.append(pillWrap);
  document.body.append(floatingWrap, floatingCard, edgeTab);

  // Restore saved position & minimized state
  const savedPos = loadStoredPosition();
  if (savedPos) {
    requestAnimationFrame(() => applyClampedPosition(savedPos.left, savedPos.top, false));
  }
  let initialMinimized = false;
  try {
    initialMinimized = localStorage.getItem(AI_MINIMIZED_KEY) === '1';
  } catch {}
  if (initialMinimized) {
    setMinimized(true);
  }

  function syncThemeControls() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    if (headerThemeBtn) {
      headerThemeBtn.textContent = isDark ? '☀' : '☾';
      headerThemeBtn.setAttribute('aria-label', isDark ? 'Yorug‘ rejim' : 'Qorong‘i rejim');
      headerThemeBtn.title = isDark ? 'Yorug‘ rejim' : 'Qorong‘i rejim';
      headerThemeBtn.setAttribute('aria-pressed', String(isDark));
    }
    const themeBtn = drawer.querySelector('[data-drawer-theme]');
    if (themeBtn) {
      themeBtn.textContent = isDark ? '☀ Yorug‘ rejim' : '☾ Qorong‘i rejim';
    }
  }

  function syncDrawerQuickActions() {
    syncThemeControls();
    const winterBtn = drawer.querySelector('[data-drawer-winter]');
    const realWinter = document.getElementById('winterToggle');
    if (winterBtn && realWinter) {
      winterBtn.setAttribute('aria-pressed', realWinter.getAttribute('aria-pressed') || 'false');
    }
  }

  if (headerThemeBtn) {
    headerThemeBtn.addEventListener('click', () => {
      document.getElementById('theme')?.click();
      syncThemeControls();
    });
    new MutationObserver(syncThemeControls).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    syncThemeControls();
  }

  function openDrawer() {
    if (!drawer || drawer.open) return;
    syncDrawerQuickActions();
    drawer.showModal();
    menuButton?.setAttribute('aria-expanded', 'true');
  }

  drawer.querySelector('[data-drawer-install]')?.addEventListener('click', async () => {
    if (typeof window.TSUETriggerInstall === 'function') {
      const msg = await window.TSUETriggerInstall();
      if (!msg) drawer.close();
    }
  });
  drawer.querySelector('[data-drawer-faq]')?.addEventListener('click', () => {
    drawer.close();
    document.getElementById('faqOpenButton')?.click();
  });
  drawer.querySelector('[data-drawer-theme]')?.addEventListener('click', () => {
    document.getElementById('theme')?.click();
    syncDrawerQuickActions();
  });
  drawer.querySelector('[data-drawer-winter]')?.addEventListener('click', () => {
    document.getElementById('winterToggle')?.click();
    syncDrawerQuickActions();
  });

  const pillNav = document.createElement('nav');
  pillNav.className = 'section-pill-nav';
  pillNav.setAttribute('aria-label', 'Ichki bo‘limlar');
  pillNav.hidden = true;
  document.querySelector('main').prepend(pillNav);

  let currentHash;
  function updateRoute(announce = false) {
    const activeItem = ROUTES.find(item => item.hash === location.hash) || ROUTES[0];
    const hash = activeItem.hash;
    const parent = activeItem.parent;
    if (headerPageTitle) headerPageTitle.textContent = parent.label;
    if (hash === currentHash && location.hash !== '#paymentDetails') return;
    currentHash = hash;
    document.body.dataset.section = hash.slice(1);
    for (const view of document.querySelectorAll('[data-section-view]')) {
      view.hidden = view.dataset.sectionView !== hash.slice(1);
    }
    for (const link of document.querySelectorAll('[data-section-menu] a')) {
      if (link.getAttribute('href') === parent.hash) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    pillNav.replaceChildren();
    pillNav.hidden = !parent.tabs;
    for (const tab of parent.tabs || []) {
      const link = document.createElement('a');
      link.href = tab.hash;
      link.textContent = tab.label;
      if (tab.hash === hash) link.setAttribute('aria-current', 'page');
      pillNav.append(link);
    }
    if (location.hash === '#paymentDetails') {
      requestAnimationFrame(() => document.getElementById('paymentDetails')?.scrollIntoView());
    } else if (announce) {
      const heading = document.getElementById('section-' + hash.slice(1))?.querySelector('h2');
      heading?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  if (menuButton) {
    menuButton.addEventListener('click', () => openDrawer());
  }
  document.getElementById('sectionMenuClose')?.addEventListener('click', () => drawer.close());
  drawer.addEventListener('close', () => menuButton?.setAttribute('aria-expanded', 'false'));
  drawer.addEventListener('click', event => {
    if (event.target === drawer) drawer.close();
  });
  window.addEventListener('hashchange', () => updateRoute(true));
  window.addEventListener('popstate', () => updateRoute(true));

  const group = document.getElementById('group');
  if (group) {
    const search = document.createElement('div');
    search.className = 'primary-group-search';
    const label = group.labels[0];
    label.before(search);
    for (const element of [label, group, ...['groupHint', 'groupSuggestions', 'groupStatus', 'lastSelection'].map(id => document.getElementById(id))]) {
      if (element) search.append(element);
    }
  }

  updateRoute();
})();
