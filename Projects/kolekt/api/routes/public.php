<?php
declare(strict_types=1);

function formatProductRow(array $row): array
{
    return [
        'id' => (int)$row['id'],
        'name' => $row['name'],
        'slug' => $row['slug'],
        'sku' => $row['sku'] ?? null,
        'badge' => $row['badge'],
        'season' => $row['season'],
        'product_type' => $row['product_type'],
        'color' => $row['color'],
        'material' => $row['material'] ?? null,
        'short_description' => $row['short_description'] ?? null,
        'description' => $row['description'],
        'price' => $row['price'] !== null ? (float)$row['price'] : null,
        'currency' => $row['currency'] ?: 'IDR',
        'stock_status' => $row['stock_status'],
        'condition_status' => $row['condition_status'],
        'authenticity_status' => $row['authenticity_status'],
        'external_url' => $row['external_url'],
        'whatsapp_number' => $row['whatsapp_number'],
        'seo_title' => $row['seo_title'] ?? null,
        'seo_description' => $row['seo_description'] ?? null,
        'is_featured' => (bool)$row['is_featured'],
        'created_at' => $row['created_at'],
        'primary_image' => $row['primary_image_url'] ?? null,
        'primary_image_alt' => $row['primary_image_alt'] ?? $row['name'],
        'category' => $row['category_slug'] ? [
            'id' => (int)$row['category_id'],
            'name' => $row['category_name'],
            'slug' => $row['category_slug'],
        ] : null,
        'brand' => $row['brand_slug'] ? [
            'id' => (int)$row['brand_id'],
            'name' => $row['brand_name'],
            'slug' => $row['brand_slug'],
            'logo_url' => $row['brand_logo_url'],
        ] : null,
        'club' => $row['club_slug'] ? [
            'id' => (int)$row['club_id'],
            'name' => $row['club_name'],
            'short_name' => $row['club_short_name'],
            'slug' => $row['club_slug'],
            'entity_type' => $row['club_entity_type'],
            'logo_url' => $row['club_logo_url'],
        ] : null,
    ];
}

function baseProductSelect(): string
{
    return "
        SELECT
            p.*,
            c.name AS category_name,
            c.slug AS category_slug,
            c.size_chart_id AS category_size_chart_id,
            b.name AS brand_name,
            b.slug AS brand_slug,
            b.logo_url AS brand_logo_url,
            b.size_chart_id AS brand_size_chart_id,
            cl.name AS club_name,
            cl.short_name AS club_short_name,
            cl.slug AS club_slug,
            cl.entity_type AS club_entity_type,
            cl.logo_url AS club_logo_url,
            (
                SELECT pi.image_url
                FROM product_images pi
                WHERE pi.product_id = p.id
                ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.id ASC
                LIMIT 1
            ) AS primary_image_url,
            (
                SELECT pi.alt_text
                FROM product_images pi
                WHERE pi.product_id = p.id
                ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.id ASC
                LIMIT 1
            ) AS primary_image_alt
        FROM products p
        INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1
        LEFT JOIN brands b ON b.id = p.brand_id
        LEFT JOIN clubs cl ON cl.id = p.club_id
    ";
}

function queryProducts(PDO $pdo, array $filters): array
{
    $where = ['p.is_published = 1', 'c.is_active = 1'];
    $params = [];

    if (!empty($filters['q'])) {
        $q = '%' . $filters['q'] . '%';
        $where[] = '(p.name LIKE ? OR p.description LIKE ? OR p.season LIKE ? OR p.product_type LIKE ? OR cl.name LIKE ? OR b.name LIKE ? OR c.name LIKE ? OR p.sku LIKE ?)';
        array_push($params, $q, $q, $q, $q, $q, $q, $q, $q);
    }

    if (!empty($filters['category'])) {
        $where[] = 'c.slug = ?';
        $params[] = $filters['category'];
    }

    if (!empty($filters['brand'])) {
        $where[] = 'b.slug = ?';
        $params[] = $filters['brand'];
    }

    if (!empty($filters['club'])) {
        $where[] = 'cl.slug = ?';
        $params[] = $filters['club'];
    }

    if (!empty($filters['entity_type']) && in_array($filters['entity_type'], ['club', 'national_team'], true)) {
        $where[] = 'cl.entity_type = ?';
        $params[] = $filters['entity_type'];
    }

    if (!empty($filters['season'])) {
        $where[] = 'p.season = ?';
        $params[] = $filters['season'];
    }

    if (!empty($filters['type'])) {
        $where[] = 'p.product_type = ?';
        $params[] = $filters['type'];
    }

    if (!empty($filters['availability'])) {
        $where[] = 'p.stock_status = ?';
        $params[] = $filters['availability'];
    }

    if (!empty($filters['collection_id'])) {
        $where[] = 'EXISTS (SELECT 1 FROM collection_products cp WHERE cp.collection_id = ? AND cp.product_id = p.id)';
        $params[] = (int)$filters['collection_id'];
    }

    if (isset($filters['min_price']) && $filters['min_price'] !== '' && is_numeric($filters['min_price'])) {
        $where[] = 'p.price IS NOT NULL AND p.price >= ?';
        $params[] = (float)$filters['min_price'];
    }

    if (isset($filters['max_price']) && $filters['max_price'] !== '' && is_numeric($filters['max_price'])) {
        $where[] = 'p.price IS NOT NULL AND p.price <= ?';
        $params[] = (float)$filters['max_price'];
    }

    if (!empty($filters['ids']) && is_array($filters['ids'])) {
        $cleanIds = array_values(array_filter(array_map('intval', $filters['ids']), static fn(int $id): bool => $id > 0));
        if (empty($cleanIds)) {
            return [
                'items' => [],
                'pagination' => ['page' => 1, 'limit' => 12, 'total' => 0, 'total_pages' => 0],
            ];
        }
        $placeholders = implode(',', array_fill(0, count($cleanIds), '?'));
        $where[] = "p.id IN ($placeholders)";
        $params = array_merge($params, $cleanIds);
    }

    $whereSql = ' WHERE ' . implode(' AND ', $where);

    $sort = (string)($filters['sort'] ?? 'newest');
    $orderSql = match ($sort) {
        'price_asc' => ' ORDER BY (p.price IS NULL) ASC, p.price ASC, p.created_at DESC',
        'price_desc' => ' ORDER BY (p.price IS NULL) ASC, p.price DESC, p.created_at DESC',
        'name_asc' => ' ORDER BY p.name ASC',
        'name_desc' => ' ORDER BY p.name DESC',
        default => ' ORDER BY p.is_featured DESC, p.created_at DESC, p.id DESC',
    };

    $page = max(1, (int)($filters['page'] ?? 1));
    $limit = min(48, max(1, (int)($filters['limit'] ?? 12)));
    $offset = ($page - 1) * $limit;

    $countSql = "
        SELECT COUNT(*) AS total
        FROM products p
        INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1
        LEFT JOIN brands b ON b.id = p.brand_id
        LEFT JOIN clubs cl ON cl.id = p.club_id
        $whereSql
    ";
    $countStmt = $pdo->prepare($countSql);
    $countStmt->execute($params);
    $total = (int)($countStmt->fetch()['total'] ?? 0);

    $sql = baseProductSelect() . $whereSql . $orderSql . " LIMIT $limit OFFSET $offset";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $items = array_map('formatProductRow', $stmt->fetchAll());

    return [
        'items' => $items,
        'pagination' => [
            'page' => $page,
            'limit' => $limit,
            'total' => $total,
            'total_pages' => $total > 0 ? (int)ceil($total / $limit) : 0,
        ],
    ];
}

