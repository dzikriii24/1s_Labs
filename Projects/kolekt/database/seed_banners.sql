-- ============================================================================
-- KOLEKT — Multi-Slide Hero Banners Migration & Seed
-- ============================================================================

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS hero_banners (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  eyebrow VARCHAR(120) NULL,
  headline VARCHAR(200) NOT NULL,
  description TEXT NULL,
  image_url VARCHAR(500) NOT NULL,
  link_url VARCHAR(300) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_hero_banners_active_sort (is_active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DELETE FROM hero_banners;

INSERT INTO hero_banners (eyebrow, headline, description, image_url, link_url, sort_order, is_active) VALUES
  (
    'Football Jersey Archive',
    'Your Club. Your Colors.',
    'Explore football jerseys from iconic clubs and national teams, all in one collection.',
    'https://i.pinimg.com/1200x/74/9d/81/749d812e2f6779f7ce6d93d3c0697565.jpg',
    '/products',
    1,
    1
  ),
  (
    'Matchday Essentials',
    'Home & Away Editions.',
    'Discover iconic club kits engineered for pitch performance and timeless style.',
    'https://i.pinimg.com/1200x/60/d9/02/60d90217f76620974546b4d5db071516.jpg',
    '/collections/home-jerseys',
    2,
    1
  ),
  (
    'Featured Campaign',
    'Third & Special Kits.',
    'Explore standout alternate jerseys from leading European clubs and manufacturers.',
    'https://i.pinimg.com/1200x/d2/07/b8/d207b80189cc2d85764280cc2a9e0be7.jpg',
    '/clubs/real-madrid',
    3,
    1
  );

UPDATE site_settings
SET setting_value = 'https://i.pinimg.com/1200x/74/9d/81/749d812e2f6779f7ce6d93d3c0697565.jpg'
WHERE setting_key = 'hero_image_url';
