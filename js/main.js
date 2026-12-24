/**
 * ProTrade frontend UI behavior.
 * Handles: mobile nav, footer year, smooth in-page anchors, support/affiliate link hydration.
 */
(function () {
  'use strict';

  // Enable CSS scroll-reveal initial state only when JS is running
  document.documentElement.classList.add('js-reveal');

  var cfg = window.PROTRADE_CONFIG || {};

  // Footer year
  var yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile nav (supports ProTrade markup: .nav-toggle + #main-nav.nav-menu)
  var toggle = document.querySelector('.nav-toggle') || document.getElementById('menu-toggle');
  var nav = document.getElementById('main-nav') || document.getElementById('mobile-nav');

  function openNav() {
    if (!toggle || !nav) return;
    toggle.classList.add('active');
    nav.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  }
  function closeNav() {
    if (!toggle || !nav) return;
    toggle.classList.remove('active');
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      if (nav.classList.contains('open')) closeNav(); else openNav();
    });

    nav.querySelectorAll('a[href]').forEach(function (link) {
      link.addEventListener('click', function () { closeNav(); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeNav();
        toggle.focus();
      }
    });

    var resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 920) closeNav();
      }, 100);
    });
  }

  // Smooth anchor offset for sticky header
  var header = document.querySelector('.site-header');
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var headerH = header ? header.offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
      history.pushState(null, '', id);
    });
  });

  // Hydrate config-driven links
  function setHrefAll(selector, href) {
    if (!href) return;
    document.querySelectorAll(selector).forEach(function (el) { el.setAttribute('href', href); });
  }
  function setTextAll(selector, text) {
    if (!text) return;
    document.querySelectorAll(selector).forEach(function (el) { el.textContent = text; });
  }

  setHrefAll('[data-whatsapp-link]', cfg.whatsappLink || '#');
  setHrefAll('[data-telegram-link]', cfg.telegramLink || '#');
  setHrefAll('[data-telegram-public-link]', cfg.telegramPublicLink || cfg.telegramLink || '#');
  if (cfg.supportEmail) {
    setHrefAll('[data-support-mailto]', 'mailto:' + cfg.supportEmail);
    setHrefAll('[data-support-email]', 'mailto:' + cfg.supportEmail);
    setTextAll('[data-support-email]', cfg.supportEmail);
    setTextAll('[data-support-email-text]', cfg.supportEmail);
  }
  if (cfg.whatsappDisplay) {
    setTextAll('[data-whatsapp-display]', cfg.whatsappDisplay);
  }
  if (cfg.businessLocation) {
    setTextAll('[data-business-location]', cfg.businessLocation);
  }

  // Trust badges marquee: repeat complete 5-badge groups evenly for a seamless slow right-to-left loop
  (function () {
    var marquee = document.querySelector('.trust-marquee');
    var track = marquee && marquee.querySelector('.trust-track');
    var group = track && track.querySelector('.trust-group');
    if (!marquee || !track || !group) return;

    var sample = group.cloneNode(true);
    sample.removeAttribute('aria-hidden');
    if (!sample.children.length) return;

    function build() {
      // Measure one clean, complete group before rendering the loop
      var probe = sample.cloneNode(true);
      probe.style.visibility = 'hidden';
      probe.style.position = 'absolute';
      track.innerHTML = '';
      track.appendChild(probe);
      var singleWidth = probe.scrollWidth;
      probe.remove();

      // Even number of identical groups guarantees -50% is an exact whole number of groups
      var groups = Math.max(2, Math.ceil((marquee.clientWidth * 2) / Math.max(singleWidth, 1)));
      if (groups % 2 !== 0) groups += 1;

      track.innerHTML = '';
      for (var i = 0; i < groups; i++) {
        var g = sample.cloneNode(true);
        if (i > 0) g.setAttribute('aria-hidden', 'true');
        track.appendChild(g);
      }

      // Keep the movement slow and steady (~26px/s) at any screen size
      track.style.animationDuration = ((singleWidth * groups / 2) / 26).toFixed(1) + 's';
    }

    build();
    var resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 150);
    });
  })();

  // Cookie consent banner (Accept All / Essential Only)
  (function () {
    var key = 'protrade_cookie_consent';
    try {
      var saved = localStorage.getItem(key);
      if (saved === 'all' || saved === 'essential') return;
    } catch (e) { /* ignore storage errors */ }

    var banner = document.createElement('div');
    banner.className = 'cookie-banner show';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.setAttribute('aria-live', 'polite');
    banner.innerHTML =
      '<div class="cookie-inner">' +
        '<div class="cookie-copy">' +
          '<p class="cookie-title">Cookie preferences</p>' +
          '<p>We use essential cookies to keep the site working, and optional cookies/local storage to improve your experience. Choose your preference. <a href="privacy.html">Privacy Policy</a></p>' +
        '</div>' +
        '<div class="cookie-actions">' +
          '<button type="button" class="btn btn-primary btn-sm" id="cookie-accept-all">Accept All</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="cookie-essential-only">Essential Only</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(banner);

    function saveChoice(value) {
      try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
      banner.classList.remove('show');
      banner.remove();
    }

    var acceptAll = document.getElementById('cookie-accept-all');
    var essentialOnly = document.getElementById('cookie-essential-only');
    if (acceptAll) acceptAll.addEventListener('click', function () { saveChoice('all'); });
    if (essentialOnly) essentialOnly.addEventListener('click', function () { saveChoice('essential'); });
  })();

  // Subtle scroll fade-up (IntersectionObserver; fast 0.4s, no waiting on mobile)
  (function () {
    var targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(targets, function (el) { el.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
    Array.prototype.forEach.call(targets, function (el) { observer.observe(el); });
  })();

  // Smooth FAQ accordion (CSS grid-template-rows: 0fr -> 1fr)
  (function () {
    var questions = document.querySelectorAll('.faq-question');
    Array.prototype.forEach.call(questions, function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.closest('.faq-item');
        if (!item) return;
        var open = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
  })();
})();
