/**
 * PROTRADE AUTHENTICATION JAVASCRIPT
 * PHP + MySQL backend integration
 * Combines existing authentication with improved frontend validation.
 */

(function () {
    "use strict";

    function $(id) {
        return document.getElementById(id);
    }

    const cfg = window.PROTRADE_CONFIG || {};

    // ==========================================
    // MESSAGE HANDLING
    // ==========================================

    function showMessage(id, message, type = "error") {
        const element = $(id);
        if (!element) return;

        element.textContent = message;
        element.className = "form-message show " + type;
    }

    function hideMessage(id) {
        const element = $(id);
        if (!element) return;

        element.textContent = "";
        element.className = "form-message";
    }

    // ==========================================
    // FIELD VALIDATION
    // ==========================================

    function setFieldError(input, message) {
        if (!input) return;

        const error = $(input.id + "-error");

        input.classList.toggle("input-invalid", !!message);
        input.setAttribute("aria-invalid", message ? "true" : "false");

        if (error) {
            error.textContent = message || "";
            error.className = "field-error" + (message ? " show" : "");
        }
    }

    function clearFieldError(input) {
        setFieldError(input, "");
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function getParam(name) {
        return new URLSearchParams(window.location.search).get(name);
    }

    // ==========================================
    // PASSWORD STRENGTH
    // ==========================================

    function passwordStrength(password) {
        let score = 0;

        if (!password) {
            return {
                score: 0,
                label: "Enter a password",
                level: ""
            };
        }

        if (password.length >= 6) score++;
        if (password.length >= 10) score++;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
        if (/\d/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        if (password.length < 6) {
            return {
                score: 1,
                label: "Too short (minimum 6 characters)",
                level: "weak"
            };
        }

        if (score <= 2) {
            return {
                score: 1,
                label: "Weak — add numbers or symbols",
                level: "weak"
            };
        }

        if (score <= 3) {
            return {
                score: 2,
                label: "Medium — add more length or symbols",
                level: "medium"
            };
        }

        return {
            score: 3,
            label: "Strong password",
            level: "strong"
        };
    }

    function renderPasswordStrength(password) {
        const wrap = $("password-strength");
        const label = $("password-strength-label");

        if (!wrap || !label) return;

        const strength = passwordStrength(password);

        wrap.className =
            "password-strength" +
            (strength.level ? " is-" + strength.level : "");

        label.textContent = strength.label;
    }

    // ==========================================
    // PAGE INITIALIZATION
    // ==========================================

    document.addEventListener("DOMContentLoaded", function () {

        // ======================================
        // REGISTRATION FEEDBACK
        // ======================================

        const registerErrors = {
            missing_fields: "Please fill in all fields.",
            invalid_email: "Please enter a valid email address.",
            weak_password: "Password must be at least 6 characters.",
            password_mismatch: "Passwords do not match.",
            email_exists: "An account with this email already exists.",
            invalid_plan: "The selected subscription plan is invalid.",
            registration_failed: "Registration failed. Please try again."
        };

        const registerError = getParam("error");

        if (registerError && registerErrors[registerError]) {
            showMessage(
                "register-message",
                registerErrors[registerError],
                "error"
            );
        }

        if (getParam("registered") === "1") {
            showMessage(
                "login-message",
                "Your account was created successfully. Please log in.",
                "success"
            );
        }

        // ======================================
        // PASSWORD SHOW / HIDE
        // ======================================

        document.querySelectorAll("[data-toggle-password]")
            .forEach(function (button) {

                button.addEventListener("click", function () {
                    const input = $(
                        button.getAttribute("data-toggle-password")
                    );

                    if (!input) return;

                    const show = input.type === "password";

                    input.type = show ? "text" : "password";

                    button.setAttribute(
                        "aria-pressed",
                        show ? "true" : "false"
                    );

                    button.setAttribute(
                        "aria-label",
                        show ? "Hide password" : "Show password"
                    );

                    button.classList.toggle("is-visible", show);
                });
            });

        // ======================================
        // REMEMBER ME
        // ======================================

        const remember = $("remember-me");
        const loginEmail = $("email");

        if (remember && loginEmail) {
            try {
                const savedEmail =
                    localStorage.getItem("tph_remember_email");

                if (savedEmail && !loginEmail.value) {
                    loginEmail.value = savedEmail;
                    remember.checked = true;
                }
            } catch (error) {
                console.warn("Remember me unavailable.");
            }
        }

        // ======================================
        // GOOGLE SIGN-IN LINKS
        // ======================================

        document.querySelectorAll("[data-auth-action]")
            .forEach(function (link) {

                const action =
                    link.getAttribute("data-auth-action") || "login";

                const base =
                    (cfg.googleAuthUrl || "backend/auth/google.php").trim();

                const separator =
                    base.includes("?") ? "&" : "?";

                const next =
                    action === "register"
                        ? "register.html"
                        : "dashboard.html";

                link.href =
                    base + separator +
                    "action=" + encodeURIComponent(action) +
                    "&next=" + encodeURIComponent(next);
            });

        // ======================================
        // LOGIN FORM
        // ======================================

        const loginForm = $("login-form");

        if (loginForm) {
            const email = $("email");
            const password = $("password");

            function validateLoginEmail() {
                if (!email) return false;

                const value = email.value.trim();

                if (!value) {
                    setFieldError(email, "Email address is required.");
                    return false;
                }

                if (!isValidEmail(value)) {
                    setFieldError(email, "Enter a valid email address.");
                    return false;
                }

                clearFieldError(email);
                return true;
            }

            function validateLoginPassword() {
                if (!password) return false;

                if (!password.value) {
                    setFieldError(password, "Password is required.");
                    return false;
                }

                clearFieldError(password);
                return true;
            }

            if (email) {
                email.addEventListener("blur", validateLoginEmail);

                email.addEventListener("input", function () {
                    if (email.classList.contains("input-invalid")) {
                        validateLoginEmail();
                    }
                });
            }

            if (password) {
                password.addEventListener("blur", validateLoginPassword);

                password.addEventListener("input", function () {
                    if (password.classList.contains("input-invalid")) {
                        validateLoginPassword();
                    }
                });
            }

            loginForm.addEventListener("submit", function (event) {
                hideMessage("login-message");

                const validEmail = validateLoginEmail();
                const validPassword = validateLoginPassword();

                if (!validEmail || !validPassword) {
                    event.preventDefault();

                    showMessage(
                        "login-message",
                        "Please fix the fields marked below.",
                        "error"
                    );

                    return;
                }

                try {
                    if (remember && remember.checked) {
                        localStorage.setItem(
                            "tph_remember_email",
                            email.value.trim()
                        );
                    } else {
                        localStorage.removeItem("tph_remember_email");
                    }
                } catch (error) {
                    console.warn("Remember me unavailable.");
                }

                const button = $("login-btn");

                if (button) {
                    button.disabled = true;
                    button.textContent = "Logging in...";
                }

                // Allow normal POST submission to PHP.
            });
        }

        // ======================================
        // REGISTRATION FORM
        // ======================================

        const registerForm = $("register-form");

        if (registerForm) {
            const fullName = $("fullName");
            const email = $("email");
            const phone = $("phone");
            const plan = $("plan");
            const password = $("password");
            const confirm = $("confirmPassword");

            function validateName() {
                if (!fullName) return false;

                const value = fullName.value.trim();

                if (value.length < 2) {
                    setFieldError(fullName, "Enter your full name.");
                    return false;
                }

                clearFieldError(fullName);
                return true;
            }

            function validateRegisterEmail() {
                if (!email) return false;

                const value = email.value.trim();

                if (!isValidEmail(value)) {
                    setFieldError(email, "Enter a valid email address.");
                    return false;
                }

                clearFieldError(email);
                return true;
            }

            function validateRegisterPassword() {
                if (!password) return false;

                renderPasswordStrength(password.value);

                if (password.value.length < 6) {
                    setFieldError(
                        password,
                        "Password must be at least 6 characters."
                    );
                    return false;
                }

                clearFieldError(password);
                return true;
            }

            function validateConfirmPassword() {
                if (!confirm || !password) return false;

                if (!confirm.value) {
                    setFieldError(confirm, "Please confirm your password.");
                    return false;
                }

                if (confirm.value !== password.value) {
                    setFieldError(confirm, "Passwords do not match.");
                    return false;
                }

                clearFieldError(confirm);
                return true;
            }

            if (fullName) {
                fullName.addEventListener("blur", validateName);
            }

            if (email) {
                email.addEventListener("blur", validateRegisterEmail);
            }

            if (password) {
                password.addEventListener("input", function () {
                    renderPasswordStrength(password.value);

                    if (password.classList.contains("input-invalid")) {
                        validateRegisterPassword();
                    }

                    if (confirm && confirm.value) {
                        validateConfirmPassword();
                    }
                });
            }

            if (confirm) {
                confirm.addEventListener("blur", validateConfirmPassword);
            }

            renderPasswordStrength("");

            registerForm.addEventListener("submit", function (event) {
                hideMessage("register-message");

                const validName = validateName();
                const validEmail = validateRegisterEmail();
                const validPassword = validateRegisterPassword();
                const validConfirm = validateConfirmPassword();

                const validPhone =
                    phone && phone.value.trim() !== "";

                const validPlan =
                    plan && plan.value !== "";

                if (
                    !validName ||
                    !validEmail ||
                    !validPassword ||
                    !validConfirm ||
                    !validPhone ||
                    !validPlan
                ) {
                    event.preventDefault();

                    showMessage(
                        "register-message",
                        "Please complete all fields correctly.",
                        "error"
                    );

                    return;
                }

                const button = $("register-btn");

                if (button) {
                    button.disabled = true;
                    button.textContent = "Creating account...";
                }

                // Allow normal POST submission to PHP.
            });
        }

        // ======================================
        // FORGOT PASSWORD PANEL
        // ======================================

        const forgotLink = $("forgot-password-link");
        const resetPanel = $("reset-panel");
        const resetCancel = $("reset-cancel");

        if (forgotLink && resetPanel) {
            forgotLink.addEventListener("click", function (event) {
                event.preventDefault();

                const hidden =
                    resetPanel.style.display === "none" ||
                    getComputedStyle(resetPanel).display === "none";

                resetPanel.style.display = hidden ? "block" : "none";
                resetPanel.classList.toggle("show", hidden);
            });
        }

        if (resetCancel && resetPanel) {
            resetCancel.addEventListener("click", function (event) {
                event.preventDefault();

                resetPanel.style.display = "none";
                resetPanel.classList.remove("show");

                hideMessage("reset-message");
            });
        }

        // ======================================
        // PASSWORD RESET FORM
        // ======================================

        const resetForm = $("reset-form");

        if (resetForm) {
            const resetEmail = $("reset-email");

            resetForm.addEventListener("submit", function (event) {
                hideMessage("reset-message");

                const value =
                    resetEmail ? resetEmail.value.trim() : "";

                if (!isValidEmail(value)) {
                    event.preventDefault();

                    if (resetEmail) {
                        setFieldError(
                            resetEmail,
                            "Enter a valid email address."
                        );
                    }

                    showMessage(
                        "reset-message",
                        "Enter a valid email address.",
                        "error"
                    );

                    return;
                }

                if (resetEmail) {
                    clearFieldError(resetEmail);
                }

                const button = $("reset-btn");

                if (button) {
                    button.disabled = true;
                    button.textContent = "Sending...";
                }

                // Allow normal submission to the PHP reset endpoint.
            });
        }

    });

})();
