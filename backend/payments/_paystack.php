<?php

declare(strict_types=1);

function paystackConfig(): array
{
    $path = __DIR__ . '/../../config/paystack.php';
    if (!is_file($path)) {
        return [];
    }

    $config = require $path;
    return is_array($config) ? $config : [];
}

function paystackApiRequest(string $secretKey, string $method, string $path, ?array $payload = null): array
{
    $body = $payload === null ? null : json_encode($payload);
    $headers = [
        'Authorization: Bearer ' . $secretKey,
        'Accept: application/json',
    ];
    if ($body !== null) {
        $headers[] = 'Content-Type: application/json';
    }

    if (function_exists('curl_init')) {
        $curl = curl_init('https://api.paystack.co' . $path);
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_TIMEOUT => 30,
        ]);
        if ($body !== null) {
            curl_setopt($curl, CURLOPT_POSTFIELDS, $body);
        }
        $response = curl_exec($curl);
        $httpCode = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
        $error = curl_error($curl);
        curl_close($curl);
        if ($response === false) {
            throw new RuntimeException('Paystack request failed: ' . $error);
        }
    } else {
        $context = stream_context_create([
            'http' => [
                'method' => $method,
                'header' => implode("\r\n", $headers),
                'content' => $body ?? '',
                'timeout' => 30,
                'ignore_errors' => true,
            ],
        ]);
        $response = file_get_contents('https://api.paystack.co' . $path, false, $context);
        $httpCode = 200;
    }

    $decoded = json_decode((string) $response, true);
    if (!is_array($decoded)) {
        throw new RuntimeException('Invalid response from Paystack.');
    }
    if ($httpCode < 200 || $httpCode >= 300 || !($decoded['status'] ?? false)) {
        throw new RuntimeException((string) ($decoded['message'] ?? 'Paystack request failed.'));
    }
    return $decoded;
}

function paystackMetadataValue(array $metadata, string $key): ?string
{
    if (isset($metadata[$key])) {
        return (string) $metadata[$key];
    }
    foreach (($metadata['custom_fields'] ?? []) as $field) {
        if (($field['variable_name'] ?? '') === $key) {
            return (string) ($field['value'] ?? '');
        }
    }
    return null;
}

function paystackAbsoluteUrl(string $path): string
{
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    $scheme = $https ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
    return $scheme . '://' . $host . $path;
}

function processSuccessfulPaystackTransaction(PDO $pdo, array $transaction): array
{
    if (strtolower((string) ($transaction['status'] ?? '')) !== 'success') {
        throw new RuntimeException('Transaction was not successful.');
    }

    $metadata = is_array($transaction['metadata'] ?? null) ? $transaction['metadata'] : [];
    $userId = (int) paystackMetadataValue($metadata, 'user_id');
    $planCode = (string) paystackMetadataValue($metadata, 'plan_code');
    $subscriptionId = (int) paystackMetadataValue($metadata, 'subscription_id');

    if ($userId < 1 || $planCode === '') {
        throw new RuntimeException('Transaction metadata is incomplete.');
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
        throw new RuntimeException('Subscription plan was not found.');
    }

    $expectedAmount = (int) round(((float) $plan['price_ksh']) * 100);
    $actualAmount = (int) ($transaction['amount'] ?? 0);
    $currency = strtoupper((string) ($transaction['currency'] ?? ''));
    if ($actualAmount !== $expectedAmount || $currency !== 'KES') {
        throw new RuntimeException('Transaction amount or currency does not match the plan.');
    }

    if ($subscriptionId > 0) {
        $subscriptionStatement = $pdo->prepare(
            'SELECT subscription_id FROM member_subscription
             WHERE subscription_id = :subscription_id AND user_id = :user_id AND plan_id = :plan_id'
        );
        $subscriptionStatement->execute([
            'subscription_id' => $subscriptionId,
            'user_id' => $userId,
            'plan_id' => $plan['plan_id'],
        ]);
        if (!$subscriptionStatement->fetch()) {
            $subscriptionId = 0;
        }
    }

    if ($subscriptionId < 1) {
        $subscriptionStatement = $pdo->prepare(
            'SELECT subscription_id FROM member_subscription
             WHERE user_id = :user_id AND plan_id = :plan_id
             ORDER BY created_at DESC LIMIT 1'
        );
        $subscriptionStatement->execute(['user_id' => $userId, 'plan_id' => $plan['plan_id']]);
        $subscriptionId = (int) ($subscriptionStatement->fetchColumn() ?: 0);
    }

    if ($subscriptionId < 1) {
        throw new RuntimeException('Subscription record was not found.');
    }

    $pdo->beginTransaction();
    $updateSubscription = $pdo->prepare(
        'UPDATE member_subscription
         SET start_date = NOW(),
             end_date = DATE_ADD(NOW(), INTERVAL :duration_days DAY),
             status = "active"
         WHERE subscription_id = :subscription_id'
    );
    $updateSubscription->bindValue('duration_days', (int) $plan['duration_days'], PDO::PARAM_INT);
    $updateSubscription->bindValue('subscription_id', $subscriptionId, PDO::PARAM_INT);
    $updateSubscription->execute();

    $reference = (string) ($transaction['reference'] ?? '');
    $existingPayment = $pdo->prepare('SELECT id FROM payment_records WHERE reference = :reference LIMIT 1');
    $existingPayment->execute(['reference' => $reference]);

    if (!$existingPayment->fetch()) {
        $paidAt = date('Y-m-d H:i:s');
        if (!empty($transaction['paid_at'])) {
            $timestamp = strtotime((string) $transaction['paid_at']);
            if ($timestamp !== false) {
                $paidAt = date('Y-m-d H:i:s', $timestamp);
            }
        }

        $insertPayment = $pdo->prepare(
            'INSERT INTO payment_records
                (user_id, subscription_id, reference, amount, currency, payment_method, status, paid_at)
             VALUES
                (:user_id, :subscription_id, :reference, :amount, :currency, :payment_method, "paid", :paid_at)'
        );
        $insertPayment->execute([
            'user_id' => $userId,
            'subscription_id' => $subscriptionId,
            'reference' => $reference,
            'amount' => round((float) $plan['price_ksh'], 2),
            'currency' => $currency,
            'payment_method' => (string) ($transaction['channel'] ?? 'paystack'),
            'paid_at' => $paidAt,
        ]);
    }

    $pdo->commit();
    return ['subscription_id' => $subscriptionId, 'plan_code' => $planCode];
}
