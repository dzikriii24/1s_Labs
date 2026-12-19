-- ============================================================================
-- KOLEKT — Verified Official Football Jersey Catalog Seed
-- Sourced exclusively from official manufacturer product photography
-- (Adidas, Nike, PUMA) with full provenance metadata and official links.
-- Prices are intentionally NULL where not live-synced from an official store.
-- ============================================================================

SET NAMES utf8mb4;

-- Helper procedure for clean idempotent upsert of verified jersey records
DROP PROCEDURE IF EXISTS upsert_kolekt_product;
DELIMITER //
CREATE PROCEDURE upsert_kolekt_product(
  IN p_category_slug VARCHAR(140),
  IN p_brand_slug VARCHAR(140),
  IN p_club_slug VARCHAR(160),
  IN p_name VARCHAR(200),
  IN p_slug VARCHAR(220),
  IN p_badge VARCHAR(60),
  IN p_season VARCHAR(40),
  IN p_product_type VARCHAR(80),
  IN p_color VARCHAR(80),
  IN p_description TEXT,
  IN p_authenticity VARCHAR(80),
  IN p_external_url VARCHAR(500),
  IN p_is_featured TINYINT(1),
  IN p_img1_url VARCHAR(600),
  IN p_img1_alt VARCHAR(255),
  IN p_img2_url VARCHAR(600),
  IN p_img2_alt VARCHAR(255),
  IN p_source_url VARCHAR(600),
  IN p_source_platform VARCHAR(80),
  IN p_attribution VARCHAR(200),
  IN p_sku VARCHAR(80),
  IN p_technology VARCHAR(120),
  IN p_fit VARCHAR(80)
)
BEGIN
  DECLARE v_cat_id INT UNSIGNED;
  DECLARE v_brand_id INT UNSIGNED;
  DECLARE v_club_id INT UNSIGNED;
  DECLARE v_prod_id INT UNSIGNED;

  SELECT id INTO v_cat_id FROM categories WHERE slug = p_category_slug LIMIT 1;
  SELECT id INTO v_brand_id FROM brands WHERE slug = p_brand_slug LIMIT 1;
  SELECT id INTO v_club_id FROM clubs WHERE slug = p_club_slug LIMIT 1;

  INSERT INTO products (
    category_id, brand_id, club_id, name, slug, badge, season, product_type,
    color, description, price, currency, stock_status, condition_status,
    authenticity_status, external_url, whatsapp_number, is_featured, is_published
  ) VALUES (
    v_cat_id, v_brand_id, v_club_id, p_name, p_slug, p_badge, p_season, p_product_type,
    p_color, p_description, NULL, 'IDR', NULL, 'New',
    p_authenticity, p_external_url, NULL, p_is_featured, 1
  )
  ON DUPLICATE KEY UPDATE
    category_id = VALUES(category_id),
    brand_id = VALUES(brand_id),
    club_id = VALUES(club_id),
    name = VALUES(name),
    badge = VALUES(badge),
    season = VALUES(season),
    product_type = VALUES(product_type),
    color = VALUES(color),
    description = VALUES(description),
    authenticity_status = VALUES(authenticity_status),
    external_url = VALUES(external_url),
    is_featured = VALUES(is_featured),
    is_published = 1;

  SELECT id INTO v_prod_id FROM products WHERE slug = p_slug LIMIT 1;

  DELETE FROM product_images WHERE product_id = v_prod_id;
  INSERT INTO product_images (
    product_id, image_url, alt_text, source_url, source_platform,
    attribution, permission_status, is_primary, sort_order
  ) VALUES (
    v_prod_id, p_img1_url, p_img1_alt, p_source_url, p_source_platform,
    p_attribution, 'official', 1, 1
  );

  IF p_img2_url IS NOT NULL AND p_img2_url <> '' THEN
    INSERT INTO product_images (
      product_id, image_url, alt_text, source_url, source_platform,
      attribution, permission_status, is_primary, sort_order
    ) VALUES (
      v_prod_id, p_img2_url, p_img2_alt, p_source_url, p_source_platform,
      p_attribution, 'official', 0, 2
    );
  END IF;

  DELETE FROM product_attributes WHERE product_id = v_prod_id;
  IF p_sku IS NOT NULL AND p_sku <> '' THEN
    INSERT INTO product_attributes (product_id, attribute_name, attribute_value, sort_order)
    VALUES (v_prod_id, 'Product Code', p_sku, 1);
  END IF;
  IF p_technology IS NOT NULL AND p_technology <> '' THEN
    INSERT INTO product_attributes (product_id, attribute_name, attribute_value, sort_order)
    VALUES (v_prod_id, 'Fabric Technology', p_technology, 2);
  END IF;
  IF p_fit IS NOT NULL AND p_fit <> '' THEN
    INSERT INTO product_attributes (product_id, attribute_name, attribute_value, sort_order)
    VALUES (v_prod_id, 'Fit', p_fit, 3);
  END IF;

  DELETE FROM product_variants WHERE product_id = v_prod_id;
  INSERT INTO product_variants (product_id, variant_group, variant_label, is_available, sort_order) VALUES
    (v_prod_id, 'Size', 'S', 1, 1),
    (v_prod_id, 'Size', 'M', 1, 2),
    (v_prod_id, 'Size', 'L', 1, 3),
    (v_prod_id, 'Size', 'XL', 1, 4);
