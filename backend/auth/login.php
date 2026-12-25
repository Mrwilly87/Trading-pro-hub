<?php

require_once __DIR__ . '/_auth.php';

// Accept POST requests only
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    authRedirect('login.php');
}

// Verify CSRF protection
if (!verifyCsrf()) {
    authRedirect('login.php', ['error' => 'csrf']);
}

// Collect form information
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

// Validate required fields
if ($email === '' || $password === '') {
    authRedirect('login.php', ['error' => 'missing_fields']);
}

// Validate email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    authRedirect('login.php', ['error' => 'invalid_email']);
}

try {

    // Find user by email
    $stmt = $pdo->prepare(
        "SELECT user_id, full_name, email, password, role, status
         FROM users
         WHERE email = ?
         LIMIT 1"
    );

    $stmt->execute([$email]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    // Verify account and password
    if (!$user || !password_verify($password, $user['password'])) {
        authRedirect('login.php', ['error' => 'invalid_credentials']);
    }

    // Check account status
    if (strtolower($user['status']) !== 'active') {
        authRedirect('login.php', ['error' => 'account_inactive']);
    }

    // Establish authenticated session
    establishUserSession($user);

    // Successful login
    authRedirect('index.html', ['login' => 'success']);

} catch (PDOException $e) {

    error_log("Login error: " . $e->getMessage());

    authRedirect('login.php', ['error' => 'login_failed']);
}