function getAvailableFacets(PDO $pdo, array $scopeWhere = [], array $scopeParams = []): array
{
    $where = array_merge(['p.is_published = 1', 'c.is_active = 1'], $scopeWhere);
    $whereSql = ' WHERE ' . implode(' AND ', $where);

    $seasonsStmt = $pdo->prepare("
        SELECT DISTINCT p.season
        FROM products p
        INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1
        LEFT JOIN brands b ON b.id = p.brand_id
        LEFT JOIN clubs cl ON cl.id = p.club_id
        $whereSql AND p.season IS NOT NULL AND p.season <> ''
        ORDER BY p.season DESC
    ");
    $seasonsStmt->execute($scopeParams);
    $seasons = array_column($seasonsStmt->fetchAll(), 'season');

    $typesStmt = $pdo->prepare("
        SELECT DISTINCT p.product_type
        FROM products p
        INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1
        LEFT JOIN brands b ON b.id = p.brand_id
        LEFT JOIN clubs cl ON cl.id = p.club_id
        $whereSql AND p.product_type IS NOT NULL AND p.product_type <> ''
        ORDER BY p.product_type ASC
    ");
    $typesStmt->execute($scopeParams);
    $productTypes = array_column($typesStmt->fetchAll(), 'product_type');

    $availStmt = $pdo->prepare("
        SELECT DISTINCT p.stock_status
        FROM products p
        INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1
        LEFT JOIN brands b ON b.id = p.brand_id
        LEFT JOIN clubs cl ON cl.id = p.club_id
        $whereSql AND p.stock_status IS NOT NULL AND p.stock_status <> ''
        ORDER BY p.stock_status ASC
    ");
    $availStmt->execute($scopeParams);
    $availabilities = array_column($availStmt->fetchAll(), 'stock_status');

    $priceStmt = $pdo->prepare("
        SELECT MIN(p.price) AS min_price, MAX(p.price) AS max_price
        FROM products p
        INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1
        LEFT JOIN brands b ON b.id = p.brand_id
        LEFT JOIN clubs cl ON cl.id = p.club_id
        $whereSql AND p.price IS NOT NULL
    ");
    $priceStmt->execute($scopeParams);
    $priceRow = $priceStmt->fetch() ?: ['min_price' => null, 'max_price' => null];

    if (empty($scopeWhere)) {
        $categories = $pdo->query("
            SELECT c.id, c.name, c.slug, COUNT(p.id) AS product_count
            FROM categories c
            LEFT JOIN products p ON p.category_id = c.id AND p.is_published = 1
            WHERE c.is_active = 1
            GROUP BY c.id
            ORDER BY c.sort_order ASC, c.name ASC
        ")->fetchAll();

        $brands = $pdo->query("
            SELECT b.id, b.name, b.slug, COUNT(p.id) AS product_count
            FROM brands b
            LEFT JOIN products p ON p.brand_id = b.id AND p.is_published = 1
            WHERE b.is_active = 1
            GROUP BY b.id
            ORDER BY b.sort_order ASC, b.name ASC
        ")->fetchAll();

        $clubs = $pdo->query("
            SELECT cl.id, cl.name, cl.short_name, cl.slug, cl.entity_type, cl.logo_url, COUNT(p.id) AS product_count
            FROM clubs cl
            LEFT JOIN products p ON p.club_id = cl.id AND p.is_published = 1
            WHERE cl.is_active = 1
            GROUP BY cl.id
            ORDER BY cl.entity_type ASC, cl.sort_order ASC, cl.name ASC
        ")->fetchAll();
    } else {
        $catStmt = $pdo->prepare("
            SELECT c.id, c.name, c.slug, COUNT(p.id) AS product_count
            FROM products p
            INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1
            LEFT JOIN brands b ON b.id = p.brand_id
            LEFT JOIN clubs cl ON cl.id = p.club_id
            $whereSql
            GROUP BY c.id
            ORDER BY c.sort_order ASC, c.name ASC
        ");
        $catStmt->execute($scopeParams);
        $categories = $catStmt->fetchAll();

        $brandStmt = $pdo->prepare("
            SELECT b.id, b.name, b.slug, COUNT(p.id) AS product_count
            FROM products p
            INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1
            INNER JOIN brands b ON b.id = p.brand_id AND b.is_active = 1
            LEFT JOIN clubs cl ON cl.id = p.club_id
            $whereSql
            GROUP BY b.id
            ORDER BY b.sort_order ASC, b.name ASC
        ");
        $brandStmt->execute($scopeParams);
        $brands = $brandStmt->fetchAll();

        $clubStmt = $pdo->prepare("
            SELECT cl.id, cl.name, cl.short_name, cl.slug, cl.entity_type, cl.logo_url, COUNT(p.id) AS product_count
            FROM products p
            INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1
            LEFT JOIN brands b ON b.id = p.brand_id
            INNER JOIN clubs cl ON cl.id = p.club_id AND cl.is_active = 1
            $whereSql
            GROUP BY cl.id
            ORDER BY cl.entity_type ASC, cl.sort_order ASC, cl.name ASC
        ");
        $clubStmt->execute($scopeParams);
        $clubs = $clubStmt->fetchAll();
    }

    return [
        'seasons' => $seasons,
        'product_types' => $productTypes,
        'availabilities' => $availabilities,
        'price_range' => [
            'min' => $priceRow['min_price'] !== null ? (float)$priceRow['min_price'] : null,
            'max' => $priceRow['max_price'] !== null ? (float)$priceRow['max_price'] : null,
        ],
        'categories' => array_map(static fn(array $r): array => [
            'id' => (int)$r['id'],
            'name' => $r['name'],
            'slug' => $r['slug'],
            'product_count' => (int)$r['product_count'],
        ], $categories),
        'brands' => array_map(static fn(array $r): array => [
            'id' => (int)$r['id'],
            'name' => $r['name'],
            'slug' => $r['slug'],
            'product_count' => (int)$r['product_count'],
        ], $brands),
        'clubs' => array_map(static fn(array $r): array => [
            'id' => (int)$r['id'],
            'name' => $r['name'],
            'short_name' => $r['short_name'],
            'slug' => $r['slug'],
            'entity_type' => $r['entity_type'],
            'logo_url' => $r['logo_url'],
            'product_count' => (int)$r['product_count'],
        ], $clubs),
    ];
}

function getCollectionProductCount(PDO $pdo, array $collection): int
{
    return match ($collection['filter_type']) {
        'product_type' => (function () use ($pdo, $collection): int {
            $s = $pdo->prepare("SELECT COUNT(*) AS cnt FROM products p INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1 WHERE p.is_published = 1 AND p.product_type = ?");
            $s->execute([$collection['filter_value']]);
            return (int)($s->fetch()['cnt'] ?? 0);
        })(),
        'entity_type' => (function () use ($pdo, $collection): int {
            $s = $pdo->prepare("SELECT COUNT(*) AS cnt FROM products p INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1 INNER JOIN clubs cl ON cl.id = p.club_id WHERE p.is_published = 1 AND cl.entity_type = ?");
            $s->execute([$collection['filter_value']]);
            return (int)($s->fetch()['cnt'] ?? 0);
        })(),
        'category' => (function () use ($pdo, $collection): int {
            $s = $pdo->prepare("SELECT COUNT(*) AS cnt FROM products p INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1 WHERE p.is_published = 1 AND c.slug = ?");
            $s->execute([$collection['filter_value']]);
            return (int)($s->fetch()['cnt'] ?? 0);
        })(),
        default => (function () use ($pdo, $collection): int {
            $s = $pdo->prepare("SELECT COUNT(*) AS cnt FROM collection_products cp INNER JOIN products p ON p.id = cp.product_id INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1 WHERE cp.collection_id = ? AND p.is_published = 1");
            $s->execute([(int)$collection['id']]);
            return (int)($s->fetch()['cnt'] ?? 0);
        })(),
    };
}

function renderSitemapXml(PDO $pdo): void
{
    $cfg = getAllCmsConfig($pdo, false);
    $seo = $cfg['seo'] ?? [];
    $base = rtrim((string)($seo['canonical_base_url'] ?? 'https://kolekt.1slabs.my.id'), '/');
    if (empty($seo['sitemap_enabled']) && array_key_exists('sitemap_enabled', $seo)) {
        http_response_code(404);
        header('Content-Type: text/plain; charset=utf-8');
        echo 'Sitemap disabled.';
        exit;
    }

    $urls = [
        ['loc' => $base . '/', 'changefreq' => 'daily', 'priority' => '1.0'],
        ['loc' => $base . '/products', 'changefreq' => 'daily', 'priority' => '0.9'],
        ['loc' => $base . '/categories', 'changefreq' => 'weekly', 'priority' => '0.8'],
        ['loc' => $base . '/collections', 'changefreq' => 'weekly', 'priority' => '0.8'],
        ['loc' => $base . '/clubs', 'changefreq' => 'weekly', 'priority' => '0.8'],
        ['loc' => $base . '/brands', 'changefreq' => 'weekly', 'priority' => '0.8'],
        ['loc' => $base . '/about', 'changefreq' => 'monthly', 'priority' => '0.6'],
        ['loc' => $base . '/contact', 'changefreq' => 'monthly', 'priority' => '0.6'],
    ];

    foreach ($pdo->query("SELECT slug, updated_at FROM products WHERE is_published = 1 ORDER BY updated_at DESC") as $r) {
        $urls[] = ['loc' => $base . '/product/' . rawurlencode($r['slug']), 'lastmod' => substr((string)$r['updated_at'], 0, 10), 'priority' => '0.8'];
    }
    foreach ($pdo->query("SELECT slug, updated_at FROM categories WHERE is_active = 1") as $r) {
        $urls[] = ['loc' => $base . '/category/' . rawurlencode($r['slug']), 'lastmod' => substr((string)$r['updated_at'], 0, 10), 'priority' => '0.7'];
    }
    foreach ($pdo->query("SELECT slug, updated_at FROM brands WHERE is_active = 1") as $r) {
        $urls[] = ['loc' => $base . '/brand/' . rawurlencode($r['slug']), 'lastmod' => substr((string)$r['updated_at'], 0, 10), 'priority' => '0.7'];
    }
    foreach ($pdo->query("SELECT slug, updated_at FROM clubs WHERE is_active = 1") as $r) {
        $urls[] = ['loc' => $base . '/clubs/' . rawurlencode($r['slug']), 'lastmod' => substr((string)$r['updated_at'], 0, 10), 'priority' => '0.7'];
    }
    foreach ($pdo->query("SELECT slug, updated_at FROM collections WHERE is_active = 1") as $r) {
        $urls[] = ['loc' => $base . '/collections/' . rawurlencode($r['slug']), 'lastmod' => substr((string)$r['updated_at'], 0, 10), 'priority' => '0.7'];
    }
    foreach ($pdo->query("SELECT slug, updated_at FROM pages WHERE is_active = 1 AND status = 'published' AND is_system = 0") as $r) {
        $urls[] = ['loc' => $base . '/page/' . rawurlencode($r['slug']), 'lastmod' => substr((string)$r['updated_at'], 0, 10), 'priority' => '0.6'];
    }

    header('Content-Type: application/xml; charset=utf-8');
    echo "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
    echo "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
    foreach ($urls as $u) {
        echo "  <url>\n";
        echo '    <loc>' . htmlspecialchars($u['loc'], ENT_XML1, 'UTF-8') . "</loc>\n";
        if (!empty($u['lastmod'])) {
            echo '    <lastmod>' . htmlspecialchars($u['lastmod'], ENT_XML1, 'UTF-8') . "</lastmod>\n";
        }
        if (!empty($u['changefreq'])) {
            echo '    <changefreq>' . htmlspecialchars($u['changefreq'], ENT_XML1, 'UTF-8') . "</changefreq>\n";
        }
        echo '    <priority>' . htmlspecialchars($u['priority'], ENT_XML1, 'UTF-8') . "</priority>\n";
        echo "  </url>\n";
    }
    echo "</urlset>\n";
    exit;
}

function handlePublicRoute(PDO $pdo, string $route): void
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if ($method !== 'GET') {
        sendError('Method not allowed.', 405);
    }

    // Check optional authenticated preview mode
    $wantsPreview = ($_GET['preview'] ?? '') === '1';
    $previewMode = false;
    if ($wantsPreview && getAuthenticatedAdmin($pdo) !== null) {
        $previewMode = true;
    }

    // 1. Health check
    if ($route === '/' || $route === '/health') {
        $counts = [
            'clubs' => (int)$pdo->query("SELECT COUNT(*) FROM clubs WHERE is_active = 1 AND entity_type = 'club'")->fetchColumn(),
            'national_teams' => (int)$pdo->query("SELECT COUNT(*) FROM clubs WHERE is_active = 1 AND entity_type = 'national_team'")->fetchColumn(),
            'categories' => (int)$pdo->query("SELECT COUNT(*) FROM categories WHERE is_active = 1")->fetchColumn(),
            'brands' => (int)$pdo->query("SELECT COUNT(*) FROM brands WHERE is_active = 1")->fetchColumn(),
            'collections' => (int)$pdo->query("SELECT COUNT(*) FROM collections WHERE is_active = 1")->fetchColumn(),
            'products' => (int)$pdo->query("SELECT COUNT(*) FROM products p INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1 WHERE p.is_published = 1")->fetchColumn(),
        ];
        sendJson([
            'ok' => true,
            'service' => 'KOLEKT Digital Product Catalog API',
            'powered_by' => '1sLabs',
            'counts' => $counts,
            'timestamp' => gmdate('c'),
        ]);
    }

    // 1b. Unified CMS bootstrap (cached for public visitors)
    if ($route === '/bootstrap') {
        sendJson(getBootstrapPayload($pdo, $previewMode));
    }

    // 2. Site settings (legacy)
    if ($route === '/settings') {
        sendJson(['ok' => true, 'settings' => getLegacySiteSettings($pdo)]);
    }

    // 2b. Navigation master data for navbar dropdowns
    if ($route === '/navigation') {
        $categories = $pdo->query("
            SELECT c.id, c.name, c.slug, COUNT(p.id) AS product_count
            FROM categories c
            LEFT JOIN products p ON p.category_id = c.id AND p.is_published = 1
            WHERE c.is_active = 1
            GROUP BY c.id
            ORDER BY c.sort_order ASC, c.name ASC
        ")->fetchAll();

        $collectionsRows = $pdo->query("
            SELECT id, name, slug, subtitle, filter_type, filter_value
            FROM collections
            WHERE is_active = 1
            ORDER BY sort_order ASC, name ASC
        ")->fetchAll();
        $collections = array_map(static function (array $col) use ($pdo): array {
            return [
                'id' => (int)$col['id'],
                'name' => $col['name'],
                'slug' => $col['slug'],
                'subtitle' => $col['subtitle'],
                'product_count' => getCollectionProductCount($pdo, $col),
            ];
        }, $collectionsRows);

        $clubsRows = $pdo->query("
            SELECT cl.id, cl.name, cl.short_name, cl.slug, cl.entity_type, cl.league, cl.logo_url, COUNT(p.id) AS product_count
            FROM clubs cl
            LEFT JOIN products p ON p.club_id = cl.id AND p.is_published = 1
            WHERE cl.is_active = 1
            GROUP BY cl.id
            ORDER BY cl.entity_type ASC, cl.sort_order ASC, cl.name ASC
        ")->fetchAll();

        $clubs = [];
        $nationalTeams = [];
        foreach ($clubsRows as $r) {
            $item = [
                'id' => (int)$r['id'],
                'name' => $r['name'],
                'short_name' => $r['short_name'],
                'slug' => $r['slug'],
                'entity_type' => $r['entity_type'],
                'league' => $r['league'],
                'logo_url' => $r['logo_url'],
                'product_count' => (int)$r['product_count'],
            ];
            if ($r['entity_type'] === 'national_team') {
                $nationalTeams[] = $item;
            } else {
                $clubs[] = $item;
            }
        }

        $brands = $pdo->query("
            SELECT b.id, b.name, b.slug, b.country, b.logo_url, COUNT(p.id) AS product_count
            FROM brands b
            LEFT JOIN products p ON p.brand_id = b.id AND p.is_published = 1
            WHERE b.is_active = 1
            GROUP BY b.id
            ORDER BY b.sort_order ASC, b.name ASC
        ")->fetchAll();

        $seasons = $pdo->query("
            SELECT DISTINCT p.season
            FROM products p
            INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1
            WHERE p.is_published = 1 AND p.season IS NOT NULL AND p.season <> ''
            ORDER BY p.season DESC
        ")->fetchAll(PDO::FETCH_COLUMN);

        $productTypes = $pdo->query("
            SELECT DISTINCT p.product_type
            FROM products p
            INNER JOIN categories c ON c.id = p.category_id AND c.is_active = 1
            WHERE p.is_published = 1 AND p.product_type IS NOT NULL AND p.product_type <> ''
            ORDER BY p.product_type ASC
        ")->fetchAll(PDO::FETCH_COLUMN);

        sendJson([
            'ok' => true,
            'categories' => array_map(static fn(array $r): array => [
                'id' => (int)$r['id'],
                'name' => $r['name'],
                'slug' => $r['slug'],
                'product_count' => (int)$r['product_count'],
            ], $categories),
            'collections' => $collections,
            'clubs' => $clubs,
            'national_teams' => $nationalTeams,
            'brands' => array_map(static fn(array $r): array => [
                'id' => (int)$r['id'],
                'name' => $r['name'],
                'slug' => $r['slug'],
                'country' => $r['country'],
                'logo_url' => $r['logo_url'],
                'product_count' => (int)$r['product_count'],
            ], $brands),
            'seasons' => $seasons,
            'product_types' => $productTypes,
        ]);
    }

    // 2c. Public/Custom Page detail
    if (preg_match('#^/pages/([a-z0-9-]+)$#i', $route, $m)) {
        $slug = strtolower($m[1]);
        $sql = $previewMode
            ? 'SELECT * FROM pages WHERE slug = ? LIMIT 1'
            : "SELECT * FROM pages WHERE slug = ? AND is_active = 1 AND status = 'published' LIMIT 1";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$slug]);
        $page = $stmt->fetch();
        if (!$page) {
            sendError('Page not found.', 404);
        }
        sendJson([
            'ok' => true,
            'page' => [
                'id' => (int)$page['id'],
                'title' => $page['title'],
                'slug' => $page['slug'],
                'nav_label' => $page['nav_label'],
                'description' => $page['description'],
                'content_html' => $page['content_html'],
                'cover_image_url' => $page['cover_image_url'],
                'layout_settings' => $page['layout_settings_json'] ? (json_decode((string)$page['layout_settings_json'], true) ?: []) : [],
                'seo_title' => $page['seo_title'],
                'seo_description' => $page['seo_description'],
                'og_image_url' => $page['og_image_url'],
                'status' => $page['status'],
                'is_system' => (bool)$page['is_system'],
                'updated_at' => $page['updated_at'],
            ],
        ]);
    }

    // 3. Homepage composite payload
    if ($route === '/home') {
        $settings = getLegacySiteSettings($pdo);
        $banners = getActiveHeroBanners($pdo);

        $featuredStmt = $pdo->query(baseProductSelect() . " WHERE p.is_published = 1 AND p.is_featured = 1 ORDER BY p.created_at DESC, p.id DESC LIMIT 16");
        $featuredProducts = array_map('formatProductRow', $featuredStmt->fetchAll());

        $recentStmt = $pdo->query(baseProductSelect() . " WHERE p.is_published = 1 ORDER BY p.created_at DESC, p.id DESC LIMIT 16");
        $recentProducts = array_map('formatProductRow', $recentStmt->fetchAll());

        $clubsRows = $pdo->query("
            SELECT cl.*, COUNT(p.id) AS product_count
            FROM clubs cl
            LEFT JOIN products p ON p.club_id = cl.id AND p.is_published = 1
            WHERE cl.is_active = 1 AND cl.entity_type = 'club'
            GROUP BY cl.id
            ORDER BY cl.sort_order ASC, cl.name ASC
        ")->fetchAll();

        $nationalRows = $pdo->query("
            SELECT cl.*, COUNT(p.id) AS product_count
            FROM clubs cl
            LEFT JOIN products p ON p.club_id = cl.id AND p.is_published = 1
            WHERE cl.is_active = 1 AND cl.entity_type = 'national_team'
            GROUP BY cl.id
            ORDER BY cl.sort_order ASC, cl.name ASC
        ")->fetchAll();

        $categoriesRows = $pdo->query("
            SELECT c.*, COUNT(p.id) AS product_count
            FROM categories c
            LEFT JOIN products p ON p.category_id = c.id AND p.is_published = 1
            WHERE c.is_active = 1
            GROUP BY c.id
            ORDER BY c.sort_order ASC, c.name ASC
        ")->fetchAll();

        $brandsRows = $pdo->query("
            SELECT b.*, COUNT(p.id) AS product_count
            FROM brands b
            LEFT JOIN products p ON p.brand_id = b.id AND p.is_published = 1
            WHERE b.is_active = 1
            GROUP BY b.id
            ORDER BY b.sort_order ASC, b.name ASC
        ")->fetchAll();

        $collectionsRows = $pdo->query("
            SELECT * FROM collections WHERE is_active = 1 ORDER BY sort_order ASC, name ASC
        ")->fetchAll();
        $collections = array_map(static function (array $col) use ($pdo): array {
            $col['id'] = (int)$col['id'];
            $col['product_count'] = getCollectionProductCount($pdo, $col);
            return $col;
        }, $collectionsRows);

        $formatClub = static function (array $r): array {
            $r['id'] = (int)$r['id'];
            $r['product_count'] = (int)$r['product_count'];
            $r['is_featured'] = (bool)$r['is_featured'];
            return $r;
        };

        $formatSimple = static function (array $r): array {
            $r['id'] = (int)$r['id'];
            $r['product_count'] = (int)$r['product_count'];
            return $r;
        };

        sendJson([
            'ok' => true,
            'settings' => $settings,
            'banners' => $banners,
            'featured_products' => $featuredProducts,
            'recent_products' => $recentProducts,
            'clubs' => array_map($formatClub, $clubsRows),
            'national_teams' => array_map($formatClub, $nationalRows),
            'collections' => $collections,
            'categories' => array_map($formatSimple, $categoriesRows),
            'brands' => array_map($formatSimple, $brandsRows),
        ]);
    }

    // 4. All Products listing
    if ($route === '/products') {
        $idsRaw = isset($_GET['ids']) ? trim((string)$_GET['ids']) : '';
        $result = queryProducts($pdo, [
            'q' => isset($_GET['q']) ? trim((string)$_GET['q']) : '',
            'category' => isset($_GET['category']) ? trim((string)$_GET['category']) : '',
            'brand' => isset($_GET['brand']) ? trim((string)$_GET['brand']) : '',
            'club' => isset($_GET['club']) ? trim((string)$_GET['club']) : '',
            'entity_type' => isset($_GET['entity_type']) ? trim((string)$_GET['entity_type']) : '',
            'season' => isset($_GET['season']) ? trim((string)$_GET['season']) : '',
            'type' => isset($_GET['type']) ? trim((string)$_GET['type']) : '',
            'availability' => isset($_GET['availability']) ? trim((string)$_GET['availability']) : '',
            'min_price' => $_GET['min_price'] ?? '',
            'max_price' => $_GET['max_price'] ?? '',
            'sort' => isset($_GET['sort']) ? trim((string)$_GET['sort']) : 'newest',
            'page' => $_GET['page'] ?? 1,
            'limit' => $_GET['limit'] ?? 12,
            'ids' => $idsRaw !== '' ? explode(',', $idsRaw) : null,
        ]);

        sendJson([
            'ok' => true,
            'products' => $result['items'],
            'pagination' => $result['pagination'],
            'facets' => getAvailableFacets($pdo),
        ]);
    }

    // 5. Product Detail
    if (preg_match('#^/products/([a-z0-9-]+)$#i', $route, $m)) {
        $slug = strtolower($m[1]);
        $extra = $previewMode ? '' : ' AND p.is_published = 1';
        $stmt = $pdo->prepare(baseProductSelect() . " WHERE p.slug = ?{$extra} LIMIT 1");
        $stmt->execute([$slug]);
        $row = $stmt->fetch();
        if (!$row) {
            sendError('Product not found.', 404);
        }

        $product = formatProductRow($row);
        $pid = $product['id'];

        $imgStmt = $pdo->prepare("
            SELECT id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order
            FROM product_images
            WHERE product_id = ?
            ORDER BY is_primary DESC, sort_order ASC, id ASC
        ");
        $imgStmt->execute([$pid]);
        $images = array_map(static function (array $img): array {
            $img['id'] = (int)$img['id'];
            $img['is_primary'] = (bool)$img['is_primary'];
            $img['sort_order'] = (int)$img['sort_order'];
            return $img;
        }, $imgStmt->fetchAll());

        $attrStmt = $pdo->prepare("SELECT id, attribute_name, attribute_value FROM product_attributes WHERE product_id = ? ORDER BY sort_order ASC, id ASC");
        $attrStmt->execute([$pid]);
        $attributes = $attrStmt->fetchAll();

        $varStmt = $pdo->prepare("SELECT id, variant_group, variant_label, is_available, price_override FROM product_variants WHERE product_id = ? ORDER BY variant_group ASC, sort_order ASC, id ASC");
        $varStmt->execute([$pid]);
        $variants = array_map(static function (array $v): array {
            $v['id'] = (int)$v['id'];
            $v['is_available'] = (bool)$v['is_available'];
            $v['price_override'] = $v['price_override'] !== null ? (float)$v['price_override'] : null;
            return $v;
        }, $varStmt->fetchAll());

        $relStmt = $pdo->prepare(
            baseProductSelect() . "
            WHERE p.is_published = 1 AND p.id <> ?
              AND (p.club_id = ? OR p.category_id = ?)
            ORDER BY (p.club_id = ?) DESC, p.created_at DESC
            LIMIT 4
        ");
        $clubId = $row['club_id'] ? (int)$row['club_id'] : -1;
        $catId = (int)$row['category_id'];
        $relStmt->execute([$pid, $clubId, $catId, $clubId]);
        $related = array_map('formatProductRow', $relStmt->fetchAll());

        $settings = getLegacySiteSettings($pdo);

        $sizeChart = null;
        $scId = $row['size_chart_id'] ?? $row['brand_size_chart_id'] ?? $row['category_size_chart_id'] ?? null;
        if ($scId) {
            $scStmt = $pdo->prepare("SELECT id, name, slug, unit, columns_json, rows_json, notes FROM size_charts WHERE id = ? AND is_active = 1 LIMIT 1");
            $scStmt->execute([(int)$scId]);
            $scRow = $scStmt->fetch();
        } else {
            $scRow = $pdo->query("SELECT id, name, slug, unit, columns_json, rows_json, notes FROM size_charts WHERE is_active = 1 AND is_default = 1 LIMIT 1")->fetch();
        }
        if ($scRow) {
            $sizeChart = [
                'id' => (int)$scRow['id'],
                'name' => $scRow['name'],
                'slug' => $scRow['slug'],
                'unit' => $scRow['unit'] ?: 'cm',
                'columns' => json_decode((string)$scRow['columns_json'], true) ?: [],
                'rows' => json_decode((string)$scRow['rows_json'], true) ?: [],
                'notes' => $scRow['notes'],
            ];
        }

        $product['images'] = $images;
        $product['attributes'] = $attributes;
        $product['variants'] = $variants;
        $product['size_chart'] = $sizeChart;

        sendJson([
            'ok' => true,
            'product' => $product,
            'related_products' => $related,
            'default_whatsapp' => $settings['contact_whatsapp'] ?? '',
        ]);
    }

    // 5b. Size charts
    if ($route === '/size-charts') {
        $rows = $pdo->query("SELECT id, name, slug, unit, columns_json, rows_json, notes, is_default FROM size_charts WHERE is_active = 1 ORDER BY is_default DESC, id ASC")->fetchAll();
        $charts = array_map(static fn(array $sc): array => [
            'id' => (int)$sc['id'],
            'name' => $sc['name'],
            'slug' => $sc['slug'],
            'unit' => $sc['unit'] ?: 'cm',
            'columns' => json_decode((string)$sc['columns_json'], true) ?: [],
            'rows' => json_decode((string)$sc['rows_json'], true) ?: [],
            'notes' => $sc['notes'],
            'is_default' => (bool)$sc['is_default'],
        ], $rows);
        sendJson(['ok' => true, 'size_charts' => $charts]);
    }

    // 6. Categories list
    if ($route === '/categories') {
        $rows = $pdo->query("
            SELECT c.*, COUNT(p.id) AS product_count
            FROM categories c
            LEFT JOIN products p ON p.category_id = c.id AND p.is_published = 1
            WHERE c.is_active = 1
            GROUP BY c.id
            ORDER BY c.sort_order ASC, c.name ASC
        ")->fetchAll();
        $categories = array_map(static function (array $r): array {
            $r['id'] = (int)$r['id'];
            $r['product_count'] = (int)$r['product_count'];
            return $r;
        }, $rows);
        sendJson(['ok' => true, 'categories' => $categories]);
    }

    // 7. Category Detail
    if (preg_match('#^/categories/([a-z0-9-]+)$#i', $route, $m)) {
        $slug = strtolower($m[1]);
        $stmt = $pdo->prepare("
            SELECT c.*, COUNT(p.id) AS product_count
            FROM categories c
            LEFT JOIN products p ON p.category_id = c.id AND p.is_published = 1
            WHERE c.slug = ? AND c.is_active = 1
            GROUP BY c.id
            LIMIT 1
        ");
        $stmt->execute([$slug]);
        $category = $stmt->fetch();
        if (!$category) {
            sendError('Category not found.', 404);
        }
        $category['id'] = (int)$category['id'];
        $category['product_count'] = (int)$category['product_count'];

        $result = queryProducts($pdo, [
            'q' => isset($_GET['q']) ? trim((string)$_GET['q']) : '',
            'entity_type' => isset($_GET['entity_type']) ? trim((string)$_GET['entity_type']) : '',
            'category' => $slug,
            'brand' => isset($_GET['brand']) ? trim((string)$_GET['brand']) : '',
            'club' => isset($_GET['club']) ? trim((string)$_GET['club']) : '',
            'season' => isset($_GET['season']) ? trim((string)$_GET['season']) : '',
            'type' => isset($_GET['type']) ? trim((string)$_GET['type']) : '',
            'availability' => isset($_GET['availability']) ? trim((string)$_GET['availability']) : '',
            'min_price' => $_GET['min_price'] ?? '',
            'max_price' => $_GET['max_price'] ?? '',
            'sort' => isset($_GET['sort']) ? trim((string)$_GET['sort']) : 'newest',
            'page' => $_GET['page'] ?? 1,
            'limit' => $_GET['limit'] ?? 12,
        ]);

        sendJson([
            'ok' => true,
            'category' => $category,
            'products' => $result['items'],
            'pagination' => $result['pagination'],
            'facets' => getAvailableFacets($pdo, ['c.slug = ?'], [$slug]),
        ]);
    }

    // 8. Brands list
    if ($route === '/brands') {
        $rows = $pdo->query("
            SELECT b.*, COUNT(p.id) AS product_count
            FROM brands b
            LEFT JOIN products p ON p.brand_id = b.id AND p.is_published = 1
            WHERE b.is_active = 1
            GROUP BY b.id
            ORDER BY b.sort_order ASC, b.name ASC
        ")->fetchAll();
        $brands = array_map(static function (array $r): array {
            $r['id'] = (int)$r['id'];
            $r['product_count'] = (int)$r['product_count'];
            return $r;
        }, $rows);
        sendJson(['ok' => true, 'brands' => $brands]);
    }

    // 9. Brand Detail
    if (preg_match('#^/brands/([a-z0-9-]+)$#i', $route, $m)) {
        $slug = strtolower($m[1]);
        $stmt = $pdo->prepare("
            SELECT b.*, COUNT(p.id) AS product_count
            FROM brands b
            LEFT JOIN products p ON p.brand_id = b.id AND p.is_published = 1
            WHERE b.slug = ? AND b.is_active = 1
            GROUP BY b.id
            LIMIT 1
        ");
        $stmt->execute([$slug]);
        $brand = $stmt->fetch();
        if (!$brand) {
            sendError('Brand not found.', 404);
        }
        $brand['id'] = (int)$brand['id'];
        $brand['product_count'] = (int)$brand['product_count'];

        $result = queryProducts($pdo, [
            'q' => isset($_GET['q']) ? trim((string)$_GET['q']) : '',
            'entity_type' => isset($_GET['entity_type']) ? trim((string)$_GET['entity_type']) : '',
            'brand' => $slug,
            'category' => isset($_GET['category']) ? trim((string)$_GET['category']) : '',
            'club' => isset($_GET['club']) ? trim((string)$_GET['club']) : '',
            'season' => isset($_GET['season']) ? trim((string)$_GET['season']) : '',
            'type' => isset($_GET['type']) ? trim((string)$_GET['type']) : '',
            'availability' => isset($_GET['availability']) ? trim((string)$_GET['availability']) : '',
            'min_price' => $_GET['min_price'] ?? '',
            'max_price' => $_GET['max_price'] ?? '',
            'sort' => isset($_GET['sort']) ? trim((string)$_GET['sort']) : 'newest',
            'page' => $_GET['page'] ?? 1,
            'limit' => $_GET['limit'] ?? 12,
        ]);

        sendJson([
            'ok' => true,
            'brand' => $brand,
            'products' => $result['items'],
            'pagination' => $result['pagination'],
            'facets' => getAvailableFacets($pdo, ['b.slug = ?'], [$slug]),
        ]);
    }

    // 10. Clubs list
    if ($route === '/clubs') {
        $where = ['cl.is_active = 1'];
        $params = [];
        if (!empty($_GET['type']) && in_array($_GET['type'], ['club', 'national_team'], true)) {
            $where[] = 'cl.entity_type = ?';
            $params[] = $_GET['type'];
        }
        if (!empty($_GET['league'])) {
            $where[] = 'cl.league = ?';
            $params[] = trim((string)$_GET['league']);
        }
        if (!empty($_GET['q'])) {
            $q = '%' . trim((string)$_GET['q']) . '%';
            $where[] = '(cl.name LIKE ? OR cl.short_name LIKE ? OR cl.country LIKE ? OR cl.league LIKE ?)';
            array_push($params, $q, $q, $q, $q);
        }
        $sql = "
            SELECT cl.*, COUNT(p.id) AS product_count
            FROM clubs cl
            LEFT JOIN products p ON p.club_id = cl.id AND p.is_published = 1
            WHERE " . implode(' AND ', $where) . "
            GROUP BY cl.id
            ORDER BY cl.entity_type ASC, cl.sort_order ASC, cl.name ASC
        ";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $clubs = array_map(static function (array $r): array {
            $r['id'] = (int)$r['id'];
            $r['product_count'] = (int)$r['product_count'];
            $r['is_featured'] = (bool)$r['is_featured'];
            return $r;
        }, $stmt->fetchAll());
        sendJson(['ok' => true, 'clubs' => $clubs]);
    }

    // 11. Club Detail
    if (preg_match('#^/clubs/([a-z0-9-]+)$#i', $route, $m)) {
        $slug = strtolower($m[1]);
        $stmt = $pdo->prepare("
            SELECT cl.*, COUNT(p.id) AS product_count
            FROM clubs cl
            LEFT JOIN products p ON p.club_id = cl.id AND p.is_published = 1
            WHERE cl.slug = ? AND cl.is_active = 1
            GROUP BY cl.id
            LIMIT 1
        ");
        $stmt->execute([$slug]);
        $club = $stmt->fetch();
        if (!$club) {
            sendError('Club not found.', 404);
        }
        $club['id'] = (int)$club['id'];
        $club['product_count'] = (int)$club['product_count'];
        $club['is_featured'] = (bool)$club['is_featured'];

        $result = queryProducts($pdo, [
            'q' => isset($_GET['q']) ? trim((string)$_GET['q']) : '',
            'club' => $slug,
            'category' => isset($_GET['category']) ? trim((string)$_GET['category']) : '',
            'season' => isset($_GET['season']) ? trim((string)$_GET['season']) : '',
            'type' => isset($_GET['type']) ? trim((string)$_GET['type']) : '',
            'brand' => isset($_GET['brand']) ? trim((string)$_GET['brand']) : '',
            'availability' => isset($_GET['availability']) ? trim((string)$_GET['availability']) : '',
            'min_price' => $_GET['min_price'] ?? '',
            'max_price' => $_GET['max_price'] ?? '',
            'sort' => isset($_GET['sort']) ? trim((string)$_GET['sort']) : 'newest',
            'page' => $_GET['page'] ?? 1,
            'limit' => $_GET['limit'] ?? 12,
        ]);

        sendJson([
            'ok' => true,
            'club' => $club,
            'products' => $result['items'],
            'pagination' => $result['pagination'],
            'facets' => getAvailableFacets($pdo, ['cl.slug = ?'], [$slug]),
        ]);
    }

    // 12. Collections list
    if ($route === '/collections') {
        $rows = $pdo->query("SELECT * FROM collections WHERE is_active = 1 ORDER BY sort_order ASC, name ASC")->fetchAll();
        $collections = array_map(static function (array $col) use ($pdo): array {
            $col['id'] = (int)$col['id'];
            $col['product_count'] = getCollectionProductCount($pdo, $col);
            return $col;
        }, $rows);
        sendJson(['ok' => true, 'collections' => $collections]);
    }

    // 13. Collection Detail
    if (preg_match('#^/collections/([a-z0-9-]+)$#i', $route, $m)) {
        $slug = strtolower($m[1]);
        $stmt = $pdo->prepare("SELECT * FROM collections WHERE slug = ? AND is_active = 1 LIMIT 1");
        $stmt->execute([$slug]);
        $collection = $stmt->fetch();
        if (!$collection) {
            sendError('Collection not found.', 404);
        }
        $collection['id'] = (int)$collection['id'];
        $collection['product_count'] = getCollectionProductCount($pdo, $collection);

        $filters = [
            'q' => isset($_GET['q']) ? trim((string)$_GET['q']) : '',
            'entity_type' => isset($_GET['entity_type']) ? trim((string)$_GET['entity_type']) : '',
            'category' => isset($_GET['category']) ? trim((string)$_GET['category']) : '',
            'season' => isset($_GET['season']) ? trim((string)$_GET['season']) : '',
            'type' => isset($_GET['type']) ? trim((string)$_GET['type']) : '',
            'brand' => isset($_GET['brand']) ? trim((string)$_GET['brand']) : '',
            'club' => isset($_GET['club']) ? trim((string)$_GET['club']) : '',
            'availability' => isset($_GET['availability']) ? trim((string)$_GET['availability']) : '',
            'min_price' => $_GET['min_price'] ?? '',
            'max_price' => $_GET['max_price'] ?? '',
            'sort' => isset($_GET['sort']) ? trim((string)$_GET['sort']) : 'newest',
            'page' => $_GET['page'] ?? 1,
            'limit' => $_GET['limit'] ?? 12,
        ];

        $scopeWhere = [];
        $scopeParams = [];
        if ($collection['filter_type'] === 'product_type' && $collection['filter_value']) {
            $filters['type'] = $collection['filter_value'];
            $scopeWhere[] = 'p.product_type = ?';
            $scopeParams[] = $collection['filter_value'];
        } elseif ($collection['filter_type'] === 'entity_type' && $collection['filter_value']) {
            $filters['entity_type'] = $collection['filter_value'];
            $scopeWhere[] = 'cl.entity_type = ?';
            $scopeParams[] = $collection['filter_value'];
        } elseif ($collection['filter_type'] === 'category' && $collection['filter_value']) {
            $filters['category'] = $collection['filter_value'];
            $scopeWhere[] = 'c.slug = ?';
            $scopeParams[] = $collection['filter_value'];
        } else {
            $filters['collection_id'] = $collection['id'];
        }

        $result = queryProducts($pdo, $filters);

        sendJson([
            'ok' => true,
            'collection' => $collection,
            'products' => $result['items'],
            'pagination' => $result['pagination'],
            'facets' => getAvailableFacets($pdo, $scopeWhere, $scopeParams),
        ]);
    }

    // 14. Search
    if ($route === '/search') {
        $q = isset($_GET['q']) ? trim((string)$_GET['q']) : '';
        if ($q === '') {
            $suggestedClubs = $pdo->query("SELECT cl.id, cl.name, cl.short_name, cl.slug, cl.logo_url, cl.entity_type, cl.league FROM clubs cl WHERE cl.is_active = 1 AND cl.is_featured = 1 ORDER BY cl.entity_type ASC, cl.sort_order ASC LIMIT 8")->fetchAll();
            $suggestedCategories = $pdo->query("SELECT id, name, slug FROM categories WHERE is_active = 1 ORDER BY sort_order ASC LIMIT 6")->fetchAll();
            sendJson([
                'ok' => true,
                'query' => '',
                'products' => [],
                'clubs' => $suggestedClubs,
                'categories' => [],
                'brands' => [],
                'suggestions' => ['clubs' => $suggestedClubs, 'categories' => $suggestedCategories],
            ]);
        }

        $like = '%' . $q . '%';
        $prodResult = queryProducts($pdo, ['q' => $q, 'limit' => 24]);

        $clubStmt = $pdo->prepare("SELECT cl.*, COUNT(p.id) AS product_count FROM clubs cl LEFT JOIN products p ON p.club_id = cl.id AND p.is_published = 1 WHERE cl.is_active = 1 AND (cl.name LIKE ? OR cl.short_name LIKE ? OR cl.league LIKE ? OR cl.country LIKE ?) GROUP BY cl.id ORDER BY cl.sort_order ASC LIMIT 12");
        $clubStmt->execute([$like, $like, $like, $like]);
        $clubs = array_map(static function (array $r): array {
            $r['id'] = (int)$r['id'];
            $r['product_count'] = (int)$r['product_count'];
            return $r;
        }, $clubStmt->fetchAll());

        $catStmt = $pdo->prepare("SELECT c.*, COUNT(p.id) AS product_count FROM categories c LEFT JOIN products p ON p.category_id = c.id AND p.is_published = 1 WHERE c.is_active = 1 AND (c.name LIKE ? OR c.description LIKE ?) GROUP BY c.id ORDER BY c.sort_order ASC LIMIT 8");
        $catStmt->execute([$like, $like]);
        $categories = array_map(static function (array $r): array {
            $r['id'] = (int)$r['id'];
            $r['product_count'] = (int)$r['product_count'];
            return $r;
        }, $catStmt->fetchAll());

        $brandStmt = $pdo->prepare("SELECT b.*, COUNT(p.id) AS product_count FROM brands b LEFT JOIN products p ON p.brand_id = b.id AND p.is_published = 1 WHERE b.is_active = 1 AND (b.name LIKE ? OR b.description LIKE ? OR b.country LIKE ?) GROUP BY b.id ORDER BY b.sort_order ASC LIMIT 8");
        $brandStmt->execute([$like, $like, $like]);
        $brands = array_map(static function (array $r): array {
            $r['id'] = (int)$r['id'];
            $r['product_count'] = (int)$r['product_count'];
            return $r;
        }, $brandStmt->fetchAll());

        $suggestedClubs = $pdo->query("SELECT id, name, short_name, slug, logo_url, entity_type FROM clubs WHERE is_active = 1 AND entity_type = 'club' ORDER BY sort_order ASC LIMIT 6")->fetchAll();
        $suggestedCategories = $pdo->query("SELECT id, name, slug FROM categories WHERE is_active = 1 ORDER BY sort_order ASC LIMIT 4")->fetchAll();

        sendJson([
            'ok' => true,
            'query' => $q,
            'products' => $prodResult['items'],
            'clubs' => $clubs,
            'categories' => $categories,
            'brands' => $brands,
            'suggestions' => ['clubs' => $suggestedClubs, 'categories' => $suggestedCategories],
        ]);
    }

    sendError('Route not found.', 404);
}
