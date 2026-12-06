/*
 * Captience — page behaviour.
 *
 * SECTION_ORDER is the single source of truth for section order: sections are
 * placed in <main> and the header nav is built from it. To swap sections, edit
 * this array and nothing else. Each id must match a <section id> in index.html
 * that carries a data-nav-label.
 *
 * Other pages (privacy.html) load this file too. They have the same header but
 * none of the sections, so their nav is built from the same array as links back
 * to index.html, labelled from the ids ("what-we-do" -> "What we do"). Keep each
 * id the lower-case, hyphenated form of its data-nav-label so both pages match.
 */
const SECTION_ORDER = ['home', 'what-we-do', 'industry-potential', 'contact'];

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const main = document.getElementById('main');
  const header = document.querySelector('.site-header');
  const nav = document.getElementById('site-nav');
  const navList = nav && nav.querySelector('.site-nav__list');
  const navToggle = document.querySelector('.nav-toggle');
  const isHomePage = Boolean(document.querySelector('section[data-nav-label]'));

  /* ---- Sections: order + nav ------------------------------------------ */
  const sections = !isHomePage ? [] : SECTION_ORDER
    .map((id) => {
      const el = document.getElementById(id);
      if (!el) console.warn(`SECTION_ORDER: no <section id="${id}"> in index.html`);
      return el;
    })
    .filter(Boolean);

  const navLinks = new Map();

  function addNavLink(id, href, label) {
    if (!navList) return;
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = 'site-nav__link';
    a.href = href;
    a.textContent = label;
    li.appendChild(a);
    navList.appendChild(li);
    navLinks.set(id, a);
  }

  if (isHomePage) {
    sections.forEach((section) => {
      main.appendChild(section); // moves it to the end, so the result follows the array
      addNavLink(section.id, `#${section.id}`, section.dataset.navLabel || section.id);
    });
  } else {
    const labelFromId = (id) => id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, ' ');
    SECTION_ORDER.forEach((id) => addNavLink(id, `index.html#${id}`, labelFromId(id)));
  }

  /* ---- Skip link ------------------------------------------------------ */
  // Focus <main> directly rather than following href="#main", which would
  // leave the page on 404.html (its <base> points "#main" at the home page).
  const skipLink = document.querySelector('.skip-link');
  if (skipLink && main) {
    skipLink.addEventListener('click', (e) => {
      e.preventDefault();
      main.focus();
      main.scrollIntoView({ block: 'start' });
    });
  }

  const config = window.CAPTIENCE_CONFIG || {};

  /* ---- Links from config.js ------------------------------------------- */
  const links = config.links || {};
  document.querySelectorAll('[data-link]').forEach((el) => {
    const url = links[el.dataset.link];
    if (url) el.setAttribute('href', url);
  });

  /* ---- Industry potential cards from config.js ------------------------ */
  const usd = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });

  // Skool-style compact count: 989, 2k, 8.4k, 27.9k, 1.2m.
  function formatMembers(n) {
    const compact = (value, suffix) => `${Math.round(value * 10) / 10}${suffix}`;
    if (n >= 1e6) return compact(n / 1e6, 'm');
    if (n >= 1e3) return compact(n / 1e3, 'k');
    return String(n);
  }

  // Revenue is shown three times over, so the count-up can't hurt anyone:
  // - a visually hidden copy with the final figure, for screen readers;
  // - an invisible "sizer" copy of the final figure, which reserves its width;
  // - the visible copy (aria-hidden), which the count-up animates. It holds
  //   the final figure until the animation starts, so if anything fails the
  //   right number is already on screen.
  function renderRevenue(el, value) {
    const text = usd.format(value);
    el.textContent = '';
    el.insertAdjacentHTML('beforeend',
      '<span class="visually-hidden"></span>' +
      '<span class="count" aria-hidden="true"><span class="count__sizer"></span><span class="count__live"></span></span>');
    el.querySelector('.visually-hidden').textContent = text;
    el.querySelector('.count__sizer').textContent = text;
    const live = el.querySelector('.count__live');
    live.textContent = text;
    live.dataset.countTo = String(value);
  }

  function renderCommunities() {
    const list = document.querySelector('[data-communities]');
    const template = document.getElementById('community-card');
    if (!list || !template) return;

    (config.communities || []).forEach((community) => {
      const card = template.content.firstElementChild.cloneNode(true);
      const revenue = Math.round(community.members * community.monthlyPrice);

      const img = card.querySelector('.community__image');
      img.src = community.image;
      img.alt = community.imageAlt || community.name;
      card.querySelector('.community__name').textContent = community.name;
      card.querySelector('[data-field="members"]').textContent = formatMembers(community.members);
      card.querySelector('[data-field="price"]').textContent = `${usd.format(community.monthlyPrice)}/month`;
      renderRevenue(card.querySelector('[data-field="revenue"]'), revenue);

      list.appendChild(card);
    });
  }

  renderCommunities();

  /* ---- Contact: config ------------------------------------------------ */
  const contactConfig = config.contact || {};

  // An empty or leftover placeholder value counts as not set: that widget is left out.
  function configuredValue(value) {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    return trimmed && !trimmed.startsWith('REPLACE_WITH_') ? trimmed : null;
  }

  function httpsUrl(value, isAllowed) {
    if (!value) return null;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && isAllowed(url) ? url : null;
    } catch (e) {
      return null;
    }
  }

  const calendlyRaw = configuredValue(contactConfig.calendlyUrl);
  const formspreeRaw = configuredValue(contactConfig.formspreeEndpoint);
  const turnstileKey = configuredValue(contactConfig.turnstileSiteKey);

  const calendlyUrl = httpsUrl(calendlyRaw,
    (u) => u.hostname === 'calendly.com' || u.hostname.endsWith('.calendly.com'));
  const formspreeUrl = httpsUrl(formspreeRaw,
    (u) => u.hostname === 'formspree.io' && /^\/f\/[\w-]+\/?$/.test(u.pathname));

  if (calendlyRaw && !calendlyUrl) console.warn('config.js: calendlyUrl must be an https://calendly.com/… link.');
  if (formspreeRaw && !formspreeUrl) console.warn('config.js: formspreeEndpoint must look like https://formspree.io/f/your-form-id.');
  if (turnstileKey && turnstileKey.length > 30) {
    console.warn('config.js: turnstileSiteKey is unusually long. Check it is the public SITE key, not the secret key.');
  }

  function showLoadError(name) {
    const note = document.querySelector(`[data-load-error="${name}"]`);
    if (note) note.hidden = false;
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  // Third-party widgets load only when Contact is getting close to view.
  function whenNear(el, callback) {
    if (!('IntersectionObserver' in window)) {
      callback();
      return;
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        io.disconnect();
        afterCountUps(callback); // keep heavy third-party scripts out of the count-up
      }
    }, { rootMargin: '600px 0px' });
    io.observe(el);
  }

  /* ---- Contact: Calendly inline embed --------------------------------- */
  const bookingEl = document.querySelector('[data-calendly]');

  if (bookingEl) {
    if (!calendlyUrl) {
      bookingEl.hidden = true;
      console.warn('config.js: calendlyUrl is not set, so the booking calendar is hidden.');
    } else {
      // Colours match the design tokens (Calendly applies them on paid plans only).
      const embedUrl = new URL(calendlyUrl.href);
      const params = {
        hide_event_type_details: '1',
        hide_gdpr_banner: '1',
        background_color: '1b357f',
        text_color: 'ffffff',
        primary_color: '3963ff'
      };
      Object.entries(params).forEach(([key, value]) => {
        if (!embedUrl.searchParams.has(key)) embedUrl.searchParams.set(key, value);
      });

      bookingEl.classList.add('is-active');
      whenNear(bookingEl, () => {
        loadScript('https://assets.calendly.com/assets/external/widget.js')
          .then(() => window.Calendly.initInlineWidget({ url: embedUrl.href, parentElement: bookingEl }))
          .catch(() => {
            bookingEl.hidden = true;
            showLoadError('calendly');
          });
      });
    }
  }

  /* ---- Contact: form + Turnstile -------------------------------------- */
  const form = document.querySelector('[data-contact-form]');

  if (form) {
    const status = form.querySelector('[data-form-status]');
    const submit = form.querySelector('.contact-form__submit');
    const inputs = Array.from(form.querySelectorAll('.field__input, .consent__box'));
    const captcha = form.querySelector('.captcha');
    const captchaWidget = captcha.querySelector('[data-turnstile]');
    const captchaError = captcha.querySelector('.field__error');

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    let attempted = false;
    let captchaToken = null;
    let turnstileWidgetId = null;

    if (formspreeUrl) form.action = formspreeUrl.href;
    else console.warn('config.js: formspreeEndpoint is not set, so the form cannot send.');

    /* Turnstile */
    function setCaptchaError(message) {
      captchaError.textContent = message;
      captchaError.hidden = !message;
    }

    if (!turnstileKey) {
      captchaWidget.hidden = true;
      console.warn('config.js: turnstileSiteKey is not set, so the form has no captcha.');
    } else {
      whenNear(form, () => {
        window.captienceTurnstileReady = () => {
          turnstileWidgetId = window.turnstile.render(captchaWidget, {
            sitekey: turnstileKey,
            theme: 'dark',
            size: form.clientWidth < 320 ? 'compact' : 'normal',
            callback: (token) => {
              captchaToken = token;
              setCaptchaError('');
            },
            'expired-callback': () => { captchaToken = null; },
            'error-callback': () => { captchaToken = null; }
          });
        };
        loadScript('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=captienceTurnstileReady')
          .catch(() => setCaptchaError(captcha.dataset.msgLoadError));
      });
    }

    /* Validation (messages live in data-msg-* attributes in index.html) */
    function validate(el) {
      if (el.type === 'checkbox') return el.required && !el.checked ? el.dataset.msgRequired : '';

      const value = el.value.trim();
      if (!value) return el.required ? el.dataset.msgRequired : '';
      if (el.type === 'email' && !EMAIL_RE.test(value)) return el.dataset.msgInvalid;
      if (el.type === 'tel') {
        const digits = value.replace(/\D/g, '');
        if (!/^[+\d\s().-]+$/.test(value) || digits.length < 7 || digits.length > 15) return el.dataset.msgInvalid;
      }
      return '';
    }

    function setFieldError(el, message) {
      const error = document.getElementById(el.getAttribute('aria-describedby'));
      error.textContent = message;
      error.hidden = !message;
      if (message) el.setAttribute('aria-invalid', 'true');
      else el.removeAttribute('aria-invalid');
    }

    inputs.forEach((el) => {
      // Re-check as people fix things, once they've tried to send or a field is flagged.
      el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => {
        if (attempted || el.hasAttribute('aria-invalid')) setFieldError(el, validate(el));
      });
      // Catch a mistyped email or phone number as soon as they leave the field.
      if (el.type !== 'checkbox') {
        el.addEventListener('blur', () => {
          if (el.value.trim()) setFieldError(el, validate(el));
        });
      }
    });

    function setStatus(kind, message) {
      status.textContent = message;
      status.classList.toggle('is-success', kind === 'success');
      status.classList.toggle('is-error', kind === 'error');
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      attempted = true;
      setStatus('', '');

      let firstInvalid = null;
      inputs.forEach((el) => {
        const message = validate(el);
        setFieldError(el, message);
        if (message && !firstInvalid) firstInvalid = el;
      });

      const captchaMissing = Boolean(turnstileKey) && !captchaToken;
      setCaptchaError(captchaMissing ? captcha.dataset.msgRequired : '');

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }
      if (captchaMissing) {
        captcha.scrollIntoView({ block: 'center', behavior: prefersReducedMotion.matches ? 'auto' : 'smooth' });
        return;
      }
      if (!formspreeUrl) {
        setStatus('error', status.dataset.msgError);
        status.focus();
        return;
      }

      const data = new FormData(form);
      if (captchaToken) data.set('cf-turnstile-response', captchaToken);

      submit.disabled = true;
      form.setAttribute('aria-busy', 'true');
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      try {
        const response = await fetch(formspreeUrl.href, {
          method: 'POST',
          body: data,
          headers: { Accept: 'application/json' },
          signal: controller.signal
        });
        if (!response.ok) throw new Error(`Formspree responded with ${response.status}`);

        form.reset();
        attempted = false;
        inputs.forEach((el) => setFieldError(el, ''));
        setStatus('success', status.dataset.msgSuccess);
      } catch (error) {
        console.error('Contact form:', error);
        setStatus('error', status.dataset.msgError);
      } finally {
        clearTimeout(timeout);
        submit.disabled = false;
        form.removeAttribute('aria-busy');
        // A Turnstile token works once, so get a fresh one for the next send.
        if (turnstileWidgetId !== null && window.turnstile) {
          window.turnstile.reset(turnstileWidgetId);
          captchaToken = null;
        }
        status.focus();
      }
    });
  }

  /* ---- Mobile menu ---------------------------------------------------- */
  if (navList && navToggle) {
    const mobileQuery = window.matchMedia('(max-width: 760px)');

    const setMenu = (open) => {
      navToggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };

    navToggle.hidden = false;
    navToggle.addEventListener('click', () => {
      setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        navToggle.focus();
      }
    });
    document.addEventListener('click', (e) => {
      if (nav.classList.contains('is-open') && !header.contains(e.target)) setMenu(false);
    });
    mobileQuery.addEventListener('change', () => setMenu(false));
  }

  /* ---- Active nav item (scroll-spy) ----------------------------------- */
  // A section is current once its top passes a line ~35% down the visible
  // area below the header. At the very bottom of the page the last one wins.
  let currentId = null;

  function setCurrent(id) {
    if (id === currentId) return;
    currentId = id;
    navLinks.forEach((a, key) => {
      if (key === id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  function updateCurrent() {
    const headerH = header.offsetHeight;
    const line = headerH + (window.innerHeight - headerH) * 0.35;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

    let id = sections[0] && sections[0].id;
    if (atBottom && sections.length) {
      id = sections[sections.length - 1].id;
    } else {
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) id = section.id;
      }
    }
    setCurrent(id);
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateCurrent();
      ticking = false;
    });
  }

  if (sections.length) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateCurrent();
  }

  /* ---- Reveal on scroll ----------------------------------------------- */
  // Elements that come into view together (a heading and its cards, a row
  // of cards) are staggered in document order. Elements that set their own
  // --reveal-delay inline (the hero) keep it.
  const STAGGER_MS = 80;
  const MAX_STAGGER_STEPS = 8;
  const revealEls = document.querySelectorAll('.reveal');

  function revealAll() {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    revealAll();
  } else {
    const observer = new IntersectionObserver((entries) => {
      const entering = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target)
        .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

      entering.forEach((el, i) => {
        if (!el.style.getPropertyValue('--reveal-delay')) {
          el.style.setProperty('--reveal-delay', `${Math.min(i, MAX_STAGGER_STEPS) * STAGGER_MS}ms`);
        }
        el.classList.add('is-visible');
        observer.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ---- Industry potential: revenue count-up ---------------------------- */
  // Each card's revenue counts up from $0 once, the first time it comes into
  // view, easing out over COUNT_MS. Cards entering together start
  // COUNT_STAGGER_MS apart. Reduced motion (or no IntersectionObserver) keeps
  // the final figure that renderRevenue already put on screen.
  const COUNT_MS = 1200;
  const COUNT_STAGGER_MS = 120;
  let activeCounts = 0;
  let afterCountQueue = [];

  // Runs callback once no count-up is running. The short wait lets a count-up
  // that is about to start (same scroll) register first.
  function afterCountUps(callback) {
    setTimeout(() => {
      if (activeCounts === 0) callback();
      else afterCountQueue.push(callback);
    }, 60);
  }

  function countFinished() {
    activeCounts = Math.max(0, activeCounts - 1);
    if (activeCounts === 0) {
      const queued = afterCountQueue;
      afterCountQueue = [];
      queued.forEach((cb) => cb());
    }
  }
  const counters = Array.from(document.querySelectorAll('.count__live[data-count-to]'));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function showFinal(el) {
    el.textContent = usd.format(Number(el.dataset.countTo));
    if (el.dataset.counting) {
      delete el.dataset.counting;
      countFinished();
    }
    el.dataset.counted = 'true';
  }

  function countUp(el, delay) {
    const target = Number(el.dataset.countTo);
    let start = null;
    activeCounts += 1;
    el.dataset.counting = 'true';
    const frame = (now) => {
      if (el.dataset.counted) return; // finished early (e.g. reduced motion switched on)
      if (start === null) start = now;
      const t = Math.min((now - start) / COUNT_MS, 1);
      el.textContent = usd.format(Math.round(target * easeOutCubic(t)));
      if (t < 1) requestAnimationFrame(frame);
      else showFinal(el);
    };
    setTimeout(() => requestAnimationFrame(frame), delay);
    // Safety net: if frames stall (background tab, busy page), land on the
    // final figure anyway shortly after the animation should have ended.
    setTimeout(() => { if (!el.dataset.counted) showFinal(el); }, delay + COUNT_MS + 300);
  }

  if (counters.length && !prefersReducedMotion.matches && 'IntersectionObserver' in window
      && 'requestAnimationFrame' in window) {
    counters.forEach((el) => { el.textContent = usd.format(0); });

    const countObserver = new IntersectionObserver((entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target)
        .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
        .forEach((el, i) => {
          countObserver.unobserve(el); // once only: never restarts on re-entry
          countUp(el, i * COUNT_STAGGER_MS);
        });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 1 });

    counters.forEach((el) => countObserver.observe(el));
  }

  // If the visitor switches reduced motion on mid-visit, show everything.
  prefersReducedMotion.addEventListener('change', (e) => {
    if (!e.matches) return;
    revealAll();
    counters.forEach(showFinal);
  });
})();
