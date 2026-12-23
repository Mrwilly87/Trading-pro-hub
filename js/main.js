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

  // Cookie consent banner
  (function () {
    var key = 'protrade_cookie_consent';
    try {
      if (localStorage.getItem(key) === 'accepted') return;
    } catch (e) { /* ignore storage errors */ }

    var banner = document.createElement('div');
    banner.className = 'cookie-banner show';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.innerHTML =
      '<div class="cookie-inner">' +
        '<p>We use cookies and local storage to improve your experience and keep the site working properly. By continuing, you accept our use of cookies. <a href="privacy.html">Learn more</a></p>' +
        '<div class="cookie-actions">' +
          '<button type="button" class="btn btn-primary btn-sm" id="accept-cookies-btn">Accept cookies</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(banner);

    var btn = document.getElementById('accept-cookies-btn');
    if (btn) {
      btn.addEventListener('click', function () {
        try { localStorage.setItem(key, 'accepted'); } catch (e) { /* ignore */ }
        banner.classList.remove('show');
        banner.remove();
      });
    }
  })();
})();
