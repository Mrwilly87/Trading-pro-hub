<?php

declare(strict_types=1);

require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/_paystack.php';

$rawBody = file_get_contents('php://input');
$config = paystackConfig();
$apiSecret = (string) ($config['secret_key'] ?? '');
$secretKey = $apiSecret;

if ($apiSecret === '') {
    http_response_code(503);
    exit;
}

$signature = $_SERVER['HTTP_X_PAYSTACK_SIGNATURE'] ?? '';
$expectedSignature = hash_hmac('sha512', (string) $rawBody, $secretKey);
if (!hash_equals($expectedSignature, $signature)) {
    http_response_code(401);
    exit;
}

$event = json_decode((string) $rawBody, true);
if (!is_array($event) || ($event['event'] ?? '') !== 'charge.success') {
    http_response_code(200);
    exit;
}

$reference = (string) (($event['data']['reference'] ?? ''));
if ($reference === '') {
    http_response_code(400);
    exit;
}

try {
    $response = paystackApiRequest($apiSecret, 'GET', '/transaction/verify/' . rawurlencode($reference));
    processSuccessfulPaystackTransaction($pdo, $response['data']);
} catch (Throwable $exception) {
    error_log($exception->getMessage());
    http_response_code(400);
    exit;
}

http_response_code(200);