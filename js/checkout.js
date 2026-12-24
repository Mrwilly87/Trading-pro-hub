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
    var url = new URL('login.php', window.location.href);
    url.searchParams.set('register', '1');
    url.searchParams.set('plan', product || '');
    url.searchParams.set('amount', amount || '');
    window.location.href = url.toString();
  }

  function startCheckout(opts) {
    var product = opts.product;
    var amount = opts.amount;
    var email = getUserEmail();

    // If we don't know the user yet, send them to register/login and preserve plan.
    if (!email) {
      redirectToLogin(product, amount);
      return;
    }

    // Paystack Inline integration point.
    if (window.PaystackPop && typeof window.PaystackPop.setup === 'function' && PAYSTACK_PUBLIC_KEY.indexOf('REPLACE_ME') === -1) {
      var handler = window.PaystackPop.setup({
        key: PAYSTACK_PUBLIC_KEY,
        email: email,
        amount: toKobo(amount),
        currency: CURRENCY,
        ref: 'TPH_' + product + '_' + Date.now(),
        metadata: {
          custom_fields: [
            { display_name: 'Product', variable_name: 'product_code', value: product },
            { display_name: 'Full Name', variable_name: 'full_name', value: getUserName() },
            { display_name: 'Phone', variable_name: 'phone', value: getUserPhone() }
          ]
        },
        callback: function (response) {
          // Member 3: optionally verify on backend before redirect.
          window.location.href = 'dashboard.php?payment=success&ref=' + encodeURIComponent(response.reference);
        },
        onClose: function () {
          // User closed modal; no-op.
        }
      });
      handler.openIframe();
      return;
    }

    // Fallback (frontend-only / not wired yet): guide the user.
    // Member 3 can replace this with a real checkout modal.
    var msg = 'Checkout is being connected.\n\nPlan: ' + product + '\nAmount: KES ' + amount + '\n\nPlease log in or create an account to continue.';
    if (window.confirm(msg + '\n\nGo to account page now?')) {
      redirectToLogin(product, amount);
    }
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
