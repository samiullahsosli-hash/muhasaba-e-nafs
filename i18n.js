(function () {
  const RTL_LANGS = new Set(['ur', 'ar']);
  const ALL_LANGS = ['ur', 'ar', 'en', 'hi', 'kn', 'ta', 'te', 'ml'];
  const STORAGE_KEY = 'muhasaba_lang';
  const CUSTOM_KEY = 'muhasaba_central_texts_v1';

  const DICT = {
    ur: {
      appTitle: 'محاسبۃ النفس',
      home: 'ہوم', record: 'ریکارڈ', profile: 'پروفائل', about: 'اباؤٹ',
      widgets: 'ویجٹس گیلری', save: 'محفوظ کریں', logout: 'لاگ آؤٹ'
    },
    ar: {
      appTitle: 'محاسبة النفس',
      home: 'الرئيسية', record: 'السجل', profile: 'الملف الشخصي', about: 'حول',
      widgets: 'معرض الأدوات', save: 'حفظ', logout: 'تسجيل الخروج'
    },
    en: {
      appTitle: 'Muhasaba-e-Nafs',
      home: 'Home', record: 'Record', profile: 'Profile', about: 'About',
      widgets: 'Widgets Gallery', save: 'Save', logout: 'Logout'
    },
    hi: {
      appTitle: 'मुहासबा-ए-नफ़्स',
      home: 'होम', record: 'रिकॉर्ड', profile: 'प्रोफ़ाइल', about: 'अबाउट',
      widgets: 'विजेट गैलरी', save: 'सहेजें', logout: 'लॉग आउट'
    },
    kn: {
      appTitle: 'ಮುಹಾಸಬಾ-ಎ-ನಫ್ಸ್',
      home: 'ಮುಖಪುಟ', record: 'ದಾಖಲೆ', profile: 'ಪ್ರೊಫೈಲ್', about: 'ಕುರಿತು',
      widgets: 'ವಿಜೆಟ್ ಗ್ಯಾಲರಿ', save: 'ಉಳಿಸಿ', logout: 'ಲಾಗ್ ಔಟ್'
    },
    ta: {
      appTitle: 'முஹாசபா-இ-நஃப்ஸ்',
      home: 'முகப்பு', record: 'பதிவு', profile: 'சுயவிவரம்', about: 'பற்றி',
      widgets: 'விட்ஜெட் கேலரி', save: 'சேமி', logout: 'வெளியேறு'
    },
    te: {
      appTitle: 'ముహాసబా-ఎ-నఫ్స్',
      home: 'హోమ్', record: 'రికార్డ్', profile: 'ప్రొఫైల్', about: 'గురించి',
      widgets: 'విడ్జెట్ గ్యాలరీ', save: 'సేవ్ చేయండి', logout: 'లాగ్ అవుట్'
    },
    ml: {
      appTitle: 'മുഹാസബ-എ-നഫ്സ്',
      home: 'ഹോം', record: 'രേഖ', profile: 'പ്രൊഫൈൽ', about: 'കുറിച്ച്',
      widgets: 'വിജറ്റ് ഗാലറി', save: 'സേവ് ചെയ്യുക', logout: 'ലോഗ് ഔട്ട്'
    }
  };

  let lastAllowedLangs = null;

  function getCustomMap() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function resolveLang(allowedLangs) {
    const chosen = localStorage.getItem(STORAGE_KEY) || 'ur';
    const pool = Array.isArray(allowedLangs) && allowedLangs.length ? allowedLangs : ALL_LANGS;
    if (pool.includes(chosen)) return chosen;
    return pool.includes('ur') ? 'ur' : pool[0];
  }

  function hasKey(key, lang) {
    const custom = getCustomMap();
    if (Object.prototype.hasOwnProperty.call(custom, `${lang}_${key}`)) return true;
    if (lang === 'ur' && Object.prototype.hasOwnProperty.call(custom, key)) return true;
    if (DICT[lang] && Object.prototype.hasOwnProperty.call(DICT[lang], key)) return true;
    return Boolean(DICT.ur && Object.prototype.hasOwnProperty.call(DICT.ur, key));
  }

  function t(key, allowedLangs) {
    const lang = resolveLang(allowedLangs);
    const custom = getCustomMap();
    if (custom[`${lang}_${key}`]) return custom[`${lang}_${key}`];
    if (custom[key] && lang === 'ur') return custom[key];
    return (DICT[lang] && DICT[lang][key]) || (DICT.ur && DICT.ur[key]) || key;
  }

  function applyI18n(options = {}) {
    if (Array.isArray(options.allowedLangs) && options.allowedLangs.length) {
      lastAllowedLangs = options.allowedLangs.slice();
    }
    const pool = Array.isArray(options.allowedLangs) && options.allowedLangs.length
      ? options.allowedLangs
      : lastAllowedLangs;

    const lang = resolveLang(pool);
    const isRtl = RTL_LANGS.has(lang);

    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    if (document.body) {
      document.body.classList.toggle('ltr-mode', !isRtl);
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (el.closest('[data-sacred="true"]') || el.dataset.sacred === 'true') return;
      const key = el.dataset.i18n;
      if (!key || !hasKey(key, lang)) return;
      el.textContent = t(key, pool);
    });

    const langBtns = document.querySelectorAll('[data-lang]');
    if (Array.isArray(pool) && pool.length) {
      langBtns.forEach((btn) => {
        const supported = pool.includes(btn.dataset.lang);
        btn.style.display = supported ? '' : 'none';
        btn.classList.toggle('active-choice', btn.dataset.lang === lang);
      });
    } else {
      langBtns.forEach((btn) => {
        btn.classList.toggle('active-choice', btn.dataset.lang === lang);
      });
    }
  }

  function setLanguage(lang, options = {}) {
    if (!ALL_LANGS.includes(lang)) return;
    localStorage.setItem(STORAGE_KEY, lang);
    applyI18n(options);
    window.dispatchEvent(new CustomEvent('muhasaba:langchange', { detail: { lang } }));
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY || e.key === CUSTOM_KEY) {
      applyI18n(lastAllowedLangs ? { allowedLangs: lastAllowedLangs } : {});
    }
  });

  window.MuhasabaI18n = { t, applyI18n, setLanguage, resolveLang, ALL_LANGS };
})();