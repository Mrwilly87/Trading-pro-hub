<?php

declare(strict_types=1);

require_once __DIR__ . '/_admin_auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    adminJsonResponse(405, ['success' => false, 'message' => 'Method not allowed.']);
}

$requiredText = ['bot_name', 'platform', 'version', 'status'];
$missing = array_values(array_filter($requiredText, static fn(string $field): bool =>
    !array_key_exists($field, $_POST) || trim((string) $_POST[$field]) === ''
));

if ($missing) {
    adminJsonResponse(422, [
        'success' => false,
        'message' => 'Missing required fields.',
        'fields' => $missing,
    ]);
}

if (!isset($_FILES['bot_file']) || $_FILES['bot_file']['error'] !== UPLOAD_ERR_OK) {
    adminJsonResponse(422, ['success' => false, 'message' => 'A bot file is required.']);
}

$upload = $_FILES['bot_file'];
$originalName = basename((string) $upload['name']);
$extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

if (!in_array($extension, ['ex4', 'ex5', 'set'], true)) {
    adminJsonResponse(422, ['success' => false, 'message' => 'Allowed file types: ex4, ex5, set.']);
}

$maxBytes = 20 * 1024 * 1024;
if (!is_numeric($upload['size'] ?? null) || (int) $upload['size'] > $maxBytes) {
    adminJsonResponse(422, ['success' => false, 'message' => 'Bot file must be 20 MB or smaller.']);
}

$safeName = preg_replace('/[^A-Za-z0-9._-]/', '_', pathinfo($originalName, PATHINFO_FILENAME));
$storedName = ($safeName ?: 'bot') . '-' . bin2hex(random_bytes(8)) . '.' . $extension;
$destinationDirectory = realpath(__DIR__ . '/../../private_bots');

if ($destinationDirectory === false) {
    adminJsonResponse(500, ['success' => false, 'message' => 'Private bot directory is unavailable.']);
}

$destination = rtrim($destinationDirectory, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . $storedName;
if (!move_uploaded_file($upload['tmp_name'], $destination)) {
    adminJsonResponse(500, ['success' => false, 'message' => 'Unable to store uploaded bot file.']);
}

$botUserId = isset($_POST['user_id']) ? (int) $_POST['user_id'] : (int) $userId;
if ($botUserId < 1) {
    @unlink($destination);
    adminJsonResponse(422, ['success' => false, 'message' => 'A valid user_id is required.']);
}

$statement = $pdo->prepare(
    'INSERT INTO forexbot_vault
        (description, user_id, bot_name, platform, version, file_path, status)
     VALUES
        (:description, :user_id, :bot_name, :platform, :version, :file_path, :status)'
);

try {
    $statement->execute([
        'description' => trim((string) ($_POST['description'] ?? '')),
        'user_id' => $botUserId,
        'bot_name' => trim((string) $_POST['bot_name']),
        'platform' => trim((string) $_POST['platform']),
        'version' => trim((string) $_POST['version']),
        'file_path' => 'private_bots/' . $storedName,
        'status' => trim((string) $_POST['status']),
    ]);
} catch (PDOException $exception) {
    @unlink($destination);
    error_log($exception->getMessage());
    adminJsonResponse(400, ['success' => false, 'message' => 'Unable to save bot metadata.']);
}

adminJsonResponse(201, [
    'success' => true,
    'message' => 'Bot uploaded.',
    'id' => (int) $pdo->lastInsertId(),
]);