(() => {
  'use strict';

  const fmtSum = val => new Intl.NumberFormat('uz-UZ').format(Math.round(Number(val) || 0)) + ' so‘m';

  function normalizeText(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[‘’ʻʼ`']/g, '')
      .replace(/[^\p{L}\p{N}\s%+]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function hasAny(norm, words) {
    const tokens = norm.split(' ');
    return words.some(w => (w.length <= 4 && !w.includes(' ')) ? tokens.some(t => t === w || t.startsWith(w + ' ')) : norm.includes(w));
  }

  function readGrantSnapshot() {
    try {
      const raw = localStorage.getItem('tsue-grant-prognoz-v2');
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return null;
      return {
        course: p.course || 2,
        code: p.code || '',
        socialScore: p.socialScore ?? 14,
        subjectsCount: Array.isArray(p.subjects) ? p.subjects.length : 0
      };
    } catch {
      return null;
    }
  }

  function selectedSummary(ctx) {
    if (!ctx || (!ctx.group && !ctx.program && !ctx.annualBaseFee)) return '';
    const parts = [];
    if (ctx.group) parts.push(`Guruh: ${ctx.group}`);
    if (ctx.program) parts.push(`Yo‘nalish: ${ctx.program}`);
    if (ctx.annualBaseFee) parts.push(`Yillik kontrakt: ${fmtSum(ctx.annualBaseFee)}${ctx.discounted ? ' (30% chegirma bilan)' : ''}`);
    return parts.length ? `\n\n📌 Sizning joriy tanlovingiz:\n• ${parts.join('\n• ')}` : '';
  }

  function getCreditsForForm(ctx) {
    const f = String(ctx?.form || '').toLowerCase();
    return (f.includes('sirtqi') || f.includes('kechki')) ? 48 : 60;
  }

  function reply(rawMessage, ctx = {}) {
    const norm = normalizeText(rawMessage);
    if (!norm) {
      return 'Savolingizni yozing — kontrakt, grant prognozi, GPA/retake, stipendiya yoki ilova bo‘yicha darhol javob beraman.';
    }

    const isGreeting = hasAny(norm, [
      'assalom', 'salom', 'aleykum', 'alaykum', 'hayrli', 'xayrli',
      'qalesiz', 'qalaysiz', 'qandaysiz', 'yaxshimisiz', 'nima gap',
      'privet', 'zdravstvuy', 'hello', 'hi ', 'hey'
    ]) || norm === 'hi';

    const isThanks = hasAny(norm, ['rahmat', 'raxmat', 'tashakkur', 'spasibo', 'thank', 'baraka top', 'minnatdor']);
    const isBye = hasAny(norm, ['xayr', 'hayr', 'korishguncha', 'poka', 'bye', 'salomat bol']);
    const isAboutBot = hasAny(norm, [
      'kimsan', 'kimsiz', 'nima qila olasan', 'nima qilasan', 'vazifang',
      'qanday yordam', 'kim yarat', 'sayt haqida', 'bu nima sayt', 'yordam ber'
    ]);

    // 1. Grant prognozi & ijtimoiy faollik
    if (hasAny(norm, ['grant', 'ijtimoiy', 'faollik', 'kvota', 'chegara', 'byudjet', 'budjet'])) {
      const snap = readGrantSnapshot();
      const extra = snap
        ? `\n\n📊 Sizda saqlangan holat: ${snap.course}-kurs, ijtimoiy faollik ${snap.socialScore}/20 ball (${snap.subjectsCount} ta fan kiritilgan).`
        : '';
      return `TDIUda 2- va 3-kurslar uchun grant tanlovi 100 ballik tizimda hisoblanadi:\n• Akademik o‘zlashtirish (GPA × 16) — maksimal 80 ball\n• Ijtimoiy faollik indeksi — maksimal 20 ball (11 ta rasmiy mezon bo‘yicha 100 ball yig‘ilib, oxirida 5 ga bo‘linadi; intizomiy jazo bo‘lsa −15 ball ayriladi)\n\n"Grant prognozi" bo‘limida 2- yoki 3-kursingizni, yo‘nalishingizni tanlab, 11 ta faollik mezonini ham bandma-band hisoblashingiz mumkin.${extra}`;
    }

    // 2. Retake & Kredit-modul & GPA
    if (hasAny(norm, ['retake', 'reteyk', 'qayta oqish', 'qarzdor', 'gpa', 'kredit modul', 'kredit-modul', 'baholash', 'nechchi ball'])) {
      const credits = getCreditsForForm(ctx);
      let calc = '';
      if (ctx?.annualBaseFee) {
        const perCredit = ctx.annualBaseFee / credits;
        calc = `\n\n📌 Joriy tanlovingiz (${ctx.group || ctx.program || 'tarif'}) bo‘yicha:\n• Yillik bazaviy kontrakt: ${fmtSum(ctx.annualBaseFee)}\n• 1 kredit narxi (${credits} kredit/yil): ${fmtSum(perCredit)}\n• 4 kreditlik fan retake: ${fmtSum(perCredit * 4)}\n• 6 kreditlik fan retake: ${fmtSum(perCredit * 6)}`;
      }
      return `Kredit-modul va Retake qoidalari:\n• 90–100 ball = 5 (A’lo)\n• 71–89 ball = 4 (Yaxshi)\n• 60–70 ball = 3 (Qoniqarli)\n• 60 balldan past = Retake (qarzdorlik)\n\nRetake narxi: (Yillik bazaviy kontrakt ÷ Yillik kreditlar soni) × Fan krediti. Odatda kunduzgida 60 kredit, sirtqi/kechkida 48 kredit bo‘ladi. "Kredit-modul" bo‘limida o‘z fanlaringizni kiritib aniq GPA va retake summasini hisoblashingiz mumkin.${calc}`;
    }

    // 3. To'lov muddatlari & bo'lib to'lash
    if (hasAny(norm, ['muddat', 'qachon', 'tolov', 'bolib tolash', 'bosqich', 'noyabr', 'dekabr', 'mart', 'may', 'kuzatuvchi'])) {
      let stages = '• 25% — 15-noyabrgacha\n• 50% — 31-dekabrgacha\n• 75% — 1-martgacha\n• 100% — 1-maygacha';
      if (ctx?.annualBaseFee) {
        const f = ctx.annualBaseFee;
        stages = `• 25% (15-noyabrgacha): ${fmtSum(f * 0.25)}\n• 50% (31-dekabrgacha): ${fmtSum(f * 0.5)}\n• 75% (1-martgacha): ${fmtSum(f * 0.75)}\n• 100% (1-maygacha): ${fmtSum(f)}`;
      }
      return `TDIU shartnoma to‘lovlari 4 bosqichda amalga oshiriladi:\n${stages}\n\n"To‘lov kuzatuvchisi" bo‘limida hozirgacha to‘lagan summangizni kiritsangiz, qancha qarz yoki ortiqcha to‘lov borligini hisoblab beradi. (Shaxsiy shartnomangizdagi sanalar ustuvor hisoblanadi.)`;
    }

    // 4. Stipendiya
    if (hasAny(norm, ['stipendiya', 'stipend', 'oylik', 'alo stipendiya'])) {
      return `Hozirgi TDIU stipendiya miqdorlari:\n• Bazaviy stipendiya: oyiga 609 584 so‘m (12 oyda 7 315 008 so‘m)\n• A’lo stipendiya (+20%): oyiga 731 501 so‘m (12 oyda 8 778 012 so‘m)\n\n"Stipendiya taqqoslash" bo‘limida stipendiyali va stipendiyasiz kontrakt o‘rtasidagi real farqni ko‘rishingiz mumkin.`;
    }

    // 5. 30% chegirma
    if (hasAny(norm, ['30%', '30 foiz', 'chegirma', 'skidka'])) {
      return `30% taxminiy chegirma haqida:\n• Faqat kunduzgi bakalavriat bazaviy kontrakti uchun mo‘ljallangan.\n• Chegirma avval 4-bosqich to‘lovini qoplaydi, ortgan qismi 3-bosqich to‘lovidan ayriladi.\n• Qo‘shma dasturlar va tabaqalashtirilgan (super) kontraktlarga tatbiq etilmaydi; imtiyoz shartnoma rasmiylashtirilganda tasdiqlanadi.`;
    }

    // 6. 12% soliq imtiyozi
    if (hasAny(norm, ['soliq', '12%', '12 foiz', 'daromad', 'deklaratsiya', 'qaytar'])) {
      return `12% soliq imtiyozi tartibi:\nKontrakt to‘lovi talabaning o‘zi, ota-onasi yoki turmush o‘rtog‘ining rasmiy ish haqidan to‘langanda, o‘sha summadan to‘langan 12% daromad solig‘ini davlatdan qaytarib olish (yoki ishxonadan ushlab qolmaslik) mumkin. Batafsil hisob-kitob uchun "Ma’lumotlar va Imtiyozlar → 12% soliq imtiyozi" bo‘limiga kiring.`;
    }

    // 7. Ta'lim krediti
    if (hasAny(norm, ['kredit', 'bank', 'qarz', 'imtiyozli', 'xotin', 'qizlar', 'foiz'])) {
      return `Ta’lim krediti:\nO‘zbekiston OTMlarida kunduzgi, sirtqi va kechki bo‘lim talabalari tijorat banklaridan imtiyozli ta’lim krediti olishlari mumkin (xotin-qizlar uchun foizsiz ta’lim krediti tartibi ham amal qiladi). Oylik to‘lov va muddatni hisoblash uchun "Ma’lumotlar va Imtiyozlar → Ta’lim krediti" bo‘limidan foydalaning.`;
    }

    // 8. Super-kontrakt
    if (hasAny(norm, ['super', 'tabaqalashtirilgan', 'oshirilgan', '1 kurs'])) {
      return `Super-kontrakt (tabaqalashtirilgan to‘lov-kontrakt) miqdori abituriyentning kirish imtihonida to‘plagan bali o‘tish chegarasidan qancha ball kamligiga (1 ball, 2 ball, 3 ball, 4+ ball yoki minimal 56.7 ball chegarasi) qarab belgilanadi. Aniq hisob-kitobni "Super-kontrakt" bo‘limida tekshirishingiz mumkin.`;
    }

    // 9. Ilova (Student Accountant APK / PWA)
    if (hasAny(norm, ['ilova', 'app', 'apk', 'yuklab', 'ornat', 'telefon', 'android', 'iphone', 'student accountant'])) {
      return `Saytni "Student Accountant" ilovasi sifatida telefoningizga 2 xil usulda o‘rnatishingiz mumkin:\n• PWA (Android va iPhone): pastdagi "Menyu" tugmasini bosib, "📲 Ilovani o‘rnatish" ni tanlang (iPhone Safari’da: Ulashish → Bosh ekranga qo‘shish).\n• Android APK: "Menyu" ichidagi "⬇ Android (.apk) yuklab olish" tugmasi orqali tayyor APK faylni yuklab olishingiz mumkin.`;
    }

    // 10. Google kirish / Shaxsiy kabinet / Rejadagi bo'limlar
    if (hasAny(norm, ['google', 'kirish', 'login', 'kabinet', 'shaxsiy', 'sinxron', 'dars jadvali', 'kampus', 'xarita', 'fanlar'])) {
      return `Hisob va rejadagi bo‘limlar haqida:\n• Hamma kalkulyatorlardan mehmon sifatida ro‘yxatdan o‘tmasdan bepul foydalanish mumkin.\n• Yuqoridagi "Google orqali kirish" tugmasi sozlamalaringizni bulutda saqlash uchun xizmat qiladi.\n• Tez orada: Shaxsiy kabinet (shartnoma va cheklar arxivi), Fanlar va kreditlar bazasi, Dars jadvali hamda TDIUning 3 ta kampusi xaritasi qo‘shiladi.`;
    }

    // 11. Guruh / Kontrakt narxi / Narxlar jadvali
    if (hasAny(norm, ['kontrakt', 'narx', 'tarif', 'guruh', 'yonalish', 'summa', 'qancha turadi'])) {
      return `Kontrakt narxini bilish uchun "To‘lov-kontrakt" bo‘limida guruh kodingizni (masalan, I-51/24) yozing yoki yo‘nalish, kurs va ta’lim shaklini tanlang. Barcha yo‘nalishlar ro‘yxatini solishtirish uchun "Ma’lumotlar va Imtiyozlar → Narxlar jadvali" bo‘limidan foydalanishingiz mumkin.${selectedSummary(ctx)}`;
    }

    // 12. Admin / aloqa / xatolik
    if (hasAny(norm, ['admin', 'murojaat', 'telegram', 'xato', 'taklif', 'boglanish', 'aloqa'])) {
      return `Taklif, savol yoki biror ma’lumotda xatolik topsangiz, chap menyudagi (yoki mobil menyu pastidagi) "Adminga murojaat" tugmasi orqali Telegram’da (@NOINTEREST) bemalol yozishingiz mumkin.`;
    }

    // Conversational / politeness handlers
    if (isThanks) {
      return 'Arzimaydi! Doim yordam berishga tayyorman. Yana savollaringiz bo‘lsa, bemalol so‘rang — o‘qishingizda omad!';
    }
    if (isBye) {
      return 'Xayr, salomat bo‘ling! Kerak bo‘lgan paytda istalgan vaqt qaytib savol berishingiz mumkin.';
    }
    if (isGreeting) {
      return `Va alaykum assalom! Yaxshimisiz? Men **Student Accountant (TDIU)** virtual maslahatchisiman.\n\nSizga quyidagilar bo‘yicha yordam bera olaman:\n• To‘lov-kontrakt summasi va 4 bosqichli to‘lov muddatlari\n• 2–3-kurs Grant prognozi (GPA + Ijtimoiy faollik)\n• Kredit-modul, GPA va Retake narxi\n• Stipendiya, 30% chegirma, 12% soliq imtiyozi va ta’lim krediti\n• Ilovani telefonga o‘rnatish (PWA / APK)${selectedSummary(ctx)}\n\nQaysi mavzuda yordam beray?`;
    }
    if (isAboutBot) {
      return `Men **Student Accountant** — TDIU talabalarining universitet bilan bog‘liq barcha moliyaviy va akademik hisob-kitoblari bo‘yicha virtual yordamchisiman.\n\nMendan kontrakt narxi, to‘lov muddatlari, grantga kirish ehtimoli, GPA/retake, stipendiya, soliq imtiyozi, ta’lim krediti yoki ilovani yuklab olish haqida bemalol so‘rashingiz mumkin.${selectedSummary(ctx)}`;
    }

    // Polite smart fallback
    return `Savolingizni biroz aniqroq yozib bera olasizmi? Men TDIUning **kontrakt narxi**, **grant prognozi**, **GPA va retake**, **stipendiya**, **to‘lov muddatlari**, **30% chegirma**, **12% soliq imtiyozi**, **ta’lim krediti** va **ilovani o‘rnatish** bo‘yicha aniq javob bera olaman.\n\nMasalan: *"Grant olish uchun necha ball kerak?"* yoki *"6 kredit retake qancha bo‘ladi?"* deb so‘rab ko‘ring.`;
  }

  window.TSUEAiAssistant = { reply };
})();
