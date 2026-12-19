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
    '/images/hero-editorial.jpg',
    '/products',
    1,
    1
  ),
  (
    'Matchday Essentials',
    'Home & Away Editions.',
    'Discover current-season club kits engineered for pitch performance and everyday wear.',
    '/images/collection-home.jpg',
    '/collections/home-jerseys',
    2,
    1
  ),
  (
    'Heritage Selection',
    'Timeless Archival Cuts.',
    'Classic collared silhouettes and heritage stripes from memorable football eras.',
    '/images/collection-retro.jpg',
    '/collections/retro-classics',
    3,
    1
  ),
  (
    'International Stage',
    'Pride of Every Nation.',
    'Browse national team jerseys from iconic football federations worldwide.',
    '/images/collection-national.jpg',
    '/clubs?type=national_team',
    4,
    1
  );
