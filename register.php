<?php

require_once __DIR__ . '/config/csrf.php';

$csrfToken = generateCsrfToken();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Create your Trading Pro Hub account to access Forex signals and automated MT4/MT5 bots.">
  <meta name="robots" content="noindex,nofollow">
  <title>Create Account | Trading Pro Hub</title>
  <link rel="icon" type="image/png" href="favicon.png">
  <link rel="icon" href="favicon.ico" sizes="any">
  <link rel="apple-touch-icon" href="favicon.png">
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/register.css">
</head>
<body data-page="register">
  <header class="site-header">
    <div class="container">
      <div class="nav-wrap">
        <a class="brand" href="index.html" aria-label="Trading Pro Hub home">
          <img src="logo.png" class="brand-mark" alt="Trading Pro Hub logo">
          <span>Trading Pro <span class="accent">Hub</span></span>
        </a>
        <button class="nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="main-nav">
          <span></span><span></span><span></span>
        </button>
        <nav class="nav-menu" id="main-nav" aria-label="Primary navigation">
          <div class="nav-links">
            <a href="index.html" data-nav="index.html">Home</a>
            <a href="index.html#pricing">Pricing</a>
            <a href="mentorship.html" data-nav="mentorship.html">Mentorship</a>
            <a href="index.html#faq">FAQ</a>
          </div>
          <div class="nav-actions">
            <a class="btn btn-ghost" href="login.html">Log in</a>
            <a class="btn btn-primary" href="register.html">Get Started</a>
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
        <p class="auth-sub">Join Trading Pro Hub to access Forex signals, bot downloads, and your member dashboard.</p>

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
            <input type="text" id="fullName" name="full_name" autocomplete="name" placeholder="Your full name" required aria-describedby="fullName-error">
            <p class="field-error" id="fullName-error" aria-live="polite"></p>
          </div>
          <div class="form-group">
            <label for="email">Email address</label>
            <input type="email" id="email" name="email" autocomplete="email" placeholder="you@example.com" required aria-describedby="email-error">
            <p class="field-error" id="email-error" aria-live="polite"></p>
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
            <div class="password-field">
              <input type="password" id="password" name="password" autocomplete="new-password" placeholder="At least 6 characters" required aria-describedby="password-error password-strength-text">
              <button type="button" class="password-toggle" data-toggle-password="password" aria-label="Show password" aria-pressed="false">
                <svg class="eye" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
                <svg class="eye-off" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.7a2 2 0 0 0 2.8 2.8"/><path d="M9.5 5.1A11.4 11.4 0 0 1 12 4.9c6.5 0 10 7.1 10 7.1a15.6 15.6 0 0 1-3.8 4.7M6.2 6.3C2.8 8.2 1 12 1 12s3.5 7.1 10 7.1c1.8 0 3.4-.5 4.8-1.2"/></svg>
              </button>
            </div>
            <div class="password-strength" id="password-strength" aria-hidden="true">
              <div class="password-strength-track"><div class="password-strength-bar" id="password-strength-bar"></div></div>
              <p class="password-strength-text" id="password-strength-text">Password strength: <strong id="password-strength-label">Enter a password</strong></p>
            </div>
            <p class="field-error" id="password-error" aria-live="polite"></p>
          </div>
          <div class="form-group">
            <label for="confirmPassword">Confirm password</label>
            <div class="password-field">
              <input type="password" id="confirmPassword" name="confirm_password" autocomplete="new-password" placeholder="Re-enter password" required aria-describedby="confirmPassword-error">
              <button type="button" class="password-toggle" data-toggle-password="confirmPassword" aria-label="Show password" aria-pressed="false">
                <svg class="eye" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
                <svg class="eye-off" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.7a2 2 0 0 0 2.8 2.8"/><path d="M9.5 5.1A11.4 11.4 0 0 1 12 4.9c6.5 0 10 7.1 10 7.1a15.6 15.6 0 0 1-3.8 4.7M6.2 6.3C2.8 8.2 1 12 1 12s3.5 7.1 10 7.1c1.8 0 3.4-.5 4.8-1.2"/></svg>
              </button>
            </div>
            <p class="field-error" id="confirmPassword-error" aria-live="polite"></p>
          </div>
          <button type="submit"
        class="btn btn-primary btn-block"
        id="register-btn">
    Create account
</button>

        </form>
        <input type="hidden" name="csrf_token"
       value="<?= htmlspecialchars($csrfToken, ENT_QUOTES, 'UTF-8') ?>">

        <div class="auth-divider"><span>or</span></div>

        <a class="btn btn-block btn-google" id="google-auth-btn" href="backend/auth/google.php" data-auth-action="register">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92a8.78 8.78 0 0 0 2.68-6.62Z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.71H.95v2.33A9 9 0 0 0 9 18Z"/><path fill="#FBBC05" d="M3.97 10.71A5.41 5.41 0 0 1 3.69 9c0-.59.1-1.16.28-1.71V4.96H.95A9 9 0 0 0 0 9c0 1.45.35 2.82.95 4.04l3.02-2.33Z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .95 4.96l3.02 2.33c.71-2.13 2.69-3.71 5.03-3.71Z"/></svg>
          <span>Continue with Google</span>
        </a>

        <p class="auth-footer">
          Already have an account? <a href="login.html">Log in</a>
        </p>
        <p class="fine-print">
          By creating an account, you agree to our <a href="terms.html">Terms &amp; Risk Disclaimer</a> and <a href="privacy.html">Privacy Policy</a>. You acknowledge that Forex trading carries high risk.
        </p>
      </div>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-bottom" style="border-top:none; padding-top:0;">
        <p>&copy; <span id="footer-year"></span> Trading Pro Hub. Trading involves risk.</p>
        <p><a href="terms.html">Terms</a> &nbsp;|&nbsp; <a href="privacy.html">Privacy</a> &nbsp;|&nbsp; <a data-support-email href="mailto:support@tradingprohub.co.ke">support@tradingprohub.co.ke</a></p>
      </div>
    </div>
  </footer>

  <script src="js/config.js"></script>
  <script src="js/main.js"></script>
  <script src="js/auth.js"></script>
</body>
</html>
