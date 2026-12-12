(() => {
  'use strict';

  const LEGAL_I18N = {
    uz: {
      note: 'Mustaqil talaba loyihasi · TDIU rasmiy portali emas',
      disclaimerBtn: 'Ogohlantirish',
      privacyBtn: 'Maxfiylik siyosati',
      termsBtn: 'Foydalanish shartlari',
      close: 'Yopish',
      disclaimerTitle: 'Rasmiy emaslik ogohlantirishi',
      disclaimerBody: [
        '«Talaba Mate» talabalar uchun yaratilgan mustaqil axborot-kalkulyator loyihasi bo‘lib, Toshkent davlat iqtisodiyot universiteti (TDIU)ning rasmiy sayti yoki buxgalteriya bo‘limi emas.',
        'Kontrakt summalari, grant prognozlari, GPA/retake va soliq imtiyozi hisob-kitoblari faqat taxminiy-ma’lumot beruvchi xarakterga ega. Yakuniy qaror va to‘lovlarda talabaning rasmiy shartnomasi hamda universitet buxgalteriyasi ma’lumotlari ustuvor hisoblanadi.'
      ],
      privacyTitle: 'Maxfiylik siyosati',
      privacyBody: [
        'Asosiy kalkulyatorlar ro‘yxatdan o‘tmasdan brauzeringizda lokal ishlaydi. Google orqali kirish ixtiyoriy bo‘lib, faqat «Shaxsiy kabinet»dagi guruh, chek eslatmalari va grant hisoblarini bulutda saqlash uchun ism, email va profil rasmidan foydalaniladi.',
        'Bank karta ma’lumotlari yig‘ilmaydi va ma’lumotlaringiz uchinchi shaxslarga berilmaydi. Batafsil sahifa: privacy.html.'
      ],
      termsTitle: 'Foydalanish shartlari',
      termsBody: [
        'Saytdan foydalanish mutlaqo bepul. Kiritilgan shaxsiy eslatmalar va chek qaydlari uchun foydalanuvchining o‘zi mas’uldir.',
        'TDIU nomi va logotipi faqat universitet talabalariga yo‘naltirilgan notijorat ta’limiy yordamchi sifatida qo‘llanilgan. Taklif va murojaatlar uchun: @NOINTEREST.'
      ]
    },
    ru: {
      note: 'Независимый студенческий проект · Не является официальным порталом ТГЭУ',
      disclaimerBtn: 'Отказ от ответственности',
      privacyBtn: 'Политика конфиденциальности',
      termsBtn: 'Условия использования',
      close: 'Закрыть',
      disclaimerTitle: 'Отказ от ответственности',
      disclaimerBody: [
        '«Talaba Mate» — независимый студенческий информационный калькулятор. Он не является официальным сайтом или бухгалтерией Ташкентского государственного экономического университета (ТГЭУ).',
        'Все расчёты контракта, прогноза гранта, GPA/retake и налоговых льгот носят справочный характер. Приоритет имеют ваш официальный договор и данные бухгалтерии университета.'
      ],
      privacyTitle: 'Политика конфиденциальности',
      privacyBody: [
        'Калькуляторы работают локально в браузере без регистрации. Вход через Google добровольный и использует только имя, email и фото профиля для синхронизации данных «Личного кабинета» в Firebase.',
        'Данные банковских карт не запрашиваются и не хранятся; информация не передаётся третьим лицам. Подробнее: privacy.html.'
      ],
      termsTitle: 'Условия использования',
      termsBody: [
        'Сервис полностью бесплатен. Пользователь самостоятельно отвечает за сохранённые заметки и чеки.',
        'Название и логотип ТГЭУ используются исключительно в некоммерческих образовательных целях. Обратная связь: @NOINTEREST.'
      ]
    },
    en: {
      note: 'Independent student project · Not an official TSUE portal',
      disclaimerBtn: 'Disclaimer',
      privacyBtn: 'Privacy Policy',
      termsBtn: 'Terms of Use',
      close: 'Close',
      disclaimerTitle: 'Non-Official Disclaimer',
      disclaimerBody: [
        '“Talaba Mate” is an independent student-built informational tool and is not an official website or accounting office of Tashkent State University of Economics (TSUE).',
        'All tuition, grant prognosis, GPA/retake, and tax refund estimates are for reference only. Your official tuition contract and university accounting records always take priority.'
      ],
      privacyTitle: 'Privacy Policy',
      privacyBody: [
        'All calculators work locally in your browser without sign-in. Optional Google Sign-In accesses only your name, email, and avatar to sync your Personal Cabinet notes and preferences via Firebase.',
        'No payment card details are ever collected, and personal data is never sold or shared with third parties. Full policy: privacy.html.'
      ],
      termsTitle: 'Terms of Use',
      termsBody: [
        'This tool is free to use. Users are responsible for the accuracy of their own saved notes and receipt records.',
        'The TSUE name and emblem are used strictly for non-commercial student assistance. Contact: @NOINTEREST.'
      ]
    },
    kaa: {
      note: 'Ǵárezsiz student joybarı · TMIU rásmiy portalı emes',
      disclaimerBtn: 'Eskertiw',
      privacyBtn: 'Qupıyalıq siyasatı',
      termsBtn: 'Paydalanıw shártleri',
      close: 'Jabıw',
      disclaimerTitle: 'Rásmiy emeslik eskertiw',
      disclaimerBody: [
        '«Talaba Mate» studentler ushın jaratılǵan ǵárezsiz málimleme-kalkulyator joybarı bolıp, Tashkent mámleketlik ekonomika universitetiniń rásmiy saytı emes.',
        'Barlıq kontrakt, grant boljawı, GPA/retake esap-kitapları tek maǵlıwmat ushın berilgen; tiykarǵı kúshke studenttiń rásmiy shártnaması iye.'
      ],
      privacyTitle: 'Qupıyalıq siyasatı',
      privacyBody: [
        'Kalkulyatorlar dizimnen ótpey brauzerde lokal isleydi. Google arqalı kiriw ıqtıyarlı bolıp, tek «Jeke kabinet» maǵlıwmatların bultta saqlaw ushın atı, email hám súwretten paydalanıladı.',
        'Bank karta maǵlıwmatları jıynalmaydı hám úshinshi táreplerge berilmeydi. Tolıq bet: privacy.html.'
      ],
      termsTitle: 'Paydalanıw shártleri',
      termsBody: [
        'Sayttan paydalanıw tolıq biypul. Kiritilgen esletpeler hám chekler ushın paydalanıwshınıń ózi juwapker.',
        'TMIU atı hám logotipi tek studentlerge járdem beriw maqsetinde qollanılǵan. Baylanıs: @NOINTEREST.'
      ]
    }
  };

  function getLang() {
    const l = document.documentElement.lang || 'uz';
    return LEGAL_I18N[l] ? l : 'uz';
  }

  function buildLegalUI() {
    const main = document.querySelector('main');
    if (!main || document.getElementById('legalFooterBar')) return;

    const bar = document.createElement('footer');
    bar.id = 'legalFooterBar';
    bar.className = 'legal-footer-bar';
    bar.innerHTML = `
      <span class="legal-footer-note" data-legal-note></span>
      <nav class="legal-footer-links" aria-label="Legal">
        <a href="#disclaimer" class="legal-link-btn" data-legal-open="disclaimer"></a>
        <span class="legal-sep" aria-hidden="true">·</span>
        <a href="./privacy.html" class="legal-link-btn" data-legal-privacy></a>
        <span class="legal-sep" aria-hidden="true">·</span>
        <a href="#terms" class="legal-link-btn" data-legal-open="terms"></a>
      </nav>
    `;
    main.append(bar);

    const dialog = document.createElement('dialog');
    dialog.id = 'legalDialog';
    dialog.className = 'portal-dialog legal-dialog';
    dialog.innerHTML = `
      <div class="portal-dialog-head">
        <h2 id="legalDialogTitle"></h2>
        <button type="button" id="legalDialogClose" class="action secondary" aria-label="Yopish">×</button>
      </div>
      <div id="legalDialogBody" class="legal-dialog-body"></div>
      <div class="legal-dialog-foot">
        <a class="action secondary" href="./privacy.html" id="legalFullPrivacyLink">privacy.html ↗</a>
        <button type="button" class="action" id="legalDialogOk"></button>
      </div>
    `;
    document.body.append(dialog);

    let activeType = 'disclaimer';

    function renderDialog(type) {
      activeType = type;
      const t = LEGAL_I18N[getLang()];
      const titleEl = document.getElementById('legalDialogTitle');
      const bodyEl = document.getElementById('legalDialogBody');
      const okEl = document.getElementById('legalDialogOk');
      const fullLink = document.getElementById('legalFullPrivacyLink');

      const map = {
        disclaimer: [t.disclaimerTitle, t.disclaimerBody],
        privacy: [t.privacyTitle, t.privacyBody],
        terms: [t.termsTitle, t.termsBody]
      };
      const [title, paras] = map[type] || map.disclaimer;
      titleEl.textContent = title;
      bodyEl.innerHTML = paras.map(p => `<p>${p}</p>`).join('');
      okEl.textContent = t.close;
      fullLink.hidden = type === 'disclaimer';
    }

    function syncLang() {
      const t = LEGAL_I18N[getLang()];
      bar.querySelector('[data-legal-note]').textContent = t.note;
      bar.querySelector('[data-legal-open="disclaimer"]').textContent = t.disclaimerBtn;
      bar.querySelector('[data-legal-privacy]').textContent = t.privacyBtn;
      bar.querySelector('[data-legal-open="terms"]').textContent = t.termsBtn;
      if (dialog.open) renderDialog(activeType);
    }

    bar.querySelectorAll('[data-legal-open]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        renderDialog(btn.getAttribute('data-legal-open'));
        dialog.showModal();
      });
    });

    document.getElementById('legalDialogClose').addEventListener('click', () => dialog.close());
    document.getElementById('legalDialogOk').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

    new MutationObserver(syncLang).observe(document.documentElement, {
      attributes: true, attributeFilter: ['lang']
    });
    syncLang();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildLegalUI);
  } else {
    buildLegalUI();
  }
})();