END //
DELIMITER ;

-- ============================================================================
-- 1. MANCHESTER UNITED
-- ============================================================================
CALL upsert_kolekt_product(
  'football-jerseys', 'adidas', 'manchester-united',
  'Manchester United 2024/25 Home Authentic Jersey',
  'manchester-united-2024-25-home-authentic-jersey',
  'Featured', '2024/2025', 'Home Jersey', 'Red / White',
  'Official Manchester United 2024/25 home match shirt featuring subtle tonal red gradient panels, bright red side inserts, crisp white three-stripe shoulder trim, and lightweight HEAT.RDY ventilation.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=Manchester+United+Jersey', 1,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/08f8a166436a41898e509b393a506e24_9366/JF1291_HM1.jpg',
  'Manchester United 2024/25 Home Authentic Jersey Front View',
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/36288db412f944469a5623d47c634a6a_9366/Manchester_United_24-25_Home_Jersey_Red_IU1397_HM3_hover.jpg',
  'Manchester United 2024/25 Home Jersey Back View',
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'JF1291 / IU1397', 'Adidas HEAT.RDY / AEROREADY', 'Slim / Authentic Fit'
);

CALL upsert_kolekt_product(
  'football-jerseys', 'adidas', 'manchester-united',
  'Manchester United 2024/25 Third Jersey',
  'manchester-united-2024-25-third-jersey',
  'Trefoil Edition', '2024/2025', 'Third Jersey', 'Off-White / Red / Black',
  'Archival-inspired Manchester United 2024/25 third kit finished in clean off-white with a horizontal tricolore chest band, minimalist red devil emblem, and heritage Adidas Trefoil mark.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=IY7806', 1,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/00807ed890c5497f89bbcd4bae02a308_9366/Manchester_United_24-25_Third_Jersey_White_IY7806_HM1.jpg',
  'Manchester United 2024/25 Third Jersey Front View',
  NULL, NULL,
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'IY7806', 'Adidas AEROREADY', 'Regular Fit'
);

-- ============================================================================
-- 2. REAL MADRID
-- ============================================================================
CALL upsert_kolekt_product(
  'football-jerseys', 'adidas', 'real-madrid',
  'Real Madrid 2024/25 Home Jersey',
  'real-madrid-2024-25-home-jersey',
  'Featured', '2024/2025', 'Home Jersey', 'White / Black',
  'Minimalist Real Madrid 2024/25 home shirt inspired by traditional Madrilenian chulapo houndstooth patterning, finished with clean monochrome black three-stripes and embroidered club crest.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=IU5011', 1,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/bba09c80cdf3416c9957d5ea0dee0738_9366/IU5011_HM1.jpg',
  'Real Madrid 2024/25 Home Jersey Front View',
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/15842c1060dc4e12a9f9a272f8ac5ea0_9366/Real_Madrid_24-25_Home_Jersey_White_IU5011_HM3_hover.jpg',
  'Real Madrid 2024/25 Home Jersey Back View',
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'IU5011', 'Adidas AEROREADY', 'Regular Fit'
);

