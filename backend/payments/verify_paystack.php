<?php

declare(strict_types=1);

require_once __DIR__ . '/../auth/_auth.php';
require_once __DIR__ . '/_paystack.php';

if (empty($_SESSION['user_id'])) {
    authJsonResponse(401, ['success' => false, 'message' => 'Authentication required.']);
}

$reference = trim((string) ($_GET['reference'] ?? $_POST['reference'] ?? ''));
if ($reference === '') {
    authJsonResponse(422, ['success' => false, 'message' => 'Payment reference is required.']);
}

$config = paystackConfig();
$secretKey = (string) ($config['secret_key'] ?? '');
if ($secretKey === '') {
    authJsonResponse(503, ['success' => false, 'message' => 'Paystack is not configured.']);
}

try {
    $response = paystackApiRequest($secretKey, 'GET', '/transaction/verify/' . rawurlencode($reference));
    $transaction = $response['data'];
    $metadataUserId = (int) paystackMetadataValue(
        is_array($transaction['metadata'] ?? null) ? $transaction['metadata'] : [],
        'user_id'
    );
    if ($metadataUserId !== (int) $_SESSION['user_id']) {
        authJsonResponse(403, ['success' => false, 'message' => 'Payment does not belong to this user.']);
    }
    $result = processSuccessfulPaystackTransaction($pdo, $transaction);
} catch (Throwable $exception) {
    error_log($exception->getMessage());
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
        authRedirect('/Trading-pro-hub/dashboard.html', ['payment' => 'failed']);
    }
    authJsonResponse(400, ['success' => false, 'message' => 'Payment verification failed.']);
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
    authRedirect('/Trading-pro-hub/dashboard.html', [
        'payment' => 'success',
        'reference' => $reference,
    ]);
}

authJsonResponse(200, [
    'success' => true,
    'message' => 'Payment verified.',
    'payment' => $result,
]);