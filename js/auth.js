/**
 * Frontend auth UI behavior (validation + small interactions).
 * Backend: PHP + MySQL (form submissions handled by server-side scripts).
 */
(function () {
  function $(id) { return document.getElementById(id); }
  var cfg = window.PROTRADE_CONFIG || {};

  function showMessage(id, text, type) {
    const el = $(id);
    if (!el) return;
    el.textContent = text;
    el.className = "form-message show " + (type || "info");
  }

  function hideMessage(id) {
    const el = $(id);
    if (!el) return;
    el.textContent = "";
    el.className = "form-message";
  }

  function setFieldError(input, message) {
    if (!input) return;
    var err = $(input.id + "-error");
    input.classList.toggle("input-invalid", !!message);
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (err) {
      err.textContent = message || "";
      err.className = "field-error" + (message ? " show" : "");
    }
  }

  function clearFieldError(input) { setFieldError(input, ""); }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function passwordStrength(password) {
    var score = 0;
    if (!password) return { score: 0, label: "Enter a password", level: "" };
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (password.length < 6) return { score: 1, label: "Too short (min 6 characters)", level: "weak" };
    if (score <= 2) return { score: 1, label: "Weak — add numbers or symbols", level: "weak" };
    if (score <= 3) return { score: 2, label: "Medium — add more length or symbols", level: "medium" };
    return { score: 3, label: "Strong password", level: "strong" };
  }

  function renderPasswordStrength(password) {
    var wrap = $("password-strength");
    var label = $("password-strength-label");
    if (!wrap || !label) return;
    var s = passwordStrength(password);
    wrap.className = "password-strength" + (s.level ? " is-" + s.level : "");
    label.textContent = s.label;
  }

  function getParam(name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (_) { return null; }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const csrfForms = document.querySelectorAll("#login-form, #register-form");
    let csrfReady = Promise.resolve();

    if (csrfForms.length) {
      csrfReady = fetch("backend/auth/session_check.php", { credentials: "same-origin" })
        .then(function (response) { return response.json(); })
        .then(function (data) {
          if (!data.csrf_token) return;
          csrfForms.forEach(function (form) {
            let input = form.querySelector('input[name="csrf_token"]');
            if (!input) {
              input = document.createElement("input");
              input.type = "hidden";
              input.name = "csrf_token";
              form.appendChild(input);
            }
            input.value = data.csrf_token;
          });
        })
        .catch(function () {});

      csrfForms.forEach(function (form) {
        form.addEventListener("submit", function (event) {
          if (form.querySelector('input[name="csrf_token"]')) return;
          event.preventDefault();
          csrfReady.then(function () {
            if (form.querySelector('input[name="csrf_token"]')) form.submit();
          });
        }, true);
      });
    }

    const authError = getParam("error");
    const authMessages = {
      required: "Please complete all required fields.",
      email: "Please enter a valid email address.",
      password_short: "Password must be at least 8 characters.",
      password_mismatch: "Passwords do not match.",
      email_exists: "An account with that email already exists.",
      invalid: "The email or password is incorrect.",
      disabled: "This account is inactive or disabled.",
      server: "Something went wrong. Please try again.",
      csrf: "Your session expired. Please refresh and try again."
    };
    if (authError && authMessages[authError]) {
      if ($("login-message")) showMessage("login-message", authMessages[authError], "error");
      if ($("register-message")) showMessage("register-message", authMessages[authError], "error");
    }

    // Preselect plan on register page from ?plan=
    const planParam = (getParam("plan") || "").toLowerCase();
    const planSelect = $("plan");
    if (planSelect && planParam && planSelect.querySelector('option[value="' + planParam + '"]')) {
      planSelect.value = planParam;
    }

    // Password show/hide toggles (mobile-friendly)
    document.querySelectorAll("[data-toggle-password]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var input = $(btn.getAttribute("data-toggle-password"));
        if (!input) return;
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.setAttribute("aria-pressed", show ? "true" : "false");
        btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
        btn.classList.toggle("is-visible", show);
      });
    });

    // Remember me: prefill saved email and persist on submit
    var remember = $("remember-me");
    var emailInput = $("email");
    if (remember && emailInput) {
      try {
        var savedEmail = localStorage.getItem("tph_remember_email");
        if (savedEmail && !emailInput.value) {
          emailInput.value = savedEmail;
          remember.checked = true;
        }
      } catch (_) {}
    }

    // Google sign-in link (backend endpoint; configurable via config.googleAuthUrl)
    document.querySelectorAll("[data-auth-action]").forEach(function (link) {
      var action = link.getAttribute("data-auth-action") || "login";
      var base = (cfg.googleAuthUrl || "backend/auth/google.php").trim();
      var sep = base.indexOf("?") === -1 ? "?" : "&";
      var next = action === "register" ? "register.html" : "dashboard.html";
      link.href = base + sep + "action=" + encodeURIComponent(action) + "&next=" + encodeURIComponent(next);
    });

    // Forgot password panel toggle
    const resetToggle = $("forgot-password-link");
    const resetPanel = $("reset-panel");
    const resetCancel = $("reset-cancel");
    if (resetToggle && resetPanel) {
      resetToggle.addEventListener("click", function (e) {
        e.preventDefault();
        const isHidden = resetPanel.style.display === "none" || !resetPanel.style.display;
        resetPanel.style.display = isHidden ? "block" : "none";
      });
    }
    if (resetCancel && resetPanel) {
      resetCancel.addEventListener("click", function (e) {
        e.preventDefault();
        resetPanel.style.display = "none";
        hideMessage("reset-message");
      });
    }

    // Login form validation (inline per-field + allow normal POST to PHP when valid)
    const loginForm = $("login-form");
    if (loginForm) {
      const email = $("email");
      const password = $("password");

      function validateLoginEmail() {
        var v = (email.value || "").trim();
        if (!v) { setFieldError(email, "Email address is required."); return false; }
        if (!isValidEmail(v)) { setFieldError(email, "Enter a valid email address (e.g. you@example.com)."); return false; }
        clearFieldError(email); return true;
      }
      function validateLoginPassword() {
        var v = password.value || "";
        if (!v) { setFieldError(password, "Password is required."); return false; }
        clearFieldError(password); return true;
      }

      email.addEventListener("blur", validateLoginEmail);
      email.addEventListener("input", function () { if (email.classList.contains("input-invalid")) validateLoginEmail(); });
      password.addEventListener("blur", validateLoginPassword);
      password.addEventListener("input", function () { if (password.classList.contains("input-invalid")) validateLoginPassword(); });

      loginForm.addEventListener("submit", function (e) {
        hideMessage("login-message");
        var okEmail = validateLoginEmail();
        var okPass = validateLoginPassword();
        if (!okEmail || !okPass) {
          e.preventDefault();
          showMessage("login-message", "Please fix the fields marked below.", "error");
          (okEmail ? password : email).focus();
          return;
        }
        // Remember-me convenience (backend should also set a persistent session when remember_me=1)
        try {
          var rememberBox = $("remember-me");
          if (rememberBox && rememberBox.checked) localStorage.setItem("tph_remember_email", (email.value || "").trim());
          else localStorage.removeItem("tph_remember_email");
        } catch (_) {}
        var btn = $("login-btn");
        if (btn) { btn.disabled = true; btn.textContent = "Logging in..."; }
      });
    }

    // Register form validation (inline per-field + allow normal POST to PHP when valid)
    const registerForm = $("register-form");
    if (registerForm) {
      const fullName = $("fullName");
      const email = $("email");
      const password = $("password");
      const confirm = $("confirmPassword");

      function validateName() {
        var v = (fullName.value || "").trim();
        if (!v) { setFieldError(fullName, "Full name is required."); return false; }
        if (v.length < 2) { setFieldError(fullName, "Enter your full name."); return false; }
        clearFieldError(fullName); return true;
      }
      function validateRegEmail() {
        var v = (email.value || "").trim();
        if (!v) { setFieldError(email, "Email address is required."); return false; }
        if (!isValidEmail(v)) { setFieldError(email, "Enter a valid email address (e.g. you@example.com)."); return false; }
        clearFieldError(email); return true;
      }
      function validateRegPassword() {
        var v = password.value || "";
        renderPasswordStrength(v);
        if (!v) { setFieldError(password, "Password is required."); return false; }
        if (v.length < 6) { setFieldError(password, "Password must be at least 6 characters."); return false; }
        clearFieldError(password); return true;
      }
      function validateConfirm() {
        var v = confirm.value || "";
        if (!v) { setFieldError(confirm, "Please confirm your password."); return false; }
        if (v !== (password.value || "")) { setFieldError(confirm, "Passwords do not match."); return false; }
        clearFieldError(confirm); return true;
      }

      fullName.addEventListener("blur", validateName);
      fullName.addEventListener("input", function () { if (fullName.classList.contains("input-invalid")) validateName(); });
      email.addEventListener("blur", validateRegEmail);
      email.addEventListener("input", function () { if (email.classList.contains("input-invalid")) validateRegEmail(); });
      password.addEventListener("input", function () { renderPasswordStrength(password.value || ""); if (password.classList.contains("input-invalid")) validateRegPassword(); if (confirm.value) validateConfirm(); });
      password.addEventListener("blur", validateRegPassword);
      confirm.addEventListener("blur", validateConfirm);
      confirm.addEventListener("input", function () { if (confirm.classList.contains("input-invalid") || confirm.value) validateConfirm(); });

      renderPasswordStrength("");

      registerForm.addEventListener("submit", function (e) {
        hideMessage("register-message");
        const name = ($("fullName") && $("fullName").value.trim()) || "";
        const email = ($("email") && $("email").value.trim()) || "";
        const password = ($("password") && $("password").value) || "";
        const confirm = ($("confirmPassword") && $("confirmPassword").value) || "";

        if (!name) { e.preventDefault(); return showMessage("register-message", "Please enter your full name.", "error"); }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { e.preventDefault(); return showMessage("register-message", "Please enter a valid email address.", "error"); }
        if (password.length < 8) { e.preventDefault(); return showMessage("register-message", "Password must be at least 8 characters.", "error"); }
        if (password !== confirm) { e.preventDefault(); return showMessage("register-message", "Passwords do not match.", "error"); }
        var okName = validateName();
        var okEmail = validateRegEmail();
        var okPass = validateRegPassword();
        var okConfirm = validateConfirm();
        if (!okName || !okEmail || !okPass || !okConfirm) {
          e.preventDefault();
          showMessage("register-message", "Please fix the fields marked below.", "error");
          (okName ? (okEmail ? (okPass ? confirm : password) : email) : fullName).focus();
          return;
        }
        var btn = $("register-btn");
        if (btn) { btn.disabled = true; btn.textContent = "Creating account..."; }
      });
    }

    // Reset form validation
    const resetForm = $("reset-form");
    if (resetForm) {
      resetForm.addEventListener("submit", function (e) {
        hideMessage("reset-message");
        const email = $("reset-email");
        const v = (email && email.value.trim()) || "";
        if (!v || !isValidEmail(v)) {
          e.preventDefault();
          if (email) setFieldError(email, "Enter a valid email address.");
          showMessage("reset-message", "Enter a valid email address.", "error");
          return;
        }
        if (email) clearFieldError(email);
        var btn = $("reset-btn");
        if (btn) { btn.disabled = true; btn.textContent = "Sending..."; }
      });
      var resetEmail = $("reset-email");
      if (resetEmail) {
        resetEmail.setAttribute("aria-describedby", "reset-email-error");
        // add inline error node if missing
        if (!$( "reset-email-error")) {
          var p = document.createElement("p");
          p.className = "field-error";
          p.id = "reset-email-error";
          p.setAttribute("aria-live", "polite");
          resetEmail.parentNode.appendChild(p);
        }
        resetEmail.addEventListener("input", function () { if (resetEmail.classList.contains("input-invalid")) { if (isValidEmail(resetEmail.value.trim())) clearFieldError(resetEmail); } });
      }
    }
  });
})();