CALL upsert_kolekt_product(
  'football-jerseys', 'adidas', 'real-madrid',
  'Real Madrid 2024/25 Away Jersey',
  'real-madrid-2024-25-away-jersey',
  NULL, '2024/2025', 'Away Jersey', 'Orange / Night Sky',
  'Vibrant orange Real Madrid 2024/25 away jersey nodding to the iconic 2013/14 European triumph, accented with subtle geometric jacquard texture and dark navy branding.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=IU5013', 0,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/3308086a783f43b2a6b309b13c693f71_9366/IU5013_HM1.jpg',
  'Real Madrid 2024/25 Away Jersey Front View',
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/656b258d257f4911853ab990424b1889_9366/Real_Madrid_24-25_Away_Jersey_Orange_IU5013_HM3_hover.jpg',
  'Real Madrid 2024/25 Away Jersey Back View',
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'IU5013', 'Adidas AEROREADY', 'Regular Fit'
);

CALL upsert_kolekt_product(
  'football-jerseys', 'adidas', 'real-madrid',
  'Real Madrid 2025/26 Third Jersey',
  'real-madrid-2025-26-third-jersey',
  '25/26 Season', '2025/2026', 'Third Jersey', 'Blue / White',
  'Real Madrid 2025/26 third shirt pairing rich royal blue tonal fabric with crisp white Originals Trefoil heritage trim and ribbed collar detailing.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=JV5845', 0,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/7355abe9c0ce4ab9a6ae6b448cd03b15_9366/Real_Madrid_25-26_Third_Jersey_Blue_JV5845_21_model.jpg',
  'Real Madrid 2025/26 Third Jersey Front View',
  NULL, NULL,
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'JV5845', 'Adidas AEROREADY', 'Regular Fit'
);

-- ============================================================================
-- 3. FC BARCELONA
-- ============================================================================
CALL upsert_kolekt_product(
  'football-jerseys', 'nike', 'fc-barcelona',
  'FC Barcelona Home Match Jersey',
  'fc-barcelona-home-match-jersey',
  'Featured', '2025/2026', 'Home Jersey', 'Deep Royal Blue / Noble Red',
  'Official FC Barcelona Nike Dri-FIT ADV Match home jersey showcasing classic Blaugrana vertical striping, engineered breathable knit zones, and club gold accents.',
  'Official Merchandise', 'https://www.nike.com/w?q=FC+Barcelona+Jersey', 1,
  'https://static.nike.com/a/images/t_web_pw_592_v2/f_auto/u_9ddf04c7-2a9a-4d76-add1-d15af8f0263d,c_scale,fl_relative,w_1.0,h_1.0,fl_layer_apply/7c58d501-c516-453c-b966-72534e429cef/FCB+M+NK+DFADV+JSY+SS+MATCH+HM.png',
  'FC Barcelona Home Match Jersey Front View',
  NULL, NULL,
  'https://www.nike.com/', 'Nike Official', 'Nike Official Product Imagery',
  'FCB-DFADV-HM', 'Nike Dri-FIT ADV', 'Slim / Match Fit'
);

-- ============================================================================
-- 4. LIVERPOOL FC
-- ============================================================================
CALL upsert_kolekt_product(
  'football-jerseys', 'adidas', 'liverpool',
  'Liverpool FC 2025/26 Home Jersey',
  'liverpool-fc-2025-26-home-jersey',
  '25/26 Season', '2025/2026', 'Home Jersey', 'Red / White',
  'Liverpool FC 2025/26 home jersey in signature Anfield red with crisp white three-stripe shoulder piping and clean athletic tailoring.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=JV6436', 1,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/30fa6eaffeb84ba79e481b3de0c08595_9366/Liverpool_FC_25-26_Home_Jersey_Red_JV6436_20_02_hover_model.jpg',
  'Liverpool FC 2025/26 Home Jersey Front View',
  NULL, NULL,
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'JV6436', 'Adidas AEROREADY', 'Regular Fit'
);

