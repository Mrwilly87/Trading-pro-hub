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
  // Hero XAU/USD live market simulation (visual only)
  (function () {
    var canvas = document.getElementById('hero-sim-chart');
    var priceEl = document.getElementById('hero-sim-price');
    var changeEl = document.getElementById('hero-sim-change');
    var timeEl = document.getElementById('hero-sim-time');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var points = [];
    var maxPoints = 90;
    var price = 2342.5;
    var base = 2338.2;
    var lastPrice = price;

    function rand(min, max) { return Math.random() * (max - min) + min; }
    function fmtPrice(v) { return v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
    function fmtTime(d) {
      return String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0') + ':' + String(d.getSeconds()).padStart(2,'0');
    }

    function seed() {
      points = [];
      var p = base;
      for (var i = 0; i < maxPoints; i++) {
        p += rand(-1.8, 1.9);
        p = Math.max(base - 12, Math.min(base + 18, p));
        points.push(p);
      }
      price = points[points.length - 1];
      lastPrice = price;
    }

    function resize() {
      var dpr = window.devicePixelRatio || 1;
      var w = canvas.clientWidth || 600;
      var h = canvas.clientHeight || 260;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function draw() {
      var w = canvas.clientWidth || 600;
      var h = canvas.clientHeight || 260;
      ctx.clearRect(0, 0, w, h);

      var pad = { t: 18, r: 52, b: 22, l: 8 };
      var gw = w - pad.l - pad.r;
      var gh = h - pad.t - pad.b;
      var min = Math.min.apply(null, points);
      var max = Math.max.apply(null, points);
      var range = Math.max(4, max - min);
      min -= range * 0.12;
      max += range * 0.12;
      range = max - min;

      function xFor(i) { return pad.l + (i / (maxPoints - 1)) * gw; }
      function yFor(v) { return pad.t + (1 - (v - min) / range) * gh; }

      // grid
      ctx.strokeStyle = '#1a2838';
      ctx.lineWidth = 1;
      ctx.fillStyle = '#7f93a8';
      ctx.font = '11px -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif';
      ctx.textAlign = 'left';
      for (var g = 0; g < 4; g++) {
        var gv = min + (range * g / 3);
        var gy = yFor(gv);
        ctx.beginPath();
        ctx.moveTo(pad.l, gy + 0.5);
        ctx.lineTo(w - pad.r, gy + 0.5);
        ctx.stroke();
        ctx.fillText(gv.toFixed(1), w - pad.r + 6, gy + 4);
      }

      // area
      ctx.beginPath();
      for (var i = 0; i < points.length; i++) {
        var x = xFor(i);
        var y = yFor(points[i]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.lineTo(xFor(points.length - 1), pad.t + gh);
      ctx.lineTo(xFor(0), pad.t + gh);
      ctx.closePath();
      var grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + gh);
      grad.addColorStop(0, 'rgba(16,185,129,0.28)');
      grad.addColorStop(1, 'rgba(16,185,129,0.0)');
      ctx.fillStyle = grad;
      ctx.fill();

      // line
      ctx.beginPath();
      for (var j = 0; j < points.length; j++) {
        var x2 = xFor(j);
        var y2 = yFor(points[j]);
        if (j === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
      }
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();

      // last price dot + dashed line
      var last = points[points.length - 1];
      var lx = xFor(points.length - 1);
      var ly = yFor(last);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(16,185,129,0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.l, ly + 0.5);
      ctx.lineTo(lx, ly + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      // glow dot
      ctx.beginPath();
      ctx.arc(lx, ly, 5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(16,185,129,0.18)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lx, ly, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981';
      ctx.fill();

      // price tag
      var tag = last.toFixed(2);
      ctx.font = 'bold 11px -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif';
      var tw = ctx.measureText(tag).width + 10;
      var tx = w - pad.r + 2;
      var ty = Math.max(pad.t + 10, Math.min(pad.t + gh - 2, ly));
      ctx.fillStyle = '#10b981';
      ctx.fillRect(tx, ty - 9, tw, 18);
      ctx.fillStyle = '#062117';
      ctx.textAlign = 'left';
      ctx.fillText(tag, tx + 5, ty + 4);
    }

    function updateUI() {
      if (priceEl) {
        priceEl.textContent = fmtPrice(price);
        var up = price >= lastPrice;
        priceEl.className = 'live-sim-price ' + (up ? 'up' : 'down');
      }
      if (changeEl) {
        var pct = ((price - base) / base) * 100;
        var sign = pct >= 0 ? '+' : '';
        changeEl.textContent = sign + pct.toFixed(2) + '%';
        changeEl.className = 'live-sim-change ' + (pct >= 0 ? 'up' : 'down');
      }
      if (timeEl) timeEl.textContent = fmtTime(new Date());
    }

    function tick() {
      lastPrice = price;
      var drift = (base + 4 - price) * 0.02;
      var shock = rand(-1.1, 1.15) + drift;
      price = Math.max(base - 15, Math.min(base + 25, price + shock));
      points.push(price);
      if (points.length > maxPoints) points.shift();
      draw();
      updateUI();
    }

    seed();
    resize();
    updateUI();
    window.addEventListener('resize', function () { resize(); });

    if (!reduce) {
      setInterval(tick, 1200);
    } else {
      draw();
      updateUI();
    }
  })();
