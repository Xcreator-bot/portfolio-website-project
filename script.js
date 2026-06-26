/* =========================================================
   AMMARA MAJEED — PORTFOLIO SCRIPTS
   Vanilla JavaScript (no dependencies)
   ========================================================= */

(function () {
  'use strict';

  // ----- Helpers -----
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // ===========================================================
  // 1. DYNAMIC FOOTER YEAR
  // ===========================================================
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();


  // ===========================================================
  // 2. THEME TOGGLE (light / dark, persisted in localStorage)
  // ===========================================================
  const themeToggle = $('#themeToggle');
  const root = document.documentElement;
  const THEME_KEY = 'ammara-theme';

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0B1115' : '#0F3D3E');
  }

  // Load saved theme or default to light
  const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }


  // ===========================================================
  // 3. MOBILE NAVIGATION TOGGLE
  // ===========================================================
  const menuToggle = $('#menuToggle');
  const navLinks   = $('#navLinks');

  function closeMobileMenu() {
    navLinks?.classList.remove('open');
    menuToggle?.classList.remove('active');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.classList.toggle('active');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    $$('.nav-link', navLinks).forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

    // Close on resize to desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth > 640) closeMobileMenu();
    });
  }


  // ===========================================================
  // 4. NAVBAR — scroll background + active link highlighting
  // ===========================================================
  const navbar = $('#navbar');
  const sections = ['home', 'about', 'skills', 'projects', 'contact']
    .map(id => document.getElementById(id))
    .filter(Boolean);
  const navLinkEls = $$('.nav-link');

  function updateNavbarOnScroll() {
    // Background / shadow
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    }

    // Active section
    const scrollPos = window.scrollY + 120;
    let currentId = sections[0]?.id;
    for (const section of sections) {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    }
    navLinkEls.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', updateNavbarOnScroll, { passive: true });
  updateNavbarOnScroll();


  // ===========================================================
  // 5. SCROLL PROGRESS BAR
  // ===========================================================
  const scrollProgress = $('#scrollProgress');
  function updateScrollProgress() {
    if (!scrollProgress) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    scrollProgress.style.width = `${pct}%`;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });


  // ===========================================================
  // 6. BACK TO TOP BUTTON
  // ===========================================================
  const backToTop = $('#backToTop');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      backToTop.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }


  // ===========================================================
  // 7. TYPING ANIMATION (hero)
  // ===========================================================
  const typedEl = $('#typed');
  if (typedEl) {
    const phrases = [
      'web.',
      'future.',
      'web apps.',
      'real products.',
      'the web.'
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    const TYPE_SPEED = 80;
    const DELETE_SPEED = 40;
    const HOLD_TIME = 1600;

    function type() {
      const current = phrases[phraseIndex];
      if (isDeleting) {
        typedEl.textContent = current.substring(0, charIndex - 1);
        charIndex--;
      } else {
        typedEl.textContent = current.substring(0, charIndex + 1);
        charIndex++;
      }

      let delay = isDeleting ? DELETE_SPEED : TYPE_SPEED;

      if (!isDeleting && charIndex === current.length) {
        delay = HOLD_TIME;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 400;
      }

      setTimeout(type, delay);
    }
    type();
  }


  // ===========================================================
  // 8. SCROLL REVEAL (IntersectionObserver)
  // ===========================================================
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.dataset.delay || '0', 10);
          setTimeout(() => entry.target.classList.add('visible'), delay);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => observer.observe(el));
  } else {
    // Fallback: show everything
    revealEls.forEach(el => el.classList.add('visible'));
  }


  // ===========================================================
  // 9. ANIMATED STAT COUNTERS
  // ===========================================================
  const statNums = $$('.stat-num');
  if ('IntersectionObserver' in window && statNums.length) {
    const statObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        statObserver.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    statNums.forEach(el => statObserver.observe(el));
  } else {
    statNums.forEach(animateCount);
  }

  function animateCount(el) {
    const target = parseFloat(el.dataset.target || '0');
    const isFloat = !Number.isInteger(target);
    const duration = 1600;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = isFloat ? value.toFixed(2) : Math.floor(value);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = isFloat ? target.toFixed(2) : target;
    }
    requestAnimationFrame(tick);
  }


  // ===========================================================
  // 10. SKILL BAR ANIMATIONS
  // ===========================================================
  const skillBars = $$('.skill-bar span');
  if ('IntersectionObserver' in window && skillBars.length) {
    const skillObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('animate');
        skillObserver.unobserve(entry.target);
      });
    }, { threshold: 0.4 });

    skillBars.forEach(bar => skillObserver.observe(bar));
  } else {
    skillBars.forEach(bar => bar.classList.add('animate'));
  }


  // ===========================================================
  // 11. CONTACT FORM VALIDATION
  // ===========================================================
  const contactForm  = $('#contactForm');
  const formStatus   = $('#formStatus');

  function setFieldError(field, message) {
    field.classList.add('invalid');
    const errId = `error-${field.id}`;
    const errEl = document.getElementById(errId);
    if (errEl) errEl.textContent = message;
  }

  function clearFieldError(field) {
    field.classList.remove('invalid');
    const errId = `error-${field.id}`;
    const errEl = document.getElementById(errId);
    if (errEl) errEl.textContent = '';
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  if (contactForm) {
    // Live validation: clear error as user types
    $$('input, textarea', contactForm).forEach(field => {
      field.addEventListener('input', () => clearFieldError(field));
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name    = $('#name');
      const email   = $('#email');
      const message = $('#message');
      let isValid = true;

      // Reset status
      formStatus.textContent = '';
      formStatus.className = 'form-status';

      // Name
      if (!name.value.trim() || name.value.trim().length < 2) {
        setFieldError(name, 'Please enter your name (at least 2 characters).');
        isValid = false;
      }

      // Email
      if (!email.value.trim()) {
        setFieldError(email, 'Email is required.');
        isValid = false;
      } else if (!validateEmail(email.value.trim())) {
        setFieldError(email, 'Please enter a valid email address.');
        isValid = false;
      }

      // Message
      if (!message.value.trim() || message.value.trim().length < 10) {
        setFieldError(message, 'Please write a message (at least 10 characters).');
        isValid = false;
      }

      if (!isValid) {
        formStatus.textContent = 'Please fix the errors above and try again.';
        formStatus.classList.add('error');
        return;
      }

      // Success — in a real app this would POST to a server.
      formStatus.textContent = `Thanks, ${name.value.trim()}! Your message has been received — I'll get back to you soon.`;
      formStatus.classList.add('success');
      contactForm.reset();
    });
  }


  // ===========================================================
  // 12. TILT EFFECT ON HERO CODE CARD (subtle)
  // ===========================================================
  const tiltEl = $('.code-card.tilt');
  if (tiltEl && window.matchMedia('(min-width: 981px)').matches) {
    tiltEl.addEventListener('mousemove', (e) => {
      const rect = tiltEl.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      tiltEl.style.transform = `perspective(1200px) rotateY(${x * 8}deg) rotateX(${-y * 6}deg)`;
    });
    tiltEl.addEventListener('mouseleave', () => {
      tiltEl.style.transform = '';
    });
  }


  // Weather app live demo
  const weatherLink = document.getElementById('weatherLiveLink');
  if (weatherLink) {
    weatherLink.setAttribute('href', 'https://xcreator-bot.github.io/portfolio-website-project/weather-app.html');
  }

  // small console hello
  console.log('Ammara Majeed — Portfolio');

})();
