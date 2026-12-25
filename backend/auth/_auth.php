<?php

require_once __DIR__ . '/../../config/csrf.php';
require_once __DIR__ . '/../../config/db.php';

// Redirect helper
function authRedirect($path, $query = [])
{
    $base = '/Trading-pro-hub';

    $path = '/' . ltrim($path, '/');

    // Avoid duplicating the project folder
    if (strpos($path, $base . '/') === 0) {
        $path = substr($path, strlen($base));
    }

    $url = $base . $path;

    if (!empty($query)) {
        $url .= '?' . http_build_query($query);
    }

    header('Location: ' . $url);
    exit;
}

// JSON response helper
function authJsonResponse($status, $payload)
{
    http_response_code($status);
    header('Content-Type: application/json');

    echo json_encode($payload);
    exit;
}

// Establish user session
function establishUserSession($user)
{
    session_regenerate_id(true);

    $_SESSION['user_id'] = (int) $user['user_id'];
    $_SESSION['role'] = $user['role'];

    $_SESSION['user'] = [
        'user_id' => (int) $user['user_id'],
        'full_name' => $user['full_name'] ?? '',
        'email' => $user['email'] ?? '',
        'role' => $user['role']
    ];
}