CALL upsert_kolekt_product(
  'football-jerseys', 'adidas', 'liverpool',
  'Liverpool FC 2025/26 Away Authentic Jersey',
  'liverpool-fc-2025-26-away-authentic-jersey',
  '25/26 Season', '2025/2026', 'Away Jersey', 'Off-White / Crimson / Black',
  'Liverpool FC 2025/26 away authentic shirt crafted in warm ecru off-white with dark contrast trim, crimson club crest shield, and breathable match-grade knit.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=JV6488', 1,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/d2aa96d4f4d94f92aac9aa2d7cfc1583_9366/Liverpool_FC_25-26_Away_Authentic_Jersey_White_JV6488_HM1.jpg',
  'Liverpool FC 2025/26 Away Authentic Jersey Front View',
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/56428eaf346b4a4aa86927927eb5968c_9366/Liverpool_FC_25-26_Away_Jersey_White_JV6487_23_hover_model.jpg',
  'Liverpool FC 2025/26 Away Jersey Alternate View',
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'JV6488', 'Adidas HEAT.RDY', 'Authentic Fit'
);

-- ============================================================================
-- 5. ARSENAL
-- ============================================================================
CALL upsert_kolekt_product(
  'football-jerseys', 'adidas', 'arsenal',
  'Arsenal 2024/25 Home Jersey',
  'arsenal-2024-25-home-jersey',
  'Cannon Crest', '2024/2025', 'Home Jersey', 'Better Scarlet / White / Navy',
  'Arsenal 2024/25 home jersey pairing classic red torso and white sleeves with deep navy side panels and a clean standalone Cannon crest.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=IT6141', 0,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/ae3acba94965425d920111e06c589522_9366/Arsenal_24-25_Home_Jersey_Red_IT6141_HM1.jpg',
  'Arsenal 2024/25 Home Jersey Front View',
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/8501ad2a1918491790b8143c49659c2b_9366/Arsenal_24-25_Home_Authentic_Jersey_Red_IT6140_HM3_hover.jpg',
  'Arsenal 2024/25 Home Authentic Full Look',
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'IT6141 / IT6140', 'Adidas AEROREADY', 'Regular Fit'
);

CALL upsert_kolekt_product(
  'football-jerseys', 'adidas', 'arsenal',
  'Arsenal 2025/26 Home Authentic Jersey',
  'arsenal-2025-26-home-authentic-jersey',
  '25/26 Season', '2025/2026', 'Home Jersey', 'Red / White',
  'Arsenal 2025/26 home authentic shirt featuring streamlined red-and-white North London proportions, full club crest, and subtle tonal knit detailing.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=JI9516', 1,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/b4e7e2f40aa64a1f92a8132a6c81b574_9366/Arsenal_25-26_Home_Authentic_Jersey_Red_JI9516_HM1.jpg',
  'Arsenal 2025/26 Home Authentic Jersey Front View',
  NULL, NULL,
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'JI9516', 'Adidas HEAT.RDY', 'Authentic Fit'
);

CALL upsert_kolekt_product(
  'football-jerseys', 'adidas', 'arsenal',
  'Arsenal 2025/26 Away Jersey',
  'arsenal-2025-26-away-jersey',
  '25/26 Season', '2025/2026', 'Away Jersey', 'Navy Blue / Metallic',
  'Arsenal 2025/26 away shirt finished in deep midnight blue with geometric lightning-inspired texture and crisp contrasting shoulder stripes.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=JI9511', 0,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/128e25c2738540e6a8212a38f5b29e85_9366/Arsenal_25-26_Away_Jersey_Blue_JI9511_23_hover_model.jpg',
  'Arsenal 2025/26 Away Jersey Front View',
  NULL, NULL,
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'JI9511', 'Adidas AEROREADY', 'Regular Fit'
);

