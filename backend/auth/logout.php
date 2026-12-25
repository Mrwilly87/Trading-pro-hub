
<?php

session_start();

require_once __DIR__ . '/../../config/db.php';

// Accept POST requests only
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ../../register.php');
    exit;
}

// Collect form data
$fullName = trim($_POST['full_name'] ?? '');
$email = trim($_POST['email'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$planCode = trim($_POST['plan'] ?? '');
$password = $_POST['password'] ?? '';
$confirmPassword = $_POST['confirm_password'] ?? '';

// Validate required fields
if (
    $fullName === '' ||
    $email === '' ||
    $phone === '' ||
    $planCode === '' ||
    $password === '' ||
    $confirmPassword === ''
) {
    header('Location: ../../register.php?error=missing_fields');
    exit;
}

// Validate email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    header('Location: ../../register.php?error=invalid_email');
    exit;
}

// Validate password
if (strlen($password) < 6) {
    header('Location: ../../register.php?error=weak_password');
    exit;
}

if ($password !== $confirmPassword) {
    header('Location: ../../register.php?error=password_mismatch');
    exit;
}

try {

    // Check whether email already exists
    $checkEmail = $pdo->prepare(
        "SELECT user_id FROM users WHERE email = ? LIMIT 1"
    );

    $checkEmail->execute([$email]);

    if ($checkEmail->fetch()) {
        header('Location: ../../register.php?error=email_exists');
        exit;
    }

    // Confirm that the selected plan exists
    $checkPlan = $pdo->prepare(
        "SELECT plan_id
         FROM subscription_plan
         WHERE plan_code = ?
         LIMIT 1"
    );

    $checkPlan->execute([$planCode]);

    $plan = $checkPlan->fetch();

    if (!$plan) {
        header('Location: ../../register.php?error=invalid_plan');
        exit;
    }

    // Securely hash the password
    $hashedPassword = password_hash(
        $password,
        PASSWORD_DEFAULT
    );

    // Create the user account
    $sql = "INSERT INTO users
            (full_name, email, phone, password, role, status)
            VALUES (?, ?, ?, ?, ?, ?)";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        $fullName,
        $email,
        $phone,
        $hashedPassword,
        'member',
        'active'
    ]);

    // Remember the selected plan for the next stage
    $_SESSION['selected_plan_id'] = $plan['plan_id'];

    // Registration successful
    header('Location: ../../login.html?registered=1');
    exit;

} catch (PDOException $e) {

    error_log("Registration error: " . $e->getMessage());

    header('Location: ../../register.php?error=registration_failed');
    exit;
}
