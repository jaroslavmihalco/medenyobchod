/* ════════════════════════════════════════════════════════════════
   main.js  –  Medený Obchod v2
   ════════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. NAVBAR – scroll efekt ─────────────────────────────── */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── 2. HAMBURGER MENU ────────────────────────────────────── */
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu   = document.querySelector('.nav-menu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('active');
      navToggle.classList.toggle('active', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    // Zatvoriť menu po kliknutí na odkaz
    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ── 3. CENNÍK – prepínanie kategórií ────────────────────── */
  const tabs     = document.querySelectorAll('.cennik-tab');
  const sections = document.querySelectorAll('.cennik-section');
  if (tabs.length) {
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.target;
        tabs.forEach(t => t.classList.remove('active'));
        sections.forEach(s => s.classList.remove('active'));
        tab.classList.add('active');
        const sec = document.getElementById(target);
        if (sec) sec.classList.add('active');
      });
    });
  }

  /* ── 4. FORMULÁR – pole pre drôt ─────────────────────────── */
  const typSelect  = document.getElementById('typ');
  const drotFields = document.querySelector('.drot-fields');
  if (typSelect && drotFields) {
    const toggleDrot = () => {
      const isDrot = typSelect.value === 'Medený drôt';
      drotFields.style.display = isDrot ? 'block' : 'none';
      drotFields.querySelectorAll('input, select').forEach(el => {
        el.required = isDrot;
      });
    };
    typSelect.addEventListener('change', toggleDrot);
    toggleDrot();
  }

  /* ── 5. SCROLL FADE-IN ───────────────────────────────────── */
  const fadeEls = document.querySelectorAll('.fade-in');
  if (fadeEls.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    fadeEls.forEach(el => io.observe(el));
  }

  /* ── 6. READING PROGRESS BAR ─────────────────────────────── */
  const progressBar = document.getElementById('readingProgress');
  if (progressBar) {
    const updateProgress = () => {
      const scrollTop  = window.scrollY;
      const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
      const pct        = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = Math.min(pct, 100) + '%';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
  }

  /* ── 7. BACK-TO-TOP ──────────────────────────────────────── */
  const backBtn = document.getElementById('backTopBtn');
  if (backBtn) {
    window.addEventListener('scroll', () => {
      backBtn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    backBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ── 8. COOKIE CONSENT ───────────────────────────────────── */
  const cookieBar     = document.getElementById('cookieBar');
  const cookieAccept  = document.getElementById('cookieAccept');
  const cookieDecline = document.getElementById('cookieDecline');
  const COOKIE_KEY    = 'mo_cookies_ok';

  if (cookieBar && !localStorage.getItem(COOKIE_KEY)) {
    // Ukáž banner s miernym oneskorením
    setTimeout(() => cookieBar.classList.add('visible'), 1200);
  }
  const hideCookie = (save) => {
    if (save) localStorage.setItem(COOKIE_KEY, '1');
    cookieBar.classList.remove('visible');
  };
  cookieAccept?.addEventListener('click',  () => hideCookie(true));
  cookieDecline?.addEventListener('click', () => hideCookie(false));

  /* ── 9. SUBMIT – loading stav ────────────────────────────── */
  const contactForm = document.getElementById('contactForm');
  const submitBtn   = document.getElementById('submitBtn');
  if (contactForm && submitBtn) {
    contactForm.addEventListener('submit', () => {
      submitBtn.classList.add('sending');
      submitBtn.textContent = 'Odosielam...';
    });
  }

  /* ── 10. SUCCESS TOAST s číslom objednávky ───────────────── */
  const params = new URLSearchParams(window.location.search);
  if (params.get('sent') === '1') {
    const orderNum = params.get('order') || '';

    // Vytvorí toast
    const toast = document.createElement('div');
    toast.className = 'order-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <div class="toast-icon">✅</div>
      <p class="toast-title">Vaša správa bola úspešne odoslaná!</p>
      ${orderNum ? `<span class="toast-num">${orderNum}</span>
      <p class="toast-sub">Toto je číslo vašej požiadavky – prosím, poznačte si ho.<br>
        Potvrdenie ste dostali na váš e-mail (ak ste ho uviedli).</p>` : ''}
      <button class="toast-close" aria-label="Zavrieť">Zavrieť</button>
    `;
    document.body.appendChild(toast);

    // Animácia
    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('visible'));
    });

    // Zavrieť
    const close = () => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 400);
      // Vyčisti URL
      const url = new URL(window.location.href);
      url.searchParams.delete('sent');
      url.searchParams.delete('order');
      window.history.replaceState({}, '', url.toString());
    };
    toast.querySelector('.toast-close').addEventListener('click', close);
    setTimeout(close, 12000);

    // Scrollni na formulár
    setTimeout(() => {
      document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth' });
    }, 300);
  }

});
