<?php

declare(strict_types=1);

require_once __DIR__ . '/_admin_auth.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if (!in_array($method, ['GET', 'POST'], true)) {
    header('Allow: GET, POST');
    adminJsonResponse(405, ['success' => false, 'message' => 'Method not allowed.']);
}

if ($method === 'GET') {
    $search = trim((string) ($_GET['search'] ?? ''));
    $limit = min(max((int) ($_GET['limit'] ?? 100), 1), 500);

    if ($search !== '') {
        $statement = $pdo->prepare(
            'SELECT user_id, full_name, email, phone, role, status, created_at, updated_at
             FROM users
             WHERE full_name LIKE :search OR email LIKE :search OR phone LIKE :search
             ORDER BY created_at DESC
             LIMIT :limit'
        );
        $statement->bindValue('search', '%' . $search . '%');
        $statement->bindValue('limit', $limit, PDO::PARAM_INT);
    } else {
        $statement = $pdo->prepare(
            'SELECT user_id, full_name, email, phone, role, status, created_at, updated_at
             FROM users
             ORDER BY created_at DESC
             LIMIT :limit'
        );
        $statement->bindValue('limit', $limit, PDO::PARAM_INT);
    }

    $statement->execute();
    adminJsonResponse(200, ['success' => true, 'users' => $statement->fetchAll()]);
}

$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
$input = str_contains(strtolower($contentType), 'application/json')
    ? json_decode((string) file_get_contents('php://input'), true)
    : $_POST;

if (!is_array($input)) {
    adminJsonResponse(400, ['success' => false, 'message' => 'Invalid JSON request.']);
}

$targetUserId = (int) ($input['user_id'] ?? 0);
$action = strtolower(trim((string) ($input['action'] ?? '')));

if ($targetUserId < 1) {
    adminJsonResponse(422, ['success' => false, 'message' => 'A valid user_id is required.']);
}

if ($targetUserId === (int) $userId && $action === 'delete') {
    adminJsonResponse(422, ['success' => false, 'message' => 'You cannot delete the currently logged-in administrator.']);
}

try {
    if ($action === 'delete') {
        $statement = $pdo->prepare('DELETE FROM users WHERE user_id = :user_id');
        $statement->execute(['user_id' => $targetUserId]);
    } elseif ($action === 'status') {
        $status = strtolower(trim((string) ($input['status'] ?? '')));
        if (!in_array($status, ['active', 'inactive', 'suspended'], true)) {
            adminJsonResponse(422, ['success' => false, 'message' => 'Invalid status.']);
        }
        $statement = $pdo->prepare(
            'UPDATE users SET status = :status, updated_at = CURRENT_TIMESTAMP WHERE user_id = :user_id'
        );
        $statement->execute(['status' => $status, 'user_id' => $targetUserId]);
    } elseif ($action === 'role') {
        $roleValue = strtolower(trim((string) ($input['role'] ?? '')));
        if (!in_array($roleValue, ['admin', 'member', 'user'], true)) {
            adminJsonResponse(422, ['success' => false, 'message' => 'Invalid role.']);
        }
        $statement = $pdo->prepare(
            'UPDATE users SET role = :role, updated_at = CURRENT_TIMESTAMP WHERE user_id = :user_id'
        );
        $statement->execute(['role' => $roleValue, 'user_id' => $targetUserId]);
    } else {
        adminJsonResponse(422, ['success' => false, 'message' => 'Action must be status, role, or delete.']);
    }
} catch (PDOException $exception) {
    error_log($exception->getMessage());
    adminJsonResponse(400, ['success' => false, 'message' => 'Unable to update user.']);
}

if ($statement->rowCount() === 0) {
    adminJsonResponse(404, ['success' => false, 'message' => 'User not found.']);
}

adminJsonResponse(200, ['success' => true, 'message' => 'User updated.', 'action' => $action]);