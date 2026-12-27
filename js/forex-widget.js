/**
 * Trading Pro Hub - forex-widget.js
 * Mounts a TradingView ticker widget for Forex pairs (XAUUSD, EURUSD, NAS100).
 */
(function () {
  'use strict';

  function mountForexWidget() {
    var container = document.getElementById('forex-ticker-widget');
    if (!container) return;

    // Avoid double-mount
    if (container.getAttribute('data-mounted') === '1') return;
    container.setAttribute('data-mounted', '1');

    // TradingView Ticker Tape widget
    var widgetWrap = document.createElement('div');
    widgetWrap.className = 'tradingview-widget-container';

    var widget = document.createElement('div');
    widget.className = 'tradingview-widget-container__widget';
    widgetWrap.appendChild(widget);

    var script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js';
    script.async = true;
    script.text = JSON.stringify({
      symbols: [
        { proName: 'OANDA:XAUUSD', title: 'XAUUSD (Gold)' },
        { proName: 'FX:EURUSD', title: 'EURUSD' },
        { proName: 'OANDA:NAS100USD', title: 'NAS100' },
        { proName: 'FX:GBPUSD', title: 'GBPUSD' },
        { proName: 'FX:USDJPY', title: 'USDJPY' }
      ],
      showSymbolLogo: true,
      isTransparent: true,
      displayMode: 'adaptive',
      colorTheme: 'light',
      locale: 'en'
    });
    
   
    widgetWrap.appendChild(script);
    container.innerHTML = '';
    container.appendChild(widgetWrap);

    // Also set static placeholders in hero ticker so they don't look broken before/without widget
    var fx = {
      'fx-xauusd': 'XAUUSD',
      'fx-eurusd': 'EURUSD',
      'fx-nas100': 'NAS100'
    };
    Object.keys(fx).forEach(function (id) {
      var el = document.getElementById(id);
      if (el && (el.textContent.trim() === '--' || el.textContent.trim() === '')) {
        el.textContent = 'Live';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountForexWidget);
  } else {
    mountForexWidget();
  }
})();
