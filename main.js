/* ==========================================================================
   Qusai Hosari — Coming Soon Interactive Controller
   Faithful to dondregreen.com:
   - Full-screen 12x8 blurred letter matrix -> QUSAI HOSARI focus -> dissolve
     random letters -> FLIP-fly into giant asymmetric QUSAI / HOSARI wordmark
   - Exact 4 saturated duotone themes (Default: #010101 / #FEFAE0)
   - Default English (LTR) with centered Arabic toggle (عربي / EN)
   ========================================================================== */

(() => {
  const THEMES = [
    { id: 'obsidian', bg: '#010101' },
    { id: 'olive',    bg: '#323F18' },
    { id: 'navy',     bg: '#202C60' },
    { id: 'espresso', bg: '#532102' }
  ];

  const COPY = {
    en: {
      dir: 'ltr',
      title: 'Qusai Hosari — Coming Soon | qusaihosari.com',
      langToggle: 'عربي',
      langAria: 'التبديل إلى العربية',
      comingSoon: 'Coming Soon',
      caption: 'QUSAIHOSARI.COM',
      themeLabel: 'CHANGE THEME',
      meta1: 'COMING',
      meta2: 'SOON'
    },
    ar: {
      dir: 'rtl',
      title: 'قصي الحصري — قريباً | qusaihosari.com',
      langToggle: 'EN',
      langAria: 'Switch to English',
      comingSoon: 'قريباً',
      caption: 'QUSAIHOSARI.COM',
      themeLabel: 'تغيير اللون',
      meta1: 'قريباً',
      meta2: '— قصي الحصري'
    }
  };

  const ENGLISH_LINE_1 = 'QUSAI';
  const ENGLISH_LINE_2 = 'HOSARI';
  const ARABIC_LINE_1 = 'قصي';
  const ARABIC_LINE_2 = 'الحصري';
  const ENGLISH_ACTIVE_LETTERS = (ENGLISH_LINE_1 + ENGLISH_LINE_2).split('');
  const ARABIC_ACTIVE_LETTERS = ['ق', 'ص', 'ي', 'ا', 'ل', 'ح', 'ص', 'ر', 'ي'];

  const htmlEl = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const matrixEl = document.getElementById('preloader-matrix');
  const heroStage = document.getElementById('hero-stage');

  const hudTop = document.getElementById('hud-top');
  const hudBottom = document.getElementById('hud-bottom');
  const langToggleBtn = document.getElementById('lang-toggle');
  const langLabel = document.getElementById('lang-label');
  const nameLine1 = document.getElementById('name-line-1');
  const nameLine2 = document.getElementById('name-line-2');
  const comingSoonText = document.getElementById('coming-soon-text');
  const heroCaption = document.getElementById('hero-caption');

  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');
  const metaLine1 = document.getElementById('meta-line-1');
  const metaLine2 = document.getElementById('meta-line-2');

  const clockTimeEl = document.getElementById('clock-time');
  const clockTzEl = document.getElementById('clock-tz');

  let currentLang = localStorage.getItem('qh_v2_lang') === 'ar' ? 'ar' : 'en';
  let currentThemeIdx = Number(localStorage.getItem('qh_v2_theme_idx'));
  if (!Number.isInteger(currentThemeIdx) || currentThemeIdx < 0 || currentThemeIdx >= THEMES.length) {
    currentThemeIdx = 0;
  }

  function renderNameLines(lang) {
    if (lang === 'en') {
      nameLine1.innerHTML = ENGLISH_LINE_1.split('')
        .map((ch, i) => `<span class="hero-char" data-idx="${i}">${ch}</span>`)
        .join('');
      nameLine2.innerHTML = ENGLISH_LINE_2.split('')
        .map((ch, i) => `<span class="hero-char" data-idx="${i + ENGLISH_LINE_1.length}">${ch}</span>`)
        .join('');
    } else {
      nameLine1.textContent = ARABIC_LINE_1;
      nameLine2.textContent = ARABIC_LINE_2;
    }
  }

  function applyTheme(idx) {
    const theme = THEMES[idx];
    htmlEl.setAttribute('data-theme', theme.id);
    if (themeMeta) themeMeta.setAttribute('content', theme.bg);
    localStorage.setItem('qh_v2_theme_idx', String(idx));
  }

  function applyLanguage(lang, animate = false) {
    const content = COPY[lang];
    const swap = () => {
      htmlEl.lang = lang;
      htmlEl.dir = content.dir;
      document.title = content.title;

      langLabel.textContent = content.langToggle;
      langToggleBtn.setAttribute('aria-label', content.langAria);
      renderNameLines(lang);
      comingSoonText.textContent = content.comingSoon;
      heroCaption.textContent = content.caption;
      themeLabel.textContent = content.themeLabel;
      metaLine1.textContent = content.meta1;
      metaLine2.textContent = content.meta2;

      localStorage.setItem('qh_v2_lang', lang);
    };

    if (!animate) {
      swap();
      return;
    }

    heroStage.classList.add('is-switching');
    window.setTimeout(() => {
      swap();
      requestAnimationFrame(() => {
        heroStage.classList.remove('is-switching');
      });
    }, 260);
  }

  function startClock() {
    const tzName = (() => {
      try {
        const parts = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(new Date());
        const tzPart = parts.find((p) => p.type === 'timeZoneName');
        return tzPart ? `(${tzPart.value})` : '(LOCAL)';
      } catch {
        return '(LOCAL)';
      }
    })();

    clockTzEl.textContent = tzName;

    const tick = () => {
      const now = new Date();
      const formatted = now
        .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
        .replace(' ', '');
      clockTimeEl.textContent = formatted;
    };

    tick();
    window.setInterval(tick, 1000);
  }

  function buildMatrix() {
    const isMobile = window.innerWidth <= 720;
    const isArabic = currentLang === 'ar';
    const cols = isMobile ? 6 : 12;
    const rows = isMobile ? 12 : 8;
    const total = cols * rows;
    const alphabet = isArabic
      ? 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'
      : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const activeLetters = isArabic ? ARABIC_ACTIVE_LETTERS : ENGLISH_ACTIVE_LETTERS;
    const gapIndex = isArabic ? 3 : 5;

    matrixEl.classList.toggle('is-arabic', isArabic);
    matrixEl.innerHTML = '';

    for (let i = 0; i < total; i++) {
      const cell = document.createElement('div');
      cell.className = 'matrix-cell';
      const span = document.createElement('span');
      span.className = 'preloader-inactive';
      span.textContent = alphabet[Math.floor(Math.random() * alphabet.length)];
      cell.appendChild(span);
      matrixEl.appendChild(cell);
    }

    const usedIndices = new Set();
    const activeSpans = [];

    activeLetters.forEach((ch, idx) => {
      let cellIdx;
      const col = isMobile ? idx % cols : idx + (idx >= gapIndex ? 2 : 1);
      do {
        const row = Math.floor(Math.random() * rows);
        cellIdx = row * cols + (col % cols);
      } while (usedIndices.has(cellIdx));
      usedIndices.add(cellIdx);

      const cell = matrixEl.children[cellIdx];
      if (cell) {
        cell.innerHTML = '';
        const span = document.createElement('span');
        span.className = 'preloader-active';
        span.dataset.idx = String(idx);
        span.textContent = ch;
        cell.appendChild(span);
        activeSpans.push(span);
      }
    });

    return activeSpans;
  }

  function runMatrixEntrance() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !matrixEl) {
      if (matrixEl) matrixEl.classList.add('is-done');
      return;
    }

    const activeSpans = buildMatrix();
    const heroChars = Array.from(document.querySelectorAll('.hero-char'));
    const revealItems = Array.from(document.querySelectorAll('.reveal-item'));

    if (typeof window.gsap === 'undefined') {
      window.setTimeout(() => matrixEl.classList.add('is-done'), 900);
      return;
    }

    const gsap = window.gsap;

    gsap.set([hudTop, hudBottom, ...revealItems], { opacity: 0, y: 10 });
    if (currentLang === 'en' && heroChars.length === activeSpans.length) {
      gsap.set(heroChars, { opacity: 0 });
    } else {
      gsap.set([nameLine1, nameLine2], { opacity: 0, filter: 'blur(14px)' });
    }

    const tl = gsap.timeline();

    // 1. Active letters rack into crisp focus
    tl.to('.preloader-active', {
      opacity: 1,
      filter: 'blur(0px)',
      duration: 0.48,
      stagger: 0.065,
      ease: 'power2.out'
    }, 0.25)

    // 2. Background random letters dissolve
    .to('.preloader-inactive', {
      opacity: 0,
      filter: 'blur(3px)',
      duration: 0.42,
      stagger: { each: 0.004, from: 'random' },
      ease: 'power2.in'
    }, '-=0.1')

    // 3. Dramatic beat on floating sharp letters
    .to({}, { duration: 0.24 })

    // 4. FLIP-fly into massive QUSAI / HOSARI wordmark
    .add(() => {
      matrixEl.classList.add('is-transparent');

      if (currentLang === 'en' && heroChars.length === activeSpans.length) {
        activeSpans.forEach((span, idx) => {
          const target = heroChars[idx];
          const fromRect = span.getBoundingClientRect();
          const toRect = target.getBoundingClientRect();

          const dx = (toRect.left + toRect.width / 2) - (fromRect.left + fromRect.width / 2);
          const dy = (toRect.top + toRect.height / 2) - (fromRect.top + fromRect.height / 2);
          const scale = toRect.height / Math.max(fromRect.height, 1);

          gsap.to(span, {
            x: dx,
            y: dy,
            scale: scale,
            duration: 0.95,
            ease: 'power4.inOut'
          });
        });

        gsap.delayedCall(0.92, () => {
          gsap.set(heroChars, { opacity: 1 });
          matrixEl.classList.add('is-done');
        });
      } else {
        // Arabic: fly the first 3 letters (ق ص ي) into قصي and next 6 (ا ل ح ص ر ي) into الحصري
        const rect1 = nameLine1.getBoundingClientRect();
        const rect2 = nameLine2.getBoundingClientRect();

        activeSpans.forEach((span, idx) => {
          const isFirstWord = idx < 3;
          const targetRect = isFirstWord ? rect1 : rect2;
          const localIdx = isFirstWord ? idx : idx - 3;
          const count = isFirstWord ? 3 : 6;
          // Distribute RTL across the target word's horizontal span
          const progress = (localIdx + 0.5) / count;
          const targetX = targetRect.right - targetRect.width * progress;
          const targetY = targetRect.top + targetRect.height * 0.5;

          const fromRect = span.getBoundingClientRect();
          const dx = targetX - (fromRect.left + fromRect.width / 2);
          const dy = targetY - (fromRect.top + fromRect.height / 2);
          const scale = (targetRect.height * 0.85) / Math.max(fromRect.height, 1);

          gsap.to(span, {
            x: dx,
            y: dy,
            scale: scale,
            duration: 0.85,
            ease: 'power4.inOut'
          });
        });

        gsap.to(activeSpans, {
          opacity: 0,
          filter: 'blur(6px)',
          duration: 0.3,
          delay: 0.68,
          onComplete: () => matrixEl.classList.add('is-done')
        });

        gsap.to([nameLine1, nameLine2], {
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.55,
          delay: 0.58,
          ease: 'power3.out'
        });
      }
    })

    // 5. Reveal HUD & Coming Soon
    .to([hudTop, hudBottom], {
      opacity: 1,
      y: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: 'power3.out'
    }, '+=0.55')
    .to(revealItems, {
      opacity: 1,
      y: 0,
      duration: 0.7,
      ease: 'power3.out'
    }, '-=0.45');
  }

  themeToggleBtn.addEventListener('click', () => {
    currentThemeIdx = (currentThemeIdx + 1) % THEMES.length;
    applyTheme(currentThemeIdx);
  });

  langToggleBtn.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'ar' : 'en';
    applyLanguage(currentLang, true);
  });

  applyTheme(currentThemeIdx);
  applyLanguage(currentLang, false);
  startClock();

  window.addEventListener('load', runMatrixEntrance);
})();
