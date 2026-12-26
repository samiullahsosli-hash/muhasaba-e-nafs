(() => {
  const SUPPORTED_LANGS = ['ur', 'ar', 'en'];
  const getLang = () => {
    const l = localStorage.getItem('muhasaba_lang') || 'ur';
    return SUPPORTED_LANGS.includes(l) ? l : 'ur';
  };

  const DAYS = {
    ur: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
    ar: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  };

  const HIJRI_MONTHS = {
    ur: ['محرم الحرام', 'صفر المظفر', 'ربیع الاول', 'ربیع الثانی', 'جمادی الاولیٰ', 'جمادی الثانیہ', 'رجب المرجب', 'شعبان المعظم', 'رمضان المبارک', 'شوال المکرم', 'ذوالقعدۃ الحرام', 'ذوالحجۃ الحرام'],
    ar: ['المحرم', 'صفر', 'ربيع الأول', 'ربيع الثاني', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
    en: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Thani', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhul-Qadah', 'Dhul-Hijjah']
  };

  const SUFFIX = { ur: 'ھ', ar: 'هـ', en: ' AH' };

  const toUr = (s) => getLang() === 'ur' ? String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]) : String(s);
  const toAsc = (s) => String(s).replace(/[۰-۹٠-٩]/g, c => '0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(c) > -1 ? '۰۱۲۳۴۵۶۷۸۹'.indexOf(c) : '٠١٢٣٤٥٦٧٨٩'.indexOf(c)]);

  const fileName = location.pathname.split('/').pop() || 'index.html';
  const prevBtn = document.getElementById('prevDayBtn');
  const nextBtn = document.getElementById('nextDayBtn');
  const todayBtn = document.getElementById('todayBtn');
  if (!prevBtn || !nextBtn) return;

  let trackedOffset = 0;

  function formatHijriDate(d, adj) {
    const lang = getLang();
    const months = HIJRI_MONTHS[lang] || HIJRI_MONTHS.ur;
    const hd = new Date(d.getFullYear(), d.getMonth(), d.getDate() + adj);
    try {
      const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric'
      }).formatToParts(hd);
      const dayNum = Math.min(30, Math.max(1, parseInt(toAsc(parts.find(p => p.type === 'day')?.value || '1'), 10) || 1));
      const monthIdx = Math.min(11, Math.max(0, (parseInt(toAsc(parts.find(p => p.type === 'month')?.value || '1'), 10) || 1) - 1));
      const yearNum = parseInt(toAsc(parts.find(p => p.type === 'year')?.value || '1448'), 10) || 1448;
      return `${toUr(dayNum)} ${months[monthIdx]} ${toUr(yearNum)}${SUFFIX[lang] || SUFFIX.ur}`;
    } catch {
      return '';
    }
  }

  function syncHijriDisplay() {
    if (fileName === 'salah-times.html') return;
    const lang = getLang();
    const days = DAYS[lang] || DAYS.ur;
    const adj = parseInt(localStorage.getItem('muhasaba_hijri_offset_v1') || '0', 10) || 0;
    const d = new Date();
    d.setDate(d.getDate() + trackedOffset);
    const hStr = formatHijriDate(d, adj);
    if (!hStr) return;

    const entryHijri = document.getElementById('dateHijri');
    if (entryHijri) {
      entryHijri.textContent = `📅 ${hStr}`;
      return;
    }

    const bar = prevBtn.parentElement;
    if (!bar) return;
    const target = [...bar.querySelectorAll('*')].find(el =>
      el.tagName !== 'BUTTON' &&
      el.children.length === 0 &&
      (el.textContent.includes('ہجری') || el.textContent.includes('ھ') || el.textContent.includes('هـ') || el.textContent.includes('AH'))
    );
    if (target) target.textContent = `${days[d.getDay()]}، ${hStr}`;
  }

  prevBtn.addEventListener('click', () => { trackedOffset -= 1; setTimeout(syncHijriDisplay, 15); });
  nextBtn.addEventListener('click', () => { trackedOffset += 1; setTimeout(syncHijriDisplay, 15); });
  if (todayBtn) todayBtn.addEventListener('click', () => { trackedOffset = 0; setTimeout(syncHijriDisplay, 15); });

  const dateCard = prevBtn.parentElement;
  if (dateCard) {
    dateCard.style.cursor = 'pointer';
    dateCard.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      window.location.href = `calendar.html?from=${encodeURIComponent(fileName)}&offset=${trackedOffset}`;
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === 'muhasaba_lang' || e.key === 'muhasaba_hijri_offset_v1') {
      syncHijriDisplay();
    }
  });

  const pending = sessionStorage.getItem('muhasaba_cal_target_offset');
  if (pending !== null) {
    sessionStorage.removeItem('muhasaba_cal_target_offset');
    const diff = parseInt(pending, 10) || 0;
    const steps = Math.min(Math.abs(diff), 180);
    setTimeout(() => {
      for (let i = 0; i < steps; i++) (diff > 0 ? nextBtn : prevBtn).click();
      setTimeout(syncHijriDisplay, 30);
    }, 50);
  } else {
    setTimeout(syncHijriDisplay, 30);
  }
})();