-- ============================================================================
-- 6. CHELSEA FC
-- ============================================================================
CALL upsert_kolekt_product(
  'football-jerseys', 'nike', 'chelsea',
  'Chelsea FC Home Match Jersey',
  'chelsea-fc-home-match-jersey',
  'Match Edition', '2025/2026', 'Home Jersey', 'Royal Blue / Yellow',
  'Chelsea FC official Nike Dri-FIT ADV home match jersey in vivid royal blue with tailored collar construction and subtle tonal architectural pattern.',
  'Official Merchandise', 'https://www.nike.com/w?q=Chelsea+FC+Jersey', 0,
  'https://static.nike.com/a/images/t_web_pw_592_v2/f_auto/u_9ddf04c7-2a9a-4d76-add1-d15af8f0263d,c_scale,fl_relative,w_1.0,h_1.0,fl_layer_apply/9d37d9e6-dfab-461e-b90e-2782858f59f7/CFC+M+NK+DFADV+JSY+SS+MATCH+HM.png',
  'Chelsea FC Home Match Jersey Front View',
  NULL, NULL,
  'https://www.nike.com/', 'Nike Official', 'Nike Official Product Imagery',
  'CFC-DFADV-HM', 'Nike Dri-FIT ADV', 'Match Fit'
);

CALL upsert_kolekt_product(
  'football-jerseys', 'nike', 'chelsea',
  'Chelsea FC Away Stadium Jersey',
  'chelsea-fc-away-stadium-jersey',
  NULL, '2025/2026', 'Away Jersey', 'Off-White / Navy / Red',
  'Clean Chelsea FC Nike Dri-FIT Stadium away jersey combining a light neutral canvas with understated club accents and breathable everyday comfort.',
  'Official Merchandise', 'https://www.nike.com/w?q=Chelsea+FC+Away+Jersey', 0,
  'https://static.nike.com/a/images/t_web_pw_592_v2/f_auto/u_9ddf04c7-2a9a-4d76-add1-d15af8f0263d,c_scale,fl_relative,w_1.0,h_1.0,fl_layer_apply/44596382-3c90-442c-8c53-fa08ff24d18d/CFC+M+NK+DF+JSY+SS+STAD+AW.png',
  'Chelsea FC Away Stadium Jersey Front View',
  NULL, NULL,
  'https://www.nike.com/', 'Nike Official', 'Nike Official Product Imagery',
  'CFC-DF-AW', 'Nike Dri-FIT', 'Standard Fit'
);

-- ============================================================================
-- 7. MANCHESTER CITY
-- ============================================================================
CALL upsert_kolekt_product(
  'football-jerseys', 'puma', 'manchester-city',
  'Manchester City 2025/26 Home Jersey',
  'manchester-city-2025-26-home-jersey',
  'Featured', '2025/2026', 'Home Jersey', 'Sky Blue / White',
  'Official PUMA Manchester City 2025/26 home jersey in signature sky blue introducing a diagonal white sash graphic and lightweight dryCELL comfort.',
  'Official Merchandise', 'https://id.puma.com/', 1,
  'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/780338/01/mod01/fnd/IDN/fmt/png/Manchester-City-25/26-Home-Jersey-Men',
  'Manchester City 2025/26 Home Jersey Front View',
  NULL, NULL,
  'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery',
  '780338-01', 'PUMA dryCELL', 'Regular Fit'
);

CALL upsert_kolekt_product(
  'football-jerseys', 'puma', 'manchester-city',
  'Manchester City x C.P. Company Authentic Jersey',
  'manchester-city-cp-company-authentic-jersey',
  'Special Edition', '2025/2026', 'Special Edition', 'Charcoal / Slate',
  'Limited-edition collaborative football jersey between Manchester City, PUMA, and Italian technical outerwear label C.P. Company, constructed in ultra-lightweight ULTRAWEAVE fabric.',
  'Official Merchandise', 'https://id.puma.com/', 0,
  'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/787676/08/mod01/fnd/IDN/fmt/png/Manchester-City-x-C.P.-Company-Authentic-Football-Jersey-Men',
  'Manchester City x C.P. Company Authentic Jersey Front View',
  NULL, NULL,
  'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery',
  '787676-08', 'PUMA ULTRAWEAVE', 'Performance Fit'
);

