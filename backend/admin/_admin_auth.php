<?php

declare(strict_types=1);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

require_once __DIR__ . '/../../config/db.php';

function adminJsonResponse(int $status, array $payload): never
{
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($payload);
    exit;
}

$sessionUser = $_SESSION['user'] ?? null;
$role = $_SESSION['role'] ?? ($sessionUser['role'] ?? null);
$userId = $_SESSION['user_id'] ?? ($sessionUser['user_id'] ?? null);

if (!$role && $userId) {
    $statement = $pdo->prepare('SELECT role FROM users WHERE user_id = :user_id');
    $statement->execute(['user_id' => $userId]);
    $role = $statement->fetchColumn() ?: null;
}

if (!$userId) {
    adminJsonResponse(401, ['success' => false, 'message' => 'Authentication required.']);
}

if (!is_string($role) || strcasecmp(trim($role), 'admin') !== 0) {
    adminJsonResponse(403, ['success' => false, 'message' => 'Administrator access required.']);
}
