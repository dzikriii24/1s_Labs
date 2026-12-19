-- ============================================================================
-- KOLEKT — Master Size Charts Migration & Seed
-- Supports Brand-level, Category-level, Product-level, or Default Size Charts
-- ============================================================================

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS size_charts (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(140) NOT NULL,
  slug VARCHAR(160) NOT NULL,
  unit VARCHAR(16) NOT NULL DEFAULT 'cm',
  columns_json TEXT NOT NULL,
  rows_json TEXT NOT NULL,
  notes TEXT NULL,
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_size_charts_slug (slug),
  KEY idx_size_charts_active_default (is_active, is_default)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add size_chart_id master reference columns (idempotent checks via procedure)
DROP PROCEDURE IF EXISTS add_size_chart_fks;
DELIMITER //
CREATE PROCEDURE add_size_chart_fks()
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'categories' AND COLUMN_NAME = 'size_chart_id'
  ) THEN
    ALTER TABLE categories ADD COLUMN size_chart_id INT UNSIGNED NULL AFTER image_url;
    ALTER TABLE categories ADD CONSTRAINT fk_categories_size_chart FOREIGN KEY (size_chart_id) REFERENCES size_charts(id) ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'brands' AND COLUMN_NAME = 'size_chart_id'
  ) THEN
    ALTER TABLE brands ADD COLUMN size_chart_id INT UNSIGNED NULL AFTER website_url;
    ALTER TABLE brands ADD CONSTRAINT fk_brands_size_chart FOREIGN KEY (size_chart_id) REFERENCES size_charts(id) ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'size_chart_id'
  ) THEN
    ALTER TABLE products ADD COLUMN size_chart_id INT UNSIGNED NULL AFTER club_id;
    ALTER TABLE products ADD CONSTRAINT fk_products_size_chart FOREIGN KEY (size_chart_id) REFERENCES size_charts(id) ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END //
DELIMITER ;
CALL add_size_chart_fks();
DROP PROCEDURE IF EXISTS add_size_chart_fks;

-- Seed Master Size Charts (Editable in Master DB)
INSERT INTO size_charts (name, slug, unit, columns_json, rows_json, notes, is_default, is_active) VALUES
  (
    'Football Jersey Standard Fit Guide',
    'football-jersey-standard',
    'cm',
    '["Size","Chest","Length","Shoulder"]',
    '[{"Size":"S","Chest":"94 - 98","Length":"70","Shoulder":"43"},{"Size":"M","Chest":"100 - 104","Length":"72","Shoulder":"45"},{"Size":"L","Chest":"106 - 110","Length":"74","Shoulder":"47"},{"Size":"XL","Chest":"112 - 118","Length":"77","Shoulder":"49"},{"Size":"2XL","Chest":"120 - 126","Length":"79","Shoulder":"51"}]',
    'Garment measurements are approximate in centimeters (±1–2 cm tolerance). For a relaxed streetwear fit, consider sizing up one size on Authentic/Player cuts.',
    1,
    1
  ),
  (
    'Adidas Football Jersey Size Chart',
    'adidas-football-jersey',
    'cm',
    '["Size","Chest","Waist","Length"]',
    '[{"Size":"S","Chest":"87 - 92","Waist":"75 - 80","Length":"71"},{"Size":"M","Chest":"93 - 100","Waist":"81 - 88","Length":"73"},{"Size":"L","Chest":"101 - 108","Waist":"89 - 96","Length":"75"},{"Size":"XL","Chest":"109 - 118","Waist":"97 - 106","Length":"78"},{"Size":"2XL","Chest":"119 - 130","Waist":"107 - 119","Length":"80"}]',
    'Official Adidas football jersey sizing. HEAT.RDY Authentic shirts feature a slimmer athletic cut compared to AEROREADY Fan editions.',
    0,
    1
  ),
  (
    'Nike Football Jersey Size Chart',
    'nike-football-jersey',
    'cm',
    '["Size","Chest","Waist","Length"]',
    '[{"Size":"S","Chest":"88 - 96","Waist":"73 - 81","Length":"71"},{"Size":"M","Chest":"96 - 104","Waist":"81 - 89","Length":"73"},{"Size":"L","Chest":"104 - 112","Waist":"89 - 97","Length":"75"},{"Size":"XL","Chest":"112 - 124","Waist":"97 - 109","Length":"78"},{"Size":"2XL","Chest":"124 - 136","Waist":"109 - 121","Length":"80"}]',
    'Official Nike football jersey sizing. Dri-FIT ADV Match jerseys are tailored closer to the body than Dri-FIT Stadium replica jerseys.',
    0,
    1
  ),
  (
    'PUMA Football Jersey Size Chart',
    'puma-football-jersey',
    'cm',
    '["Size","Chest","Waist","Length"]',
    '[{"Size":"S","Chest":"92 - 96","Waist":"80 - 84","Length":"70"},{"Size":"M","Chest":"97 - 102","Waist":"85 - 90","Length":"72"},{"Size":"L","Chest":"103 - 108","Waist":"91 - 96","Length":"74"},{"Size":"XL","Chest":"109 - 116","Waist":"97 - 104","Length":"76"},{"Size":"2XL","Chest":"117 - 124","Waist":"105 - 112","Length":"79"}]',
    'Official PUMA football jersey sizing. ULTRAWEAVE Player editions carry an athletic match cut; dryCELL Replica versions offer an everyday regular fit.',
    0,
    1
  )
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  unit = VALUES(unit),
  columns_json = VALUES(columns_json),
  rows_json = VALUES(rows_json),
  notes = VALUES(notes),
  is_default = VALUES(is_default),
  is_active = VALUES(is_active);

-- Link Master Brands & Default Category to their Master Size Charts
UPDATE brands SET size_chart_id = (SELECT id FROM size_charts WHERE slug = 'adidas-football-jersey' LIMIT 1) WHERE slug = 'adidas';
UPDATE brands SET size_chart_id = (SELECT id FROM size_charts WHERE slug = 'nike-football-jersey' LIMIT 1) WHERE slug = 'nike';
UPDATE brands SET size_chart_id = (SELECT id FROM size_charts WHERE slug = 'puma-football-jersey' LIMIT 1) WHERE slug = 'puma';
UPDATE categories SET size_chart_id = (SELECT id FROM size_charts WHERE slug = 'football-jersey-standard' LIMIT 1) WHERE size_chart_id IS NULL;
