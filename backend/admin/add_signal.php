<?php

declare(strict_types=1);

require_once __DIR__ . '/_admin_auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    adminJsonResponse(405, ['success' => false, 'message' => 'Method not allowed.']);
}

$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
$input = str_contains(strtolower($contentType), 'application/json')
    ? json_decode((string) file_get_contents('php://input'), true)
    : $_POST;

if (!is_array($input)) {
    adminJsonResponse(400, ['success' => false, 'message' => 'Invalid JSON request.']);
}

$required = ['market', 'trading_pair', 'direction', 'entry_price', 'stop_loss', 'take_profit', 'status'];
$missing = array_values(array_filter($required, static fn(string $field): bool =>
    !array_key_exists($field, $input) || trim((string) $input[$field]) === ''
));

if ($missing) {
    adminJsonResponse(422, [
        'success' => false,
        'message' => 'Missing required fields.',
        'fields' => $missing,
    ]);
}

$direction = strtolower(trim((string) $input['direction']));
if (!in_array($direction, ['buy', 'sell', 'long', 'short'], true)) {
    adminJsonResponse(422, ['success' => false, 'message' => 'Direction must be buy or sell.']);
}

foreach (['entry_price', 'stop_loss', 'take_profit'] as $field) {
    if (!is_numeric($input[$field])) {
        adminJsonResponse(422, ['success' => false, 'message' => "$field must be numeric."]);
    }
}

$signalUserId = isset($input['user_id']) ? (int) $input['user_id'] : (int) $userId;
if ($signalUserId < 1) {
    adminJsonResponse(422, ['success' => false, 'message' => 'A valid user_id is required.']);
}

$statement = $pdo->prepare(
    'INSERT INTO trading_signal
        (user_id, market, trading_pair, direction, entry_price, stop_loss, take_profit, status, notes)
     VALUES
        (:user_id, :market, :trading_pair, :direction, :entry_price, :stop_loss, :take_profit, :status, :notes)'
);

try {
    $statement->execute([
        'user_id' => $signalUserId,
        'market' => trim((string) $input['market']),
        'trading_pair' => trim((string) $input['trading_pair']),
        'direction' => $direction,
        'entry_price' => $input['entry_price'],
        'stop_loss' => $input['stop_loss'],
        'take_profit' => $input['take_profit'],
        'status' => trim((string) $input['status']),
        'notes' => trim((string) ($input['notes'] ?? '')),
    ]);
} catch (PDOException $exception) {
    error_log($exception->getMessage());
    adminJsonResponse(400, ['success' => false, 'message' => 'Unable to add signal. Check user_id and database values.']);
}

adminJsonResponse(201, [
    'success' => true,
    'message' => 'Trading signal added.',
    'id' => (int) $pdo->lastInsertId(),
]);