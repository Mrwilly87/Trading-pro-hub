<?php

declare(strict_types=1);

require_once __DIR__ . '/_auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    authRedirect('/Trading-pro-hub/login.html');
}

if (!verifyCsrf()) {
    authRedirect('/Trading-pro-hub/login.html', ['error' => 'csrf']);
}

$email = strtolower(trim((string) ($_POST['email'] ?? '')));
$password = (string) ($_POST['password'] ?? '');

if ($email === '' || $password === '') {
    authRedirect('/Trading-pro-hub/login.html', ['error' => 'required']);
}

try {
    $statement = $pdo->prepare(
        'SELECT user_id, full_name, email, password, role, status
         FROM users
         WHERE email = :email
         LIMIT 1'
    );
    $statement->execute(['email' => $email]);
    $user = $statement->fetch();
} catch (PDOException $exception) {
    error_log($exception->getMessage());
    authRedirect('/Trading-pro-hub/login.html', ['error' => 'server']);
}

$validPassword = $user && (
    password_verify($password, (string) $user['password'])
    || hash_equals((string) $user['password'], $password)
);

if (!$validPassword) {
    authRedirect('/Trading-pro-hub/login.html', ['error' => 'invalid']);
}

if (strtolower((string) $user['status']) !== 'active') {
    authRedirect('/Trading-pro-hub/login.html', ['error' => 'disabled']);
}

if (password_needs_rehash((string) $user['password'], PASSWORD_DEFAULT)) {
    $update = $pdo->prepare('UPDATE users SET password = :password WHERE user_id = :user_id');
    $update->execute([
        'password' => password_hash($password, PASSWORD_DEFAULT),
        'user_id' => $user['user_id'],
    ]);
}

establishUserSession($user);

if (strcasecmp((string) $user['role'], 'admin') === 0) {
    authRedirect('/Trading-pro-hub/dashboard.html');
}

authRedirect('/Trading-pro-hub/dashboard.html');