<?php
declare(strict_types=1);

ini_set('display_errors', '0');
error_reporting(E_ALL);

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/lib/http.php';
require_once __DIR__ . '/lib/sanitizer.php';
require_once __DIR__ . '/lib/activity.php';
require_once __DIR__ . '/lib/auth.php';
require_once __DIR__ . '/lib/cms.php';
require_once __DIR__ . '/routes/public.php';
require_once __DIR__ . '/routes/admin.php';

$uriPath = parse_url((string)($_SERVER['REQUEST_URI'] ?? '/api'), PHP_URL_PATH) ?: '/';

try {
    $pdo = getKolektDb();
} catch (Throwable $e) {
    error_log('[KOLEKT DB Error] ' . $e->getMessage());
    sendError('Database connection unavailable.', 503);
}

try {
    if ($uriPath === '/sitemap.xml' || $uriPath === '/api/sitemap.xml') {
        renderSitemapXml($pdo);
    }

    $route = preg_replace('#^/api#', '', $uriPath) ?? '/';
    $route = '/' . trim($route, '/');

    if ($route === '/admin' || str_starts_with($route, '/admin/')) {
        handleAdminRoute($pdo, $route);
    } else {
        handlePublicRoute($pdo, $route);
    }
} catch (Throwable $e) {
    error_log('[KOLEKT API Error] ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    sendError('Internal server error.', 500);
}
