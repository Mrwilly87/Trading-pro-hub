<?php

declare(strict_types=1);

require_once __DIR__ . '/../auth/_auth.php';

if (empty($_SESSION['user_id'])) {
    authJsonResponse(401, ['success' => false, 'message' => 'Authentication required.']);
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

$statement = $pdo->prepare(
    'SELECT bot_id, description, bot_name, platform, version, status, created_at
     FROM forexbot_vault
     WHERE LOWER(status) = "active"
     ORDER BY created_at DESC'
);
$statement->execute();

authJsonResponse(200, [
    'success' => true,
    'bots' => $statement->fetchAll(),
]);