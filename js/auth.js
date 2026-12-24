/**
 * Frontend auth UI behavior (validation + small interactions).
 * Backend: PHP + MySQL (form submissions handled by server-side scripts).
 */
(function () {
  function $(id) { return document.getElementById(id); }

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

    // Login form validation (allow normal POST to PHP when valid)
    const loginForm = $("login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", function (e) {
        hideMessage("login-message");
        const email = ($("email") && $("email").value.trim()) || "";
        const password = ($("password") && $("password").value) || "";
        if (!email || !password) {
          e.preventDefault();
          showMessage("login-message", "Enter your email and password.", "error");
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          e.preventDefault();
          showMessage("login-message", "Please enter a valid email address.", "error");
        }
      });
    }

    // Register form validation (allow normal POST to PHP when valid)
    const registerForm = $("register-form");
    if (registerForm) {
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
      });
    }

    // Reset form validation
    const resetForm = $("reset-form");
    if (resetForm) {
      resetForm.addEventListener("submit", function (e) {
        hideMessage("reset-message");
        const email = ($("reset-email") && $("reset-email").value.trim()) || "";
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          e.preventDefault();
          showMessage("reset-message", "Enter a valid email address.", "error");
        }
      });
    }
  });
})();
