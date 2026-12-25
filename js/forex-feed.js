/**
 * ProTrade - Live Forex market feed
 * Populates the "Major Forex Pairs" ticker cards with real market data.
 *
 * Data sources (configured in js/config.js -> marketData):
 * - Twelve Data via backend/market/forex_quotes.php (recommended; API key stays server-side in config/twelvedata.php)
 * - Optional direct Twelve Data call if apiKey is set in js/config.js (static hosting)
 * - No-key fallback: open.er-api.com / frankfurter.dev for FX majors + gold-api.com for XAU/USD
 *
 * Partial responses from any source are merged instead of discarded, and last known
 * good quotes are retained so cards never stay stuck on "Loading live price...".
 */
(function () {
  'use strict';

  var cfg = (window.PROTRADE_CONFIG && window.PROTRADE_CONFIG.marketData) || {};
  var refreshMs = Number(cfg.refreshMs) || 60000;
  var apiKey = (cfg.twelveDataApiKey || '').trim();
  var proxyUrl = (cfg.proxyUrl || 'backend/market/forex_quotes.php').trim();
  var useTwelveData = cfg.provider !== 'auto';

  var PAIRS = [
    { symbol: 'EURUSD', label: 'EUR/USD', type: 'fx', td: 'EUR/USD', base: 'EUR', quote: 'USD', dp: 5 },
    { symbol: 'GBPUSD', label: 'GBP/USD', type: 'fx', td: 'GBP/USD', base: 'GBP', quote: 'USD', dp: 5 },
    { symbol: 'USDJPY', label: 'USD/JPY', type: 'fx', td: 'USD/JPY', base: 'USD', quote: 'JPY', dp: 3 },
    { symbol: 'XAUUSD', label: 'XAU/USD', type: 'gold', td: 'XAU/USD', base: 'XAU', quote: 'USD', dp: 2 }
  ];

  var lastQuotes = {};

  function $(id) { return document.getElementById(id); }
  function q(sel, root) { return (root || document).querySelector(sel); }

  function fmt(n, dp) {
    var num = Number(n);
    if (!isFinite(num)) return '--';
    return num.toFixed(dp);
  }

  function fmtChange(n) {
    if (n === null || n === undefined || n === '') return null;
    var num = Number(n);
    if (!isFinite(num)) return null;
    var sign = num > 0 ? '+' : '';
    return sign + num.toFixed(2) + '%';
  }

  function firstFinite() {
    for (var i = 0; i < arguments.length; i++) {
      var num = Number(arguments[i]);
      if (arguments[i] !== null && arguments[i] !== undefined && arguments[i] !== '' && isFinite(num) && num > 0) {
        return num;
      }
    }
    return null;
  }

  function pctFrom(d) {
    var pct = firstFinite(d.percent_change);
    if (pct === null) pct = firstFinite(d.change_percent, d.changePercent, d.pcXau);
    if (pct !== null) return pct;
    var prev = firstFinite(d.previous_close, d.prev_close);
    var cur = firstFinite(d.price, d.close, d.last);
    if (prev !== null && cur !== null) {
      var diff = firstFinite(d.change);
      return ((diff !== null ? diff : (cur - prev)) / prev) * 100;
    }
    return null;
  }

  function setStatus(text, isLive) {
    var el = $('ticker-status');
    if (!el) return;
    el.textContent = text;
    el.style.color = isLive ? '#7de7c4' : '';
  }

  function cardEls(pair) {
    var priceEl = q('[data-pair="' + pair.symbol + '"]');
    var cardEl = priceEl ? (priceEl.closest('.ticker-card') || priceEl.parentElement) : null;
    return {
      price: priceEl,
      card: cardEl,
      change: cardEl ? (q('[data-change="' + pair.symbol + '"]', cardEl) || q('.change', cardEl)) : null,
      spread: cardEl ? (q('[data-spread="' + pair.symbol + '"]', cardEl) || q('.ticker-spread', cardEl)) : null
    };
  }

  function setCard(pair, data) {
    var els = cardEls(pair);
    if (!els.price) return;

    var price = Number(data.price);
    var prev = lastQuotes[pair.symbol] ? Number(lastQuotes[pair.symbol].price) : NaN;
    var changePct = (data.changePct !== undefined && data.changePct !== null) ? Number(data.changePct) : null;
    if (changePct !== null && !isFinite(changePct)) changePct = null;

    els.price.textContent = fmt(price, pair.dp);
    els.price.classList.remove('up', 'down', 'flat');
    if (isFinite(price) && isFinite(prev)) {
      els.price.classList.add(price > prev ? 'up' : (price < prev ? 'down' : 'flat'));
    } else {
      els.price.classList.add(changePct !== null ? (changePct >= 0 ? 'up' : 'down') : 'flat');
    }

    if (els.change) {
      var changeText = fmtChange(changePct);
      els.change.textContent = changeText ? (changeText + ' (24h)') : (data.changeLabel || 'Last price');
      els.change.classList.remove('up', 'down', 'flat');
      els.change.classList.add(changePct !== null ? (changePct >= 0 ? 'up' : 'down') : 'flat');
    }

    if (els.spread) {
      if (data.bid && data.ask) {
        els.spread.textContent = 'Bid ' + fmt(data.bid, pair.dp) + ' / Ask ' + fmt(data.ask, pair.dp);
      } else {
        els.spread.textContent = 'Last price · Check spread on your broker';
      }
    }

    if (els.card && isFinite(price) && isFinite(prev) && price !== prev) {
      els.card.classList.remove('flash-up', 'flash-down');
      els.card.classList.add(price > prev ? 'flash-up' : 'flash-down');
      setTimeout(function () { els.card.classList.remove('flash-up', 'flash-down'); }, 600);
    }

    lastQuotes[pair.symbol] = data;
  }

  function markUnavailable(pair) {
    var els = cardEls(pair);
    if (els.change && /loading live price/i.test(els.change.textContent)) {
      els.change.textContent = 'Price temporarily unavailable';
      els.change.classList.remove('up', 'down');
      els.change.classList.add('flat');
    }
    if (els.spread && /connecting/i.test(els.spread.textContent)) {
      els.spread.textContent = 'Retrying automatically...';
    }
  }

  function fetchJson(url) {
    var opts = { cache: 'no-store' };
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = null;
    if (controller) {
      opts.signal = controller.signal;
      timer = setTimeout(function () { controller.abort(); }, 7000);
    }
    return Promise.resolve().then(function () {
      return fetch(url, opts);
    }).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }, function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  function mergeQuotes() {
    var out = {};
    for (var i = 0; i < arguments.length; i++) {
      var src = arguments[i] || {};
      Object.keys(src).forEach(function (key) {
        if (src[key] && isFinite(Number(src[key].price))) out[key] = src[key];
      });
    }
    return out;
  }

  // Normalize Twelve Data quotes: symbol-keyed map, {data:...}, array of objects,
  // or a single-object response like {"symbol":"EUR/USD","close":1.06856,...}.
  function normalizeTwelveData(input) {
    var raw = (input && input.quotes) ? input.quotes : ((input && input.data) ? input.data : input);
    if (!raw || typeof raw !== 'object') return {};

    var candidates = {};
    if (typeof raw.symbol === 'string') {
      candidates[raw.symbol] = raw;
    }
    PAIRS.forEach(function (p) {
      if (raw[p.td] && typeof raw[p.td] === 'object') candidates[p.td] = raw[p.td];
      if (raw[p.symbol] && typeof raw[p.symbol] === 'object') candidates[p.symbol] = raw[p.symbol];
    });
    Object.keys(raw).forEach(function (key) {
      if (!/^\d+$/.test(key)) return;
      var item = raw[key];
      if (item && typeof item === 'object' && typeof item.symbol === 'string') {
        candidates[item.symbol] = item;
      }
    });

    var out = {};
    PAIRS.forEach(function (p) {
      var entry = null;
      Object.keys(candidates).forEach(function (key) {
        if (entry) return;
        if (key.toUpperCase().replace('/', '') === p.symbol || key === p.td) entry = candidates[key];
      });
      if (!entry || entry.code || entry.status === 'error') return;
      var price = firstFinite(entry.price, entry.close, entry.last);
      if (price === null) return;
      var pct = pctFrom(entry);
      out[p.symbol] = {
        price: price,
        changePct: pct,
        bid: firstFinite(entry.bid),
        ask: firstFinite(entry.ask),
        changeLabel: 'Last price'
      };
    });
    return out;
  }

  // Preferred path: same-origin PHP proxy (API key never exposed to the browser)
  function fetchProxy() {
    if (!proxyUrl) return Promise.reject(new Error('No proxy URL'));
    return fetchJson(proxyUrl).then(function (json) {
      if (!json || json.configured === false || (json.status && json.status === 'error')) {
        throw new Error(json && json.error ? json.error : 'Twelve Data proxy not configured');
      }
      return {
        quotes: normalizeTwelveData(json),
        stale: !!json.stale,
        source: 'Twelve Data'
      };
    });
  }

  // Direct fallback for static hosting where a key is placed in js/config.js
  function fetchTwelveData() {
    var symbols = PAIRS.map(function (p) { return p.td; }).join('/');
    var url = 'https://api.twelvedata.com/quote?symbol=' + encodeURIComponent(symbols) + '&apikey=' + encodeURIComponent(apiKey);
    return fetchJson(url).then(function (json) {
      if (json && json.status === 'error') throw new Error(json.message || 'Twelve Data error');
      return { quotes: normalizeTwelveData(json), stale: false, source: 'Twelve Data' };
    });
  }

  // Single-request FX fallback (ECB / ExchangeRate-API). No API key, no bid/ask.
  function fetchExchangeRates() {
    return fetchJson('https://open.er-api.com/v6/latest/USD').then(function (json) {
      var r = json && json.rates;
      if (!r) throw new Error('No FX rates');
      return fromUsdRates(r);
    }).catch(function () {
      return fetchJson('https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,JPY').then(function (json) {
        var r = json && json.rates;
        if (!r) throw new Error('No FX rates');
        return fromUsdRates(r);
      });
    });
  }

  function fromUsdRates(r) {
    var out = {};
    var eur = firstFinite(r.EUR);
    var gbp = firstFinite(r.GBP);
    var jpy = firstFinite(r.JPY);
    if (eur) out.EURUSD = { price: 1 / eur, changePct: null, changeLabel: 'Reference rate' };
    if (gbp) out.GBPUSD = { price: 1 / gbp, changePct: null, changeLabel: 'Reference rate' };
    if (jpy) out.USDJPY = { price: jpy, changePct: null, changeLabel: 'Reference rate' };
    if (!Object.keys(out).length) throw new Error('No usable FX rates');
    return out;
  }

  function fetchGold() {
    return fetchJson('https://api.gold-api.com/price/XAU').then(function (json) {
      var price = firstFinite(json && json.price, json && json.last, json && json.ask);
      if (price === null) throw new Error('No gold price');
      var pct = pctFrom(json || {});
      return { price: price, changePct: pct, changeLabel: 'Spot gold' };
    }).catch(function () {
      return fetchJson('https://data-asg.goldprice.org/dbXRates/USD').then(function (json) {
        var item = json && json.items && json.items[0];
        var price = firstFinite(item && item.xauPrice, item && item.currXAU);
        if (price === null) throw new Error('No gold price');
        return { price: price, changePct: pctFrom(item || {}), changeLabel: 'Spot gold' };
      });
    });
  }

  function fetchFallback() {
    return Promise.all([
      fetchExchangeRates().catch(function () { return {}; }),
      fetchGold().catch(function () { return null; })
    ]).then(function (res) {
      var quotes = res[0] || {};
      if (res[1]) quotes.XAUUSD = res[1];
      if (!Object.keys(quotes).length) throw new Error('No fallback data');
      return quotes;
    });
  }

  function stamp() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function load() {
    var primaryPromise = useTwelveData
      ? fetchProxy().catch(function () { return apiKey ? fetchTwelveData() : Promise.reject(new Error('No Twelve Data key')); })
      : Promise.reject(new Error('Twelve Data disabled'));

    primaryPromise.then(function (result) {
      var tdQuotes = result.quotes || {};
      var isLive = !!Object.keys(tdQuotes).length && !result.stale;
      var needsFallback = !isLive || Object.keys(tdQuotes).length < PAIRS.length;

      return Promise.resolve(needsFallback ? fetchFallback().catch(function () { return {}; }) : {}).then(function (fbQuotes) {
        // Fresh Twelve Data wins; stale/failed falls back to fresher reference rates,
        // with last known good prices retained as a final safety net.
        var quotes = isLive
          ? mergeQuotes(lastQuotes, fbQuotes, tdQuotes)
          : mergeQuotes(lastQuotes, tdQuotes, fbQuotes);

        PAIRS.forEach(function (p) {
          if (quotes[p.symbol]) setCard(p, quotes[p.symbol]);
          else markUnavailable(p);
        });

        var count = Object.keys(quotes).length;
        var label = isLive
          ? (count === PAIRS.length ? 'Twelve Data · Live' : 'Twelve Data · Partial')
          : ('Delayed market data' + (count === PAIRS.length ? '' : ' · Partial'));
        setStatus(label + ' · Updated ' + stamp(), isLive);
      });
    }).catch(function () {
      // Primary failed: try no-key sources, then retain any previously loaded prices
      fetchFallback().catch(function () { return {}; }).then(function (fbQuotes) {
        var quotes = mergeQuotes(lastQuotes, fbQuotes);
        PAIRS.forEach(function (p) {
          if (quotes[p.symbol]) setCard(p, quotes[p.symbol]);
          else markUnavailable(p);
        });
        var count = Object.keys(quotes).length;
        setStatus(
          (count ? 'Delayed market data' + (count === PAIRS.length ? '' : ' · Partial') : 'Market data unavailable · retrying') + ' · ' + stamp(),
          false
        );
      });
    });
  }

  // Only run on pages that have the ticker
  if (!q('[data-pair]')) return;

  setStatus(useTwelveData ? 'Connecting to Twelve Data...' : 'Connecting to live market data...', false);
  load();
  setInterval(load, refreshMs);
})();
