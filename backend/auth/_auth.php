<?php

declare(strict_types=1);

if (session_status() !== PHP_SESSION_ACTIVE) {
    ini_set('session.use_strict_mode', '1');
    session_set_cookie_params([
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),
    ]);
    session_start();
}

require_once __DIR__ . '/../../config/db.php';

function appBasePath(): string
{
    $scriptName = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? ''));
    $scriptDirectory = str_replace('\\', '/', dirname($scriptName));
    $baseCandidate = str_replace('\\', '/', dirname(dirname($scriptDirectory)));
    if ($baseCandidate === '/' || $baseCandidate === '.' || $baseCandidate === '\\') {
        return '';
    }
    return rtrim($baseCandidate, '/');
}

function authRedirect(string $path, array $query = []): never
{
    $path = str_replace('\\', '/', $path);
    $projectPrefix = '/Trading-pro-hub';
    if (str_starts_with($path, $projectPrefix . '/')) {
        $path = substr($path, strlen($projectPrefix));
    }
    $base = appBasePath();
    if ($base !== '' && $path !== '' && !str_starts_with($path, $base . '/')) {
        $path = $base . '/' . ltrim($path, '/');
    }
    $url = $path;
    if ($query) {
        $url .= '?' . http_build_query($query);
    }

    function csrfToken(): string
    {
        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
        return (string) $_SESSION['csrf_token'];
    }

    function verifyCsrf(): bool
    {
        $submitted = (string) ($_POST['csrf_token'] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
        return $submitted !== ''
            && isset($_SESSION['csrf_token'])
            && hash_equals((string) $_SESSION['csrf_token'], $submitted);
    }
    header('Location: ' . $url);
    exit;
}

function authJsonResponse(int $status, array $payload): never
{
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($payload);
    exit;
}

function establishUserSession(array $user): void
{
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['user_id'];
    $_SESSION['role'] = (string) $user['role'];
    $_SESSION['user'] = [
        'user_id' => (int) $user['user_id'],
        'full_name' => $user['full_name'] ?? '',
        'email' => $user['email'] ?? '',
        'role' => (string) $user['role'],
    ];
}
