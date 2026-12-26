(() => {
  const SUPPORTED_LANGS = ['ur', 'ar', 'en'];
  const getLang = () => {
    const l = localStorage.getItem('muhasaba_lang') || 'ur';
    return SUPPORTED_LANGS.includes(l) ? l : 'ur';
  };

  const I18N = {
    ur: {
      days: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
      months: ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'],
      prev: '→ پچھلا', next: 'اگلا ←', todayBtn: 'آج منتخب کریں', closeBtn: 'بند کریں',
      hijriFallback: 'ہجری تاریخ', yearSuffix: 'ء', hijriSuffix: 'ھ'
    },
    ar: {
      days: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
      months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
      prev: '→ السابق', next: 'التالي ←', todayBtn: 'اختيار اليوم', closeBtn: 'إغلاق',
      hijriFallback: 'التاريخ الهجري', yearSuffix: 'م', hijriSuffix: 'هـ'
    },
    en: {
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      prev: '← Prev', next: 'Next →', todayBtn: 'Select Today', closeBtn: 'Close',
      hijriFallback: 'Hijri Date', yearSuffix: ' CE', hijriSuffix: ' AH'
    }
  };

  const L = () => I18N[getLang()] || I18N.ur;
  const toUr = (s) => getLang() === 'ur' ? String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]) : String(s);
  const toAsc = (s) => String(s).replace(/[۰-۹٠-٩]/g, c => '0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(c) > -1 ? '۰۱۲۳۴۵۶۷۸۹'.indexOf(c) : '٠١٢٣٤٥٦٧٨٩'.indexOf(c)]);

  /* ==================== 0. نرم منتقلی + چاروں صفحات پر یکساں نیچے والا بار ==================== */
  const smoothStyle = document.createElement('style');
  smoothStyle.textContent = `
    @view-transition { navigation: auto; }
    ::view-transition-old(root) { animation: appVtOut 0.18s ease-out both; }
    ::view-transition-new(root) { animation: appVtIn 0.24s cubic-bezier(0.22, 0.61, 0.36, 1) both; }
    @keyframes appVtOut { from { opacity: 1; } to { opacity: 0; } }
    @keyframes appVtIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

    html { -webkit-text-size-adjust: 100%; }
    button, a { touch-action: manipulation; }
    body {
      transition: opacity 0.16s ease-out, background-color 0.2s ease, color 0.2s ease;
    }
    body.app-enter { animation: appPageSmoothIn 0.24s cubic-bezier(0.22, 0.61, 0.36, 1); }
    body.app-leaving, body.leaving { opacity: 0 !important; pointer-events: none; }
    @keyframes appPageSmoothIn {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .screen.active, .view.active {
      animation: appViewSmoothIn 0.26s cubic-bezier(0.22, 0.61, 0.36, 1);
    }
    @keyframes appViewSmoothIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* ہوم، ریکارڈ، پروفائل اور اباؤٹ پر بالکل یکساں Bottom Bar */
    .bottom-nav-wrap {
      position: fixed !important;
      bottom: 0 !important;
      left: 0 !important;
      right: 0 !important;
      display: flex !important;
      justify-content: center !important;
      pointer-events: none !important;
      z-index: 50 !important;
    }
    .bottom-nav {
      pointer-events: auto !important;
      width: 100% !important;
      max-width: 440px !important;
      background: linear-gradient(180deg, var(--green-2, #196e48), var(--green, #0c4f32)) !important;
      border-top: 2.5px solid var(--gold, #c89f41) !important;
      border-radius: 18px 18px 0 0 !important;
      display: grid !important;
      grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
      padding: 8px 8px !important;
      gap: 7px !important;
      box-shadow: 0 -6px 18px rgba(0, 0, 0, 0.16) !important;
    }
    .bottom-nav .nav-btn,
    .bottom-nav a,
    .bottom-nav button {
      border: 1.5px solid rgba(247, 232, 191, 0.38) !important;
      background: rgba(255, 255, 255, 0.08) !important;
      color: #e9f5ee !important;
      font-family: var(--font-ui, 'Noto Naskh Arabic', 'Inter', sans-serif) !important;
      font-size: 13.5px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
      min-height: 40px !important;
      padding: 7px 8px !important;
      border-radius: 12px !important;
      min-width: 0 !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      white-space: nowrap !important;
      text-decoration: none !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      transition: background 0.16s ease, border-color 0.16s ease, transform 0.13s ease !important;
    }
    .bottom-nav .nav-btn:active,
    .bottom-nav a:active,
    .bottom-nav button:active {
      transform: scale(0.96) !important;
    }
    .bottom-nav .nav-btn.active,
    .bottom-nav a.active,
    .bottom-nav button.active {
      background: var(--surface, #fdfbf5) !important;
      color: var(--green, #0c4f32) !important;
      border-color: var(--gold, #c89f41) !important;
      font-weight: 800 !important;
      box-shadow: 0 3px 10px rgba(0, 0, 0, 0.18) !important;
    }
    body:has(.bottom-nav) .screen {
      padding-bottom: 88px !important;
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
    }
  `;
  document.head.appendChild(smoothStyle);
  document.body.classList.add('app-enter');

  window.addEventListener('pageshow', () => {
    document.body.classList.remove('app-leaving', 'leaving');
  });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
    const rawHref = link.getAttribute('href') || '';
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) return;
    try {
      const dest = new URL(link.href, location.href);
      if (dest.origin !== location.origin) return;
      if (dest.pathname === location.pathname && dest.search === location.search) return;
      e.preventDefault();
      document.body.classList.add('app-leaving');
      setTimeout(() => { location.href = dest.href; }, 135);
    } catch {}
  });

  window.muhasabaNavigate = (url, replace = false) => {
    document.body.classList.add('app-leaving');
    setTimeout(() => {
      if (replace) location.replace(url);
      else location.href = url;
    }, 135);
  };

  /* ==================== 1. بغیر جھٹکے اسکرول پوزیشن محفوظ اور بحال رکھنا ==================== */
  const pageName = location.pathname.split('/').pop() || 'index.html';
  const scrollKey = 'muhasaba_scroll_y_' + pageName;
  let savedListY = parseInt(sessionStorage.getItem(scrollKey) || '0', 10) || 0;
  const openMemberDirect = sessionStorage.getItem('muhasaba_open_member_id');

  function instantScrollTo(y) {
    try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); }
    catch { window.scrollTo(0, y); }
  }

  function canSaveCurrentScroll() {
    const mainScreen = document.getElementById('mainScreen');
    if (mainScreen && !mainScreen.classList.contains('active')) return false;
    const detailView = document.getElementById('detailView');
    if (detailView && detailView.classList.contains('active')) return false;
    return true;
  }

  let scrollTimer = null;
  window.addEventListener('scroll', () => {
    if (!canSaveCurrentScroll()) return;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      savedListY = window.scrollY;
      sessionStorage.setItem(scrollKey, String(savedListY));
    }, 80);
  }, { passive: true });

  window.addEventListener('pagehide', () => {
    if (canSaveCurrentScroll()) sessionStorage.setItem(scrollKey, String(window.scrollY));
  });

  if (!openMemberDirect && savedListY > 0) {
    if ('scrollRestoration' in history) {
      try { history.scrollRestoration = 'manual'; } catch {}
    }
    const restoreOnce = () => {
      const mainScreen = document.getElementById('mainScreen');
      if (mainScreen && !mainScreen.classList.contains('active')) return;
      if (Math.abs(window.scrollY - savedListY) > 6) instantScrollTo(savedListY);
    };
    restoreOnce();
    requestAnimationFrame(restoreOnce);
  }

  const backListBtn = document.getElementById('backListBtn');
  if (backListBtn) {
    backListBtn.addEventListener('click', () => {
      requestAnimationFrame(() => instantScrollTo(savedListY));
    });
  }

  if (openMemberDirect && document.getElementById('membersHost')) {
    sessionStorage.removeItem('muhasaba_open_member_id');
    setTimeout(() => {
      const card = document.querySelector(`[data-open-id="${openMemberDirect}"]`);
      if (card) card.click();
    }, 50);
  }

  /* ==================== 2. عربی (ہجری) + انگریزی دوہرا تاریخ کیلنڈر ==================== */
  const dateInputs = [...document.querySelectorAll('input[type="date"]')];
  if (!dateInputs.length) return;

  const calStyle = document.createElement('style');
  calStyle.textContent = `
    .hd-trigger {
      width: 100%;
      border: 1.5px solid rgba(200, 159, 65, 0.55);
      background: var(--surface, #ffffff);
      color: var(--ink, #14241c);
      border-radius: 11px;
      padding: 6px 9px;
      font-family: 'Noto Naskh Arabic', 'Inter', sans-serif;
      text-align: start;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      transition: transform 0.14s ease, border-color 0.18s ease;
    }
    .hd-trigger:active { transform: scale(0.985); }
    .hd-trig-text { display: flex; flex-direction: column; line-height: 1.35; min-width: 0; }
    .hd-trig-hijri { font-size: 12.5px; font-weight: 700; color: var(--green, #0c4f32); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .hd-trig-greg { font-size: 11px; color: var(--muted, #5a6b62); font-weight: 600; }
    .hd-trig-ic { font-size: 16px; flex-shrink: 0; }

    .hd-modal-bg {
      display: flex;
      opacity: 0;
      pointer-events: none;
      position: fixed;
      inset: 0;
      background: rgba(10, 24, 18, 0.58);
      backdrop-filter: blur(2px);
      z-index: 200;
      align-items: center;
      justify-content: center;
      padding: 12px;
      transition: opacity 0.22s ease;
    }
    .hd-modal-bg.open { opacity: 1; pointer-events: auto; }
    .hd-modal-box {
      width: 100%;
      max-width: 390px;
      background: var(--surface, #ffffff);
      color: var(--ink, #14241c);
      border: 2px solid var(--gold, #c89f41);
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 20px 44px rgba(0, 0, 0, 0.34);
      font-family: 'Noto Naskh Arabic', 'Inter', sans-serif;
      transform: scale(0.94);
      transition: transform 0.22s cubic-bezier(0.22, 0.61, 0.36, 1);
    }
    .hd-modal-bg.open .hd-modal-box { transform: scale(1); }
    .hd-head {
      background: linear-gradient(155deg, #083b24, #146340);
      color: #fff;
      padding: 11px 10px;
      border-bottom: 2px solid var(--gold, #c89f41);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .hd-nav {
      border: 1px solid rgba(247, 232, 191, 0.55);
      background: rgba(255, 255, 255, 0.14);
      color: #fff7df;
      border-radius: 999px;
      padding: 3px 10px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      transition: transform 0.14s ease;
    }
    .hd-nav:active { transform: scale(0.95); }
    .hd-mid { text-align: center; flex: 1; }
    .hd-m-greg { font-size: 15px; font-weight: 700; }
    .hd-m-hijri { font-size: 11.5px; color: #f7e8bf; margin-top: 1px; }
    .hd-body { padding: 10px 9px 11px; }
    .hd-wdays, .hd-grid {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 4px;
      text-align: center;
    }
    .hd-wdays { margin-bottom: 6px; font-size: 11px; font-weight: 700; color: var(--muted, #5a6b62); }
    .hd-cell {
      height: 48px;
      border-radius: 10px;
      border: 1px solid var(--border, #ece8dd);
      background: var(--surface, #fff);
      color: var(--ink, #14241c);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 2px;
      transition: transform 0.12s ease, background 0.16s ease;
    }
    .hd-cell:active { transform: scale(0.93); }
    .hd-cell.today { border: 2px solid var(--green, #0c4f32); background: var(--green-tint, #edf7f1); }
    .hd-cell.sel { background: linear-gradient(155deg, #0c4f32, #176b45); color: #fff; border-color: var(--gold, #c89f41); }
    .hd-cg { font-family: 'Inter', sans-serif; font-size: 13.5px; font-weight: 700; line-height: 1.1; }
    .hd-ch { font-size: 10.5px; color: var(--muted, #5a6b62); line-height: 1.1; margin-top: 2px; }
    .hd-cell.sel .hd-ch { color: #f7e8bf; }
    .hd-foot { margin-top: 9px; display: flex; justify-content: space-between; gap: 8px; }
    .hd-fbtn {
      flex: 1;
      border: 1.5px solid var(--border, rgba(200, 159, 65, 0.45));
      background: var(--surface-soft, #f7f3e8);
      color: var(--ink, #14241c);
      border-radius: 10px;
      padding: 7px;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.14s ease;
    }
    .hd-fbtn:active { transform: scale(0.97); }
    .hd-fbtn.g { background: #0c4f32; color: #fff7df; border-color: var(--gold, #c89f41); }
  `;
  document.head.appendChild(calStyle);

  function getHijri(d) {
    const txt = L();
    const adj = parseInt(localStorage.getItem('muhasaba_hijri_offset_v1') || '0', 10) || 0;
    const hd = new Date(d.getFullYear(), d.getMonth(), d.getDate() + adj);
    try {
      const locale = getLang() === 'en' ? 'en-u-ca-islamic-umalqura' : 'ar-u-ca-islamic-umalqura';
      const parts = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(hd);
      const dayA = toAsc(parts.find(p => p.type === 'day')?.value || '1');
      const month = parts.find(p => p.type === 'month')?.value || '';
      const yearA = toAsc(parts.find(p => p.type === 'year')?.value || '');
      return {
        dayNum: parseInt(dayA, 10) || 1,
        dayUr: toUr(dayA),
        month,
        shortMonth: month.split(' ')[0],
        full: `${toUr(dayA)} ${month} ${toUr(yearA)}${txt.hijriSuffix}`
      };
    } catch {
      return { dayNum: 1, dayUr: toUr(1), month: txt.hijriFallback, shortMonth: txt.hijriFallback, full: txt.hijriFallback };
    }
  }

  function toYMD(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function parseYMD(str) {
    if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      const t = new Date(); t.setHours(0, 0, 0, 0); return t;
    }
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  const modal = document.createElement('div');
  modal.className = 'hd-modal-bg';
  modal.id = 'hdPickerModal';
  modal.innerHTML = `
    <div class="hd-modal-box">
      <div class="hd-head">
        <button type="button" class="hd-nav" id="hdPrev"></button>
        <div class="hd-mid">
          <div class="hd-m-greg" id="hdGregTitle"></div>
          <div class="hd-m-hijri" id="hdHijriTitle"></div>
        </div>
        <button type="button" class="hd-nav" id="hdNext"></button>
      </div>
      <div class="hd-body">
        <div class="hd-wdays" id="hdWeekdays"></div>
        <div class="hd-grid" id="hdGrid"></div>
        <div class="hd-foot">
          <button type="button" class="hd-fbtn g" id="hdTodayBtn"></button>
          <button type="button" class="hd-fbtn" id="hdCloseBtn"></button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  let activeInput = null;
  let activeBtn = null;
  let viewY = new Date().getFullYear();
  let viewM = new Date().getMonth();

  function applyModalLang() {
    const txt = L();
    modal.style.direction = getLang() === 'en' ? 'ltr' : 'rtl';
    document.getElementById('hdPrev').textContent = txt.prev;
    document.getElementById('hdNext').textContent = txt.next;
    document.getElementById('hdTodayBtn').textContent = txt.todayBtn;
    document.getElementById('hdCloseBtn').textContent = txt.closeBtn;
    document.getElementById('hdWeekdays').innerHTML = txt.days.map((d, i) => `<div ${i === 5 ? 'style="color:var(--green,#0c4f32);"' : ''}>${d}</div>`).join('');
  }

  function syncTrigger(inp, btn) {
    const txt = L();
    const d = parseYMD(inp.value);
    const h = getHijri(d);
    btn.innerHTML = `
      <span class="hd-trig-text">
        <span class="hd-trig-hijri">${h.full}</span>
        <span class="hd-trig-greg">${txt.days[d.getDay()]}، ${toUr(d.getDate())} ${txt.months[d.getMonth()]} ${toUr(d.getFullYear())}${txt.yearSuffix}</span>
      </span>
      <span class="hd-trig-ic">📅</span>
    `;
  }

  function renderPicker() {
    applyModalLang();
    const txt = L();
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const todayStr = toYMD(today);
    const selStr = activeInput ? (activeInput.value || todayStr) : todayStr;

    const first = new Date(viewY, viewM, 1);
    const last = new Date(viewY, viewM + 1, 0);
    const h1 = getHijri(first), h2 = getHijri(last);

    document.getElementById('hdGregTitle').textContent = `${txt.months[viewM]} ${toUr(viewY)}${txt.yearSuffix}`;
    document.getElementById('hdHijriTitle').textContent = h1.month === h2.month ? h1.month : `${h1.month} / ${h2.month}`;

    let html = '';
    for (let i = 0; i < first.getDay(); i++) html += `<div></div>`;
    for (let day = 1; day <= last.getDate(); day++) {
      const d = new Date(viewY, viewM, day);
      const ymd = toYMD(d);
      const hp = getHijri(d);
      const cls = `hd-cell ${ymd === todayStr ? 'today' : ''} ${ymd === selStr ? 'sel' : ''}`;
      const hLbl = hp.dayNum === 1 ? `${toUr(1)} ${hp.shortMonth}` : hp.dayUr;
      html += `<button type="button" class="${cls}" data-ymd="${ymd}"><span class="hd-cg">${day}</span><span class="hd-ch">${hLbl}</span></button>`;
    }
    document.getElementById('hdGrid').innerHTML = html;
  }

  function pickDate(ymd) {
    if (!activeInput) return;
    activeInput.value = ymd;
    if (activeBtn) syncTrigger(activeInput, activeBtn);
    activeInput.dispatchEvent(new Event('change', { bubbles: true }));
    modal.classList.remove('open');
  }

  const pairs = [];
  dateInputs.forEach(inp => {
    inp.style.display = 'none';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hd-trigger';
    inp.insertAdjacentElement('afterend', btn);
    syncTrigger(inp, btn);
    pairs.push([inp, btn]);

    btn.addEventListener('click', () => {
      activeInput = inp;
      activeBtn = btn;
      const d = parseYMD(inp.value);
      viewY = d.getFullYear();
      viewM = d.getMonth();
      renderPicker();
      modal.classList.add('open');
    });
  });

  applyModalLang();

  document.getElementById('hdPrev').addEventListener('click', () => { viewM--; if (viewM < 0) { viewM = 11; viewY--; } renderPicker(); });
  document.getElementById('hdNext').addEventListener('click', () => { viewM++; if (viewM > 11) { viewM = 0; viewY++; } renderPicker(); });
  document.getElementById('hdTodayBtn').addEventListener('click', () => pickDate(toYMD(new Date())));
  document.getElementById('hdCloseBtn').addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
  document.getElementById('hdGrid').addEventListener('click', (e) => {
    const c = e.target.closest('[data-ymd]');
    if (c) pickDate(c.dataset.ymd);
  });

  document.body.addEventListener('click', () => {
    setTimeout(() => pairs.forEach(([i, b]) => syncTrigger(i, b)), 40);
  });

  window.addEventListener('storage', (e) => {
    if (e.key === 'muhasaba_lang' || e.key === 'muhasaba_theme' || e.key === 'muhasaba_hijri_offset_v1') {
      applyModalLang();
      pairs.forEach(([i, b]) => syncTrigger(i, b));
      if (modal.classList.contains('open')) renderPicker();
    }
  });
})();