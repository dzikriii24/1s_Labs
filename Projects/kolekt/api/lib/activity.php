<?php
declare(strict_types=1);

function logActivity(
    PDO $pdo,
    ?array $user,
    string $action,
    string $resourceType,
    ?string $resourceId,
    string $summary
): void {
    try {
        $stmt = $pdo->prepare('
            INSERT INTO activity_logs (admin_user_id, admin_email, admin_name, action, resource_type, resource_id, summary, ip_address)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ');
        $stmt->execute([
            $user ? (int)$user['id'] : null,
            $user ? (string)$user['email'] : null,
            $user ? (string)$user['name'] : null,
            substr($action, 0, 80),
            substr($resourceType, 0, 60),
            $resourceId !== null ? substr($resourceId, 0, 80) : null,
            mb_substr($summary, 0, 500),
            clientIp(),
        ]);
    } catch (Throwable $e) {
        error_log('[KOLEKT Activity Log Error] ' . $e->getMessage());
    }
}
