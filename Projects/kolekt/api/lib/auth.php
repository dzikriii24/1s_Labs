<?php
declare(strict_types=1);

const KOLEKT_SESSION_COOKIE = 'kolekt_admin_sid';
const KOLEKT_SESSION_TTL_SECONDS = 86400 * 7; // 7 days
const KOLEKT_MAX_LOGIN_ATTEMPTS = 5;
const KOLEKT_LOCKOUT_MINUTES = 15;

function isHttpsRequest(): bool
{
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
        return true;
    }
    if (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') {
        return true;
    }
    return ((int)($_SERVER['SERVER_PORT'] ?? 0)) === 443;
}

function setAdminSessionCookie(string $rawToken, int $expiresAtTs): void
{
    setcookie(KOLEKT_SESSION_COOKIE, $rawToken, [
        'expires' => $expiresAtTs,
        'path' => '/',
        'domain' => '',
        'secure' => isHttpsRequest(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function clearAdminSessionCookie(): void
{
    setcookie(KOLEKT_SESSION_COOKIE, '', [
        'expires' => time() - 3600,
        'path' => '/',
        'domain' => '',
        'secure' => isHttpsRequest(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function getAuthenticatedAdmin(PDO $pdo): ?array
{
    $rawToken = (string)($_COOKIE[KOLEKT_SESSION_COOKIE] ?? '');
    if ($rawToken === '' || strlen($rawToken) < 32) {
        return null;
    }
    $hash = hash('sha256', $rawToken);
    $stmt = $pdo->prepare('
        SELECT
            s.id AS session_id,
            s.csrf_token,
            s.expires_at,
            u.id,
            u.name,
            u.email,
            u.role,
            u.is_active,
            u.last_login_at,
            u.created_at
        FROM admin_sessions s
        INNER JOIN admin_users u ON u.id = s.user_id
        WHERE s.token_hash = ?
          AND s.expires_at > NOW()
          AND u.is_active = 1
        LIMIT 1
    ');
    $stmt->execute([$hash]);
    $row = $stmt->fetch();
    if (!$row) {
        return null;
    }

    // Light touch on last_used_at
    $upd = $pdo->prepare('UPDATE admin_sessions SET last_used_at = NOW() WHERE id = ? AND last_used_at < DATE_SUB(NOW(), INTERVAL 5 MINUTE)');
    $upd->execute([(int)$row['session_id']]);

    return [
        'id' => (int)$row['id'],
        'session_id' => (int)$row['session_id'],
        'name' => $row['name'],
        'email' => $row['email'],
        'role' => $row['role'],
        'csrf_token' => $row['csrf_token'],
        'last_login_at' => $row['last_login_at'],
        'created_at' => $row['created_at'],
    ];
}

function checkLoginRateLimit(PDO $pdo, string $email): void
{
    $ip = clientIp();
    $stmt = $pdo->prepare('
        SELECT COUNT(*) AS cnt
        FROM login_attempts
        WHERE success = 0
          AND attempted_at >= DATE_SUB(NOW(), INTERVAL ' . KOLEKT_LOCKOUT_MINUTES . ' MINUTE)
          AND (ip_address = ? OR email = ?)
    ');
    $stmt->execute([$ip, strtolower($email)]);
    $cnt = (int)($stmt->fetch()['cnt'] ?? 0);
    if ($cnt >= KOLEKT_MAX_LOGIN_ATTEMPTS) {
        sendError('Too many failed login attempts. Please wait 15 minutes and try again.', 429);
    }
}

function recordLoginAttempt(PDO $pdo, string $email, bool $success): void
{
    $stmt = $pdo->prepare('
        INSERT INTO login_attempts (ip_address, email, success, attempted_at)
        VALUES (?, ?, ?, NOW())
    ');
    $stmt->execute([clientIp(), strtolower($email), $success ? 1 : 0]);
}

function createAdminSession(PDO $pdo, int $userId): array
{
    $rawToken = bin2hex(random_bytes(32));
    $tokenHash = hash('sha256', $rawToken);
    $csrfToken = bin2hex(random_bytes(32));
    $expiresTs = time() + KOLEKT_SESSION_TTL_SECONDS;
    $expiresAt = gmdate('Y-m-d H:i:s', $expiresTs);
    $ua = substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 255);

    $stmt = $pdo->prepare('
        INSERT INTO admin_sessions (user_id, token_hash, csrf_token, ip_address, user_agent, expires_at, last_used_at)
        VALUES (?, ?, ?, ?, ?, ?, NOW())
    ');
    $stmt->execute([$userId, $tokenHash, $csrfToken, clientIp(), $ua, $expiresAt]);

    $pdo->prepare('UPDATE admin_users SET last_login_at = NOW() WHERE id = ?')->execute([$userId]);
    $pdo->prepare('DELETE FROM admin_sessions WHERE expires_at <= NOW()')->execute();

    setAdminSessionCookie($rawToken, $expiresTs);

    return ['csrf_token' => $csrfToken, 'expires_at' => $expiresAt];
}

function destroyCurrentAdminSession(PDO $pdo): void
{
    $rawToken = (string)($_COOKIE[KOLEKT_SESSION_COOKIE] ?? '');
    if ($rawToken !== '') {
        $hash = hash('sha256', $rawToken);
        $pdo->prepare('DELETE FROM admin_sessions WHERE token_hash = ?')->execute([$hash]);
    }
    clearAdminSessionCookie();
}

function requireCsrf(array $admin): void
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if (in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
        return;
    }
    $sent = (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    if ($sent === '' || !hash_equals((string)$admin['csrf_token'], $sent)) {
        sendError('Invalid or missing CSRF token.', 403);
    }
}

function requireAdminAuth(PDO $pdo, bool $checkCsrf = true): array
{
    $admin = getAuthenticatedAdmin($pdo);
    if (!$admin) {
        sendError('Authentication required.', 401);
    }
    if ($checkCsrf) {
        requireCsrf($admin);
    }
    return $admin;
}

/**
 * Server-side RBAC permission matrix.
 */
function rolePermissions(string $role): array
{
    return match ($role) {
        'super_admin' => ['*'],
        'administrator' => [
            'dashboard', 'products', 'categories', 'brands', 'clubs', 'collections', 'attributes',
            'size_charts', 'media', 'pages', 'homepage', 'navigation', 'banners',
            'footer', 'identity', 'theme', 'product_cards', 'catalog_settings',
            'contact', 'seo', 'features', 'publish', 'activity', 'users',
        ],
        'content_editor' => [
            'dashboard', 'pages', 'homepage', 'navigation', 'banners',
            'footer', 'media', 'identity', 'seo', 'contact', 'publish',
        ],
        'catalog_manager' => [
            'dashboard', 'products', 'categories', 'brands', 'clubs',
            'collections', 'attributes', 'size_charts', 'media',
        ],
        default => [],
    };
}

function adminCan(array $admin, string $permission): bool
{
    $perms = rolePermissions((string)$admin['role']);
    return in_array('*', $perms, true) || in_array($permission, $perms, true);
}

function requirePermission(array $admin, string $permission): void
{
    if (!adminCan($admin, $permission)) {
        sendError('You do not have permission to perform this action.', 403);
    }
}

function isDemoAdmin(array $user): bool
{
    return strtolower(trim((string)($user['email'] ?? ''))) === 'demo@1slabs.my.id';
}

function sanitizeAdminUser(array $user): array
{
    return [
        'id' => (int)$user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'role' => $user['role'],
        'is_demo' => isDemoAdmin($user),
        'is_active' => isset($user['is_active']) ? (bool)$user['is_active'] : true,
        'last_login_at' => $user['last_login_at'] ?? null,
        'created_at' => $user['created_at'] ?? null,
        'permissions' => rolePermissions((string)$user['role']),
    ];
}
