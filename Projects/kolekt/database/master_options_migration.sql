-- ============================================================================
-- KOLEKT — Master Data Options Table & Seed
-- Centralizes configurable dropdowns (Kit Types, Seasons, Availability,
-- Conditions, Authenticity, Currencies, Attribute Keys, Size Presets).
-- ============================================================================

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS master_options (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  group_key VARCHAR(60) NOT NULL,
  label VARCHAR(140) NOT NULL,
  value VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_master_group_value (group_key, value(180)),
  KEY idx_master_group_active_sort (group_key, is_active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO master_options (group_key, label, value, sort_order, is_active) VALUES
  -- Product / Kit Types
  ('product_type', 'Home Jersey', 'Home Jersey', 1, 1),
  ('product_type', 'Away Jersey', 'Away Jersey', 2, 1),
  ('product_type', 'Third Jersey', 'Third Jersey', 3, 1),
  ('product_type', 'Retro Jersey', 'Retro Jersey', 4, 1),
  ('product_type', 'Special Edition', 'Special Edition', 5, 1),
  ('product_type', 'Goalkeeper Jersey', 'Goalkeeper Jersey', 6, 1),
  ('product_type', 'Training Top', 'Training Top', 7, 1),

  -- Seasons / Eras
  ('season', '2026/2027', '2026/2027', 1, 1),
  ('season', '2026', '2026', 2, 1),
  ('season', '2025/2026', '2025/2026', 3, 1),
  ('season', '2024/2025', '2024/2025', 4, 1),
  ('season', '2024', '2024', 5, 1),
  ('season', '2023/2024', '2023/2024', 6, 1),
  ('season', 'Retro / Classic', 'Retro / Classic', 7, 1),

  -- Availability / Stock Statuses
  ('stock_status', 'Available', 'Available', 1, 1),
  ('stock_status', 'Limited Stock', 'Limited Stock', 2, 1),
  ('stock_status', 'Pre-Order', 'Pre-Order', 3, 1),
  ('stock_status', 'Sold Out', 'Sold Out', 4, 1),
  ('stock_status', 'Archive Showcase', 'Archive Showcase', 5, 1),

  -- Condition Statuses
  ('condition_status', 'New', 'New', 1, 1),
  ('condition_status', 'Brand New with Tag', 'Brand New with Tag', 2, 1),
  ('condition_status', 'Mint / Collector Grade', 'Mint / Collector Grade', 3, 1),
  ('condition_status', 'Pre-Owned Vintage', 'Pre-Owned Vintage', 4, 1),

  -- Authenticity Statuses
  ('authenticity_status', 'Official Merchandise', 'Official Merchandise', 1, 1),
  ('authenticity_status', 'Official Replica', 'Official Replica', 2, 1),
  ('authenticity_status', 'Authentic Player Issue', 'Authentic Player Issue', 3, 1),
  ('authenticity_status', 'Vintage Original', 'Vintage Original', 4, 1),

  -- Currencies
  ('currency', 'IDR (Indonesian Rupiah)', 'IDR', 1, 1),
  ('currency', 'USD (US Dollar)', 'USD', 2, 1),
  ('currency', 'EUR (Euro)', 'EUR', 3, 1),

  -- Attribute Name Templates
  ('attribute_key', 'Product Code', 'Product Code', 1, 1),
  ('attribute_key', 'Fabric Technology', 'Fabric Technology', 2, 1),
  ('attribute_key', 'Fit', 'Fit', 3, 1),
  ('attribute_key', 'Material', 'Material', 4, 1),
  ('attribute_key', 'Neckline', 'Neckline', 5, 1),
  ('attribute_key', 'Edition / Patch', 'Edition / Patch', 6, 1),
  ('attribute_key', 'Volume', 'Volume', 7, 1),
  ('attribute_key', 'Fragrance Notes', 'Fragrance Notes', 8, 1),

  -- Size Presets (comma-separated variant labels)
  ('size_preset', 'Standard Apparel (S, M, L, XL)', 'S,M,L,XL', 1, 1),
  ('size_preset', 'Extended Apparel (XS, S, M, L, XL, XXL)', 'XS,S,M,L,XL,XXL', 2, 1),
  ('size_preset', 'Kids Sizing (Y-S, Y-M, Y-L, Y-XL)', 'Y-S,Y-M,Y-L,Y-XL', 3, 1),
  ('size_preset', 'One Size', 'One Size', 4, 1),
  ('size_preset', 'Fragrance (50ml, 100ml)', '50ml,100ml', 5, 1);
