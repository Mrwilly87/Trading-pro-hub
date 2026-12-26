<?php

require_once __DIR__ . '/_auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    authRedirect('register.php');
}

if (!verifyCsrf()) {
    http_response_code(403);
    exit('Invalid security token. Please refresh the registration page.');
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    authRedirect('/Trading-pro-hub/register.php');
}

if (!verifyCsrf()) {
    authRedirect('/Trading-pro-hub/register.php', ['error' => 'csrf']);
}

$fullName = trim((string) ($_POST['full_name'] ?? ''));
$email = strtolower(trim((string) ($_POST['email'] ?? '')));
$phone = trim((string) ($_POST['phone'] ?? ''));
$password = (string) ($_POST['password'] ?? '');
$confirmPassword = (string) ($_POST['confirm_password'] ?? '');

if ($fullName === '' || $email === '' || $password === '') {
    authRedirect('/Trading-pro-hub/register.php', ['error' => 'required']);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    authRedirect('/Trading-pro-hub/register.php', ['error' => 'email']);
}

if (strlen($password) < 8) {
    authRedirect('/Trading-pro-hub/register.php', ['error' => 'password_short']);
}

if (!hash_equals($password, $confirmPassword)) {
    authRedirect('/Trading-pro-hub/register.php', ['error' => 'password_mismatch']);
}

try {
    $existing = $pdo->prepare('SELECT user_id FROM users WHERE email = :email LIMIT 1');
    $existing->execute(['email' => $email]);
    if ($existing->fetch()) {
        authRedirect('/Trading-pro-hub/register.php', ['error' => 'email_exists']);
    }

    $statement = $pdo->prepare(
        'INSERT INTO users (full_name, email, phone, password, role, status)
         VALUES (:full_name, :email, :phone, :password, :role, :status)'
    );
    $statement->execute([
        'full_name' => $fullName,
        'email' => $email,
        'phone' => $phone,
        'password' => password_hash($password, PASSWORD_DEFAULT),
        'role' => 'member',
        'status' => 'active',
    ]);

    $userId = (int) $pdo->lastInsertId();
    establishUserSession([
        'user_id' => $userId,
        'full_name' => $fullName,
        'email' => $email,
        'role' => 'member',
    ]);
} catch (PDOException $exception) {
    error_log($exception->getMessage());
    authRedirect('/Trading-pro-hub/register.php', ['error' => 'server']);
}

authRedirect('/Trading-pro-hub/dashboard.html');