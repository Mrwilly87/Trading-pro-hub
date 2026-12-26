<?php

declare(strict_types=1);

require_once __DIR__ . '/../auth/_auth.php';
require_once __DIR__ . '/_paystack.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    authJsonResponse(405, ['success' => false, 'message' => 'Method not allowed.']);
}

if (empty($_SESSION['user_id'])) {
    authJsonResponse(401, ['success' => false, 'message' => 'Authentication required.']);
}

$config = paystackConfig();
$secretKey = (string) ($config['secret_key'] ?? '');
$currency = strtoupper((string) ($config['currency'] ?? 'KES'));
if ($secretKey === '') {
    authJsonResponse(503, ['success' => false, 'message' => 'Paystack is not configured.']);
}

$planCode = strtolower(trim((string) ($_POST['plan'] ?? $_POST['plan_code'] ?? '')));
$allowedPlans = ['signals_only', 'forex_bot', 'pro_bundle', 'mentorship'];
if (!in_array($planCode, $allowedPlans, true)) {
    authJsonResponse(422, ['success' => false, 'message' => 'Invalid plan.']);
}

$userId = (int) $_SESSION['user_id'];
$userStatement = $pdo->prepare('SELECT user_id, email FROM users WHERE user_id = :user_id LIMIT 1');
$userStatement->execute(['user_id' => $userId]);
$user = $userStatement->fetch();
if (!$user) {
    authJsonResponse(401, ['success' => false, 'message' => 'User session is invalid.']);
}

$planStatement = $pdo->prepare(
    'SELECT plan_id, plan_code, price_ksh, duration_days
     FROM subscription_plan
     WHERE plan_code = :plan_code AND LOWER(status) = "active"
     LIMIT 1'
);
$planStatement->execute(['plan_code' => $planCode]);
$plan = $planStatement->fetch();
if (!$plan) {
    authJsonResponse(422, ['success' => false, 'message' => 'Plan is unavailable.']);
}

$pdo->beginTransaction();
$subscriptionStatement = $pdo->prepare(
    'INSERT INTO member_subscription (user_id, plan_id, start_date, end_date, status)
     VALUES (:user_id, :plan_id, NOW(), NOW(), "pending")'
);
$subscriptionStatement->execute([
    'user_id' => $userId,
    'plan_id' => $plan['plan_id'],
]);
$subscriptionId = (int) $pdo->lastInsertId();

$reference = 'TPH_' . bin2hex(random_bytes(12));
$amount = (int) round(((float) $plan['price_ksh']) * 100);

try {
    $response = paystackApiRequest($secretKey, 'POST', '/transaction/initialize', [
        'email' => $user['email'],
        'amount' => $amount,
        'currency' => $currency,
        'reference' => $reference,
        'callback_url' => paystackAbsoluteUrl(appBasePath() . '/backend/payments/verify_paystack.php'),
        'metadata' => [
            'user_id' => (string) $userId,
            'plan_code' => $planCode,
            'subscription_id' => (string) $subscriptionId,
            'custom_fields' => [
                ['display_name' => 'Plan', 'variable_name' => 'plan_code', 'value' => $planCode],
                ['display_name' => 'User ID', 'variable_name' => 'user_id', 'value' => (string) $userId],
                ['display_name' => 'Subscription ID', 'variable_name' => 'subscription_id', 'value' => (string) $subscriptionId],
            ],
        ],
    ]);
} catch (Throwable $exception) {
    $pdo->rollBack();
    error_log($exception->getMessage());
    authJsonResponse(502, ['success' => false, 'message' => 'Unable to initialize Paystack checkout.']);
}

$pdo->commit();
authJsonResponse(200, [
    'success' => true,
    'authorization_url' => $response['data']['authorization_url'] ?? null,
    'reference' => $reference,
]);
