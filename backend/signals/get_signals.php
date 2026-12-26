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
       AND LOWER(sp.plan_code) IN ("signals_only", "pro_bundle", "mentorship")
     LIMIT 1'
);
$subscriptionStatement->execute(['user_id' => (int) $_SESSION['user_id']]);

if (!$subscriptionStatement->fetch()) {
    authJsonResponse(403, [
        'success' => false,
        'message' => 'An active signals subscription is required.',
    ]);
}

$limit = min(max((int) ($_GET['limit'] ?? 100), 1), 500);
$statement = $pdo->prepare(
    'SELECT id, market, trading_pair, direction, entry_price, stop_loss,
            take_profit, status, notes, created_at
     FROM trading_signal
     WHERE LOWER(status) = "active"
     ORDER BY created_at DESC
     LIMIT :limit'
);
$statement->bindValue('limit', $limit, PDO::PARAM_INT);
$statement->execute();

authJsonResponse(200, [
    'success' => true,
    'signals' => $statement->fetchAll(),
]);