-- ============================================================================
-- 8. JUVENTUS
-- ============================================================================
CALL upsert_kolekt_product(
  'football-jerseys', 'adidas', 'juventus',
  'Juventus 2024/25 Home Jersey',
  'juventus-2024-25-home-jersey',
  NULL, '2024/2025', 'Home Jersey', 'White / Black',
  'Clean monochromatic Juventus 2024/25 home jersey pairing wide Bianconeri vertical stripes with subtle lunar-surface embossed jacquard texture.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=IS8002', 0,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/2b119c8986e84f93bb12f461e3c5f39c_9366/Juventus_24-25_Home_Jersey_White_IS8002_HM1.jpg',
  'Juventus 2024/25 Home Jersey Front View',
  NULL, NULL,
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'IS8002', 'Adidas AEROREADY', 'Regular Fit'
);

-- ============================================================================
-- 9. BAYERN MUNICH
-- ============================================================================
CALL upsert_kolekt_product(
  'football-jerseys', 'adidas', 'bayern-munich',
  'FC Bayern Munich 2024/25 Home Jersey',
  'fc-bayern-munich-2024-25-home-jersey',
  NULL, '2024/2025', 'Home Jersey', 'Triple Red',
  'FC Bayern Munich 2024/25 home jersey executed in three tonal shades of red inspired by Bavarian diamonds with crisp dark accents.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=IT8511', 0,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/08878adbb6194d28acf0245d8506a0e4_9366/IT8511_HM1.jpg',
  'FC Bayern Munich 2024/25 Home Jersey Front View',
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/8b51b538943d4e9dbde1930e5239c830_9366/FC_Bayern_24-25_Home_Jersey_Red_IT8511_HM3_hover.jpg',
  'FC Bayern Munich 2024/25 Home Jersey Back View',
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'IT8511', 'Adidas AEROREADY', 'Regular Fit'
);

CALL upsert_kolekt_product(
  'football-jerseys', 'adidas', 'bayern-munich',
  'FC Bayern Munich 2025/26 Home Jersey',
  'fc-bayern-munich-2025-26-home-jersey',
  '25/26 Season', '2025/2026', 'Home Jersey', 'Red / White',
  'FC Bayern Munich 2025/26 home shirt combining iconic Bavarian red with a bold white architectural M-motif graphic across the chest.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=JJ2137', 0,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/637467085ad14aad8cb0acf249276c31_9366/Jersey_Home_FC_Bayern_25-26_Merah_JJ2137_000_plp_model.jpg',
  'FC Bayern Munich 2025/26 Home Jersey Front View',
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/e420bf26fa434a3cadd4ecf9aaa70736_9366/FC_Bayern_25-26_Home_Jersey_Red_JJ2137_23_hover_model.jpg',
  'FC Bayern Munich 2025/26 Home Jersey Alternate View',
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'JJ2137', 'Adidas AEROREADY', 'Regular Fit'
);

-- ============================================================================
-- 10. PARIS SAINT-GERMAIN
-- ============================================================================
CALL upsert_kolekt_product(
  'football-jerseys', 'nike', 'paris-saint-germain',
  'Paris Saint-Germain Third Stadium Jersey',
  'paris-saint-germain-third-stadium-jersey',
  NULL, '2024/2025', 'Third Jersey', 'Rust Pink / Black',
  'Paris Saint-Germain Nike Dri-FIT third stadium jersey merging Parisian fashion tones with central racing-stripe detailing and lightweight performance mesh.',
  'Official Merchandise', 'https://www.nike.com/w?q=Paris+Saint-Germain+Jersey', 0,
  'https://static.nike.com/a/images/t_web_pw_592_v2/f_auto/u_9ddf04c7-2a9a-4d76-add1-d15af8f0263d,c_scale,fl_relative,w_1.0,h_1.0,fl_layer_apply/f365ee77-21dd-4f96-b1e3-d5ccf898ba63/PSG+W+NK+DF+JSY+SS+STAD+3R.png',
  'Paris Saint-Germain Third Stadium Jersey Front View',
  NULL, NULL,
  'https://www.nike.com/', 'Nike Official', 'Nike Official Product Imagery',
  'PSG-DF-3R', 'Nike Dri-FIT', 'Standard Fit'
);

