-- ============================================================================
-- KOLEKT — Phase 2: Admin Dashboard & Fully Configurable CMS Migration
-- Safe, idempotent, preserves all existing catalog tables & data.
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- 1. Admin Auth, Sessions, Rate Limiting & Activity Logs
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin', 'administrator', 'content_editor', 'catalog_manager') NOT NULL DEFAULT 'administrator',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admin_users_email (email),
  KEY idx_admin_users_role_active (role, is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_sessions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  csrf_token CHAR(64) NOT NULL,
  ip_address VARCHAR(64) NULL,
  user_agent VARCHAR(255) NULL,
  expires_at DATETIME NOT NULL,
  last_used_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admin_sessions_token (token_hash),
  KEY idx_admin_sessions_user (user_id),
  KEY idx_admin_sessions_expires (expires_at),
  CONSTRAINT fk_admin_sessions_user FOREIGN KEY (user_id) REFERENCES admin_users(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS login_attempts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ip_address VARCHAR(64) NOT NULL,
  email VARCHAR(190) NOT NULL,
  success TINYINT(1) NOT NULL DEFAULT 0,
  attempted_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  KEY idx_login_attempts_ip_time (ip_address, attempted_at),
  KEY idx_login_attempts_email_time (email, attempted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS activity_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  admin_user_id INT UNSIGNED NULL,
  admin_email VARCHAR(190) NULL,
  admin_name VARCHAR(120) NULL,
  action VARCHAR(80) NOT NULL,
  resource_type VARCHAR(60) NOT NULL,
  resource_id VARCHAR(80) NULL,
  summary VARCHAR(500) NOT NULL,
  ip_address VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_activity_logs_created (created_at),
  KEY idx_activity_logs_action (action),
  KEY idx_activity_logs_resource (resource_type, resource_id),
  KEY idx_activity_logs_user (admin_user_id),
  CONSTRAINT fk_activity_logs_user FOREIGN KEY (admin_user_id) REFERENCES admin_users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Centralized CMS Configuration & Revision History
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cms_config (
  config_key VARCHAR(100) NOT NULL,
  published_json LONGTEXT NOT NULL,
  draft_json LONGTEXT NULL,
  updated_by INT UNSIGNED NULL,
  published_at TIMESTAMP NULL DEFAULT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (config_key),
  CONSTRAINT fk_cms_config_user FOREIGN KEY (updated_by) REFERENCES admin_users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cms_revisions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  config_key VARCHAR(100) NOT NULL,
  snapshot_json LONGTEXT NOT NULL,
  action ENUM('publish', 'restore', 'seed') NOT NULL DEFAULT 'publish',
  note VARCHAR(255) NULL,
  created_by INT UNSIGNED NULL,
  created_by_email VARCHAR(190) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_cms_revisions_key_time (config_key, created_at),
  CONSTRAINT fk_cms_revisions_user FOREIGN KEY (created_by) REFERENCES admin_users(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Navigation Items (Navbar & Footer)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS navigation_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  location ENUM('navbar', 'footer') NOT NULL DEFAULT 'navbar',
  parent_id INT UNSIGNED NULL,
  column_group VARCHAR(80) NULL,
  label VARCHAR(120) NOT NULL,
  url VARCHAR(500) NOT NULL,
  target_type VARCHAR(40) NOT NULL DEFAULT 'custom',
  is_external TINYINT(1) NOT NULL DEFAULT 0,
  open_new_tab TINYINT(1) NOT NULL DEFAULT 0,
  icon VARCHAR(60) NULL,
  dropdown_type ENUM('none', 'custom', 'catalog_master', 'categories', 'collections', 'clubs', 'brands') NOT NULL DEFAULT 'none',
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_nav_location_sort (location, is_active, sort_order),
  KEY idx_nav_parent (parent_id),
  CONSTRAINT fk_nav_parent FOREIGN KEY (parent_id) REFERENCES navigation_items(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Public & Custom Pages
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(180) NOT NULL,
  slug VARCHAR(160) NOT NULL,
  nav_label VARCHAR(100) NULL,
  description TEXT NULL,
  content_html LONGTEXT NULL,
  cover_image_url VARCHAR(500) NULL,
  layout_settings_json LONGTEXT NULL,
  seo_title VARCHAR(200) NULL,
  seo_description VARCHAR(320) NULL,
  og_image_url VARCHAR(500) NULL,
  status ENUM('published', 'draft') NOT NULL DEFAULT 'published',
  is_system TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_pages_slug (slug),
  KEY idx_pages_active_status (is_active, status, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Centralized Media Library
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS media_assets (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  asset_key VARCHAR(191) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NULL,
  url VARCHAR(600) NOT NULL,
  mime_type VARCHAR(80) NOT NULL DEFAULT 'image/jpeg',
  file_size INT UNSIGNED NOT NULL DEFAULT 0,
  width INT UNSIGNED NULL,
  height INT UNSIGNED NULL,
  alt_text VARCHAR(255) NULL,
  source_url VARCHAR(600) NULL,
  source_platform VARCHAR(80) NULL,
  attribution VARCHAR(200) NULL,
  permission_status ENUM('official', 'licensed', 'creative_commons', 'authorized', 'pending', 'unverified') NOT NULL DEFAULT 'official',
  is_external TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_media_asset_key (asset_key),
  KEY idx_media_created (created_at),
  KEY idx_media_name (file_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Safe Column Extensions on Existing Tables (Idempotent)
-- ----------------------------------------------------------------------------
DROP PROCEDURE IF EXISTS kolekt_add_column_if_missing;
DELIMITER $$
CREATE PROCEDURE kolekt_add_column_if_missing(
  IN p_table VARCHAR(64),
  IN p_column VARCHAR(64),
  IN p_definition TEXT
)
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = p_table
      AND COLUMN_NAME = p_column
  ) THEN
    SET @sql = CONCAT('ALTER TABLE `', p_table, '` ADD COLUMN `', p_column, '` ', p_definition);
    PREPARE stmt FROM @sql;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END$$
DELIMITER ;

-- products extensions
CALL kolekt_add_column_if_missing('products', 'sku', 'VARCHAR(80) NULL AFTER `slug`');
CALL kolekt_add_column_if_missing('products', 'short_description', 'VARCHAR(400) NULL AFTER `color`');
CALL kolekt_add_column_if_missing('products', 'material', 'VARCHAR(160) NULL AFTER `color`');
CALL kolekt_add_column_if_missing('products', 'seo_title', 'VARCHAR(200) NULL AFTER `whatsapp_number`');
CALL kolekt_add_column_if_missing('products', 'seo_description', 'VARCHAR(320) NULL AFTER `seo_title`');
CALL kolekt_add_column_if_missing('products', 'status', "ENUM('published', 'draft', 'archived') NOT NULL DEFAULT 'published' AFTER `is_published`");

UPDATE products
SET status = IF(is_published = 1, 'published', 'draft')
WHERE status = 'published' AND is_published = 0;

-- categories extensions
CALL kolekt_add_column_if_missing('categories', 'parent_id', 'INT UNSIGNED NULL AFTER `id`');
CALL kolekt_add_column_if_missing('categories', 'is_featured', 'TINYINT(1) NOT NULL DEFAULT 1 AFTER `sort_order`');
CALL kolekt_add_column_if_missing('categories', 'seo_title', 'VARCHAR(200) NULL AFTER `is_active`');
CALL kolekt_add_column_if_missing('categories', 'seo_description', 'VARCHAR(320) NULL AFTER `seo_title`');

-- brands extensions
CALL kolekt_add_column_if_missing('brands', 'seo_title', 'VARCHAR(200) NULL AFTER `is_active`');
CALL kolekt_add_column_if_missing('brands', 'seo_description', 'VARCHAR(320) NULL AFTER `seo_title`');

-- clubs extensions
CALL kolekt_add_column_if_missing('clubs', 'seo_title', 'VARCHAR(200) NULL AFTER `is_active`');
CALL kolekt_add_column_if_missing('clubs', 'seo_description', 'VARCHAR(320) NULL AFTER `seo_title`');

-- hero_banners extensions
CALL kolekt_add_column_if_missing('hero_banners', 'mobile_image_url', 'VARCHAR(500) NULL AFTER `image_url`');
CALL kolekt_add_column_if_missing('hero_banners', 'cta_label', 'VARCHAR(80) NULL AFTER `link_url`');
CALL kolekt_add_column_if_missing('hero_banners', 'show_overlay', 'TINYINT(1) NOT NULL DEFAULT 1 AFTER `cta_label`');
CALL kolekt_add_column_if_missing('hero_banners', 'text_align', "ENUM('left', 'center', 'right') NOT NULL DEFAULT 'left' AFTER `show_overlay`");
CALL kolekt_add_column_if_missing('hero_banners', 'overlay_opacity', 'TINYINT UNSIGNED NOT NULL DEFAULT 75 AFTER `text_align`');
CALL kolekt_add_column_if_missing('hero_banners', 'banner_height', "VARCHAR(32) NOT NULL DEFAULT '540px' AFTER `overlay_opacity`");
CALL kolekt_add_column_if_missing('hero_banners', 'image_position', "VARCHAR(64) NOT NULL DEFAULT 'center 45%' AFTER `banner_height`");
CALL kolekt_add_column_if_missing('hero_banners', 'start_date', 'DATETIME NULL DEFAULT NULL AFTER `is_active`');
CALL kolekt_add_column_if_missing('hero_banners', 'end_date', 'DATETIME NULL DEFAULT NULL AFTER `start_date`');

DROP PROCEDURE IF EXISTS kolekt_add_column_if_missing;

-- ----------------------------------------------------------------------------
-- 7. Seed Default CMS Config (INSERT IGNORE — never overwrites customized state)
-- Matches the exact approved Phase 1 public website defaults.
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO cms_config (config_key, published_json, draft_json, published_at) VALUES
(
  'identity',
  JSON_OBJECT(
    'site_name', 'KOLEKT',
    'site_short_name', 'KOLEKT',
    'site_description', 'Explore football jerseys from iconic clubs and national teams, all in one minimalist digital product catalog. Powered by 1sLabs.',
    'site_tagline', 'A better way to showcase your products.',
    'logo_main', '/images/logo-kolekt.png',
    'logo_dark', '/images/logo-kolekt.png',
    'logo_light', '/images/logo-kolekt.png',
    'logo_mobile', '/images/logo-kolekt.png',
    'favicon_url', '/images/favicon.png',
    'og_image_url', '/images/hero-editorial.jpg',
    'copyright_text', 'KOLEKT. All rights reserved.',
    'powered_by_text', '1sLabs',
    'powered_by_url', 'https://1slabs.my.id'
  ),
  NULL,
  NOW()
),
(
  'theme',
  JSON_OBJECT(
    'preset', 'kolekt-default',
    'primary_color', '#171717',
    'secondary_color', '#525252',
    'accent_color', '#18181B',
    'bg_color', '#FFFFFF',
    'section_bg_color', '#F8F8F8',
    'card_bg_color', '#FFFFFF',
    'text_primary_color', '#171717',
    'text_secondary_color', '#737373',
    'border_color', '#EAEAEA',
    'navbar_bg_color', '#FFFFFF',
    'footer_bg_color', '#F8F8F8',
    'footer_text_color', '#737373',
    'button_bg_color', '#171717',
    'button_text_color', '#FFFFFF',
    'link_color', '#171717',
    'font_family', 'Inter',
    'heading_font_family', 'Inter',
    'body_font_size', '14px',
    'heading_size_scale', 1,
    'heading_weight', '700',
    'body_weight', '400',
    'line_height', '1.5',
    'max_width', '1280px',
    'section_spacing', '80px',
    'card_spacing', '24px',
    'card_radius', '12px',
    'button_radius', '8px',
    'image_radius', '12px',
    'navbar_height', '64px',
    'product_grid_columns', 4,
    'category_grid_columns', 4,
    'club_grid_columns', 7
  ),
  NULL,
  NOW()
),
(
  'navbar',
  JSON_OBJECT(
    'show_logo', TRUE,
    'show_site_name', FALSE,
    'sticky', TRUE,
    'show_search', TRUE,
    'search_placeholder', 'Search catalog...',
    'show_favorites', FALSE,
    'show_contact_button', FALSE,
    'show_mobile_menu', TRUE,
    'alignment', 'left',
    'bg_color', ''
  ),
  NULL,
  NOW()
),
(
  'banner_settings',
  JSON_OBJECT(
    'autoplay', TRUE,
    'interval_ms', 5000,
    'show_arrows', TRUE,
    'show_indicators', TRUE,
    'banner_height', '540px',
    'mobile_height', '300px'
  ),
  NULL,
  NOW()
),
(
  'homepage_sections',
  JSON_ARRAY(
    JSON_OBJECT(
      'id', 'hero-banner',
      'type', 'hero_banner',
      'name', 'Hero Banner',
      'enabled', TRUE,
      'show_heading', FALSE,
      'title', '',
      'subtitle', '',
      'description', '',
      'cta_label', '',
      'cta_url', '/products',
      'show_cta', FALSE,
      'source', 'banners',
      'layout', 'carousel',
      'item_limit', 5,
      'bg_style', 'default',
      'desktop_visible', TRUE,
      'mobile_visible', TRUE,
      'settings', JSON_OBJECT()
    ),
    JSON_OBJECT(
      'id', 'featured-jerseys',
      'type', 'featured_products',
      'name', 'Featured Jerseys',
      'enabled', TRUE,
      'show_heading', TRUE,
      'title', 'Featured Jerseys',
      'subtitle', 'Curated highlights from our verified football jersey catalog.',
      'description', '',
      'cta_label', 'View all products',
      'cta_url', '/products',
      'show_cta', TRUE,
      'source', 'featured',
      'layout', 'grid-4',
      'item_limit', 8,
      'bg_style', 'default',
      'desktop_visible', TRUE,
      'mobile_visible', TRUE,
      'settings', JSON_OBJECT()
    ),
    JSON_OBJECT(
      'id', 'explore-clubs',
      'type', 'club_grid',
      'name', 'Explore Your Favorite Clubs',
      'enabled', TRUE,
      'show_heading', TRUE,
      'title', 'Explore Your Favorite Clubs',
      'subtitle', 'Browse jersey archives by iconic international football clubs.',
      'description', '',
      'cta_label', 'All clubs',
      'cta_url', '/clubs?type=club',
      'show_cta', TRUE,
      'source', 'clubs',
      'layout', 'grid-7',
      'item_limit', 14,
      'bg_style', 'default',
      'desktop_visible', TRUE,
      'mobile_visible', TRUE,
      'settings', JSON_OBJECT('entity_type', 'club', 'compact', TRUE)
    ),
    JSON_OBJECT(
      'id', 'popular-collections',
      'type', 'collection_grid',
      'name', 'Popular Collections',
      'enabled', TRUE,
      'show_heading', TRUE,
      'title', 'Popular Collections',
      'subtitle', 'Discover jerseys organized by matchday role and archival era.',
      'description', '',
      'cta_label', 'All collections',
      'cta_url', '/collections',
      'show_cta', TRUE,
      'source', 'collections',
      'layout', 'grid-4',
      'item_limit', 4,
      'bg_style', 'default',
      'desktop_visible', TRUE,
      'mobile_visible', TRUE,
      'settings', JSON_OBJECT()
    ),
    JSON_OBJECT(
      'id', 'recent-jerseys',
      'type', 'latest_products',
      'name', 'Recently Added Jerseys',
      'enabled', TRUE,
      'show_heading', TRUE,
      'title', 'Recently Added Jerseys',
      'subtitle', 'The latest verified additions published to the KOLEKT catalog.',
      'description', '',
      'cta_label', 'See newest',
      'cta_url', '/products?sort=newest',
      'show_cta', TRUE,
      'source', 'recent',
      'layout', 'grid-4',
      'item_limit', 8,
      'bg_style', 'default',
      'desktop_visible', TRUE,
      'mobile_visible', TRUE,
      'settings', JSON_OBJECT()
    ),
    JSON_OBJECT(
      'id', 'national-teams',
      'type', 'club_grid',
      'name', 'National Teams',
      'enabled', TRUE,
      'show_heading', TRUE,
      'title', 'National Teams',
      'subtitle', 'International football federations and tournament heritage kits.',
      'description', '',
      'cta_label', 'All national teams',
      'cta_url', '/clubs?type=national_team',
      'show_cta', TRUE,
      'source', 'national_teams',
      'layout', 'grid-9',
      'item_limit', 9,
      'bg_style', 'default',
      'desktop_visible', TRUE,
      'mobile_visible', TRUE,
      'settings', JSON_OBJECT('entity_type', 'national_team', 'compact', TRUE)
    ),
    JSON_OBJECT(
      'id', 'categories',
      'type', 'category_grid',
      'name', 'Categories',
      'enabled', TRUE,
      'show_heading', TRUE,
      'title', 'Categories',
      'subtitle', 'Structured for football jerseys today and built to scale across physical product categories.',
      'description', '',
      'cta_label', 'All categories',
      'cta_url', '/categories',
      'show_cta', TRUE,
      'source', 'categories',
      'layout', 'grid-4',
      'item_limit', 4,
      'bg_style', 'default',
      'desktop_visible', TRUE,
      'mobile_visible', TRUE,
      'settings', JSON_OBJECT()
    ),
    JSON_OBJECT(
      'id', 'brands',
      'type', 'brand_grid',
      'name', 'Brands & Manufacturers',
      'enabled', TRUE,
      'show_heading', TRUE,
      'title', 'Brands & Manufacturers',
      'subtitle', 'Explore products by kit maker and brand directory.',
      'description', '',
      'cta_label', 'All brands',
      'cta_url', '/brands',
      'show_cta', TRUE,
      'source', 'brands',
      'layout', 'grid-5',
      'item_limit', 5,
      'bg_style', 'default',
      'desktop_visible', TRUE,
      'mobile_visible', TRUE,
      'settings', JSON_OBJECT()
    )
  ),
  NULL,
  NOW()
),
(
  'product_card_settings',
  JSON_OBJECT(
    'card_layout', 'default',
    'image_aspect', '3/4',
    'image_fit', 'cover',
    'image_bg', '#F8F8F8',
    'card_bg', 'transparent',
    'show_border', TRUE,
    'border_radius', '12px',
    'hover_effect', 'zoom',
    'show_name', TRUE,
    'show_brand', TRUE,
    'show_category', FALSE,
    'show_club', TRUE,
    'show_season', TRUE,
    'show_price', TRUE,
    'show_badge', FALSE,
    'show_availability', FALSE,
    'show_favorite', FALSE
  ),
  NULL,
  NOW()
),
(
  'catalog_settings',
  JSON_OBJECT(
    'default_sort', 'newest',
    'products_per_page', 12,
    'pagination_mode', 'pagination',
    'grid_columns', 4,
    'show_search', TRUE,
    'show_filters', TRUE,
    'show_sorting', TRUE,
    'show_breadcrumbs', TRUE,
    'enabled_filters', JSON_OBJECT(
      'entity_type', TRUE,
      'category', TRUE,
      'brand', TRUE,
      'club', TRUE,
      'season', TRUE,
      'product_type', TRUE,
      'price_range', TRUE,
      'availability', FALSE
    )
  ),
  NULL,
  NOW()
),
(
  'product_detail_settings',
  JSON_OBJECT(
    'show_breadcrumbs', TRUE,
    'show_price', TRUE,
    'show_description', TRUE,
    'show_specifications', TRUE,
    'show_availability', TRUE,
    'show_brand', TRUE,
    'show_club', TRUE,
    'show_size_chart', TRUE,
    'show_related_products', TRUE,
    'show_share_button', TRUE,
    'show_favorite_button', FALSE,
    'show_external_cta', FALSE,
    'show_whatsapp_button', TRUE,
    'show_image_attribution', FALSE,
    'whatsapp_cta_label', 'Order via WhatsApp'
  ),
  NULL,
  NOW()
),
(
  'footer',
  JSON_OBJECT(
    'enabled', TRUE,
    'show_logo', TRUE,
    'description', 'A better way to showcase your products. A minimalist digital product catalog crafted for clean discovery.',
    'copyright_text', 'KOLEKT. All rights reserved.',
    'powered_by_text', '1sLabs',
    'powered_by_url', 'https://1slabs.my.id',
    'bg_color', '',
    'text_color', '',
    'show_contact_info', TRUE,
    'show_social_links', TRUE,
    'columns', JSON_ARRAY(
      JSON_OBJECT(
        'id', 'explore',
        'title', 'Explore',
        'enabled', TRUE,
        'links', JSON_ARRAY(
          JSON_OBJECT('label', 'All Products', 'url', '/products', 'is_external', FALSE),
          JSON_OBJECT('label', 'Clubs & National Teams', 'url', '/clubs', 'is_external', FALSE),
          JSON_OBJECT('label', 'Collections', 'url', '/collections', 'is_external', FALSE),
          JSON_OBJECT('label', 'Brands', 'url', '/brands', 'is_external', FALSE)
        )
      ),
      JSON_OBJECT(
        'id', 'categories',
        'title', 'Categories',
        'enabled', TRUE,
        'links', JSON_ARRAY(
          JSON_OBJECT('label', 'Football Jerseys', 'url', '/category/football-jerseys', 'is_external', FALSE),
          JSON_OBJECT('label', 'National Team Kits', 'url', '/category/national-team-kits', 'is_external', FALSE),
          JSON_OBJECT('label', 'Retro & Classics', 'url', '/category/retro-classics', 'is_external', FALSE),
          JSON_OBJECT('label', 'Training & Lifestyle', 'url', '/category/training-lifestyle', 'is_external', FALSE),
          JSON_OBJECT('label', 'View All Categories', 'url', '/categories', 'is_external', FALSE)
        )
      ),
      JSON_OBJECT(
        'id', 'platform',
        'title', 'Platform',
        'enabled', TRUE,
        'links', JSON_ARRAY(
          JSON_OBJECT('label', 'About KOLEKT', 'url', '/about', 'is_external', FALSE),
          JSON_OBJECT('label', 'Contact', 'url', '/contact', 'is_external', FALSE)
        )
      )
    )
  ),
  NULL,
  NOW()
),
(
  'contact_settings',
  JSON_OBJECT(
    'email', 'info@1slabs.my.id',
    'email_enabled', TRUE,
    'whatsapp_number', '6285156296580',
    'whatsapp_enabled', TRUE,
    'whatsapp_default_message', 'Halo tim KOLEKT (1sLabs), saya ingin bertanya mengenai katalog jersey.',
    'instagram_url', 'https://instagram.com/1slabs.id',
    'instagram_label', '@1slabs.id',
    'instagram_enabled', TRUE,
    'tiktok_url', '',
    'tiktok_enabled', FALSE,
    'facebook_url', '',
    'facebook_enabled', FALSE,
    'youtube_url', '',
    'youtube_enabled', FALSE,
    'linkedin_url', '',
    'linkedin_enabled', FALSE,
    'pinterest_url', '',
    'pinterest_enabled', FALSE,
    'website_url', 'https://1slabs.my.id',
    'website_label', '1slabs.my.id',
    'website_enabled', TRUE,
    'description', 'Need sizing advice, want to order a specific jersey, or planning to visit our Bandung studio? Reach the 1sLabs team directly through any channel below.',
    'store_enabled', TRUE,
    'store_name', 'KOLEKT Studio — 1sLabs',
    'store_address', 'Bandung, Jawa Barat, Indonesia',
    'store_hours', 'Mon – Sat, 10:00 – 20:00 WIB',
    'store_appointment_note', 'Coordinate via WhatsApp before visiting so our team can prepare the jerseys you want to inspect.',
    'store_map_query', 'Bandung, West Java, Indonesia',
    'quick_topics', JSON_ARRAY(
      JSON_OBJECT('label', 'Check Jersey Stock', 'message', 'Halo tim KOLEKT (1sLabs), saya ingin menanyakan ketersediaan stok jersey.'),
      JSON_OBJECT('label', 'Sizing & Fit Help', 'message', 'Halo tim KOLEKT (1sLabs), saya ingin konsultasi ukuran (size chart) jersey sebelum memesan.'),
      JSON_OBJECT('label', 'Visit Offline Store', 'message', 'Halo tim KOLEKT (1sLabs), saya ingin membuat janji kunjungan ke offline store di Bandung.'),
      JSON_OBJECT('label', 'Brand Partnership', 'message', 'Halo tim 1sLabs, saya tertarik untuk kolaborasi atau menampilkan katalog produk di KOLEKT.')
    )
  ),
  NULL,
  NOW()
),
(
  'seo',
  JSON_OBJECT(
    'default_title', 'KOLEKT — Your Club. Your Colors.',
    'title_template', '%s — KOLEKT',
    'meta_description', 'Explore football jerseys from iconic clubs and national teams in a minimalist digital product catalog. Powered by 1sLabs.',
    'og_title', 'KOLEKT — Your Club. Your Colors.',
    'og_description', 'Explore football jerseys from iconic clubs and national teams, all in one collection. Powered by 1sLabs.',
    'og_image', 'https://kolekt.1slabs.my.id/images/hero-editorial.jpg',
    'canonical_base_url', 'https://kolekt.1slabs.my.id',
    'robots', 'index, follow',
    'sitemap_enabled', TRUE,
    'product_json_ld_enabled', TRUE
  ),
  NULL,
  NOW()
),
(
  'features',
  JSON_OBJECT(
    'search_enabled', TRUE,
    'favorites_enabled', FALSE,
    'sharing_enabled', TRUE,
    'prices_enabled', TRUE,
    'availability_enabled', TRUE,
    'filters_enabled', TRUE,
    'sorting_enabled', TRUE,
    'specifications_enabled', TRUE,
    'related_products_enabled', TRUE,
    'clubs_directory_enabled', TRUE,
    'brands_directory_enabled', TRUE,
    'categories_directory_enabled', TRUE,
    'collections_directory_enabled', TRUE,
    'contact_page_enabled', TRUE,
    'about_page_enabled', TRUE,
    'whatsapp_button_enabled', TRUE,
    'hero_banner_enabled', TRUE,
    'promo_banner_enabled', TRUE,
    'breadcrumbs_enabled', TRUE,
    'social_links_enabled', TRUE,
    'footer_enabled', TRUE,
    'featured_products_enabled', TRUE,
    'recent_products_enabled', TRUE
  ),
  NULL,
  NOW()
);

-- ----------------------------------------------------------------------------
-- 8. Seed Default Navbar Items (only if empty)
-- ----------------------------------------------------------------------------
INSERT INTO navigation_items (location, parent_id, label, url, target_type, is_external, open_new_tab, dropdown_type, sort_order, is_active)
SELECT * FROM (
  SELECT 'navbar' AS location, NULL AS parent_id, 'Catalog' AS label, '/products' AS url, 'products' AS target_type, 0 AS is_external, 0 AS open_new_tab, 'catalog_master' AS dropdown_type, 1 AS sort_order, 1 AS is_active
  UNION ALL SELECT 'navbar', NULL, 'Categories', '/categories', 'categories', 0, 0, 'categories', 2, 1
  UNION ALL SELECT 'navbar', NULL, 'Collections', '/collections', 'collections', 0, 0, 'collections', 3, 1
  UNION ALL SELECT 'navbar', NULL, 'Clubs', '/clubs', 'clubs', 0, 0, 'clubs', 4, 1
  UNION ALL SELECT 'navbar', NULL, 'Brands', '/brands', 'brands', 0, 0, 'brands', 5, 1
  UNION ALL SELECT 'navbar', NULL, 'About', '/about', 'about', 0, 0, 'none', 6, 1
  UNION ALL SELECT 'navbar', NULL, 'Contact', '/contact', 'contact', 0, 0, 'none', 7, 1
) AS seed_nav
WHERE NOT EXISTS (SELECT 1 FROM navigation_items WHERE location = 'navbar' LIMIT 1);

-- ----------------------------------------------------------------------------
-- 9. Seed System Pages (INSERT IGNORE)
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO pages (title, slug, nav_label, description, content_html, cover_image_url, layout_settings_json, seo_title, seo_description, status, is_system, is_active, sort_order) VALUES
(
  'Homepage',
  'home',
  'Home',
  'Explore football jerseys from iconic clubs and national teams in a minimalist digital product catalog.',
  NULL,
  '/images/banner-studio-rack.jpg',
  JSON_OBJECT('section_mode', 'homepage_builder'),
  'KOLEKT — Your Club. Your Colors.',
  'Explore football jerseys from iconic clubs and national teams in a minimalist digital product catalog. Powered by 1sLabs.',
  'published', 1, 1, 1
),
(
  'All Products',
  'products',
  'Catalog',
  'Explore all published products across football clubs, national teams, categories, and sportswear manufacturers.',
  NULL,
  NULL,
  JSON_OBJECT('eyebrow', 'Catalog', 'search_placeholder', 'Search jersey, club, or season...'),
  'All Products',
  'Browse all published football jerseys and catalog items on KOLEKT with filtering and sorting.',
  'published', 1, 1, 2
),
(
  'Categories',
  'categories',
  'Categories',
  'Discover curated catalog categories starting with football jerseys and expanding across physical products.',
  NULL,
  NULL,
  JSON_OBJECT('eyebrow', 'Browse'),
  'Categories',
  'Explore all product categories available on KOLEKT.',
  'published', 1, 1, 3
),
(
  'Collections',
  'collections',
  'Collections',
  'Editorial selections grouping football jerseys by kit edition, silhouette, and competition.',
  NULL,
  NULL,
  JSON_OBJECT('eyebrow', 'Curated'),
  'Collections',
  'Explore curated football jersey collections on KOLEKT.',
  'published', 1, 1, 4
),
(
  'Clubs & National Teams',
  'clubs',
  'Clubs',
  'Select any club or national federation to inspect its dedicated jersey collection.',
  NULL,
  NULL,
  JSON_OBJECT('eyebrow', 'Directory'),
  'Clubs & National Teams',
  'Explore football jersey collections from international clubs and national teams on KOLEKT.',
  'published', 1, 1, 5
),
(
  'Brands & Stores',
  'brands',
  'Brands',
  'Browse kit manufacturers and partner brands available in the KOLEKT digital catalog.',
  NULL,
  NULL,
  JSON_OBJECT('eyebrow', 'Directory'),
  'Brands & Manufacturers',
  'Explore all sportswear manufacturers and product brands featured on KOLEKT.',
  'published', 1, 1, 6
),
(
  'Search the Catalog',
  'search',
  'Search',
  'Search football clubs, national teams, jerseys, categories, and brands on KOLEKT.',
  NULL,
  NULL,
  JSON_OBJECT('eyebrow', 'Search'),
  'Search Catalog',
  'Search football clubs, national teams, jerseys, categories, and brands on KOLEKT.',
  'published', 1, 1, 7
),
(
  'A better way to showcase your products.',
  'about',
  'About',
  'KOLEKT is a modern digital product catalog platform developed by 1sLabs. Built around intentional whitespace, disciplined typography, and structured product data, KOLEKT gives physical collections the clean editorial presentation they deserve.',
  NULL,
  '/images/banner-studio-rack.jpg',
  JSON_OBJECT(
    'badge', 'About KOLEKT',
    'show_stats', TRUE,
    'show_principles', TRUE,
    'show_architecture', TRUE,
    'show_callout', TRUE,
    'callout_title', 'Want to showcase your collection on KOLEKT?',
    'callout_subtitle', 'Reach out to the 1sLabs team for catalog partnerships, custom brand storefronts, or product inquiries.'
  ),
  'About KOLEKT',
  'KOLEKT is a modern digital product catalog platform by 1sLabs, designed for clean, distraction-free visual product discovery.',
  'published', 1, 1, 8
),
(
  'Get in touch with KOLEKT.',
  'contact',
  'Contact',
  'Need sizing advice, want to order a specific jersey, or planning to visit our Bandung studio? Reach the 1sLabs team directly through any channel below.',
  NULL,
  NULL,
  JSON_OBJECT('badge', 'Contact & Store', 'show_quick_topics', TRUE, 'show_offline_store', TRUE, 'show_map', TRUE),
  'Contact & Store',
  'Get in touch with KOLEKT and 1sLabs via WhatsApp, email, or visit our Bandung offline store.',
  'published', 1, 1, 9
);

-- ----------------------------------------------------------------------------
-- 10. Seed Existing Local Image Assets into Media Library
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO media_assets (asset_key, file_name, file_path, url, mime_type, alt_text, source_platform, attribution, permission_status, is_external) VALUES
('local:logo-kolekt.png', 'logo-kolekt.png', '/images/logo-kolekt.png', '/images/logo-kolekt.png', 'image/png', 'KOLEKT Logo', 'KOLEKT / 1sLabs', 'Brand Identity', 'official', 0),
('local:favicon.png', 'favicon.png', '/images/favicon.png', '/images/favicon.png', 'image/png', 'KOLEKT Favicon', 'KOLEKT / 1sLabs', 'Brand Identity', 'official', 0),
('local:banner-studio-rack.jpg', 'banner-studio-rack.jpg', '/images/banner-studio-rack.jpg', '/images/banner-studio-rack.jpg', 'image/jpeg', 'KOLEKT Editorial Studio Rack', 'KOLEKT Studio', 'Editorial Banner', 'official', 0),
('local:hero-editorial.jpg', 'hero-editorial.jpg', '/images/hero-editorial.jpg', '/images/hero-editorial.jpg', 'image/jpeg', 'KOLEKT Hero Editorial', 'KOLEKT Studio', 'Editorial Banner', 'official', 0),
('local:banner-heritage.jpg', 'banner-heritage.jpg', '/images/banner-heritage.jpg', '/images/banner-heritage.jpg', 'image/jpeg', 'KOLEKT Heritage Banner', 'KOLEKT Studio', 'Editorial Banner', 'official', 0),
('local:collection-home.jpg', 'collection-home.jpg', '/images/collection-home.jpg', '/images/collection-home.jpg', 'image/jpeg', 'Home Jerseys Collection', 'KOLEKT Studio', 'Collection Cover', 'official', 0),
('local:collection-away.jpg', 'collection-away.jpg', '/images/collection-away.jpg', '/images/collection-away.jpg', 'image/jpeg', 'Away & Third Kits Collection', 'KOLEKT Studio', 'Collection Cover', 'official', 0),
('local:collection-retro.jpg', 'collection-retro.jpg', '/images/collection-retro.jpg', '/images/collection-retro.jpg', 'image/jpeg', 'Retro & Classics Collection', 'KOLEKT Studio', 'Collection Cover', 'official', 0),
('local:collection-national.jpg', 'collection-national.jpg', '/images/collection-national.jpg', '/images/collection-national.jpg', 'image/jpeg', 'National Teams Collection', 'KOLEKT Studio', 'Collection Cover', 'official', 0),
('local:brands/adidas.svg', 'adidas.svg', '/images/brands/adidas.svg', '/images/brands/adidas.svg', 'image/svg+xml', 'Adidas Logo', 'Simple Icons', 'Brand Logo', 'official', 0),
('local:brands/nike.svg', 'nike.svg', '/images/brands/nike.svg', '/images/brands/nike.svg', 'image/svg+xml', 'Nike Logo', 'Simple Icons', 'Brand Logo', 'official', 0),
('local:brands/puma.svg', 'puma.svg', '/images/brands/puma.svg', '/images/brands/puma.svg', 'image/svg+xml', 'PUMA Logo', 'Simple Icons', 'Brand Logo', 'official', 0),
('local:brands/new-balance.svg', 'new-balance.svg', '/images/brands/new-balance.svg', '/images/brands/new-balance.svg', 'image/svg+xml', 'New Balance Logo', 'Simple Icons', 'Brand Logo', 'official', 0),
('local:brands/erspo.webp', 'erspo.webp', '/images/brands/erspo.webp', '/images/brands/erspo.webp', 'image/webp', 'Erspo Logo', 'Erspo Official', 'Brand Logo', 'official', 0);

SET FOREIGN_KEY_CHECKS = 1;
