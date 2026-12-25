
// ==========================================
// PROTRADE AUTHENTICATION JAVASCRIPT
// ==========================================
alert("AUTH.JS IS LOADING");

// Get an element by its ID
function $(id) {
    return document.getElementById(id);
}

// Display messages
function showMessage(id, message, type = "error") {
    const element = $(id);

    if (!element) return;

    element.textContent = message;
    element.className = "form-message show " + type;
}

// Hide messages
function hideMessage(id) {
    const element = $(id);

    if (!element) return;

    element.textContent = "";
    element.className = "form-message";
}

// Read URL parameters
function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
}

// Validate email
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


// ==========================================
// PAGE INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    // --------------------------------------
    // REGISTRATION FEEDBACK
    // --------------------------------------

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


    // --------------------------------------
    // REGISTRATION FORM
    // --------------------------------------

    const registerForm = $("register-form");

    if (registerForm) {
      console.log("Registration form detected successfully!");

        registerForm.addEventListener("submit", function (event) {
          console.log("Registration submit event detected!");

            hideMessage("register-message");

            const fullName = $("fullName")?.value.trim() || "";
            const email = $("email")?.value.trim() || "";
            const phone = $("phone")?.value.trim() || "";
            const plan = $("plan")?.value || "";
            const password = $("password")?.value || "";
            const confirmPassword =
                $("confirmPassword")?.value || "";

            if (
                !fullName ||
                !email ||
                !phone ||
                !plan ||
                !password ||
                !confirmPassword
            ) {
                event.preventDefault();

                showMessage(
                    "register-message",
                    "Please fill in all fields.",
                    "error"
                );

                return;
            }

            if (!isValidEmail(email)) {
                event.preventDefault();

                showMessage(
                    "register-message",
                    "Please enter a valid email address.",
                    "error"
                );

                return;
            }

            if (password.length < 6) {
                event.preventDefault();

                showMessage(
                    "register-message",
                    "Password must be at least 6 characters.",
                    "error"
                );

                return;
            }

            if (password !== confirmPassword) {
                event.preventDefault();

                showMessage(
                    "register-message",
                    "Passwords do not match.",
                    "error"
                );

                return;
            }

            // Valid form: allow normal POST submission to PHP.
        });
    }


    // --------------------------------------
    // LOGIN FORM
    // --------------------------------------

    const loginForm = $("login-form");

    if (loginForm) {

        loginForm.addEventListener("submit", function (event) {

            hideMessage("login-message");

            const email = $("email")?.value.trim() || "";
            const password = $("password")?.value || "";

            if (!email || !password) {
                event.preventDefault();

                showMessage(
                    "login-message",
                    "Please enter your email and password.",
                    "error"
                );

                return;
            }

            if (!isValidEmail(email)) {
                event.preventDefault();

                showMessage(
                    "login-message",
                    "Please enter a valid email address.",
                    "error"
                );

                return;
            }

            // Valid form: allow normal POST submission.
        });
    }


    // --------------------------------------
    // FORGOT PASSWORD PANEL
    // --------------------------------------

    const forgotLink = $("forgot-password-link");
    const resetPanel = $("reset-panel");

    if (forgotLink && resetPanel) {

        forgotLink.addEventListener("click", function (event) {
            event.preventDefault();

            resetPanel.classList.toggle("show");
        });
    }


    // --------------------------------------
    // PASSWORD RESET FORM VALIDATION
    // --------------------------------------

    const resetForm = $("reset-form");

    if (resetForm) {

        resetForm.addEventListener("submit", function (event) {

            const resetEmail = $("reset-email")?.value.trim() || "";

            if (!resetEmail || !isValidEmail(resetEmail)) {
                event.preventDefault();

                alert("Please enter a valid email address.");

                return;
            }

            // Allow submission to the configured reset endpoint.
        });
    }

});
