/**
 * ProTrade frontend UI behavior.
 * Handles: mobile nav, footer year, smooth in-page anchors, support/affiliate link hydration.
 */
(function () {
  'use strict';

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

  setHrefAll('[data-deriv-link]', cfg.derivAffiliateLink || '#');
  setHrefAll('[data-whatsapp-link]', cfg.whatsappLink || '#');
  setHrefAll('[data-telegram-link]', cfg.telegramLink || '#');
  if (cfg.supportEmail) {
    setHrefAll('[data-support-mailto]', 'mailto:' + cfg.supportEmail);
    setHrefAll('[data-support-email]', 'mailto:' + cfg.supportEmail);
    setTextAll('[data-support-email]', cfg.supportEmail);
  }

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
})();
