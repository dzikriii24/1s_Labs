-- ============================================================================
-- KOLEKT Universal & Dynamic Catalog CMS Migration (Non-Destructive)
-- Target DB: MariaDB 10.11+ / MySQL 8+ (u1zh8984_s32_kolekt)
-- Preserves all existing 28 products, 23 clubs/teams, 5 brands, 4 collections,
-- size charts, hero banners, and CMS configuration.
-- ============================================================================

SET NAMES utf8mb4;

-- ----------------------------------------------------------------------------
-- 1. Dynamic Attribute Definitions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attribute_definitions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  attr_key VARCHAR(100) NOT NULL,
  description VARCHAR(255) NULL,
  data_type ENUM('text','number','decimal','select','multiselect','boolean','color','date','url','measurement') NOT NULL DEFAULT 'text',
  unit VARCHAR(32) NULL,
  options_json LONGTEXT NULL,
  default_value VARCHAR(255) NULL,
  is_required TINYINT(1) NOT NULL DEFAULT 0,
  is_filterable TINYINT(1) NOT NULL DEFAULT 0,
  is_searchable TINYINT(1) NOT NULL DEFAULT 0,
  show_on_detail TINYINT(1) NOT NULL DEFAULT 1,
  show_on_card TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_attr_key (attr_key),
  KEY idx_attr_active_order (is_active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Reusable Attribute Groups & Assignments
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attribute_groups (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(140) NOT NULL,
  description VARCHAR(255) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_attr_group_slug (slug),
  KEY idx_attr_group_active (is_active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS attribute_group_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  group_id INT UNSIGNED NOT NULL,
  attribute_id INT UNSIGNED NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_required TINYINT(1) NOT NULL DEFAULT 0,
  UNIQUE KEY uniq_group_attr (group_id, attribute_id),
  CONSTRAINT fk_agi_group FOREIGN KEY (group_id) REFERENCES attribute_groups(id) ON DELETE CASCADE,
  CONSTRAINT fk_agi_attribute FOREIGN KEY (attribute_id) REFERENCES attribute_definitions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS category_attribute_groups (
  category_id INT UNSIGNED NOT NULL,
  group_id INT UNSIGNED NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (category_id, group_id),
  CONSTRAINT fk_cag_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  CONSTRAINT fk_cag_group FOREIGN KEY (group_id) REFERENCES attribute_groups(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Extend product_attributes, categories, product_variants
-- ----------------------------------------------------------------------------
ALTER TABLE product_attributes
  ADD COLUMN IF NOT EXISTS attribute_id INT UNSIGNED NULL AFTER product_id,
  ADD COLUMN IF NOT EXISTS attr_key VARCHAR(100) NULL AFTER attribute_id,
  ADD COLUMN IF NOT EXISTS unit VARCHAR(32) NULL AFTER attribute_value,
  ADD COLUMN IF NOT EXISTS show_on_detail TINYINT(1) NOT NULL DEFAULT 1 AFTER unit,
  ADD COLUMN IF NOT EXISTS show_on_card TINYINT(1) NOT NULL DEFAULT 0 AFTER show_on_detail;

ALTER TABLE product_attributes
  ADD INDEX IF NOT EXISTS idx_pa_attr_key (attr_key),
  ADD INDEX IF NOT EXISTS idx_pa_attr_id (attribute_id);

ALTER TABLE categories
  ADD COLUMN IF NOT EXISTS icon VARCHAR(80) NULL AFTER image_url,
  ADD COLUMN IF NOT EXISTS layout_type VARCHAR(40) NOT NULL DEFAULT 'grid-4' AFTER size_chart_id,
  ADD COLUMN IF NOT EXISTS filter_config_json LONGTEXT NULL AFTER layout_type;

ALTER TABLE product_variants
  ADD COLUMN IF NOT EXISTS sku VARCHAR(80) NULL AFTER variant_label,
  ADD COLUMN IF NOT EXISTS image_url VARCHAR(500) NULL AFTER sku,
  ADD COLUMN IF NOT EXISTS attribute_values_json LONGTEXT NULL AFTER image_url;

-- ----------------------------------------------------------------------------
-- 4. Universal Collections Extension + Non-Destructive Club Migration
-- ----------------------------------------------------------------------------
ALTER TABLE collections
  MODIFY COLUMN filter_type ENUM('manual','product_type','entity_type','category','brand','collection_type') NOT NULL DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS collection_type VARCHAR(60) NOT NULL DEFAULT 'curated' AFTER slug,
  ADD COLUMN IF NOT EXISTS short_name VARCHAR(60) NULL AFTER name,
  ADD COLUMN IF NOT EXISTS country VARCHAR(80) NULL AFTER subtitle,
  ADD COLUMN IF NOT EXISTS logo_url VARCHAR(500) NULL AFTER country,
  ADD COLUMN IF NOT EXISTS display_style ENUM('logo_grid','image_grid','cards','carousel','list') NOT NULL DEFAULT 'cards' AFTER filter_value,
  ADD COLUMN IF NOT EXISTS seo_title VARCHAR(200) NULL AFTER is_active,
  ADD COLUMN IF NOT EXISTS seo_description VARCHAR(320) NULL AFTER seo_title,
  ADD COLUMN IF NOT EXISTS legacy_club_id INT UNSIGNED NULL AFTER seo_description;

ALTER TABLE collections
  ADD INDEX IF NOT EXISTS idx_col_type_active (collection_type, is_active, sort_order),
  ADD INDEX IF NOT EXISTS idx_col_legacy_club (legacy_club_id);

-- Migrate existing clubs & national teams safely into collections without removing clubs table
INSERT IGNORE INTO collections (
  name, short_name, slug, collection_type, subtitle, country, logo_url, image_url,
  description, filter_type, filter_value, display_style, is_featured, sort_order,
  is_active, seo_title, seo_description, legacy_club_id
)
SELECT
  cl.name,
  cl.short_name,
  cl.slug,
  IF(cl.entity_type = 'national_team', 'national_team', 'football_club'),
  cl.league,
  cl.country,
  cl.logo_url,
  COALESCE(cl.cover_image_url, cl.logo_url),
  cl.description,
  'manual',
  NULL,
  'logo_grid',
  cl.is_featured,
  cl.sort_order,
  cl.is_active,
  cl.seo_title,
  cl.seo_description,
  cl.id
FROM clubs cl;

-- Ensure legacy_club_id and metadata stay populated if any slug already existed
UPDATE collections col
INNER JOIN clubs cl ON cl.slug = col.slug
SET
  col.legacy_club_id = COALESCE(col.legacy_club_id, cl.id),
  col.short_name = COALESCE(col.short_name, cl.short_name),
  col.collection_type = IF(cl.entity_type = 'national_team', 'national_team', 'football_club'),
  col.country = COALESCE(col.country, cl.country),
  col.logo_url = COALESCE(col.logo_url, cl.logo_url),
  col.display_style = 'logo_grid';

-- Link existing products (via products.club_id) to their migrated collections in collection_products
INSERT IGNORE INTO collection_products (collection_id, product_id, sort_order)
SELECT col.id, p.id, 0
FROM products p
INNER JOIN collections col ON col.legacy_club_id = p.club_id
WHERE p.club_id IS NOT NULL;

-- ----------------------------------------------------------------------------
-- 5. Seed Initial Dynamic Attribute Definitions for Existing Catalog Dataset
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO attribute_definitions (
  name, attr_key, description, data_type, unit, options_json, is_required,
  is_filterable, is_searchable, show_on_detail, show_on_card, sort_order, is_active
) VALUES
  (
    'Season',
    'season',
    'Release season or year edition.',
    'select',
    NULL,
    '["2026","2025/2026","2024/2025","2023/2024","2022/2023","Retro / Classic","1998"]',
    0, 1, 1, 1, 0, 10, 1
  ),
  (
    'Kit Type',
    'product_type',
    'Variant edition or release classification.',
    'select',
    NULL,
    '["Home Jersey","Away Jersey","Third Jersey","Goalkeeper Jersey","Retro Jersey","Special Edition","Training Kit"]',
    0, 1, 1, 1, 0, 20, 1
  ),
  (
    'Colorway',
    'color',
    'Primary color palette or finish.',
    'text',
    NULL,
    NULL,
    0, 1, 1, 1, 0, 30, 1
  ),
  (
    'Material',
    'material',
    'Primary fabric, material composition, or build.',
    'text',
    NULL,
    NULL,
    0, 0, 1, 1, 0, 40, 1
  ),
  (
    'Product Code',
    'product_code',
    'Manufacturer style or catalog reference code.',
    'text',
    NULL,
    NULL,
    0, 0, 1, 1, 0, 50, 1
  ),
  (
    'Fabric Technology',
    'fabric_technology',
    'Performance knit or material engineering technology.',
    'text',
    NULL,
    NULL,
    0, 0, 1, 1, 0, 60, 1
  ),
  (
    'Fit',
    'fit',
    'Cut or silhouette sizing profile.',
    'text',
    NULL,
    NULL,
    0, 1, 0, 1, 0, 70, 1
  );

-- Create initial Football Jersey Attribute Group and attach to football-jerseys category
INSERT IGNORE INTO attribute_groups (name, slug, description, sort_order, is_active)
VALUES (
  'Football Jersey Specs',
  'football-jersey',
  'Default attribute template assigned to the initial Football Jerseys category.',
  10,
  1
);

INSERT IGNORE INTO attribute_group_items (group_id, attribute_id, sort_order, is_required)
SELECT ag.id, ad.id, ad.sort_order, 0
FROM attribute_groups ag
JOIN attribute_definitions ad ON ad.attr_key IN ('season','product_type','color','material','product_code','fabric_technology','fit')
WHERE ag.slug = 'football-jersey';

INSERT IGNORE INTO category_attribute_groups (category_id, group_id, sort_order)
SELECT c.id, ag.id, 0
FROM categories c
JOIN attribute_groups ag ON ag.slug = 'football-jersey'
WHERE c.slug = 'football-jerseys';

-- ----------------------------------------------------------------------------
-- 6. Migrate Product Attributes Non-Destructively
-- ----------------------------------------------------------------------------
-- Backfill attr_key & attribute_id on existing product_attributes rows
UPDATE product_attributes pa
INNER JOIN attribute_definitions ad ON LOWER(TRIM(pa.attribute_name)) = LOWER(ad.name)
SET
  pa.attribute_id = COALESCE(pa.attribute_id, ad.id),
  pa.attr_key = COALESCE(pa.attr_key, ad.attr_key),
  pa.show_on_detail = COALESCE(pa.show_on_detail, ad.show_on_detail),
  pa.show_on_card = COALESCE(pa.show_on_card, ad.show_on_card);

-- Sync non-empty products.season, product_type, color, material into product_attributes if missing
INSERT INTO product_attributes (product_id, attribute_id, attr_key, attribute_name, attribute_value, show_on_detail, show_on_card, sort_order)
SELECT p.id, ad.id, ad.attr_key, ad.name, p.season, 1, 0, 10
FROM products p
INNER JOIN attribute_definitions ad ON ad.attr_key = 'season'
WHERE p.season IS NOT NULL AND TRIM(p.season) <> ''
  AND NOT EXISTS (
    SELECT 1 FROM product_attributes pa
    WHERE pa.product_id = p.id AND (pa.attr_key = 'season' OR LOWER(pa.attribute_name) = 'season')
  );

INSERT INTO product_attributes (product_id, attribute_id, attr_key, attribute_name, attribute_value, show_on_detail, show_on_card, sort_order)
SELECT p.id, ad.id, ad.attr_key, ad.name, p.product_type, 1, 0, 20
FROM products p
INNER JOIN attribute_definitions ad ON ad.attr_key = 'product_type'
WHERE p.product_type IS NOT NULL AND TRIM(p.product_type) <> ''
  AND NOT EXISTS (
    SELECT 1 FROM product_attributes pa
    WHERE pa.product_id = p.id AND (pa.attr_key = 'product_type' OR LOWER(pa.attribute_name) IN ('kit type','product type'))
  );

INSERT INTO product_attributes (product_id, attribute_id, attr_key, attribute_name, attribute_value, show_on_detail, show_on_card, sort_order)
SELECT p.id, ad.id, ad.attr_key, ad.name, p.color, 1, 0, 30
FROM products p
INNER JOIN attribute_definitions ad ON ad.attr_key = 'color'
WHERE p.color IS NOT NULL AND TRIM(p.color) <> ''
  AND NOT EXISTS (
    SELECT 1 FROM product_attributes pa
    WHERE pa.product_id = p.id AND (pa.attr_key = 'color' OR LOWER(pa.attribute_name) IN ('colorway','color'))
  );

INSERT INTO product_attributes (product_id, attribute_id, attr_key, attribute_name, attribute_value, show_on_detail, show_on_card, sort_order)
SELECT p.id, ad.id, ad.attr_key, ad.name, p.material, 1, 0, 40
FROM products p
INNER JOIN attribute_definitions ad ON ad.attr_key = 'material'
WHERE p.material IS NOT NULL AND TRIM(p.material) <> ''
  AND NOT EXISTS (
    SELECT 1 FROM product_attributes pa
    WHERE pa.product_id = p.id AND (pa.attr_key = 'material' OR LOWER(pa.attribute_name) = 'material')
  );
