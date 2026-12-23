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
        if (password.length < 6) { e.preventDefault(); return showMessage("register-message", "Password must be at least 6 characters.", "error"); }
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
