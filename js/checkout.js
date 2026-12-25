/**
 * Trading Pro Hub - checkout.js
 * Handles pricing button clicks and Paystack checkout handoff.
 *
 * Member 3: Wire Paystack Inline (M-Pesa STK / Card) here.
 *
 * Important (Kenya trust): configure your Paystack dashboard to display the
 * legitimate registered business/merchant name (e.g. "Trading Pro Hub") so the
 * M-Pesa STK push shows a recognizable name to customers.
 * - Set PAYSTACK_PUBLIC_KEY
 * - Replace the placeholder startCheckout() with PaystackPop.setup(...)
 * - On success, call your backend to verify and unlock (webhook handles final truth).
 */
(function () {
  'use strict';

  // TODO (Member 3): set real public key in production via a safe config strategy.
  var PAYSTACK_PUBLIC_KEY = 'pk_test_REPLACE_ME';
  var CURRENCY = 'KES';

  function getUserEmail() {
    // Member 3 can populate this from session (e.g. window.TPH_USER.email)
    if (window.TPH_USER && window.TPH_USER.email) return window.TPH_USER.email;
    var meta = document.querySelector('meta[name="user-email"]');
    return meta ? meta.getAttribute('content') : '';
  }

  function getUserName() {
    if (window.TPH_USER && window.TPH_USER.full_name) return window.TPH_USER.full_name;
    return '';
  }

  function getUserPhone() {
    if (window.TPH_USER && window.TPH_USER.phone) return window.TPH_USER.phone;
    return '';
  }

  function toKobo(amountKes) {
    // Paystack expects amount in the smallest currency unit.
    var n = Number(amountKes);
    if (!isFinite(n)) return 0;
    return Math.round(n * 100);
  }

  function redirectToLogin(product, amount) {
    var url = new URL('login.html', window.location.href);
    url.searchParams.set('plan', product || '');
    url.searchParams.set('amount', amount || '');
    window.location.href = url.toString();
  }

  function startCheckout(opts) {
    var product = opts.product;
    var amount = opts.amount;

    fetch('backend/payments/initialize_paystack.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      credentials: 'same-origin',
      body: new URLSearchParams({ plan: product })
    }).then(function (response) {
      return response.json().then(function (data) {
        if (response.status === 401) {
          redirectToLogin(product, amount);
          return null;
        }
        if (!response.ok || !data.authorization_url) {
          throw new Error(data.message || 'Unable to start checkout.');
        }
        return data.authorization_url;
      });
    }).then(function (authorizationUrl) {
      if (authorizationUrl) window.location.href = authorizationUrl;
    }).catch(function (error) {
      window.alert(error.message || 'Unable to start checkout.');
    });
  }

  function onCheckoutClick(e) {
    var btn = e.target.closest('.checkout-btn');
    if (!btn) return;
    e.preventDefault();

    var product = btn.getAttribute('data-product') || '';
    var amount = btn.getAttribute('data-amount') || '';

    if (!product || !amount) {
      console.warn('[Checkout] Missing data-product or data-amount on button.', btn);
      return;
    }

    startCheckout({ product: product, amount: amount, button: btn });
  }

  document.addEventListener('click', onCheckoutClick);

  // Expose for manual/testing hooks
  window.TPHCheckout = {
    start: startCheckout
  };
})();