-- ============================================================================
-- 11. AC MILAN
-- ============================================================================
CALL upsert_kolekt_product(
  'football-jerseys', 'puma', 'ac-milan',
  'AC Milan Home Jersey',
  'ac-milan-home-jersey',
  'Featured', '2026/2027', 'Home Jersey', 'Red / Black',
  'Official PUMA AC Milan home jersey presenting iconic Rossoneri red-and-black vertical stripes with clean Milanese collar trim and moisture-wicking dryCELL knit.',
  'Official Merchandise', 'https://id.puma.com/', 1,
  'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/784121/01/mod01/fnd/IDN/fmt/png/AC-Milan-26/27-Home-Jersey-Men',
  'AC Milan Home Jersey Front View',
  NULL, NULL,
  'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery',
  '784121-01', 'PUMA dryCELL', 'Regular Fit'
);

CALL upsert_kolekt_product(
  'football-jerseys', 'puma', 'ac-milan',
  'AC Milan Third Jersey',
  'ac-milan-third-jersey',
  NULL, '2026/2027', 'Third Jersey', 'Alternate Edition',
  'AC Milan PUMA third jersey blending contemporary streetwear styling with Milan football heritage and lightweight breathable mesh construction.',
  'Official Merchandise', 'https://id.puma.com/', 0,
  'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/784138/03/mod01/fnd/IDN/fmt/png/AC-Milan-26/27-Third-Jersey-Men',
  'AC Milan Third Jersey Front View',
  NULL, NULL,
  'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery',
  '784138-03', 'PUMA dryCELL', 'Regular Fit'
);

-- ============================================================================
-- 12. BORUSSIA DORTMUND
-- ============================================================================
CALL upsert_kolekt_product(
  'football-jerseys', 'puma', 'borussia-dortmund',
  'Borussia Dortmund Home Jersey',
  'borussia-dortmund-home-jersey',
  NULL, '2026/2027', 'Home Jersey', 'Cyber Yellow / Black',
  'Borussia Dortmund PUMA home shirt in unmistakable BVB yellow with crisp black ribbed collar and cuff details engineered for matchday comfort.',
  'Official Merchandise', 'https://id.puma.com/', 0,
  'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/784088/01/mod01/fnd/IDN/fmt/png/Borussia-Dortmund-26/27-Home-Jersey-Men',
  'Borussia Dortmund Home Jersey Front View',
  NULL, NULL,
  'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery',
  '784088-01', 'PUMA dryCELL', 'Regular Fit'
);

-- ============================================================================
-- 13. NATIONAL TEAMS (Argentina, Germany, Japan, Portugal)
-- ============================================================================
CALL upsert_kolekt_product(
  'national-team-kits', 'adidas', 'argentina',
  'Argentina 2026 Away Authentic Jersey',
  'argentina-2026-away-authentic-jersey',
  'Authentic', '2026', 'Away Jersey', 'Black / Sky Blue',
  'Official Adidas Argentina 2026 away authentic match jersey crafted in midnight black with swirling albiceleste graphic patterns, Originals Trefoil badge, and world champions crest.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=KH3935', 1,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/4f9c791d0bc24d52b254adbb7d9b1a1a_9366/Argentina_26_Away_Authentic_Messi_Jersey_Black_KH3935_HM1.jpg',
  'Argentina 2026 Away Authentic Jersey Front View',
  NULL, NULL,
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'KH3935', 'Adidas HEAT.RDY', 'Authentic Fit'
);

