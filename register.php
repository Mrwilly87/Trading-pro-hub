<?php

require_once __DIR__ . '/config/csrf.php';

$csrfToken = generateCsrfToken();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Create your ProTrade account to access VIP Deriv signals and automated DBots.">
  <meta name="robots" content="noindex,nofollow">
  <title>Create Account | ProTrade</title>
  <link rel="stylesheet" href="style.css">
</head>
<body data-page="register">
  <header class="site-header">
    <div class="container">
      <div class="nav-wrap">
        <a class="brand" href="index.html" aria-label="ProTrade home">
          <span class="brand-mark">P</span>
          <span>Pro<span class="accent">Trade</span></span>
        </a>
        <button class="nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="main-nav">
          <span></span><span></span><span></span>
        </button>
        <nav class="nav-menu" id="main-nav" aria-label="Primary navigation">
          <div class="nav-links">
            <a href="index.html" data-nav="index.html">Home</a>
            <a href="index.html#pricing">Pricing</a>
            <a href="mentorship.html" data-nav="mentorship.html">Mentorship</a>
            <a href="terms.html" data-nav="terms.html">Terms</a>
          </div>
          <div class="nav-actions">
            <a class="btn btn-ghost" href="login.html">Log in</a>
          </div>
        </nav>
      </div>
    </div>
  </header>
  <main class="auth-page">
    <div class="container">
      <div class="auth-card">
        <p class="section-kicker">Account portal</p>
        <h1>Create your account</h1>
        <p class="auth-sub">Join ProTrade to access VIP signals, DBot downloads, and your member dashboard.</p>

        <div id="register-message" class="form-message" role="alert" aria-live="polite"></div>

        <!-- Frontend form: backend teammate connects action to PHP/MySQL registration -->
      <form id="register-form"
      action="backend/auth/register.php"
      method="POST" novalidate>
      <input
    type="hidden"
    name="csrf_token"
    value="<?= htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8') ?>">
          <div class="form-group">
            <label for="fullName">Full name</label>
            <input type="text" id="fullName" name="full_name" autocomplete="name" placeholder="Your full name" required>
          </div>
          <div class="form-group">
            <label for="email">Email address</label>
            <input type="email" id="email" name="email" autocomplete="email" placeholder="you@example.com" required>
          </div>
          <div class="form-group">
    <label for="phone">Phone number</label>
    <input type="tel" id="phone" name="phone"
           autocomplete="tel"
           placeholder="e.g. 0712345678" required>
</div>
          <div class="form-group">
            <label for="plan">Preferred plan</label>
            <select id="plan" name="plan" style="width:100%; padding:0.85rem 0.95rem; background:#0d131a; border:1px solid #2a3a4d; border-radius:10px; color:var(--text);">
              <option value="signals_only">Signals Only — KES 1,300/month</option>
              <option value="forex_bot">Forex Bot — KES 2,500/month</option>
              <option value="pro_bundle">Pro Bundle — KES 3,500/month</option>
              <option value="mentorship">Mentorship Program — KES 5,000/month</option>
            </select>
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" name="password" autocomplete="new-password" placeholder="At least 6 characters" required>
          </div>
          <div class="form-group">
            <label for="confirmPassword">Confirm password</label>
            <input type="password" id="confirmPassword" name="confirm_password" autocomplete="new-password" placeholder="Re-enter password" required>
          </div>
          <button type="submit"
        class="btn btn-primary btn-block"
        id="register-btn">
    Create account
</button>

        </form>
        <input type="hidden" name="csrf_token"
       value="<?= htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8') ?>">

        <p class="auth-footer">
          Already have an account? <a href="login.html">Log in</a>
        </p>
        <p class="fine-print">
          By creating an account, you agree to our <a href="terms.html">Terms &amp; Risk Disclaimer</a> and <a href="privacy.html">Privacy Policy</a>. You acknowledge that synthetic indices trading carries high risk.
        </p>
      </div>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-bottom" style="border-top:none; padding-top:0;">
        <p>&copy; <span id="footer-year"></span> ProTrade. Independent partner, not owned by Deriv. Trading involves risk.</p>
        <p><a href="terms.html">Terms</a> &nbsp;|&nbsp; <a href="privacy.html">Privacy</a> &nbsp;|&nbsp; <a data-support-email href="mailto:support@yourdomain.co.ke">support@yourdomain.co.ke</a></p>
      </div>
    </div>
  </footer>

  <script src="js/config.js"></script>
  <script src="js/main.js"></script>
  <script src="js/auth.js"></script>
</body>
</html>
