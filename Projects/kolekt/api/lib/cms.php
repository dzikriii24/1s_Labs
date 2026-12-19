<?php
declare(strict_types=1);

const KOLEKT_CMS_KEYS = [
    'identity',
    'theme',
    'navbar',
    'banner_settings',
    'homepage_sections',
    'product_card_settings',
    'catalog_settings',
    'product_detail_settings',
    'footer',
    'contact_settings',
    'seo',
    'features',
];

function cmsCacheDir(): string
{
    return dirname(__DIR__) . '/storage/cache';
}

function cmsCacheFile(string $name): string
{
    return cmsCacheDir() . '/' . $name . '.json';
}

function invalidateCmsCache(): void
{
    $dir = cmsCacheDir();
    if (!is_dir($dir)) {
        return;
    }
    foreach (glob($dir . '/*.json') ?: [] as $file) {
        @unlink($file);
    }
}

function readCmsCache(string $name, int $maxAgeSeconds = 300): ?array
{
    $file = cmsCacheFile($name);
    if (!is_file($file)) {
        return null;
    }
    if ((time() - (int)filemtime($file)) > $maxAgeSeconds) {
        return null;
    }
    $raw = @file_get_contents($file);
    if ($raw === false) {
        return null;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : null;
}

function writeCmsCache(string $name, array $payload): void
{
    $dir = cmsCacheDir();
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    $file = cmsCacheFile($name);
    $tmp = $file . '.' . bin2hex(random_bytes(3)) . '.tmp';
    if (@file_put_contents($tmp, json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) !== false) {
        @rename($tmp, $file);
        @chmod($file, 0644);
    }
}

function getAllCmsConfig(PDO $pdo, bool $includeDraft = false): array
{
    $stmt = $pdo->query('SELECT config_key, published_json, draft_json, updated_at, published_at FROM cms_config');
    $out = [];
    foreach ($stmt->fetchAll() as $row) {
        $key = (string)$row['config_key'];
        $published = json_decode((string)$row['published_json'], true);
        $draft = $row['draft_json'] !== null ? json_decode((string)$row['draft_json'], true) : null;
        if ($includeDraft && $draft !== null) {
            $out[$key] = $draft;
        } else {
            $out[$key] = $published;
        }
    }
    return $out;
}

function getLegacySiteSettings(PDO $pdo): array
{
    $stmt = $pdo->query('SELECT setting_key, setting_value FROM site_settings');
    $settings = [];
    foreach ($stmt->fetchAll() as $row) {
        $settings[$row['setting_key']] = $row['setting_value'];
    }
    return $settings;
}

/**
 * Keeps legacy site_settings table synchronized when identity or contact_settings is published.
 */
function syncSiteSettingsFromCms(PDO $pdo, string $configKey, array $data): void
{
    $pairs = [];
    if ($configKey === 'identity') {
        if (isset($data['site_name'])) $pairs['platform_name'] = (string)$data['site_name'];
        if (isset($data['site_tagline'])) $pairs['platform_tagline'] = (string)$data['site_tagline'];
        if (isset($data['powered_by_text'])) $pairs['platform_developer'] = (string)$data['powered_by_text'];
    } elseif ($configKey === 'contact_settings') {
        if (array_key_exists('email', $data)) $pairs['contact_email'] = (string)$data['email'];
        if (array_key_exists('whatsapp_number', $data)) $pairs['contact_whatsapp'] = (string)$data['whatsapp_number'];
        if (array_key_exists('instagram_url', $data)) $pairs['contact_instagram'] = (string)$data['instagram_url'];
        if (array_key_exists('website_url', $data)) $pairs['contact_website'] = (string)$data['website_url'];
        if (array_key_exists('store_name', $data)) $pairs['store_name'] = (string)$data['store_name'];
        if (array_key_exists('store_address', $data)) {
            $pairs['store_address'] = (string)$data['store_address'];
            $pairs['contact_location'] = (string)$data['store_address'];
        }
        if (array_key_exists('store_hours', $data)) $pairs['store_hours'] = (string)$data['store_hours'];
        if (array_key_exists('store_appointment_note', $data)) $pairs['store_appointment_note'] = (string)$data['store_appointment_note'];
        if (array_key_exists('store_map_query', $data)) $pairs['store_map_query'] = (string)$data['store_map_query'];
    }

    if (empty($pairs)) {
        return;
    }

    $stmt = $pdo->prepare('
        INSERT INTO site_settings (setting_key, setting_value)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)
    ');
    foreach ($pairs as $k => $v) {
        $stmt->execute([$k, $v]);
    }
}

function getActiveNavigationItems(PDO $pdo, string $location = 'navbar'): array
{
    $stmt = $pdo->prepare('
        SELECT id, location, parent_id, column_group, label, url, target_type, is_external, open_new_tab, icon, dropdown_type, sort_order, is_active
        FROM navigation_items
        WHERE location = ? AND is_active = 1
        ORDER BY sort_order ASC, id ASC
    ');
    $stmt->execute([$location]);
    $rows = $stmt->fetchAll();

    $items = [];
    $byId = [];
    foreach ($rows as $r) {
        $item = [
            'id' => (int)$r['id'],
            'parent_id' => $r['parent_id'] !== null ? (int)$r['parent_id'] : null,
            'column_group' => $r['column_group'],
            'label' => $r['label'],
            'url' => $r['url'],
            'target_type' => $r['target_type'],
            'is_external' => (bool)$r['is_external'],
            'open_new_tab' => (bool)$r['open_new_tab'],
            'icon' => $r['icon'],
            'dropdown_type' => $r['dropdown_type'],
            'sort_order' => (int)$r['sort_order'],
            'children' => [],
        ];
        $byId[$item['id']] = $item;
    }

    foreach ($byId as $id => &$item) {
        if ($item['parent_id'] !== null && isset($byId[$item['parent_id']])) {
            $byId[$item['parent_id']]['children'][] = &$item;
        } else {
            $items[] = &$item;
        }
    }
    unset($item);

    return $items;
}

function getActiveHeroBanners(PDO $pdo): array
{
    $stmt = $pdo->query("
        SELECT id, eyebrow, headline, description, image_url, mobile_image_url, link_url, cta_label,
               show_overlay, text_align, overlay_opacity, banner_height, image_position, sort_order, start_date, end_date
        FROM hero_banners
        WHERE is_active = 1
          AND (start_date IS NULL OR start_date <= NOW())
          AND (end_date IS NULL OR end_date >= NOW())
        ORDER BY sort_order ASC, id ASC
    ");
    $rows = $stmt->fetchAll();
    return array_map(static function (array $b): array {
        return [
            'id' => (int)$b['id'],
            'eyebrow' => $b['eyebrow'],
            'headline' => $b['headline'],
            'description' => $b['description'],
            'image_url' => $b['image_url'],
            'mobile_image_url' => $b['mobile_image_url'],
            'link_url' => $b['link_url'],
            'cta_label' => $b['cta_label'],
            'show_overlay' => (bool)$b['show_overlay'],
            'text_align' => $b['text_align'] ?: 'left',
            'overlay_opacity' => (int)($b['overlay_opacity'] ?? 75),
            'banner_height' => $b['banner_height'] ?: '540px',
            'image_position' => $b['image_position'] ?: 'center 45%',
            'sort_order' => (int)$b['sort_order'],
        ];
    }, $rows);
}

function getBootstrapPayload(PDO $pdo, bool $previewDraft = false): array
{
    if (!$previewDraft) {
        $cached = readCmsCache('bootstrap', 300);
        if ($cached !== null) {
            return $cached;
        }
    }

    $config = getAllCmsConfig($pdo, $previewDraft);
    $legacySettings = getLegacySiteSettings($pdo);
    $navbarItems = getActiveNavigationItems($pdo, 'navbar');

    $pagesStmt = $pdo->query("
        SELECT id, title, slug, nav_label, description, cover_image_url, layout_settings_json,
               seo_title, seo_description, og_image_url, status, is_system, is_active, sort_order
        FROM pages
        WHERE is_active = 1
        ORDER BY sort_order ASC, id ASC
    ");
    $pages = [];
    foreach ($pagesStmt->fetchAll() as $p) {
        if (!$previewDraft && $p['status'] !== 'published') {
            continue;
        }
        $pages[$p['slug']] = [
            'id' => (int)$p['id'],
            'title' => $p['title'],
            'slug' => $p['slug'],
            'nav_label' => $p['nav_label'],
            'description' => $p['description'],
            'cover_image_url' => $p['cover_image_url'],
            'layout_settings' => $p['layout_settings_json'] ? (json_decode((string)$p['layout_settings_json'], true) ?: []) : [],
            'seo_title' => $p['seo_title'],
            'seo_description' => $p['seo_description'],
            'og_image_url' => $p['og_image_url'],
            'status' => $p['status'],
            'is_system' => (bool)$p['is_system'],
            'is_active' => (bool)$p['is_active'],
        ];
    }

    $attrDefs = $pdo->query("
        SELECT id, name, attr_key, description, data_type, unit, is_filterable, is_searchable, show_on_detail, show_on_card, sort_order
        FROM attribute_definitions
        WHERE is_active = 1
        ORDER BY sort_order ASC, id ASC
    ")->fetchAll();
    $attributesSchema = array_map(static fn(array $a): array => [
        'id' => (int)$a['id'],
        'name' => $a['name'],
        'attr_key' => $a['attr_key'],
        'description' => $a['description'],
        'data_type' => $a['data_type'],
        'unit' => $a['unit'],
        'is_filterable' => (bool)$a['is_filterable'],
        'is_searchable' => (bool)$a['is_searchable'],
        'show_on_detail' => (bool)$a['show_on_detail'],
        'show_on_card' => (bool)$a['show_on_card'],
    ], $attrDefs);

    $payload = [
        'ok' => true,
        'preview_mode' => $previewDraft,
        'settings' => $legacySettings,
        'cms' => $config,
        'navbar_items' => $navbarItems,
        'pages' => $pages,
        'attributes_schema' => $attributesSchema,
        'timestamp' => gmdate('c'),
    ];

    if (!$previewDraft) {
        writeCmsCache('bootstrap', $payload);
    }

    return $payload;
}

/**
 * Finds all references to a media URL across catalog and CMS tables.
 */
function findMediaUsage(PDO $pdo, string $url): array
{
    $usages = [];
    $checks = [
        ['table' => 'product_images', 'col' => 'image_url', 'label' => 'Product Images', 'sql' => 'SELECT COUNT(*) FROM product_images WHERE image_url = ?'],
        ['table' => 'product_variants', 'col' => 'image_url', 'label' => 'Product Variants', 'sql' => 'SELECT COUNT(*) FROM product_variants WHERE image_url = ?'],
        ['table' => 'hero_banners', 'col' => 'image_url', 'label' => 'Hero Banners', 'sql' => 'SELECT COUNT(*) FROM hero_banners WHERE image_url = ? OR mobile_image_url = ?'],
        ['table' => 'categories', 'col' => 'image_url', 'label' => 'Categories', 'sql' => 'SELECT COUNT(*) FROM categories WHERE image_url = ?'],
        ['table' => 'brands', 'col' => 'logo/cover', 'label' => 'Brands', 'sql' => 'SELECT COUNT(*) FROM brands WHERE logo_url = ? OR cover_image_url = ?'],
        ['table' => 'clubs', 'col' => 'logo/cover', 'label' => 'Clubs & Teams', 'sql' => 'SELECT COUNT(*) FROM clubs WHERE logo_url = ? OR cover_image_url = ?'],
        ['table' => 'collections', 'col' => 'logo/image', 'label' => 'Collections', 'sql' => 'SELECT COUNT(*) FROM collections WHERE image_url = ? OR logo_url = ?'],
        ['table' => 'pages', 'col' => 'cover_image_url', 'label' => 'Pages', 'sql' => 'SELECT COUNT(*) FROM pages WHERE cover_image_url = ? OR og_image_url = ?'],
    ];

    foreach ($checks as $chk) {
        $stmt = $pdo->prepare($chk['sql']);
        $placeholders = substr_count($chk['sql'], '?');
        $stmt->execute(array_fill(0, $placeholders, $url));
        $cnt = (int)$stmt->fetchColumn();
        if ($cnt > 0) {
            $usages[] = ['resource' => $chk['label'], 'table' => $chk['table'], 'count' => $cnt];
        }
    }

    // Check CMS config (identity logos, SEO og_image, homepage sections)
    $cmsStmt = $pdo->prepare('SELECT config_key FROM cms_config WHERE published_json LIKE ? OR draft_json LIKE ?');
    $like = '%' . $url . '%';
    $cmsStmt->execute([$like, $like]);
    foreach ($cmsStmt->fetchAll(PDO::FETCH_COLUMN) as $cfgKey) {
        $usages[] = ['resource' => 'CMS Config: ' . $cfgKey, 'table' => 'cms_config', 'count' => 1];
    }

    return $usages;
}