CALL upsert_kolekt_product(
  'national-team-kits', 'adidas', 'germany',
  'Germany 2024 Home Jersey',
  'germany-2024-home-jersey',
  NULL, '2024', 'Home Jersey', 'White / Black / Red / Gold',
  'Official Germany 2024 home shirt featuring a timeless white base accented by eagle-feather inspired national flag gradients across the shoulders.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=IP8139', 0,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/ba98de5c3df64d38913b54d8aeb859ba_9366/Germany_24_Home_Jersey_White_IP8139_01_laydown.jpg',
  'Germany 2024 Home Jersey Front Laydown',
  NULL, NULL,
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'IP8139', 'Adidas AEROREADY', 'Regular Fit'
);

CALL upsert_kolekt_product(
  'retro-classics', 'adidas', 'germany',
  'Germany 2007 Home Retro Jersey',
  'germany-2007-home-retro-jersey',
  'Archival Retro', 'Retro / Classic', 'Retro Jersey', 'White / Black',
  'Official Adidas archival reissue of the classic 2007 Germany home football jersey with vintage paneling and heritage silhouette.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=KD3997', 0,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/94ae188e712c487f9e28e47fcc83803b_9366/Germany_Home_Jersey_2007_White_KD3997_000_plp_model.jpg',
  'Germany 2007 Home Retro Jersey Front View',
  NULL, NULL,
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'KD3997', 'Heritage Pique Knit', 'Relaxed Retro Fit'
);

CALL upsert_kolekt_product(
  'national-team-kits', 'adidas', 'japan',
  'Japan 2026 Home Jersey',
  'japan-2026-home-jersey',
  '2026 Edition', '2026', 'Home Jersey', 'Samurai Blue',
  'Official Adidas Japan 2026 home jersey in deep Samurai Blue featuring intricate tonal horizon linework and refined national crest placement.',
  'Official Merchandise', 'https://www.adidas.co.id/search?q=KD3345', 0,
  'https://assets.adidas.com/images/w_1000,f_auto,q_auto/c7017caf8161419691a16357f4270a7e_9366/Jersey_Home_Jepang_26_Biru_KD3345_000_plp_model.jpg',
  'Japan 2026 Home Jersey Front View',
  NULL, NULL,
  'https://www.adidas.co.id/', 'Adidas Official', 'Adidas Official Product Imagery',
  'KD3345', 'Adidas AEROREADY', 'Regular Fit'
);

CALL upsert_kolekt_product(
  'national-team-kits', 'puma', 'portugal',
  'Portugal 2026 Home Player Jersey',
  'portugal-2026-home-player-jersey',
  'Player Edition', '2026', 'Home Jersey', 'Crimson Red / Emerald',
  'Official PUMA Portugal 2026 home player-issue jersey crafted in rich Portuguese crimson with subtle maritime wave jacquard texture and green trim.',
  'Official Merchandise', 'https://id.puma.com/', 0,
  'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/788141/79/mod01/fnd/IDN/fmt/png/Portugal-2026-Home-Player-Jersey-Men',
  'Portugal 2026 Home Player Jersey Front View',
  NULL, NULL,
  'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery',
  '788141-79', 'PUMA ULTRAWEAVE', 'Performance Fit'
);

CALL upsert_kolekt_product(
  'national-team-kits', 'puma', 'portugal',
  'Portugal 2026 Away Authentic Player Jersey',
  'portugal-2026-away-authentic-player-jersey',
  NULL, '2026', 'Away Jersey', 'Off-White / Green',
  'Official PUMA Portugal 2026 away authentic player jersey engineered with featherlight ULTRAWEAVE fabric and clean modern federation details.',
  'Official Merchandise', 'https://id.puma.com/', 0,
  'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_1200,h_1200/global/788145/77/mod01/fnd/IDN/fmt/png/Portugal-Away-Authentic-Player-Jersey-Men',
  'Portugal 2026 Away Authentic Player Jersey Front View',
  NULL, NULL,
  'https://id.puma.com/', 'PUMA Official', 'PUMA Official Product Imagery',
  '788145-77', 'PUMA ULTRAWEAVE', 'Performance Fit'
);

DROP PROCEDURE IF EXISTS upsert_kolekt_product;
