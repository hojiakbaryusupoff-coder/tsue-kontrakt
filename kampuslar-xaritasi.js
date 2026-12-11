(() => {
  'use strict';

  const BUILDINGS = [
    {
      id: 'b1',
      code: '1-korpus',
      title: '1-o‘quv binosi (Asosiy bino)',
      category: 'oquv',
      badge: '1',
      sub: 'Biznes boshqaruvi fakulteti, Rektorat va asosiy kirish',
      metro: 'O‘zbekiston metrosidan ~3 daqiqa piyoda',
      address: 'Islom Karimov ko‘chasi, 49',
      coords: '41.3086,69.2532',
      shape: 'rect',
      x: 382, y: 122, w: 92, h: 242, rx: 8,
      lx: 428, ly: 245
    },
    {
      id: 'lib',
      code: 'Kutubxona',
      title: 'Axborot-resurs markazi (Kutubxona)',
      category: 'kutubxona',
      badge: 'K',
      sub: 'O‘quv zallari, elektron kutubxona va adabiyotlar fondi',
      metro: 'O‘zbekiston metrosidan ~3 daqiqa piyoda',
      address: '1-korpus o‘ng qanoti, Islom Karimov ko‘chasi, 49',
      coords: '41.3085,69.2539',
      shape: 'rect',
      x: 478, y: 142, w: 68, h: 120, rx: 8,
      lx: 512, ly: 204
    },
    {
      id: 'b2',
      code: '2-korpus',
      title: '2-o‘quv binosi',
      category: 'oquv',
      badge: '2',
      sub: 'TDIU Qabul komissiyasi va o‘quv auditoriyalari',
      metro: 'O‘zbekiston metrosidan ~5 daqiqa piyoda',
      address: 'TDIU Asosiy kampus, 2-bino',
      coords: '41.3068,69.2538',
      shape: 'poly',
      points: '462,568 585,468 625,516 502,616',
      lx: 544, ly: 542
    },
    {
      id: 'b3',
      code: '3-korpus',
      title: '3-o‘quv binosi',
      category: 'oquv',
      badge: '3',
      sub: 'TDIU huzuridagi pedagog kadrlarni qayta tayyorlash va malaka oshirish markazi',
      metro: 'O‘zbekiston metrosidan ~6 daqiqa piyoda',
      address: 'TDIU Asosiy kampus, 3-bino',
      coords: '41.3059,69.2525',
      shape: 'rect',
      x: 235, y: 690, w: 128, h: 52, rx: 7,
      lx: 299, ly: 718
    },
    {
      id: 'b4',
      code: '4-korpus',
      title: '4-o‘quv binosi',
      category: 'oquv',
      badge: '4',
      sub: 'Raqamli iqtisodiyot fakulteti hamda Korporativ boshqaruv yo‘nalishlari',
      metro: 'O‘zbekiston metrosidan ~6 daqiqa piyoda',
      address: 'TDIU Asosiy kampus, 4-bino',
      coords: '41.3062,69.2518',
      shape: 'rect',
      x: 164, y: 562, w: 64, h: 174, rx: 7,
      lx: 196, ly: 650
    },
    {
      id: 'b5',
      code: '5-korpus',
      title: '5-o‘quv binosi',
      category: 'oquv',
      badge: '5',
      sub: 'Sport maydonchasi yonidagi o‘quv korpusi',
      metro: 'O‘zbekiston metrosidan ~6 daqiqa piyoda',
      address: 'TDIU Asosiy kampus, 5-bino',
      coords: '41.3069,69.2518',
      shape: 'rect',
      x: 130, y: 500, w: 194, h: 46, rx: 7,
      lx: 227, ly: 525
    },
    {
      id: 'b7',
      code: '7-korpus',
      title: '7-o‘quv binosi (49k7)',
      category: 'oquv',
      badge: '7',
      sub: 'Turizm fakulteti va o‘quv auditoriyalari',
      metro: 'O‘zbekiston metrosidan ~5 daqiqa piyoda',
      address: 'TDIU Asosiy kampus, 49k7',
      coords: '41.3071,69.2527',
      shape: 'rect',
      x: 328, y: 454, w: 66, h: 136, rx: 7,
      lx: 361, ly: 524
    },
    {
      id: 'd7',
      code: '7-yotoqxona',
      title: '7-son talabalar turar joyi (49/1)',
      category: 'yotoqxona',
      badge: 'Y7',
      sub: 'Talabalar yotoqxonasi (49/1-uy)',
      metro: 'O‘zbekiston metrosidan ~5 daqiqa piyoda',
      address: 'Islom Karimov ko‘chasi, 49/1',
      coords: '41.3074,69.2551',
      shape: 'poly',
      points: '614,382 652,350 756,476 718,508',
      lx: 685, ly: 430
    },
    {
      id: 'd2',
      code: '2-yotoqxona',
      title: '2-son talabalar turar joyi (49)',
      category: 'yotoqxona',
      badge: 'Y2',
      sub: 'Talabalar yotoqxonasi (49-uy, Humo Arena tomoni)',
      metro: 'O‘zbekiston metrosidan ~6 daqiqa piyoda',
      address: 'Islom Karimov ko‘chasi, 49',
      coords: '41.3065,69.2549',
      shape: 'poly',
      points: '618,622 694,554 726,590 650,658',
      lx: 672, ly: 606
    }
  ];


  const BLD_I18N = {
    ru: {
      b1: { code: '1-корпус', title: '1-й учебный корпус (Главный)', sub: 'Факультет бизнес-управления, Ректорат и главный вход', metro: '~3 мин пешком от м. Узбекистан', addr: 'ул. Ислама Каримова, 49' },
      lib: { code: 'Библиотека', title: 'Информационно-ресурсный центр', sub: 'Читальные залы, электронная библиотека и книжный фонд', metro: '~3 мин пешком от м. Узбекистан', addr: 'Правое крыло 1-корпуса' },
      b2: { code: '2-корпус', title: '2-й учебный корпус', sub: 'Приёмная комиссия ТГЭУ и учебные аудитории', metro: '~5 мин пешком от м. Узбекистан', addr: 'Главный кампус, корпус 2' },
      b3: { code: '3-корпус', title: '3-й учебный корпус', sub: 'Центр переподготовки и повышения квалификации при ТГЭУ', metro: '~6 мин пешком от м. Узбекистан', addr: 'Главный кампус, корпус 3' },
      b4: { code: '4-корпус', title: '4-й учебный корпус', sub: 'Факультет цифровой экономики и корпоративного управления', metro: '~6 мин пешком от м. Узбекистан', addr: 'Главный кампус, корпус 4' },
      b5: { code: '5-корпус', title: '5-й учебный корпус', sub: 'Учебный корпус рядом со спортивной площадкой', metro: '~6 мин пешком от м. Узбекистан', addr: 'Главный кампус, корпус 5' },
      b7: { code: '7-корпус', title: '7-й учебный корпус (49к7)', sub: 'Факультет туризма и учебные аудитории', metro: '~5 мин пешком от м. Узбекистан', addr: 'Главный кампус, 49к7' },
      d7: { code: 'Общежитие 7', title: 'Студенческое общежитие №7 (49/1)', sub: 'Общежитие для студентов (дом 49/1)', metro: '~5 мин пешком от м. Узбекистан', addr: 'ул. Ислама Каримова, 49/1' },
      d2: { code: 'Общежитие 2', title: 'Студенческое общежитие №2 (49)', sub: 'Общежитие для студентов (со стороны Humo Arena)', metro: '~6 мин пешком от м. Узбекистан', addr: 'ул. Ислама Каримова, 49' }
    },
    en: {
      b1: { code: 'Bldg 1', title: 'Academic Building 1 (Main)', sub: 'Faculty of Business Management, Rectorate & Main Entrance', metro: '~3 min walk from Uzbekistan metro', addr: '49 Islom Karimov St.' },
      lib: { code: 'Library', title: 'Information Resource Center (Library)', sub: 'Reading halls, digital library & book collection', metro: '~3 min walk from Uzbekistan metro', addr: 'Building 1, right wing' },
      b2: { code: 'Bldg 2', title: 'Academic Building 2', sub: 'TSUE Admissions Committee & lecture halls', metro: '~5 min walk from Uzbekistan metro', addr: 'Main Campus, Building 2' },
      b3: { code: 'Bldg 3', title: 'Academic Building 3', sub: 'Center for Retraining & Advanced Training under TSUE', metro: '~6 min walk from Uzbekistan metro', addr: 'Main Campus, Building 3' },
      b4: { code: 'Bldg 4', title: 'Academic Building 4', sub: 'Faculty of Digital Economy & Corporate Governance', metro: '~6 min walk from Uzbekistan metro', addr: 'Main Campus, Building 4' },
      b5: { code: 'Bldg 5', title: 'Academic Building 5', sub: 'Academic building next to the sports field', metro: '~6 min walk from Uzbekistan metro', addr: 'Main Campus, Building 5' },
      b7: { code: 'Bldg 7', title: 'Academic Building 7 (49k7)', sub: 'Faculty of Tourism & lecture halls', metro: '~5 min walk from Uzbekistan metro', addr: 'Main Campus, 49k7' },
      d7: { code: 'Dorm 7', title: 'Student Dormitory #7 (49/1)', sub: 'Student residence hall (49/1)', metro: '~5 min walk from Uzbekistan metro', addr: '49/1 Islom Karimov St.' },
      d2: { code: 'Dorm 2', title: 'Student Dormitory #2 (49)', sub: 'Student residence hall (near Humo Arena)', metro: '~6 min walk from Uzbekistan metro', addr: '49 Islom Karimov St.' }
    },
    kaa: {
      b1: { code: '1-korpus', title: '1-oqıw imaratı (Tiykarǵı)', sub: 'Biznes basqarıw fakulteti, Rektorat hám tiykarǵı kiriw', metro: 'Ózbekstan metrosınan ~3 min piyada', addr: 'Islom Karimov kóshesi, 49' },
      lib: { code: 'Kitapxana', title: 'Málimleme-resurs orayı (Kitapxana)', sub: 'Oqıw zalları, elektron kitapxana hám ádebiyatlar fondı', metro: 'Ózbekstan metrosınan ~3 min piyada', addr: '1-korpus oń qanatı' },
      b2: { code: '2-korpus', title: '2-oqıw imaratı', sub: 'TMIU Qabıllaw komissiyası hám auditoriyalar', metro: 'Ózbekstan metrosınan ~5 min piyada', addr: 'Tiykarǵı kampus, 2-imarat' },
      b3: { code: '3-korpus', title: '3-oqıw imaratı', sub: 'Pedagog kadrlardı qayta tayarlaw hám qánigeligin arttırıw orayı', metro: 'Ózbekstan metrosınan ~6 min piyada', addr: 'Tiykarǵı kampus, 3-imarat' },
      b4: { code: '4-korpus', title: '4-oqıw imaratı', sub: 'Sanlı ekonomika fakulteti hám Korporativ basqarıw', metro: 'Ózbekstan metrosınan ~6 min piyada', addr: 'Tiykarǵı kampus, 4-imarat' },
      b5: { code: '5-korpus', title: '5-oqıw imaratı', sub: 'Sport maydanshası qasındaǵı oqıw korpusı', metro: 'Ózbekstan metrosınan ~6 min piyada', addr: 'Tiykarǵı kampus, 5-imarat' },
      b7: { code: '7-korpus', title: '7-oqıw imaratı (49k7)', sub: 'Turizm fakulteti hám auditoriyalar', metro: 'Ózbekstan metrosınan ~5 min piyada', addr: 'Tiykarǵı kampus, 49k7' },
      d7: { code: '7-jataqxana', title: '7-sanlı studentler jataqxanası (49/1)', sub: 'Studentler turaq jayı (49/1-úy)', metro: 'Ózbekstan metrosınan ~5 min piyada', addr: 'Islom Karimov kóshesi, 49/1' },
      d2: { code: '2-jataqxana', title: '2-sanlı studentler jataqxanası (49)', sub: 'Studentler turaq jayı (Humo Arena tárepi)', metro: 'Ózbekstan metrosınan ~6 min piyada', addr: 'Islom Karimov kóshesi, 49' }
    }
  };
  function bLoc(b) {
    const lang = document.documentElement.lang || 'uz';
    const ov = BLD_I18N[lang]?.[b.id];
    return ov ? { ...b, code: ov.code, title: ov.title, sub: ov.sub, metro: ov.metro, address: ov.addr } : b;
  }

  const CATEGORIES = [
    { id: 'all', label: 'Barchasi (9)' },
    { id: 'oquv', label: 'O‘quv binolari (6)' },
    { id: 'kutubxona', label: 'Kutubxona (1)' },
    { id: 'yotoqxona', label: 'Yotoqxonalar (2)' }
  ];


  const KM_I18N = {
    uz: {
      campus: 'Asosiy kampus · Islom Karimov ko‘chasi, 49',
      moreCampuses: 'Qolgan kampuslar keyingi bosqichda qo‘shiladi',
      searchPh: 'Bino, fakultet yoki yotoqxona qidirish (masalan: Turizm, 4-korpus, Kutubxona)',
      cats: { all: 'Barchasi (9)', oquv: 'O‘quv binolari (6)', kutubxona: 'Kutubxona (1)', yotoqxona: 'Yotoqxonalar (2)' },
      legOquv: 'O‘quv binolari (1, 2, 3, 4, 5, 7)',
      legLib: 'Kutubxona',
      legDorm: 'Yotoqxonalar (2, 7)',
      addr: 'Manzil:',
      metro: 'Metro:',
      yandex: 'Yandex Maps’da ochish',
      gmaps: 'Google Maps’da ochish'
    },
    ru: {
      campus: 'Главный кампус · ул. Ислама Каримова, 49',
      moreCampuses: 'Остальные кампусы будут добавлены на следующем этапе',
      searchPh: 'Поиск корпуса, факультета или общежития (напр.: Туризм, 4-корпус)',
      cats: { all: 'Все (9)', oquv: 'Учебные корпуса (6)', kutubxona: 'Библиотека (1)', yotoqxona: 'Общежития (2)' },
      legOquv: 'Учебные корпуса (1, 2, 3, 4, 5, 7)',
      legLib: 'Библиотека',
      legDorm: 'Общежития (2, 7)',
      addr: 'Адрес:',
      metro: 'Метро:',
      yandex: 'Открыть в Яндекс.Картах',
      gmaps: 'Открыть в Google Maps'
    },
    kaa: {
      campus: 'Tiykarǵı kampus · Islom Karimov kóshesi, 49',
      moreCampuses: 'Qalǵan kampuslar keyingi basqıshta qosıladı',
      searchPh: 'Imarat, fakultet yamasa jataqxana izlew (mısalı: Turizm, 4-korpus, Kitapxana)',
      cats: { all: 'Bárshe (9)', oquv: 'Oqıw imaratları (6)', kutubxona: 'Kitapxana (1)', yotoqxona: 'Jataqxanalar (2)' },
      legOquv: 'Oqıw imaratları (1, 2, 3, 4, 5, 7)',
      legLib: 'Kitapxana',
      legDorm: 'Jataqxanalar (2, 7)',
      addr: 'Mánzil:',
      metro: 'Metro:',
      yandex: 'Yandex Maps’ta ashıw',
      gmaps: 'Google Maps’ta ashıw'
    },
    en: {
      campus: 'Main Campus · 49 Islom Karimov St.',
      moreCampuses: 'Other campuses will be added in the next phase',
      searchPh: 'Search building, faculty, or dorm (e.g., Tourism, Building 4, Library)',
      cats: { all: 'All (9)', oquv: 'Academic buildings (6)', kutubxona: 'Library (1)', yotoqxona: 'Dorms (2)' },
      legOquv: 'Academic buildings (1, 2, 3, 4, 5, 7)',
      legLib: 'Library',
      legDorm: 'Dormitories (2, 7)',
      addr: 'Address:',
      metro: 'Metro:',
      yandex: 'Open in Yandex Maps',
      gmaps: 'Open in Google Maps'
    }
  };
  const kmT = () => KM_I18N[document.documentElement.lang || 'uz'] || KM_I18N.uz;

  let selectedId = 'b1';
  let activeCategory = 'all';
  let searchQuery = '';

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function injectStyles() {
    if (document.getElementById('kampusMapStyles')) return;
    const style = document.createElement('style');
    style.id = 'kampusMapStyles';
    style.textContent = `
      .km-shell { display: grid; gap: 16px; }
      .km-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .km-campus-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        border-radius: 999px;
        font-size: 12.5px;
        font-weight: 700;
        background: rgba(37,99,235,0.14);
        color: #1D4ED8;
      }
      [data-theme="dark"] .km-campus-pill { background: rgba(96,165,250,0.18); color: #93C5FD; }
      .km-controls {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
      }
      .km-search {
        flex: 1 1 200px;
        min-height: 38px;
        padding: 7px 12px;
        border-radius: 10px;
        border: 1px solid var(--line);
        background: var(--field, rgba(255,255,255,0.8));
        color: var(--ink);
        font: inherit;
        font-size: 13.5px;
      }
      [data-theme="dark"] .km-search { background: rgba(15,23,42,0.75); }
      .km-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
      .km-tab {
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid var(--line);
        background: var(--field, rgba(255,255,255,0.65));
        color: var(--ink);
        font: inherit;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .km-tab.active {
        background: var(--blue-primary, #1D4ED8);
        border-color: var(--blue-primary, #1D4ED8);
        color: #fff;
      }
      .km-layout {
        display: grid;
        grid-template-columns: minmax(0, 1.45fr) minmax(260px, 1fr);
        gap: 14px;
        align-items: start;
      }
      @media (max-width: 860px) {
        .km-layout { grid-template-columns: 1fr; }
      }
      .km-map-wrap {
        position: relative;
        border-radius: 16px;
        border: 1px solid var(--line);
        overflow: hidden;
        background: #EEF2F6;
      }
      [data-theme="dark"] .km-map-wrap { background: #0F172A; }
      .km-svg {
        display: block;
        width: 100%;
        height: auto;
        user-select: none;
      }
      .km-bld { cursor: pointer; transition: transform .15s ease, filter .15s ease; }
      .km-bld:hover { filter: brightness(1.06); }
      .km-bld-shape {
        stroke-width: 2.5;
        transition: fill .15s ease, stroke .15s ease;
      }
      .km-bld.dimmed { opacity: 0.3; }
      .km-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        padding: 9px 12px;
        border-top: 1px solid var(--line);
        background: var(--glass, rgba(255,255,255,0.78));
        font-size: 12px;
        font-weight: 600;
        color: var(--quiet);
      }
      [data-theme="dark"] .km-legend { background: rgba(15,23,42,0.82); }
      .km-dot {
        display: inline-block;
        width: 10px;
        height: 10px;
        border-radius: 3px;
        margin-right: 5px;
        vertical-align: middle;
      }
      .km-side { display: grid; gap: 12px; }
      .km-detail {
        padding: 14px 16px;
        border-radius: 14px;
        border: 1px solid var(--line);
        background: var(--field, rgba(255,255,255,0.7));
        display: grid;
        gap: 8px;
      }
      [data-theme="dark"] .km-detail { background: rgba(255,255,255,0.04); }
      .km-detail-head { display: flex; align-items: center; gap: 10px; }
      .km-detail-badge {
        min-width: 36px;
        height: 36px;
        padding: 0 8px;
        border-radius: 10px;
        display: grid;
        place-items: center;
        font-weight: 800;
        font-size: 14px;
        color: #fff;
        background: var(--blue-primary, #1D4ED8);
      }
      .km-detail h3 { margin: 0; font-size: 16px; }
      .km-detail p { margin: 0; font-size: 13.5px; color: var(--quiet); line-height: 1.45; }
      .km-meta { font-size: 12.5px; color: var(--muted); display: grid; gap: 3px; }
      .km-list { display: grid; gap: 6px; max-height: 320px; overflow-y: auto; }
      .km-item-btn {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        text-align: left;
        padding: 9px 11px;
        border-radius: 11px;
        border: 1px solid var(--line);
        background: var(--field, rgba(255,255,255,0.58));
        color: var(--ink);
        font: inherit;
        cursor: pointer;
      }
      [data-theme="dark"] .km-item-btn { background: rgba(255,255,255,0.03); }
      .km-item-btn.active {
        border-color: var(--blue-primary, #1D4ED8);
        background: rgba(37,99,235,0.12);
      }
      .km-item-badge {
        min-width: 30px;
        height: 30px;
        border-radius: 8px;
        display: grid;
        place-items: center;
        font-size: 12px;
        font-weight: 800;
        color: #fff;
        flex-shrink: 0;
      }
      .km-item-txt { min-width: 0; }
      .km-item-txt strong { display: block; font-size: 13.5px; }
      .km-item-txt small { display: block; font-size: 11.5px; color: var(--quiet); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    `;
    document.head.appendChild(style);
  }

  function catColor(cat) {
    if (cat === 'kutubxona') return '#D97706';
    if (cat === 'yotoqxona') return '#059669';
    return '#1D4ED8';
  }

  function renderMap() {
    const root = document.getElementById('kampuslarMapRoot');
    if (!root) return;
    injectStyles();

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const bgLand = isDark ? '#111827' : '#F3F4F6';
    const bgCampus = isDark ? '#172536' : '#E7F3E8';
    const roadColor = isDark ? '#334155' : '#CBD5E1';
    const roadLine = isDark ? '#475569' : '#FFFFFF';
    const otherBld = isDark ? '#1E293B' : '#E2E8F0';
    const pathColor = isDark ? '#334155' : '#FFFFFF';
    const labelColor = isDark ? '#CBD5E1' : '#475569';

    const q = searchQuery.trim().toLowerCase();
    const filtered = BUILDINGS.filter(b => {
      const catOk = activeCategory === 'all' || b.category === activeCategory;
      const qOk = !q || `${b.code} ${b.title} ${b.sub}`.toLowerCase().includes(q);
      return catOk && qOk;
    });
    const visibleIds = new Set(filtered.map(b => b.id));
    const active = bLoc(BUILDINGS.find(b => b.id === selectedId) || filtered[0] || BUILDINGS[0]);

    const buildingsSvg = BUILDINGS.map(rawB => {
      const b = bLoc(rawB);
      const isSel = b.id === active.id;
      const isDim = !visibleIds.has(b.id);
      const baseColor = catColor(b.category);
      const fill = isSel ? baseColor : (isDark ? '#1E3A5F' : '#DBEAFE');
      const fillAlt = isSel ? baseColor : (b.category === 'kutubxona' ? (isDark ? '#452A11' : '#FEF3C7') : b.category === 'yotoqxona' ? (isDark ? '#0D3B2E' : '#D1FAE5') : fill);
      const stroke = isSel ? '#FACC15' : baseColor;
      const textFill = isSel ? '#FFFFFF' : (isDark ? '#F8FAFC' : '#0F172A');

      const geom = b.shape === 'rect'
        ? `<rect class="km-bld-shape" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${b.rx}" fill="${fillAlt}" stroke="${stroke}"/>`
        : `<polygon class="km-bld-shape" points="${b.points}" fill="${fillAlt}" stroke="${stroke}" stroke-linejoin="round"/>`;

      return `
        <g class="km-bld ${isDim ? 'dimmed' : ''}" data-bld-id="${b.id}" tabindex="0" role="button" aria-label="${esc(b.title)}">
          ${geom}
          <circle cx="${b.lx}" cy="${b.ly}" r="16" fill="${isSel ? '#0F172A' : baseColor}" stroke="#FFFFFF" stroke-width="2"/>
          <text x="${b.lx}" y="${b.ly + 5}" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">${esc(b.badge)}</text>
          <text x="${b.lx}" y="${b.ly + 29}" text-anchor="middle" fill="${textFill}" font-size="11.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">${esc(b.code)}</text>
        </g>
      `;
    }).join('');

    const yandexUrl = `https://yandex.uz/maps/?pt=${active.coords.split(',').reverse().join(',')}&z=17&l=map`;
    const gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(active.coords)}`;

    root.innerHTML = `
      <div class="km-shell">
        <div class="km-top">
          <span class="km-campus-pill">${kmT().campus}</span>
          <span style="font-size:12.5px;color:var(--muted)">${kmT().moreCampuses}</span>
        </div>

        <div class="km-controls">
          <input class="km-search" id="kmSearchInput" type="search" value="${esc(searchQuery)}" placeholder="${kmT().searchPh}">
          <div class="km-tabs">
            ${CATEGORIES.map(c => `<button type="button" class="km-tab ${activeCategory === c.id ? 'active' : ''}" data-cat="${c.id}">${esc(kmT().cats[c.id] || c.label)}</button>`).join('')}
          </div>
        </div>

        <div class="km-layout">
          <div class="km-map-wrap">
            <svg class="km-svg" viewBox="0 0 960 800" role="img" aria-label="TDIU Asosiy kampus xaritasi">
              <rect width="960" height="800" fill="${bgLand}"/>

              <!-- Campus green perimeter matching Yandex Maps -->
              <path d="M 358,92 L 560,92 L 560,365 L 642,350 L 780,492 L 732,645 L 555,758 L 95,765 L 95,412 L 358,395 Z"
                fill="${bgCampus}" stroke="${isDark ? '#3B82F6' : '#1E293B'}" stroke-width="2.5" stroke-dasharray="7 5" opacity="0.95"/>

              <!-- Football / sports field near 5-korpus -->
              <rect x="135" y="422" width="155" height="62" rx="6" fill="${isDark ? '#14532D' : '#BBF7D0'}" stroke="${isDark ? '#22C55E' : '#4ADE80'}" stroke-width="1.5"/>
              <text x="212" y="457" text-anchor="middle" fill="${isDark ? '#86EFAC' : '#166534'}" font-size="11" font-weight="700">${{uz:'Sport maydoni',ru:'Спортплощадка',en:'Sports field',kaa:'Sport maydanı'}[document.documentElement.lang||'uz']||'Sport maydoni'}</text>

              <!-- Internal campus walkways -->
              <path d="M 428,365 L 428,675 M 200,548 L 580,548 M 360,590 L 360,720 M 430,365 L 560,485"
                fill="none" stroke="${pathColor}" stroke-width="6" stroke-linecap="round" opacity="0.85"/>

              <!-- Neighboring buildings for orientation -->
              <rect x="242" y="215" width="95" height="92" rx="6" fill="${otherBld}"/>
              <text x="290" y="265" text-anchor="middle" fill="${labelColor}" font-size="10.5" font-weight="600">${{uz:'Shahar hokimligi',ru:'Хокимият города',en:'City Hall',kaa:'Qala hákimligi'}[document.documentElement.lang||'uz']||'Shahar hokimligi'}</text>
              <rect x="572" y="215" width="145" height="90" rx="6" fill="${otherBld}"/>
              <text x="644" y="262" text-anchor="middle" fill="${labelColor}" font-size="10.5" font-weight="600">${{uz:'Davlat bojxona qo‘mitasi',ru:'Таможенный комитет',en:'Customs Committee',kaa:'Mámleketlik bajıxana komiteti'}[document.documentElement.lang||'uz']||'Davlat bojxona qo‘mitasi'}</text>
              <ellipse cx="835" cy="675" rx="95" ry="110" fill="${otherBld}" stroke="${isDark ? '#334155' : '#CBD5E1'}" stroke-width="2"/>
              <text x="835" y="678" text-anchor="middle" fill="${labelColor}" font-size="12" font-weight="700">Humo Arena</text>

              <!-- Main streets -->
              <rect x="0" y="26" width="960" height="52" fill="${roadColor}"/>
              <line x1="0" y1="52" x2="960" y2="52" stroke="${roadLine}" stroke-width="2" stroke-dasharray="10 8"/>
              <text x="390" y="47" text-anchor="middle" fill="${isDark ? '#E2E8F0' : '#334155'}" font-size="12" font-weight="800" letter-spacing="1.5">ISLOM KARIMOV KO‘CHASI</text>

              <rect x="908" y="26" width="52" height="774" fill="${roadColor}"/>
              <text x="934" y="340" text-anchor="middle" fill="${isDark ? '#E2E8F0' : '#334155'}" font-size="11.5" font-weight="800" transform="rotate(-90 934 340)">AFROSIYOB KO‘CHASI</text>

              <!-- Metro Uzbekistan badge -->
              <circle cx="886" cy="112" r="15" fill="#2563EB" stroke="#FFFFFF" stroke-width="2"/>
              <text x="886" y="117" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="800">M</text>
              <text x="840" y="142" text-anchor="middle" fill="${labelColor}" font-size="11" font-weight="700">${{uz:'O‘zbekiston bekati',ru:'ст. Узбекистан',en:'Uzbekistan station',kaa:'Ózbekstan bándirgisi'}[document.documentElement.lang||'uz']||'O‘zbekiston bekati'}</text>

              <!-- Clickable TSUE buildings -->
              ${buildingsSvg}
            </svg>
            <div class="km-legend">
              <span><i class="km-dot" style="background:#1D4ED8"></i>${kmT().legOquv}</span>
              <span><i class="km-dot" style="background:#D97706"></i>${kmT().legLib}</span>
              <span><i class="km-dot" style="background:#059669"></i>${kmT().legDorm}</span>
            </div>
          </div>

          <div class="km-side">
            <div class="km-detail">
              <div class="km-detail-head">
                <div class="km-detail-badge" style="background:${catColor(active.category)}">${esc(active.badge)}</div>
                <div>
                  <h3>${esc(active.title)}</h3>
                </div>
              </div>
              <p>${esc(active.sub)}</p>
              <div class="km-meta">
                <span><b>${kmT().addr}</b> ${esc(active.address)}</span>
                <span><b>${kmT().metro}</b> ${esc(active.metro)}</span>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px">
                <a class="action" href="${esc(yandexUrl)}" target="_blank" rel="noopener noreferrer" style="min-height:36px;padding:6px 12px;font-size:12.5px">${kmT().yandex}</a>
                <a class="action secondary" href="${esc(gmapsUrl)}" target="_blank" rel="noopener noreferrer" style="min-height:36px;padding:6px 12px;font-size:12.5px">${kmT().gmaps}</a>
              </div>
            </div>

            <div class="km-list">
              ${filtered.map(rawB => { const b = bLoc(rawB); return `
                <button type="button" class="km-item-btn ${b.id === active.id ? 'active' : ''}" data-list-bld="${b.id}">
                  <span class="km-item-badge" style="background:${catColor(b.category)}">${esc(b.badge)}</span>
                  <span class="km-item-txt">
                    <strong>${esc(b.title)}</strong>
                    <small>${esc(b.sub)}</small>
                  </span>
                </button>
              `; }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const searchInp = root.querySelector('#kmSearchInput');
    searchInp?.addEventListener('input', e => {
      searchQuery = e.target.value;
      const pos = e.target.selectionStart;
      renderMap();
      const nextInp = document.getElementById('kmSearchInput');
      if (nextInp) {
        nextInp.focus();
        if (typeof pos === 'number') nextInp.setSelectionRange(pos, pos);
      }
    });

    root.querySelectorAll('[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.cat;
        renderMap();
      });
    });

    root.querySelectorAll('[data-bld-id]').forEach(g => {
      g.addEventListener('click', () => {
        selectedId = g.dataset.bldId;
        renderMap();
      });
      g.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectedId = g.dataset.bldId;
          renderMap();
        }
      });
    });

    root.querySelectorAll('[data-list-bld]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedId = btn.dataset.listBld;
        renderMap();
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderMap);
  } else {
    renderMap();
  }

  new MutationObserver(() => renderMap()).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'lang']
  });
})();
