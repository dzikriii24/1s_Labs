<?php
declare(strict_types=1);

/**
 * CLI-only bootstrap script to create or reset an administrator account.
 * NEVER executable over HTTP. No default passwords are stored in source code.
 *
 * Usage:
 *   php database/create_admin.php --email=admin@1slabs.my.id --name="1sLabs Admin" --role=super_admin
 *   (Optional: --password="..." or omit to auto-generate a cryptographically random password printed once)
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('Forbidden: CLI execution only.');
}

require_once dirname(__DIR__) . '/api/config/database.php';

$opts = getopt('', ['email:', 'name::', 'role::', 'password::', 'reset::']);
$email = strtolower(trim((string)($opts['email'] ?? '')));
$name = trim((string)($opts['name'] ?? 'KOLEKT Admin'));
$role = trim((string)($opts['role'] ?? 'super_admin'));
$password = isset($opts['password']) ? (string)$opts['password'] : '';
$reset = array_key_exists('reset', $opts);

$allowedRoles = ['super_admin', 'administrator', 'content_editor', 'catalog_manager'];

if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Error: Provide a valid --email address.\n");
    exit(1);
}
if (!in_array($role, $allowedRoles, true)) {
    fwrite(STDERR, "Error: Invalid --role. Allowed: " . implode(', ', $allowedRoles) . "\n");
    exit(1);
}

$generated = false;
if ($password === '') {
    $raw = bin2hex(random_bytes(12));
    $password = 'Kl!' . substr($raw, 0, 8) . '-' . substr($raw, 8, 8) . '9A';
    $generated = true;
}

if (strlen($password) < 10) {
    fwrite(STDERR, "Error: Password must be at least 10 characters.\n");
    exit(1);
}

$algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
$hash = password_hash($password, $algo);

$pdo = getKolektDb();
$stmt = $pdo->prepare('SELECT id, email FROM admin_users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$existing = $stmt->fetch();

if ($existing) {
    if (!$reset) {
        fwrite(STDERR, "Admin {$email} already exists (id={$existing['id']}). Pass --reset to update password/role.\n");
        exit(1);
    }
    $upd = $pdo->prepare('UPDATE admin_users SET name = ?, role = ?, password_hash = ?, is_active = 1 WHERE id = ?');
    $upd->execute([$name, $role, $hash, (int)$existing['id']]);
    echo "Updated admin account: {$email} (role={$role})\n";
} else {
    $ins = $pdo->prepare('INSERT INTO admin_users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)');
    $ins->execute([$name, $email, $hash, $role]);
    echo "Created admin account: {$email} (role={$role})\n";
}

if ($generated) {
    echo "Generated one-time password: {$password}\n";
    echo "Please store this securely and change it after first login in /admin/profile.\n";
}
