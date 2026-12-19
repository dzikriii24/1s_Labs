-- ============================================================================
-- KOLEKT — Verified Multi-Angle Official Product Images
-- Adds verified mod02, mod03, mod04, and back-view (bv) angles from PUMA CDN
-- and alternate official Adidas angles.
-- ============================================================================

SET NAMES utf8mb4;

-- Manchester City 2025/26 Home Jersey (4 angles)
INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/780338/01/mod02/fnd/IDN/fmt/png/Manchester-City-25/26-Home-Jersey-Men',
       'Manchester City 2025/26 Home Jersey Back View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 2
FROM products WHERE slug = 'manchester-city-2025-26-home-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 2);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/780338/01/mod03/fnd/IDN/fmt/png/Manchester-City-25/26-Home-Jersey-Men',
       'Manchester City 2025/26 Home Jersey Detail View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 3
FROM products WHERE slug = 'manchester-city-2025-26-home-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 3);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/780338/01/bv/fnd/IDN/fmt/png/Manchester-City-25/26-Home-Jersey-Men',
       'Manchester City 2025/26 Home Jersey Studio Flat Back', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 4
FROM products WHERE slug = 'manchester-city-2025-26-home-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 4);

-- Manchester City x C.P. Company Authentic Jersey (4 angles)
INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/787676/08/mod02/fnd/IDN/fmt/png/Manchester-City-x-C.P.-Company-Authentic-Football-Jersey-Men',
       'Manchester City x C.P. Company Jersey Back View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 2
FROM products WHERE slug = 'manchester-city-cp-company-authentic-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 2);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/787676/08/mod03/fnd/IDN/fmt/png/Manchester-City-x-C.P.-Company-Authentic-Football-Jersey-Men',
       'Manchester City x C.P. Company Jersey Detail View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 3
FROM products WHERE slug = 'manchester-city-cp-company-authentic-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 3);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/787676/08/bv/fnd/IDN/fmt/png/Manchester-City-x-C.P.-Company-Authentic-Football-Jersey-Men',
       'Manchester City x C.P. Company Jersey Flat Back', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 4
FROM products WHERE slug = 'manchester-city-cp-company-authentic-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 4);

-- AC Milan Home Jersey (4 angles)
INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/784121/01/mod02/fnd/IDN/fmt/png/AC-Milan-26/27-Home-Jersey-Men',
       'AC Milan Home Jersey Back View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 2
FROM products WHERE slug = 'ac-milan-home-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 2);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/784121/01/mod03/fnd/IDN/fmt/png/AC-Milan-26/27-Home-Jersey-Men',
       'AC Milan Home Jersey Detail View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 3
FROM products WHERE slug = 'ac-milan-home-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 3);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/784121/01/bv/fnd/IDN/fmt/png/AC-Milan-26/27-Home-Jersey-Men',
       'AC Milan Home Jersey Studio Back', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 4
FROM products WHERE slug = 'ac-milan-home-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 4);

-- AC Milan Third Jersey (4 angles)
INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/784138/03/mod02/fnd/IDN/fmt/png/AC-Milan-26/27-Third-Jersey-Men',
       'AC Milan Third Jersey Back View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 2
FROM products WHERE slug = 'ac-milan-third-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 2);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/784138/03/mod03/fnd/IDN/fmt/png/AC-Milan-26/27-Third-Jersey-Men',
       'AC Milan Third Jersey Detail View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 3
FROM products WHERE slug = 'ac-milan-third-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 3);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/784138/03/bv/fnd/IDN/fmt/png/AC-Milan-26/27-Third-Jersey-Men',
       'AC Milan Third Jersey Studio Back', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 4
FROM products WHERE slug = 'ac-milan-third-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 4);

-- Borussia Dortmund Home Jersey (4 angles)
INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/784088/01/mod02/fnd/IDN/fmt/png/Borussia-Dortmund-26/27-Home-Jersey-Men',
       'Borussia Dortmund Home Jersey Back View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 2
FROM products WHERE slug = 'borussia-dortmund-home-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 2);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/784088/01/mod03/fnd/IDN/fmt/png/Borussia-Dortmund-26/27-Home-Jersey-Men',
       'Borussia Dortmund Home Jersey Detail View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 3
FROM products WHERE slug = 'borussia-dortmund-home-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 3);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/784088/01/bv/fnd/IDN/fmt/png/Borussia-Dortmund-26/27-Home-Jersey-Men',
       'Borussia Dortmund Home Jersey Studio Back', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 4
FROM products WHERE slug = 'borussia-dortmund-home-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 4);

-- Portugal 2026 Home Player Jersey (4 angles)
INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/788141/79/mod02/fnd/IDN/fmt/png/Portugal-2026-Home-Player-Jersey-Men',
       'Portugal 2026 Home Player Jersey Back View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 2
FROM products WHERE slug = 'portugal-2026-home-player-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 2);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/788141/79/mod03/fnd/IDN/fmt/png/Portugal-2026-Home-Player-Jersey-Men',
       'Portugal 2026 Home Player Jersey Detail View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 3
FROM products WHERE slug = 'portugal-2026-home-player-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 3);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/788141/79/bv/fnd/IDN/fmt/png/Portugal-2026-Home-Player-Jersey-Men',
       'Portugal 2026 Home Player Jersey Studio Back', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 4
FROM products WHERE slug = 'portugal-2026-home-player-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 4);

-- Portugal 2026 Away Authentic Player Jersey (4 angles)
INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/788145/77/mod02/fnd/IDN/fmt/png/Portugal-Away-Authentic-Player-Jersey-Men',
       'Portugal 2026 Away Authentic Jersey Back View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 2
FROM products WHERE slug = 'portugal-2026-away-authentic-player-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 2);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/788145/77/mod03/fnd/IDN/fmt/png/Portugal-Away-Authentic-Player-Jersey-Men',
       'Portugal 2026 Away Authentic Jersey Detail View', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 3
FROM products WHERE slug = 'portugal-2026-away-authentic-player-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 3);

INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/788145/77/bv/fnd/IDN/fmt/png/Portugal-Away-Authentic-Player-Jersey-Men',
       'Portugal 2026 Away Authentic Jersey Studio Back', 'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery', 'official', 0, 4
FROM products WHERE slug = 'portugal-2026-away-authentic-player-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 4);

-- Manchester United 2024/25 Home Authentic (add 3rd angle: DM1 front studio)
INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
SELECT id, 'https://assets.adidas.com/images/w_1000,f_auto,q_auto/3cab08cea17b4246a6a0d01bcdf9a57f_9366/Jersey_Manchester_United_Home_24-25_Merah_IU1397_DM1.jpg',
       'Manchester United 2024/25 Home Jersey Detail View', 'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery', 'official', 0, 3
FROM products WHERE slug = 'manchester-united-2024-25-home-authentic-jersey'
  AND NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = products.id AND sort_order = 3);
