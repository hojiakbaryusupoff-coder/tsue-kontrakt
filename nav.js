(() => {
  'use strict';

  const RAIL_STORAGE_KEY = 'tsue-rail-collapsed';

  const PRIMARY_ITEMS = [
    { id: 'kalkulyator', label: 'To‘lov-kontrakt', mobileLabel: 'Kontrakt', mobileBar: true, hash: '#kalkulyator', status: 'active' },
    { id: 'gpa-retake', label: 'Kredit-modul (GPA va Retake)', mobileLabel: 'Kredit-modul', mobileBar: true, hash: '#gpa-retake', status: 'active' },
    { id: 'stipendiya-taqqoslash', label: 'Stipendiya taqqoslash', mobileLabel: 'Stipendiya', mobileBar: true, hash: '#stipendiya-taqqoslash', status: 'active' },
    { id: 'super-kontrakt', label: 'Super-kontrakt', mobileBar: false, hash: '#super-kontrakt', status: 'active' },
    { id: 'narxlar-jadvali', label: 'Kontrakt narxlari jadvali', mobileLabel: 'Narxlar', mobileBar: true, hash: '#narxlar-jadvali', status: 'active' }
  ];

  const SECONDARY_ITEMS = [
    { id: 'tolov-kuzatuvchisi', label: 'To‘lov kuzatuvchisi', hash: '#tolov-kuzatuvchisi', status: 'active' },
    { id: 'talim-krediti', label: 'Ta’lim krediti', hash: '#talim-krediti', status: 'active' },
    { id: 'soliq-imtiyozi', label: '12% soliq imtiyozi', hash: '#soliq-imtiyozi', status: 'active' },
    { id: 'statistika', label: 'Statistika', hash: '#statistika', status: 'active' },
    { id: 'bosqichma-bosqich', label: 'Bosqichma-bosqich tanlash', hash: '#bosqichma-bosqich', status: 'active' },
    { id: 'kredit-modul', label: 'Retake tezkor hisobi', hash: '#kredit-modul', status: 'active' },
    { id: 'kampuslar-xaritasi', label: 'Kampuslar xaritasi', hash: '#kampuslar-xaritasi', badge: 'Tez orada', status: 'active' }
  ];

  const ALL_ITEMS = [...PRIMARY_ITEMS, ...SECONDARY_ITEMS];

  const icons = {
    'kalkulyator': 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M2 10h20 M6 15h4',
    'gpa-retake': 'M4 19h16 M4 15l4-4 4 3 6-7 M16 7h2v2',
    'stipendiya-taqqoslash': 'M12 3v18 M17 7.5a3.5 3.5 0 0 0-3.5-2.5h-3a3 3 0 0 0 0 6h3a3 3 0 0 1 0 6h-3.5A3.5 3.5 0 0 1 6.5 14',
    'super-kontrakt': 'M4 3h11l4 4v6 M4 3v18h8 M15 3v5h5 M14 17h8 M18 13v8',
    'narxlar-jadvali': 'M3 5h18v14H3z M3 10h18 M9 10v9 M15 10v9',
    'tolov-kuzatuvchisi': 'M5 3h14v18l-3-2-4 2-4-2-3 2z M8 8h8 M8 12h6',
    'talim-krediti': 'M2 9l10-6 10 6z M5 11v7 M10 11v7 M15 11v7 M20 11v7 M2 21h20',
    'soliq-imtiyozi': 'M5 19 19 5 M8 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M20 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    'statistika': 'M3 3v18h18 M7 17v-5 M12 17V7 M17 17v-8',
    'bosqichma-bosqich': 'M2 8l10-5 10 5-10 5z M6 11v5q6 5 12 0v-5 M22 8v8',
    'kredit-modul': 'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10',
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
  secondaryTitle.textContent = 'Qo‘shimcha bo‘limlar';

  const secondaryNav = document.createElement('nav');
  secondaryNav.className = 'rail-group';
  secondaryNav.setAttribute('aria-label', 'Qo‘shimcha bo‘limlar');
  secondaryNav.dataset.sectionMenu = '';
  for (const item of SECONDARY_ITEMS) secondaryNav.append(buildNavItem(item, drawer));

  rail.append(railBrandHeader, primaryTitle, primaryNav, secondaryTitle, secondaryNav);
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
    sTitle.textContent = 'Qo‘shimcha bo‘limlar';
    drawerMenu.append(sTitle);
    for (const item of SECONDARY_ITEMS) {
      drawerMenu.append(buildNavItem(item, drawer));
    }
  }

  // Mobile bottom navigation bar: strictly 5 items (Kontrakt, Kredit-modul, Stipendiya, Narxlar, Menyu)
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

  // Floating bottom-right AI Yordamchi button + glassmorphic preview card (visible across all pages)
  const floatingWrap = document.createElement('div');
  floatingWrap.className = 'floating-ai-wrap';

  const floatingCard = document.createElement('div');
  floatingCard.id = 'floatingAiCard';
  floatingCard.className = 'floating-ai-card';
  floatingCard.setAttribute('role', 'dialog');
  floatingCard.setAttribute('aria-label', 'AI Yordamchi haqida');
  floatingCard.hidden = true;

  const cardHead = document.createElement('div');
  cardHead.className = 'floating-ai-card-head';
  const cardBadge = document.createElement('span');
  cardBadge.className = 'floating-ai-card-badge';
  cardBadge.textContent = 'Tez orada';
  const cardClose = document.createElement('button');
  cardClose.type = 'button';
  cardClose.className = 'floating-ai-close';
  cardClose.setAttribute('aria-label', 'Yopish');
  cardClose.textContent = '×';
  cardHead.append(cardBadge, cardClose);

  const cardBody = document.createElement('p');
  cardBody.className = 'floating-ai-card-text';
  cardBody.textContent = 'AI Yordamchi tez orada ishga tushadi: kredit-modul, kontrakt va kampus bo‘yicha tezkor savol-javoblar';
  floatingCard.append(cardHead, cardBody);

  const floatingBtn = document.createElement('button');
  floatingBtn.type = 'button';
  floatingBtn.id = 'floatingAiBtn';
  floatingBtn.className = 'floating-ai-btn';
  floatingBtn.setAttribute('aria-expanded', 'false');
  floatingBtn.setAttribute('aria-controls', 'floatingAiCard');
  floatingBtn.setAttribute('aria-label', 'AI Yordamchi — Tez orada');

  const btnIcon = makeIcon('M12 3l1.8 4.6L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.9L12 3z M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z', 'floating-ai-icon');
  const btnText = document.createElement('span');
  btnText.className = 'floating-ai-label';
  btnText.textContent = 'AI Yordamchi';
  const btnTag = document.createElement('span');
  btnTag.className = 'floating-ai-tag';
  btnTag.textContent = 'Tez orada';
  floatingBtn.append(btnIcon, btnText, btnTag);

  function setFloatingAiOpen(open) {
    floatingCard.hidden = !open;
    floatingBtn.setAttribute('aria-expanded', String(open));
  }

  floatingBtn.addEventListener('click', event => {
    event.stopPropagation();
    setFloatingAiOpen(floatingCard.hidden);
  });
  cardClose.addEventListener('click', () => {
    setFloatingAiOpen(false);
    floatingBtn.focus();
  });
  document.addEventListener('click', event => {
    if (!floatingCard.hidden && !floatingWrap.contains(event.target)) {
      setFloatingAiOpen(false);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !floatingCard.hidden) {
      setFloatingAiOpen(false);
      floatingBtn.focus();
    }
  });

  floatingWrap.append(floatingCard, floatingBtn);
  document.body.append(floatingWrap);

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

  let currentHash;
  function updateRoute(announce = false) {
    const matched = ALL_ITEMS.find(item => item.status === 'active' && item.hash === location.hash);
    const activeItem = matched || PRIMARY_ITEMS[0];
    const hash = activeItem.hash;
    if (headerPageTitle) {
      headerPageTitle.textContent = activeItem.label;
    }
    if (hash === currentHash) return;
    currentHash = hash;
    document.body.dataset.section = hash.slice(1);
    for (const view of document.querySelectorAll('[data-section-view]')) {
      view.hidden = view.dataset.sectionView !== hash.slice(1);
    }
    for (const link of document.querySelectorAll('[data-section-menu] a')) {
      if (link.getAttribute('href') === hash) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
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
