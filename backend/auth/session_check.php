<?php

declare(strict_types=1);

require_once __DIR__ . '/_auth.php';

if (empty($_SESSION['user_id'])) {
    authJsonResponse(200, [
        'success' => true,
        'authenticated' => false,
        'csrf_token' => csrfToken(),
    ]);
}

authJsonResponse(200, [
    'success' => true,
    'authenticated' => true,
    'csrf_token' => csrfToken(),
    'user' => $_SESSION['user'] ?? null,
]);