/**
 * Trading Pro Hub - deriv-feed.js
 * Live Deriv Synthetic Indices price feed via WebSocket.
 * Updates hero market panel and ticker strip.
 */
(function () {
  'use strict';

  var SYMBOLS = ['R_75', 'BOOM1000', 'CRASH500', 'stpRNG'];
  var APP_ID = 1089; // Public Deriv app_id for frontend demo; replace with your own if needed.
  var WS_URL = 'wss://ws.derivws.com/websockets/v3?app_id=' + APP_ID;

  var ws = null;
  var reconnectTimer = null;
  var reconnectDelay = 2000;
  var maxReconnectDelay = 20000;
  var shouldReconnect = true;
  var lastPrices = {};
  var subscribed = {};

  function $(id) { return document.getElementById(id); }

  function setStatus(text) {
    var el = $('feed-status');
    if (el) el.textContent = text;
  }

  function formatPrice(symbol, price) {
    // V75 and step index tend to have 2 decimals; boom/crash vary. Use sensible defaults.
    var decimals = 2;
    if (symbol === 'BOOM1000' || symbol === 'CRASH500') decimals = 2;
    if (symbol === 'R_75') decimals = 2;
    if (symbol === 'stpRNG') decimals = 2;
    var n = Number(price);
    if (!isFinite(n)) return String(price);
    return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  function updatePrice(symbol, price) {
    var num = Number(price);
    if (!isFinite(num)) return;

    var prev = lastPrices[symbol];
    var direction = null;
    var delta = null;
    if (typeof prev === 'number') {
      if (num > prev) direction = 'up';
      else if (num < prev) direction = 'down';
      delta = num - prev;
    }
    lastPrices[symbol] = num;

    var formatted = formatPrice(symbol, num);

    // Hero panel
    var priceEl = $('price-' + symbol);
    if (priceEl) {
      priceEl.textContent = formatted;
      priceEl.classList.remove('tick-up', 'tick-down');
      if (direction === 'up') priceEl.classList.add('tick-up');
      if (direction === 'down') priceEl.classList.add('tick-down');
    }

    var changeEl = $('change-' + symbol);
    if (changeEl) {
      changeEl.classList.remove('up', 'down');
      if (direction === 'up') {
        changeEl.classList.add('up');
        changeEl.textContent = '▲ ' + formatDelta(delta, symbol);
      } else if (direction === 'down') {
        changeEl.classList.add('down');
        changeEl.textContent = '▼ ' + formatDelta(Math.abs(delta), symbol);
      } else if (changeEl.textContent.trim() === '') {
        changeEl.innerHTML = '&nbsp;';
      }
    }

    // Ticker strip
    var tickEl = $('tick-' + symbol);
    if (tickEl) tickEl.textContent = formatted;

    var tickdEl = $('tickd-' + symbol);
    if (tickdEl) {
      tickdEl.classList.remove('up', 'down');
      if (direction === 'up') {
        tickdEl.classList.add('up');
        tickdEl.textContent = '▲';
      } else if (direction === 'down') {
        tickdEl.classList.add('down');
        tickdEl.textContent = '▼';
      }
    }
  }

  function formatDelta(delta, symbol) {
    var decimals = 2;
    if (Math.abs(delta) < 1) decimals = 2;
    return Number(delta).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  function subscribeAll() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    SYMBOLS.forEach(function (sym) {
      try {
        ws.send(JSON.stringify({ ticks: sym, subscribe: 1 }));
        subscribed[sym] = true;
      } catch (e) {
        // ignore
      }
    });
  }

  function connect() {
    if (!('WebSocket' in window)) {
      setStatus('WebSocket not supported');
      return;
    }

    // Only run on pages that have the feed elements
    var hasFeed = $('feed-status') || $('price-R_75') || $('tick-R_75');
    if (!hasFeed) return;

    clearTimeout(reconnectTimer);
    setStatus('Connecting...');

    try {
      ws = new WebSocket(WS_URL);
    } catch (e) {
      setStatus('Connection error');
      scheduleReconnect();
      return;
    }

    ws.onopen = function () {
      reconnectDelay = 2000;
      setStatus('Connected');
      subscribeAll();
    };

    ws.onmessage = function (evt) {
      var data;
      try { data = JSON.parse(evt.data); } catch (e) { return; }
      if (!data) return;

      if (data.error) {
        // If a symbol fails, just ignore it (don't kill the whole feed)
        console.warn('[DerivFeed] API error:', data.error.message || data.error);
        return;
      }

      if (data.msg_type === 'tick' && data.tick) {
        var symbol = data.tick.symbol;
        var quote = data.tick.quote;
        if (symbol && typeof quote !== 'undefined') {
          updatePrice(symbol, quote);
        }
      }
    };

    ws.onclose = function () {
      setStatus('Reconnecting...');
      scheduleReconnect();
    };

    ws.onerror = function () {
      setStatus('Feed error');
      // onclose will handle reconnect
    };
  }

  function scheduleReconnect() {
    if (!shouldReconnect) return;
    clearTimeout(reconnectTimer);
    reconnectTimer = setTimeout(function () {
      reconnectDelay = Math.min(reconnectDelay * 1.6, maxReconnectDelay);
      connect();
    }, reconnectDelay);
  }

  // Pause reconnect when tab hidden to be polite, resume when visible
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      // keep connection; Deriv handles it fine. No action needed.
    } else {
      if (!ws || ws.readyState === WebSocket.CLOSED || ws.readyState === WebSocket.CLOSING) {
        reconnectDelay = 2000;
        connect();
      }
    }
  });

  // Start
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', connect);
  } else {
    connect();
  }
})();
