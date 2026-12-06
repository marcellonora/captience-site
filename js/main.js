/*
 * Captience — page behaviour.
 *
 * SECTION_ORDER is the single source of truth for section order: sections are
 * placed in <main> and the header nav is built from it. To swap sections, edit
 * this array and nothing else. Each id must match a <section id> in index.html
 * that carries a data-nav-label.
 */
const SECTION_ORDER = ['home', 'what-we-do', 'industry-potential', 'contact'];

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const main = document.getElementById('main');
  const header = document.querySelector('.site-header');
  const nav = document.getElementById('site-nav');
  const navList = nav.querySelector('.site-nav__list');
  const navToggle = document.querySelector('.nav-toggle');

  /* ---- Sections: order + nav ------------------------------------------ */
  const sections = SECTION_ORDER
    .map((id) => {
      const el = document.getElementById(id);
      if (!el) console.warn(`SECTION_ORDER: no <section id="${id}"> in index.html`);
      return el;
    })
    .filter(Boolean);

  const navLinks = new Map();

  sections.forEach((section) => {
    main.appendChild(section); // moves it to the end, so the result follows the array

    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = 'site-nav__link';
    a.href = `#${section.id}`;
    a.textContent = section.dataset.navLabel || section.id;
    li.appendChild(a);
    navList.appendChild(li);
    navLinks.set(section.id, a);
  });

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

  function renderCommunities() {
    const list = document.querySelector('[data-communities]');
    const template = document.getElementById('community-card');
    if (!list || !template) return;

    (config.communities || []).forEach((community) => {
      const card = template.content.firstElementChild.cloneNode(true);
      const revenue = Math.round(community.members * community.monthlyPrice);

      const img = card.querySelector('.community__image');
      img.src = community.image;
      img.alt = community.name;
      card.querySelector('.community__name').textContent = community.name;
      card.querySelector('[data-field="members"]').textContent = formatMembers(community.members);
      card.querySelector('[data-field="price"]').textContent = `${usd.format(community.monthlyPrice)}/month`;
      card.querySelector('[data-field="revenue"]').textContent = usd.format(revenue);

      list.appendChild(card);
    });
  }

  renderCommunities();

  /* ---- Mobile menu ---------------------------------------------------- */
  const mobileQuery = window.matchMedia('(max-width: 760px)');

  function setMenu(open) {
    navToggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }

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

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  updateCurrent();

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

  // If the visitor switches reduced motion on mid-visit, show everything.
  prefersReducedMotion.addEventListener('change', (e) => {
    if (e.matches) revealAll();
  });
})();
