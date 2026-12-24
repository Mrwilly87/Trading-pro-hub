<?php

declare(strict_types=1);

require_once __DIR__ . '/../auth/_auth.php';

if (empty($_SESSION['user_id'])) {
    authJsonResponse(401, ['success' => false, 'message' => 'Authentication required.']);
}

$botId = (int) ($_GET['bot_id'] ?? 0);
if ($botId < 1) {
    authJsonResponse(422, ['success' => false, 'message' => 'A valid bot_id is required.']);
}

$subscriptionStatement = $pdo->prepare(
    'SELECT ms.subscription_id
     FROM member_subscription ms
     JOIN subscription_plan sp ON sp.plan_id = ms.plan_id
     WHERE ms.user_id = :user_id
       AND LOWER(ms.status) = "active"
       AND ms.end_date >= NOW()
       AND LOWER(sp.status) = "active"
       AND LOWER(sp.plan_code) IN ("forex_bot", "pro_bundle")
     LIMIT 1'
);
$subscriptionStatement->execute(['user_id' => (int) $_SESSION['user_id']]);

if (!$subscriptionStatement->fetch()) {
    authJsonResponse(403, [
        'success' => false,
        'message' => 'An active Forex bot or Pro Bundle subscription is required.',
    ]);
}

$botStatement = $pdo->prepare(
    'SELECT bot_id, bot_name, file_path
     FROM forexbot_vault
     WHERE bot_id = :bot_id AND LOWER(status) = "active"
     LIMIT 1'
);
$botStatement->execute(['bot_id' => $botId]);
$bot = $botStatement->fetch();

if (!$bot) {
    authJsonResponse(404, ['success' => false, 'message' => 'Bot not found.']);
}

$privateDirectory = realpath(__DIR__ . '/../../private_bots');
if ($privateDirectory === false) {
    authJsonResponse(500, ['success' => false, 'message' => 'Bot storage is unavailable.']);
}

$relativePath = str_replace(['\\', '/'], DIRECTORY_SEPARATOR, (string) $bot['file_path']);
$relativePath = preg_replace(
    '/^' . preg_quote('private_bots' . DIRECTORY_SEPARATOR, '/') . '/i',
    '',
    $relativePath
);

if ($relativePath === null || $relativePath === '' || str_contains($relativePath, '..')) {
    authJsonResponse(500, ['success' => false, 'message' => 'Invalid bot file path.']);
}

$resolvedFile = realpath($privateDirectory . DIRECTORY_SEPARATOR . ltrim($relativePath, DIRECTORY_SEPARATOR));
$directoryPrefix = rtrim($privateDirectory, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;

if ($resolvedFile === false
    || !is_file($resolvedFile)
    || strncmp($resolvedFile, $directoryPrefix, strlen($directoryPrefix)) !== 0
) {
    authJsonResponse(404, ['success' => false, 'message' => 'Bot file not found.']);
}

$extension = strtolower(pathinfo($resolvedFile, PATHINFO_EXTENSION));
if (!in_array($extension, ['ex4', 'ex5', 'set'], true)) {
    authJsonResponse(404, ['success' => false, 'message' => 'Bot file type is not downloadable.']);
}

try {
    $history = $pdo->prepare(
        'INSERT INTO download_history (user_id, bot_id) VALUES (:user_id, :bot_id)'
    );
    $history->execute([
        'user_id' => (int) $_SESSION['user_id'],
        'bot_id' => $botId,
    ]);
} catch (PDOException $exception) {
    error_log($exception->getMessage());
}

$downloadName = preg_replace(
    '/[^A-Za-z0-9._-]/',
    '_',
    (string) $bot['bot_name']
) ?: 'bot';
$downloadName .= '.' . $extension;

header('Content-Type: application/octet-stream');
header('Content-Disposition: attachment; filename="' . $downloadName . '"');
header('Content-Length: ' . (string) filesize($resolvedFile));
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'HEAD') {
    exit;
}

$handle = fopen($resolvedFile, 'rb');
if ($handle === false) {
    http_response_code(500);
    exit;
}

while (!feof($handle)) {
    echo fread($handle, 8192);
    if (connection_aborted()) {
        break;
    }
}
fclose($handle);