<?php
declare(strict_types=1);

require_once __DIR__ . '/admin_catalog.php';

function handleAdminRoute(PDO $pdo, string $route): void
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

    // ------------------------------------------------------------------
    // 1. Public Auth Endpoints (no session required)
    // ------------------------------------------------------------------
    if ($route === '/admin/auth/login' && $method === 'POST') {
        $body = readJsonBody();
        $email = strtolower(trim((string)($body['email'] ?? '')));
        $password = (string)($body['password'] ?? '');

        if ($email === '' || $password === '') {
            sendError('Email and password are required.', 400);
        }

        checkLoginRateLimit($pdo, $email);

        $stmt = $pdo->prepare('SELECT * FROM admin_users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !(bool)$user['is_active'] || !password_verify($password, (string)$user['password_hash'])) {
            recordLoginAttempt($pdo, $email, false);
            logActivity($pdo, null, 'login_failed', 'auth', $email, "Failed login attempt for {$email}");
            sendError('Invalid email or password.', 401);
        }

        // Rehash if algorithm upgraded
        $algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
        if (password_needs_rehash((string)$user['password_hash'], $algo)) {
            $newHash = password_hash($password, $algo);
            $pdo->prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?')->execute([$newHash, (int)$user['id']]);
        }

        recordLoginAttempt($pdo, $email, true);
        $session = createAdminSession($pdo, (int)$user['id']);
        logActivity($pdo, $user, 'login', 'auth', (string)$user['id'], 'Signed in to admin dashboard');

        sendJson([
            'ok' => true,
            'user' => sanitizeAdminUser($user),
            'csrf_token' => $session['csrf_token'],
            'expires_at' => $session['expires_at'],
        ]);
    }

    if ($route === '/admin/auth/logout' && $method === 'POST') {
        $admin = getAuthenticatedAdmin($pdo);
        if ($admin) {
            requireCsrf($admin);
            logActivity($pdo, $admin, 'logout', 'auth', (string)$admin['id'], 'Signed out');
        }
        destroyCurrentAdminSession($pdo);
        sendJson(['ok' => true]);
    }

    if ($route === '/admin/auth/me' && $method === 'GET') {
        $admin = requireAdminAuth($pdo, false);
        sendJson([
            'ok' => true,
            'user' => sanitizeAdminUser($admin),
            'csrf_token' => $admin['csrf_token'],
        ]);
    }

    // ------------------------------------------------------------------
    // All remaining routes require valid admin session + CSRF on mutations
    // ------------------------------------------------------------------
    $admin = requireAdminAuth($pdo, true);

    // Protect production integrity when signed in with the public demo account
    if (isDemoAdmin($admin) && in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
        sendError(
            'Mode Demo (Read-Only): Anda dapat menjelajahi seluruh dashboard dan Visual Studio, tetapi perubahan permanen ke database produksi dinonaktifkan.',
            403
        );
    }

    // ------------------------------------------------------------------
    // 2. Profile & Active Sessions
    // ------------------------------------------------------------------
    if ($route === '/admin/profile' && $method === 'PUT') {
        $body = readJsonBody();
        $name = cleanString($body['name'] ?? null, 120);
        $email = strtolower(trim((string)($body['email'] ?? '')));
        if (!$name) sendError('Name is required.', 400);
        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) sendError('Valid email is required.', 400);

        $chk = $pdo->prepare('SELECT id FROM admin_users WHERE email = ? AND id <> ? LIMIT 1');
        $chk->execute([$email, $admin['id']]);
        if ($chk->fetch()) sendError('That email address is already in use.', 409);

        $pdo->prepare('UPDATE admin_users SET name = ?, email = ? WHERE id = ?')->execute([$name, $email, $admin['id']]);
        logActivity($pdo, $admin, 'profile_updated', 'admin_user', (string)$admin['id'], "Updated profile ({$email})");

        $fresh = $pdo->prepare('SELECT * FROM admin_users WHERE id = ?');
        $fresh->execute([$admin['id']]);
        sendJson(['ok' => true, 'user' => sanitizeAdminUser($fresh->fetch())]);
    }

    if ($route === '/admin/profile/password' && $method === 'PUT') {
        $body = readJsonBody();
        $current = (string)($body['current_password'] ?? '');
        $next = (string)($body['new_password'] ?? '');

        if ($current === '' || strlen($next) < 10) {
            sendError('Current password and a new password (min. 10 characters) are required.', 400);
        }

        $stmt = $pdo->prepare('SELECT password_hash FROM admin_users WHERE id = ? LIMIT 1');
        $stmt->execute([$admin['id']]);
        $row = $stmt->fetch();
        if (!$row || !password_verify($current, (string)$row['password_hash'])) {
            sendError('Current password is incorrect.', 403);
        }

        $algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
        $pdo->prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?')->execute([password_hash($next, $algo), $admin['id']]);
        // Revoke other sessions for safety
        $pdo->prepare('DELETE FROM admin_sessions WHERE user_id = ? AND id <> ?')->execute([$admin['id'], $admin['session_id']]);
        logActivity($pdo, $admin, 'password_changed', 'admin_user', (string)$admin['id'], 'Changed account password and revoked other sessions');

        sendJson(['ok' => true, 'message' => 'Password updated. Other active sessions were revoked.']);
    }

    if ($route === '/admin/sessions' && $method === 'GET') {
        if (isDemoAdmin($admin)) {
            sendJson(['ok' => true, 'sessions' => []]);
        }
        $stmt = $pdo->prepare('
            SELECT id, ip_address, user_agent, expires_at, last_used_at, created_at
            FROM admin_sessions
            WHERE user_id = ? AND expires_at > NOW()
            ORDER BY last_used_at DESC
        ');
        $stmt->execute([$admin['id']]);
        $sessions = array_map(static fn(array $s): array => [
            'id' => (int)$s['id'],
            'ip_address' => $s['ip_address'],
            'user_agent' => $s['user_agent'],
            'expires_at' => $s['expires_at'],
            'last_used_at' => $s['last_used_at'],
            'created_at' => $s['created_at'],
            'is_current' => (int)$s['id'] === (int)$admin['session_id'],
        ], $stmt->fetchAll());
        sendJson(['ok' => true, 'sessions' => $sessions]);
    }

    if (preg_match('#^/admin/sessions/(\d+)$#', $route, $m) && $method === 'DELETE') {
        $sid = (int)$m[1];
        $pdo->prepare('DELETE FROM admin_sessions WHERE id = ? AND user_id = ?')->execute([$sid, $admin['id']]);
        if ($sid === (int)$admin['session_id']) {
            clearAdminSessionCookie();
        }
        sendJson(['ok' => true]);
    }

    // ------------------------------------------------------------------
    // 3. Admin Users Management (super_admin & administrator)
    // ------------------------------------------------------------------
    if ($route === '/admin/users') {
        requirePermission($admin, 'users');
        if ($method === 'GET') {
            if (isDemoAdmin($admin)) {
                sendJson(['ok' => true, 'users' => [sanitizeAdminUser($admin)]]);
            }
            $rows = $pdo->query('SELECT id, name, email, role, is_active, last_login_at, created_at FROM admin_users ORDER BY id ASC')->fetchAll();
            sendJson(['ok' => true, 'users' => array_map('sanitizeAdminUser', $rows)]);
        }
        if ($method === 'POST') {
            $body = readJsonBody();
            $name = cleanString($body['name'] ?? null, 120);
            $email = strtolower(trim((string)($body['email'] ?? '')));
            $role = (string)($body['role'] ?? 'content_editor');
            $password = (string)($body['password'] ?? '');
            $isActive = array_key_exists('is_active', $body) ? ((bool)$body['is_active'] ? 1 : 0) : 1;
            $allowedRoles = ['super_admin', 'administrator', 'content_editor', 'catalog_manager'];

            if (!$name || !filter_var($email, FILTER_VALIDATE_EMAIL)) sendError('Valid name and email are required.', 400);
            if (!in_array($role, $allowedRoles, true)) sendError('Invalid role.', 400);
            if ($role === 'super_admin' && $admin['role'] !== 'super_admin') {
                sendError('Only Super Admins can create another Super Admin.', 403);
            }
            if (strlen($password) < 8) sendError('Password must be at least 8 characters.', 400);

            $chk = $pdo->prepare('SELECT id FROM admin_users WHERE email = ? LIMIT 1');
            $chk->execute([$email]);
            if ($chk->fetch()) sendError('Email already exists.', 409);

            $algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
            $stmt = $pdo->prepare('INSERT INTO admin_users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?)');
            $stmt->execute([$name, $email, password_hash($password, $algo), $role, $isActive]);
            $newId = (int)$pdo->lastInsertId();
            logActivity($pdo, $admin, 'admin_created', 'admin_user', (string)$newId, "Created admin user {$email} ({$role})");
            sendJson(['ok' => true, 'id' => $newId], 201);
        }
    }

    if (preg_match('#^/admin/users/(\d+)$#', $route, $m)) {
        requirePermission($admin, 'users');
        $uid = (int)$m[1];

        $targetStmt = $pdo->prepare('SELECT id, name, email, role, is_active FROM admin_users WHERE id = ? LIMIT 1');
        $targetStmt->execute([$uid]);
        $targetUser = $targetStmt->fetch();
        if (!$targetUser) {
            sendError('Admin account not found.', 404);
        }

        if ($method === 'PUT') {
            $body = readJsonBody();
            $name = cleanString($body['name'] ?? null, 120);
            $email = isset($body['email']) ? strtolower(trim((string)$body['email'])) : strtolower((string)$targetUser['email']);
            $role = (string)($body['role'] ?? $targetUser['role']);
            $isActive = array_key_exists('is_active', $body) ? ((bool)$body['is_active'] ? 1 : 0) : (int)$targetUser['is_active'];
            $allowedRoles = ['super_admin', 'administrator', 'content_editor', 'catalog_manager'];

            if (!$name || !filter_var($email, FILTER_VALIDATE_EMAIL)) sendError('Valid name and email are required.', 400);
            if (!in_array($role, $allowedRoles, true)) sendError('Invalid role.', 400);

            if (($targetUser['role'] === 'super_admin' || $role === 'super_admin') && $admin['role'] !== 'super_admin') {
                sendError('Only Super Admins can modify or assign the Super Admin role.', 403);
            }
            if ($uid === (int)$admin['id'] && !$isActive) {
                sendError('You cannot deactivate your own account.', 400);
            }
            if ($targetUser['role'] === 'super_admin' && ($role !== 'super_admin' || !$isActive)) {
                $activeSupers = (int)$pdo->query("SELECT COUNT(*) FROM admin_users WHERE role = 'super_admin' AND is_active = 1")->fetchColumn();
                if ($activeSupers <= 1) {
                    sendError('At least one active Super Admin account is required.', 400);
                }
            }

            $chk = $pdo->prepare('SELECT id FROM admin_users WHERE email = ? AND id <> ? LIMIT 1');
            $chk->execute([$email, $uid]);
            if ($chk->fetch()) sendError('That email is already used by another account.', 409);

            $pdo->prepare('UPDATE admin_users SET name = ?, email = ?, role = ?, is_active = ? WHERE id = ?')
                ->execute([$name, $email, $role, $isActive, $uid]);

            if (!empty($body['password'])) {
                $pw = (string)$body['password'];
                if (strlen($pw) < 8) sendError('Password must be at least 8 characters.', 400);
                $algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
                $pdo->prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?')->execute([password_hash($pw, $algo), $uid]);
                $pdo->prepare('DELETE FROM admin_sessions WHERE user_id = ?')->execute([$uid]);
            }
            if (!$isActive) {
                $pdo->prepare('DELETE FROM admin_sessions WHERE user_id = ?')->execute([$uid]);
            }
            logActivity($pdo, $admin, 'admin_updated', 'admin_user', (string)$uid, "Updated admin user {$email} ({$role})");
            sendJson(['ok' => true]);
        }
        if ($method === 'DELETE') {
            if ($uid === (int)$admin['id']) sendError('You cannot delete your own account.', 400);
            if ($targetUser['role'] === 'super_admin' && $admin['role'] !== 'super_admin') {
                sendError('Only Super Admins can delete a Super Admin account.', 403);
            }
            if ($targetUser['role'] === 'super_admin') {
                $totalSupers = (int)$pdo->query("SELECT COUNT(*) FROM admin_users WHERE role = 'super_admin'")->fetchColumn();
                if ($totalSupers <= 1) {
                    sendError('Cannot delete the only Super Admin account.', 400);
                }
            }
            $pdo->prepare('DELETE FROM admin_users WHERE id = ?')->execute([$uid]);
            logActivity($pdo, $admin, 'admin_deleted', 'admin_user', (string)$uid, "Deleted admin user {$targetUser['email']}");
            sendJson(['ok' => true]);
        }
    }

    // ------------------------------------------------------------------
    // 4. Dashboard Overview (Real DB metrics only — no fabricated analytics)
    // ------------------------------------------------------------------
    if ($route === '/admin/dashboard' && $method === 'GET') {
        $stats = [
            'total_products' => (int)$pdo->query('SELECT COUNT(*) FROM products')->fetchColumn(),
            'published_products' => (int)$pdo->query("SELECT COUNT(*) FROM products WHERE is_published = 1 AND status = 'published'")->fetchColumn(),
            'draft_products' => (int)$pdo->query("SELECT COUNT(*) FROM products WHERE is_published = 0 OR status = 'draft'")->fetchColumn(),
            'archived_products' => (int)$pdo->query("SELECT COUNT(*) FROM products WHERE status = 'archived'")->fetchColumn(),
            'categories' => (int)$pdo->query('SELECT COUNT(*) FROM categories WHERE is_active = 1')->fetchColumn(),
            'brands' => (int)$pdo->query('SELECT COUNT(*) FROM brands WHERE is_active = 1')->fetchColumn(),
            'clubs' => (int)$pdo->query("SELECT COUNT(*) FROM clubs WHERE is_active = 1 AND entity_type = 'club'")->fetchColumn(),
            'national_teams' => (int)$pdo->query("SELECT COUNT(*) FROM clubs WHERE is_active = 1 AND entity_type = 'national_team'")->fetchColumn(),
            'collections' => (int)$pdo->query('SELECT COUNT(*) FROM collections WHERE is_active = 1')->fetchColumn(),
            'attributes' => (int)$pdo->query('SELECT COUNT(*) FROM attribute_definitions WHERE is_active = 1')->fetchColumn(),
            'attribute_groups' => (int)$pdo->query('SELECT COUNT(*) FROM attribute_groups WHERE is_active = 1')->fetchColumn(),
            'active_banners' => (int)$pdo->query('SELECT COUNT(*) FROM hero_banners WHERE is_active = 1')->fetchColumn(),
            'media_assets' => (int)$pdo->query('SELECT COUNT(*) FROM media_assets')->fetchColumn(),
            'pages' => (int)$pdo->query('SELECT COUNT(*) FROM pages WHERE is_active = 1')->fetchColumn(),
        ];

        $recentProducts = $pdo->query("
            SELECT p.id, p.name, p.slug, p.price, p.currency, p.is_published, p.status, p.is_featured, p.updated_at,
                   c.name AS category_name, b.name AS brand_name, cl.name AS club_name,
                   (SELECT image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) AS primary_image
            FROM products p
            INNER JOIN categories c ON c.id = p.category_id
            LEFT JOIN brands b ON b.id = p.brand_id
            LEFT JOIN clubs cl ON cl.id = p.club_id
            ORDER BY p.updated_at DESC, p.id DESC
            LIMIT 6
        ")->fetchAll();

        $recentActivity = isDemoAdmin($admin)
            ? []
            : $pdo->query('SELECT id, admin_name, admin_email, action, resource_type, resource_id, summary, created_at FROM activity_logs ORDER BY created_at DESC LIMIT 8')->fetchAll();

        $draftKeys = $pdo->query('SELECT config_key, updated_at, published_at FROM cms_config WHERE draft_json IS NOT NULL ORDER BY updated_at DESC')->fetchAll();
        $lastPublished = $pdo->query('SELECT MAX(published_at) FROM cms_config')->fetchColumn();

        sendJson([
            'ok' => true,
            'stats' => $stats,
            'recent_products' => $recentProducts,
            'recent_activity' => $recentActivity,
            'pending_drafts' => $draftKeys,
            'last_published_at' => $lastPublished ?: null,
        ]);
    }

    // ------------------------------------------------------------------
    // 5. CMS Config (Draft / Preview / Publish / Discard / Revisions)
    // ------------------------------------------------------------------
    if ($route === '/admin/cms/config' && $method === 'GET') {
        $rows = $pdo->query('SELECT config_key, published_json, draft_json, updated_at, published_at FROM cms_config ORDER BY config_key ASC')->fetchAll();
        $items = [];
        foreach ($rows as $r) {
            $items[$r['config_key']] = [
                'key' => $r['config_key'],
                'published' => json_decode((string)$r['published_json'], true),
                'draft' => $r['draft_json'] !== null ? json_decode((string)$r['draft_json'], true) : null,
                'has_draft' => $r['draft_json'] !== null,
                'updated_at' => $r['updated_at'],
                'published_at' => $r['published_at'],
            ];
        }
        sendJson(['ok' => true, 'configs' => $items]);
    }

    if (preg_match('#^/admin/cms/config/([a-z_]+)$#', $route, $m) && $method === 'GET') {
        $key = $m[1];
        if (!in_array($key, KOLEKT_CMS_KEYS, true)) sendError('Unknown CMS config key.', 404);
        $stmt = $pdo->prepare('SELECT config_key, published_json, draft_json, updated_at, published_at FROM cms_config WHERE config_key = ? LIMIT 1');
        $stmt->execute([$key]);
        $r = $stmt->fetch();
        if (!$r) sendError('Config not found.', 404);
        sendJson([
            'ok' => true,
            'key' => $r['config_key'],
            'published' => json_decode((string)$r['published_json'], true),
            'draft' => $r['draft_json'] !== null ? json_decode((string)$r['draft_json'], true) : null,
            'has_draft' => $r['draft_json'] !== null,
            'updated_at' => $r['updated_at'],
            'published_at' => $r['published_at'],
        ]);
    }

    if (preg_match('#^/admin/cms/config/([a-z_]+)/draft$#', $route, $m) && $method === 'PUT') {
        $key = $m[1];
        if (!in_array($key, KOLEKT_CMS_KEYS, true)) sendError('Unknown CMS config key.', 404);
        $permMap = [
            'identity' => 'identity', 'theme' => 'theme', 'navbar' => 'navigation',
            'banner_settings' => 'banners', 'homepage_sections' => 'homepage',
            'product_card_settings' => 'product_cards', 'catalog_settings' => 'catalog_settings',
            'product_detail_settings' => 'pages', 'footer' => 'footer',
            'contact_settings' => 'contact', 'seo' => 'seo', 'features' => 'features',
        ];
        requirePermission($admin, $permMap[$key] ?? 'publish');

        $body = readJsonBody();
        if (!array_key_exists('data', $body) || !is_array($body['data'])) {
            sendError('Payload must include a valid "data" object or array.', 400);
        }

        $encoded = json_encode($body['data'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $stmt = $pdo->prepare('
            INSERT INTO cms_config (config_key, published_json, draft_json, updated_by)
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE draft_json = VALUES(draft_json), updated_by = VALUES(updated_by)
        ');
        $stmt->execute([$key, $encoded, $encoded, $admin['id']]);
        logActivity($pdo, $admin, 'cms_draft_saved', 'cms_config', $key, "Saved draft for {$key}");
        sendJson(['ok' => true, 'key' => $key, 'has_draft' => true]);
    }

    if (preg_match('#^/admin/cms/config/([a-z_]+)/publish$#', $route, $m) && $method === 'POST') {
        $key = $m[1];
        if (!in_array($key, KOLEKT_CMS_KEYS, true)) sendError('Unknown CMS config key.', 404);
        $permMap = [
            'identity' => 'identity', 'theme' => 'theme', 'navbar' => 'navigation',
            'banner_settings' => 'banners', 'homepage_sections' => 'homepage',
            'product_card_settings' => 'product_cards', 'catalog_settings' => 'catalog_settings',
            'product_detail_settings' => 'pages', 'footer' => 'footer',
            'contact_settings' => 'contact', 'seo' => 'seo', 'features' => 'features',
        ];
        requirePermission($admin, $permMap[$key] ?? 'publish');

        $body = readJsonBody();
        $note = cleanString($body['note'] ?? null, 255);

        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT published_json, draft_json FROM cms_config WHERE config_key = ? FOR UPDATE');
            $stmt->execute([$key]);
            $row = $stmt->fetch();

            $newData = null;
            if (array_key_exists('data', $body) && is_array($body['data'])) {
                $newData = $body['data'];
            } elseif ($row && $row['draft_json'] !== null) {
                $newData = json_decode((string)$row['draft_json'], true);
            } elseif ($row) {
                $newData = json_decode((string)$row['published_json'], true);
            } else {
                $pdo->rollBack();
                sendError('Nothing to publish.', 400);
            }

            if ($row) {
                $rev = $pdo->prepare('
                    INSERT INTO cms_revisions (config_key, snapshot_json, action, note, created_by, created_by_email)
                    VALUES (?, ?, ?, ?, ?, ?)
                ');
                $rev->execute([$key, $row['published_json'], 'publish', $note ?: 'Snapshot before publish', $admin['id'], $admin['email']]);
            }

            $encoded = json_encode($newData, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            $upd = $pdo->prepare('
                INSERT INTO cms_config (config_key, published_json, draft_json, updated_by, published_at)
                VALUES (?, ?, NULL, ?, NOW())
                ON DUPLICATE KEY UPDATE published_json = VALUES(published_json), draft_json = NULL, updated_by = VALUES(updated_by), published_at = NOW()
            ');
            $upd->execute([$key, $encoded, $admin['id']]);

            if (is_array($newData)) {
                syncSiteSettingsFromCms($pdo, $key, $newData);
            }

            $pdo->commit();
            invalidateCmsCache();
            logActivity($pdo, $admin, 'cms_published', 'cms_config', $key, "Published {$key}" . ($note ? ": {$note}" : ''));
            sendJson(['ok' => true, 'key' => $key, 'published' => $newData, 'has_draft' => false]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $e;
        }
    }

    if (preg_match('#^/admin/cms/config/([a-z_]+)/discard$#', $route, $m) && $method === 'POST') {
        $key = $m[1];
        if (!in_array($key, KOLEKT_CMS_KEYS, true)) sendError('Unknown CMS config key.', 404);
        requirePermission($admin, 'publish');
        $pdo->prepare('UPDATE cms_config SET draft_json = NULL, updated_by = ? WHERE config_key = ?')->execute([$admin['id'], $key]);
        logActivity($pdo, $admin, 'cms_draft_discarded', 'cms_config', $key, "Discarded draft for {$key}");
        sendJson(['ok' => true, 'key' => $key]);
    }

    if ($route === '/admin/cms/publish-all' && $method === 'POST') {
        requirePermission($admin, 'publish');
        $pdo->beginTransaction();
        try {
            $rows = $pdo->query('SELECT config_key, published_json, draft_json FROM cms_config WHERE draft_json IS NOT NULL FOR UPDATE')->fetchAll();
            $publishedKeys = [];
            foreach ($rows as $row) {
                $pdo->prepare('
                    INSERT INTO cms_revisions (config_key, snapshot_json, action, note, created_by, created_by_email)
                    VALUES (?, ?, "publish", "Bulk publish snapshot", ?, ?)
                ')->execute([$row['config_key'], $row['published_json'], $admin['id'], $admin['email']]);

                $pdo->prepare('UPDATE cms_config SET published_json = draft_json, draft_json = NULL, updated_by = ?, published_at = NOW() WHERE config_key = ?')
                    ->execute([$admin['id'], $row['config_key']]);

                $decoded = json_decode((string)$row['draft_json'], true);
                if (is_array($decoded)) {
                    syncSiteSettingsFromCms($pdo, (string)$row['config_key'], $decoded);
                }
                $publishedKeys[] = $row['config_key'];
            }
            $pdo->commit();
            invalidateCmsCache();
            logActivity($pdo, $admin, 'cms_published_all', 'cms_config', null, 'Published pending drafts: ' . (implode(', ', $publishedKeys) ?: 'none'));
            sendJson(['ok' => true, 'published_keys' => $publishedKeys]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $e;
        }
    }

    if ($route === '/admin/cms/revisions' && $method === 'GET') {
        $key = isset($_GET['key']) ? trim((string)$_GET['key']) : '';
        if ($key !== '') {
            $stmt = $pdo->prepare('SELECT * FROM cms_revisions WHERE config_key = ? ORDER BY created_at DESC LIMIT 50');
            $stmt->execute([$key]);
            $rows = $stmt->fetchAll();
        } else {
            $rows = $pdo->query('SELECT * FROM cms_revisions ORDER BY created_at DESC LIMIT 80')->fetchAll();
        }
        sendJson([
            'ok' => true,
            'revisions' => array_map(static fn(array $r): array => [
                'id' => (int)$r['id'],
                'config_key' => $r['config_key'],
                'snapshot' => json_decode((string)$r['snapshot_json'], true),
                'action' => $r['action'],
                'note' => $r['note'],
                'created_by_email' => $r['created_by_email'],
                'created_at' => $r['created_at'],
            ], $rows),
        ]);
    }

    if (preg_match('#^/admin/cms/revisions/(\d+)/restore$#', $route, $m) && $method === 'POST') {
        requirePermission($admin, 'publish');
        $revId = (int)$m[1];
        $body = readJsonBody();
        $mode = ($body['mode'] ?? 'publish') === 'draft' ? 'draft' : 'publish';

        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT * FROM cms_revisions WHERE id = ? LIMIT 1');
            $stmt->execute([$revId]);
            $rev = $stmt->fetch();
            if (!$rev) {
                $pdo->rollBack();
                sendError('Revision not found.', 404);
            }

            $key = (string)$rev['config_key'];
            $snap = (string)$rev['snapshot_json'];

            if ($mode === 'draft') {
                $pdo->prepare('UPDATE cms_config SET draft_json = ?, updated_by = ? WHERE config_key = ?')->execute([$snap, $admin['id'], $key]);
                $pdo->commit();
                logActivity($pdo, $admin, 'cms_restored_draft', 'cms_config', $key, "Restored revision #{$revId} into draft for {$key}");
                sendJson(['ok' => true, 'key' => $key, 'mode' => 'draft']);
            }

            $curr = $pdo->prepare('SELECT published_json FROM cms_config WHERE config_key = ? LIMIT 1');
            $curr->execute([$key]);
            $currJson = $curr->fetchColumn();
            if ($currJson) {
                $pdo->prepare('
                    INSERT INTO cms_revisions (config_key, snapshot_json, action, note, created_by, created_by_email)
                    VALUES (?, ?, "restore", ?, ?, ?)
                ')->execute([$key, (string)$currJson, "Snapshot before restoring #{$revId}", $admin['id'], $admin['email']]);
            }

            $pdo->prepare('UPDATE cms_config SET published_json = ?, draft_json = NULL, updated_by = ?, published_at = NOW() WHERE config_key = ?')
                ->execute([$snap, $admin['id'], $key]);

            $decoded = json_decode($snap, true);
            if (is_array($decoded)) {
                syncSiteSettingsFromCms($pdo, $key, $decoded);
            }

            $pdo->commit();
            invalidateCmsCache();
            logActivity($pdo, $admin, 'cms_restored', 'cms_config', $key, "Restored revision #{$revId} for {$key}");
            sendJson(['ok' => true, 'key' => $key, 'mode' => 'publish', 'published' => $decoded]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $e;
        }
    }

    // ------------------------------------------------------------------
    // 6. Navigation Items CRUD + Reorder
    // ------------------------------------------------------------------
    if ($route === '/admin/navigation/reorder' && $method === 'PUT') {
        requirePermission($admin, 'navigation');
        $body = readJsonBody();
        $ids = $body['ids'] ?? [];
        if (!is_array($ids)) sendError('Invalid ids array.', 400);
        $stmt = $pdo->prepare('UPDATE navigation_items SET sort_order = ? WHERE id = ?');
        foreach (array_values($ids) as $idx => $id) {
            $stmt->execute([$idx + 1, (int)$id]);
        }
        invalidateCmsCache();
        logActivity($pdo, $admin, 'navigation_reordered', 'navigation', null, 'Reordered navigation items');
        sendJson(['ok' => true]);
    }

    if ($route === '/admin/navigation') {
        requirePermission($admin, 'navigation');
        if ($method === 'GET') {
            $location = isset($_GET['location']) && $_GET['location'] === 'footer' ? 'footer' : 'navbar';
            $stmt = $pdo->prepare('SELECT * FROM navigation_items WHERE location = ? ORDER BY sort_order ASC, id ASC');
            $stmt->execute([$location]);
            $items = array_map(static function (array $r): array {
                $r['id'] = (int)$r['id'];
                $r['parent_id'] = $r['parent_id'] !== null ? (int)$r['parent_id'] : null;
                $r['is_external'] = (bool)$r['is_external'];
                $r['open_new_tab'] = (bool)$r['open_new_tab'];
                $r['is_active'] = (bool)$r['is_active'];
                $r['sort_order'] = (int)$r['sort_order'];
                return $r;
            }, $stmt->fetchAll());
            sendJson(['ok' => true, 'items' => $items]);
        }
        if ($method === 'POST') {
            $body = readJsonBody();
            $label = cleanString($body['label'] ?? null, 120);
            $url = cleanUrl($body['url'] ?? null, true);
            if (!$label || !$url) sendError('Label and a valid URL are required.', 400);

            $location = ($body['location'] ?? 'navbar') === 'footer' ? 'footer' : 'navbar';
            $parentId = !empty($body['parent_id']) ? (int)$body['parent_id'] : null;
            $dropdownRaw = (string)($body['dropdown_type'] ?? 'none');
            $dropdownTypes = ['none', 'custom', 'catalog_master', 'categories', 'collections', 'clubs', 'brands'];
            $dropdown = (in_array($dropdownRaw, $dropdownTypes, true) || str_starts_with($dropdownRaw, 'collection_type:')) ? $dropdownRaw : 'none';
            $maxSort = (int)$pdo->query("SELECT COALESCE(MAX(sort_order), 0) FROM navigation_items WHERE location = '{$location}'")->fetchColumn();

            $stmt = $pdo->prepare('
                INSERT INTO navigation_items (location, parent_id, column_group, label, url, target_type, is_external, open_new_tab, icon, dropdown_type, sort_order, is_active)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ');
            $stmt->execute([
                $location, $parentId, cleanString($body['column_group'] ?? null, 80), $label, $url,
                cleanString($body['target_type'] ?? 'custom', 40) ?: 'custom',
                !empty($body['is_external']) ? 1 : 0,
                !empty($body['open_new_tab']) ? 1 : 0,
                cleanString($body['icon'] ?? null, 60),
                $dropdown,
                isset($body['sort_order']) ? (int)$body['sort_order'] : ($maxSort + 1),
                array_key_exists('is_active', $body) ? (!empty($body['is_active']) ? 1 : 0) : 1,
            ]);
            invalidateCmsCache();
            $newId = (int)$pdo->lastInsertId();
            logActivity($pdo, $admin, 'nav_item_created', 'navigation', (string)$newId, "Added menu item '{$label}'");
            sendJson(['ok' => true, 'id' => $newId], 201);
        }
    }

    if (preg_match('#^/admin/navigation/(\d+)$#', $route, $m)) {
        requirePermission($admin, 'navigation');
        $id = (int)$m[1];
        if ($method === 'PUT') {
            $body = readJsonBody();
            $label = cleanString($body['label'] ?? null, 120);
            $url = cleanUrl($body['url'] ?? null, true);
            if (!$label || !$url) sendError('Label and a valid URL are required.', 400);
            $dropdownRaw = (string)($body['dropdown_type'] ?? 'none');
            $dropdownTypes = ['none', 'custom', 'catalog_master', 'categories', 'collections', 'clubs', 'brands'];
            $dropdown = (in_array($dropdownRaw, $dropdownTypes, true) || str_starts_with($dropdownRaw, 'collection_type:')) ? $dropdownRaw : 'none';
            $parentId = !empty($body['parent_id']) && (int)$body['parent_id'] !== $id ? (int)$body['parent_id'] : null;

            $pdo->prepare('
                UPDATE navigation_items
                SET parent_id = ?, column_group = ?, label = ?, url = ?, target_type = ?, is_external = ?, open_new_tab = ?, icon = ?, dropdown_type = ?, sort_order = ?, is_active = ?
                WHERE id = ?
            ')->execute([
                $parentId, cleanString($body['column_group'] ?? null, 80), $label, $url,
                cleanString($body['target_type'] ?? 'custom', 40) ?: 'custom',
                !empty($body['is_external']) ? 1 : 0,
                !empty($body['open_new_tab']) ? 1 : 0,
                cleanString($body['icon'] ?? null, 60),
                $dropdown,
                (int)($body['sort_order'] ?? 0),
                !empty($body['is_active']) ? 1 : 0,
                $id,
            ]);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'nav_item_updated', 'navigation', (string)$id, "Updated menu item '{$label}'");
            sendJson(['ok' => true]);
        }
        if ($method === 'DELETE') {
            $pdo->prepare('DELETE FROM navigation_items WHERE id = ?')->execute([$id]);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'nav_item_deleted', 'navigation', (string)$id, "Deleted menu item #{$id}");
            sendJson(['ok' => true]);
        }
    }

    // ------------------------------------------------------------------
    // 7. Public & Custom Pages CRUD
    // ------------------------------------------------------------------
    if ($route === '/admin/pages') {
        requirePermission($admin, 'pages');
        if ($method === 'GET') {
            $rows = $pdo->query('SELECT * FROM pages ORDER BY is_system DESC, sort_order ASC, id ASC')->fetchAll();
            $pages = array_map(static function (array $p): array {
                $p['id'] = (int)$p['id'];
                $p['is_system'] = (bool)$p['is_system'];
                $p['is_active'] = (bool)$p['is_active'];
                $p['sort_order'] = (int)$p['sort_order'];
                $p['layout_settings'] = $p['layout_settings_json'] ? (json_decode((string)$p['layout_settings_json'], true) ?: []) : [];
                unset($p['layout_settings_json']);
                return $p;
            }, $rows);
            sendJson(['ok' => true, 'pages' => $pages]);
        }
        if ($method === 'POST') {
            $body = readJsonBody();
            $title = cleanString($body['title'] ?? null, 180);
            if (!$title) sendError('Page title is required.', 400);
            $slug = uniqueSlug($pdo, 'pages', (string)($body['slug'] ?? $title));
            $contentHtml = sanitizeSafeHtml($body['content_html'] ?? null);
            $layoutJson = isset($body['layout_settings']) && is_array($body['layout_settings'])
                ? json_encode($body['layout_settings'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
                : null;
            $status = ($body['status'] ?? 'published') === 'draft' ? 'draft' : 'published';

            $stmt = $pdo->prepare('
                INSERT INTO pages (title, slug, nav_label, description, content_html, cover_image_url, layout_settings_json, seo_title, seo_description, og_image_url, status, is_system, is_active, sort_order)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
            ');
            $stmt->execute([
                $title, $slug, cleanString($body['nav_label'] ?? $title, 100),
                cleanString($body['description'] ?? null, 1000), $contentHtml,
                cleanUrl($body['cover_image_url'] ?? null, true), $layoutJson,
                cleanString($body['seo_title'] ?? null, 200),
                cleanString($body['seo_description'] ?? null, 320),
                cleanUrl($body['og_image_url'] ?? null, true),
                $status,
                array_key_exists('is_active', $body) ? (!empty($body['is_active']) ? 1 : 0) : 1,
                (int)($body['sort_order'] ?? 20),
            ]);
            invalidateCmsCache();
            $newId = (int)$pdo->lastInsertId();
            logActivity($pdo, $admin, 'page_created', 'page', (string)$newId, "Created page '{$title}' (/page/{$slug})");
            sendJson(['ok' => true, 'id' => $newId, 'slug' => $slug], 201);
        }
    }

    if (preg_match('#^/admin/pages/(\d+)$#', $route, $m)) {
        requirePermission($admin, 'pages');
        $id = (int)$m[1];
        if ($method === 'GET') {
            $stmt = $pdo->prepare('SELECT * FROM pages WHERE id = ? LIMIT 1');
            $stmt->execute([$id]);
            $p = $stmt->fetch();
            if (!$p) sendError('Page not found.', 404);
            $p['id'] = (int)$p['id'];
            $p['is_system'] = (bool)$p['is_system'];
            $p['is_active'] = (bool)$p['is_active'];
            $p['layout_settings'] = $p['layout_settings_json'] ? (json_decode((string)$p['layout_settings_json'], true) ?: []) : [];
            unset($p['layout_settings_json']);
            sendJson(['ok' => true, 'page' => $p]);
        }
        if ($method === 'PUT') {
            $stmt = $pdo->prepare('SELECT * FROM pages WHERE id = ? LIMIT 1');
            $stmt->execute([$id]);
            $existing = $stmt->fetch();
            if (!$existing) sendError('Page not found.', 404);

            $body = readJsonBody();
            $title = cleanString($body['title'] ?? $existing['title'], 180);
            if (!$title) sendError('Page title is required.', 400);

            $slug = (bool)$existing['is_system']
                ? (string)$existing['slug']
                : uniqueSlug($pdo, 'pages', (string)($body['slug'] ?? $existing['slug']), $id);
            $contentHtml = array_key_exists('content_html', $body) ? sanitizeSafeHtml($body['content_html']) : $existing['content_html'];
            $layoutJson = array_key_exists('layout_settings', $body) && is_array($body['layout_settings'])
                ? json_encode($body['layout_settings'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
                : $existing['layout_settings_json'];
            $status = in_array($body['status'] ?? $existing['status'], ['published', 'draft'], true)
                ? ($body['status'] ?? $existing['status'])
                : 'published';

            $pdo->prepare('
                UPDATE pages
                SET title = ?, slug = ?, nav_label = ?, description = ?, content_html = ?, cover_image_url = ?,
                    layout_settings_json = ?, seo_title = ?, seo_description = ?, og_image_url = ?,
                    status = ?, is_active = ?, sort_order = ?
                WHERE id = ?
            ')->execute([
                $title, $slug,
                cleanString($body['nav_label'] ?? $existing['nav_label'], 100),
                cleanString($body['description'] ?? null, 1000),
                $contentHtml,
                cleanUrl($body['cover_image_url'] ?? null, true),
                $layoutJson,
                cleanString($body['seo_title'] ?? null, 200),
                cleanString($body['seo_description'] ?? null, 320),
                cleanUrl($body['og_image_url'] ?? null, true),
                $status,
                array_key_exists('is_active', $body) ? (!empty($body['is_active']) ? 1 : 0) : (int)$existing['is_active'],
                (int)($body['sort_order'] ?? $existing['sort_order']),
                $id,
            ]);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'page_updated', 'page', (string)$id, "Updated page '{$title}'");
            sendJson(['ok' => true, 'slug' => $slug]);
        }
        if ($method === 'DELETE') {
            $stmt = $pdo->prepare('SELECT is_system, title FROM pages WHERE id = ? LIMIT 1');
            $stmt->execute([$id]);
            $p = $stmt->fetch();
            if (!$p) sendError('Page not found.', 404);
            if ((bool)$p['is_system']) sendError('System pages cannot be deleted. You can disable them instead.', 400);
            $pdo->prepare('DELETE FROM pages WHERE id = ?')->execute([$id]);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'page_deleted', 'page', (string)$id, "Deleted custom page '{$p['title']}'");
            sendJson(['ok' => true]);
        }
    }

    // ------------------------------------------------------------------
    // 8. Banners CRUD + Reorder
    // ------------------------------------------------------------------
    if ($route === '/admin/banners/reorder' && $method === 'PUT') {
        requirePermission($admin, 'banners');
        $body = readJsonBody();
        $ids = $body['ids'] ?? [];
        if (!is_array($ids)) sendError('Invalid ids array.', 400);
        $stmt = $pdo->prepare('UPDATE hero_banners SET sort_order = ? WHERE id = ?');
        foreach (array_values($ids) as $idx => $id) {
            $stmt->execute([$idx + 1, (int)$id]);
        }
        invalidateCmsCache();
        logActivity($pdo, $admin, 'banners_reordered', 'banner', null, 'Reordered hero banners');
        sendJson(['ok' => true]);
    }

    if ($route === '/admin/banners') {
        requirePermission($admin, 'banners');
        if ($method === 'GET') {
            $rows = $pdo->query('SELECT * FROM hero_banners ORDER BY sort_order ASC, id ASC')->fetchAll();
            $banners = array_map(static function (array $b): array {
                $b['id'] = (int)$b['id'];
                $b['sort_order'] = (int)$b['sort_order'];
                $b['is_active'] = (bool)$b['is_active'];
                $b['show_overlay'] = (bool)($b['show_overlay'] ?? true);
                $b['overlay_opacity'] = (int)($b['overlay_opacity'] ?? 75);
                return $b;
            }, $rows);
            sendJson(['ok' => true, 'banners' => $banners]);
        }
        if ($method === 'POST') {
            $body = readJsonBody();
            $headline = cleanString($body['headline'] ?? null, 200);
            $imgUrl = cleanUrl($body['image_url'] ?? null, true);
            if (!$headline || !$imgUrl) sendError('Headline and desktop banner image are required.', 400);
            $maxSort = (int)$pdo->query('SELECT COALESCE(MAX(sort_order), 0) FROM hero_banners')->fetchColumn();
            $align = in_array($body['text_align'] ?? 'left', ['left', 'center', 'right'], true) ? $body['text_align'] : 'left';
            $start = !empty($body['start_date']) ? str_replace('T', ' ', (string)$body['start_date']) : null;
            $end = !empty($body['end_date']) ? str_replace('T', ' ', (string)$body['end_date']) : null;

            $stmt = $pdo->prepare('
                INSERT INTO hero_banners (eyebrow, headline, description, image_url, mobile_image_url, link_url, cta_label, show_overlay, text_align, overlay_opacity, banner_height, image_position, sort_order, is_active, start_date, end_date)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ');
            $stmt->execute([
                cleanString($body['eyebrow'] ?? null, 120), $headline,
                cleanString($body['description'] ?? null, 1000), $imgUrl,
                cleanUrl($body['mobile_image_url'] ?? null, true),
                cleanUrl($body['link_url'] ?? null, true),
                cleanString($body['cta_label'] ?? null, 80),
                array_key_exists('show_overlay', $body) ? (!empty($body['show_overlay']) ? 1 : 0) : 1,
                $align,
                max(0, min(100, (int)($body['overlay_opacity'] ?? 75))),
                cleanString($body['banner_height'] ?? '540px', 32) ?: '540px',
                cleanString($body['image_position'] ?? 'center 45%', 64) ?: 'center 45%',
                isset($body['sort_order']) ? (int)$body['sort_order'] : ($maxSort + 1),
                array_key_exists('is_active', $body) ? (!empty($body['is_active']) ? 1 : 0) : 1,
                $start, $end,
            ]);
            invalidateCmsCache();
            $newId = (int)$pdo->lastInsertId();
            logActivity($pdo, $admin, 'banner_created', 'banner', (string)$newId, "Created banner '{$headline}'");
            sendJson(['ok' => true, 'id' => $newId], 201);
        }
    }

    if (preg_match('#^/admin/banners/(\d+)$#', $route, $m)) {
        requirePermission($admin, 'banners');
        $id = (int)$m[1];
        if ($method === 'PUT') {
            $body = readJsonBody();
            $headline = cleanString($body['headline'] ?? null, 200);
            $imgUrl = cleanUrl($body['image_url'] ?? null, true);
            if (!$headline || !$imgUrl) sendError('Headline and desktop banner image are required.', 400);
            $align = in_array($body['text_align'] ?? 'left', ['left', 'center', 'right'], true) ? $body['text_align'] : 'left';
            $start = !empty($body['start_date']) ? str_replace('T', ' ', (string)$body['start_date']) : null;
            $end = !empty($body['end_date']) ? str_replace('T', ' ', (string)$body['end_date']) : null;

            $pdo->prepare('
                UPDATE hero_banners
                SET eyebrow = ?, headline = ?, description = ?, image_url = ?, mobile_image_url = ?, link_url = ?, cta_label = ?,
                    show_overlay = ?, text_align = ?, overlay_opacity = ?, banner_height = ?, image_position = ?,
                    sort_order = ?, is_active = ?, start_date = ?, end_date = ?
                WHERE id = ?
            ')->execute([
                cleanString($body['eyebrow'] ?? null, 120), $headline,
                cleanString($body['description'] ?? null, 1000), $imgUrl,
                cleanUrl($body['mobile_image_url'] ?? null, true),
                cleanUrl($body['link_url'] ?? null, true),
                cleanString($body['cta_label'] ?? null, 80),
                !empty($body['show_overlay']) ? 1 : 0,
                $align,
                max(0, min(100, (int)($body['overlay_opacity'] ?? 75))),
                cleanString($body['banner_height'] ?? '540px', 32) ?: '540px',
                cleanString($body['image_position'] ?? 'center 45%', 64) ?: 'center 45%',
                (int)($body['sort_order'] ?? 0),
                !empty($body['is_active']) ? 1 : 0,
                $start, $end, $id,
            ]);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'banner_updated', 'banner', (string)$id, "Updated banner '{$headline}'");
            sendJson(['ok' => true]);
        }
        if ($method === 'DELETE') {
            $pdo->prepare('DELETE FROM hero_banners WHERE id = ?')->execute([$id]);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'banner_deleted', 'banner', (string)$id, "Deleted banner #{$id}");
            sendJson(['ok' => true]);
        }
    }

    // ------------------------------------------------------------------
    // 9. Activity Logs
    // ------------------------------------------------------------------
    if ($route === '/admin/activity' && $method === 'GET') {
        requirePermission($admin, 'activity');
        if (isDemoAdmin($admin)) {
            sendJson([
                'ok' => true,
                'logs' => [],
                'pagination' => ['page' => 1, 'limit' => 30, 'total' => 0, 'total_pages' => 0],
            ]);
        }
        $where = ['1 = 1'];
        $params = [];
        if (!empty($_GET['action'])) {
            $where[] = 'action = ?';
            $params[] = trim((string)$_GET['action']);
        }
        if (!empty($_GET['resource_type'])) {
            $where[] = 'resource_type = ?';
            $params[] = trim((string)$_GET['resource_type']);
        }
        if (!empty($_GET['q'])) {
            $like = '%' . trim((string)$_GET['q']) . '%';
            $where[] = '(summary LIKE ? OR admin_email LIKE ? OR admin_name LIKE ?)';
            array_push($params, $like, $like, $like);
        }
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = min(100, max(10, (int)($_GET['limit'] ?? 30)));
        $offset = ($page - 1) * $limit;

        $whereSql = implode(' AND ', $where);
        $cnt = $pdo->prepare("SELECT COUNT(*) FROM activity_logs WHERE {$whereSql}");
        $cnt->execute($params);
        $total = (int)$cnt->fetchColumn();

        $stmt = $pdo->prepare("SELECT * FROM activity_logs WHERE {$whereSql} ORDER BY created_at DESC, id DESC LIMIT {$limit} OFFSET {$offset}");
        $stmt->execute($params);
        sendJson([
            'ok' => true,
            'logs' => $stmt->fetchAll(),
            'pagination' => ['page' => $page, 'limit' => $limit, 'total' => $total, 'total_pages' => $total > 0 ? (int)ceil($total / $limit) : 0],
        ]);
    }

    // ------------------------------------------------------------------
    // 10. Delegate Catalog & Media Routes
    // ------------------------------------------------------------------
    if (handleAdminCatalogRoute($pdo, $admin, $route, $method)) {
        return;
    }

    sendError('Admin route not found.', 404);
}
