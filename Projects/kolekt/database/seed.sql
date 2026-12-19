-- ============================================================================
-- KOLEKT — Initial Structural Seed (Clubs, National Teams, Categories, Brands,
-- Collections, and Editorial Site Settings)
-- NOTE: No fabricated jersey products, prices, or unverified imagery are seeded.
--       Add verified product entries via database/add_jersey_template.sql.
-- ============================================================================

SET NAMES utf8mb4;

-- ----------------------------------------------------------------------------
-- 1. Site Settings (Dynamic Hero Banner & Contact Configuration)
-- ----------------------------------------------------------------------------
INSERT INTO site_settings (setting_key, setting_value) VALUES
  ('platform_name', 'KOLEKT'),
  ('platform_tagline', 'A better way to showcase your products.'),
  ('platform_developer', '1sLabs'),
  ('hero_eyebrow', 'Football Jersey Archive'),
  ('hero_headline', 'Your Club. Your Colors.'),
  ('hero_description', 'Explore football jerseys from iconic clubs and national teams, all in one collection.'),
  ('hero_cta_label', 'Explore Jerseys'),
  ('hero_cta_url', '/products'),
  ('hero_image_url', '/images/banner-studio-rack.jpg'),
  ('contact_email', 'info@1slabs.my.id'),
  ('contact_whatsapp', '6285156296580'),
  ('contact_instagram', 'https://instagram.com/1slabs.id'),
  ('contact_website', 'https://1slabs.my.id'),
  ('contact_location', 'Bandung, Jawa Barat, Indonesia'),
  ('store_name', 'KOLEKT Studio — 1sLabs'),
  ('store_address', 'Bandung, Jawa Barat, Indonesia'),
  ('store_hours', 'Mon – Sat, 10:00 – 20:00 WIB'),
  ('store_appointment_note', 'Coordinate via WhatsApp before visiting so our team can prepare the jerseys you want to inspect.'),
  ('store_map_query', 'Bandung, West Java, Indonesia')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

-- ----------------------------------------------------------------------------
-- 2. Categories (Universal Catalog Architecture — Football Focus First)
-- ----------------------------------------------------------------------------
INSERT INTO categories (name, slug, description, image_url, sort_order, is_active) VALUES
  ('Football Jerseys', 'football-jerseys', 'Match-inspired home, away, third, and special edition shirts from international clubs.', '/images/collection-home.jpg', 1, 1),
  ('National Team Kits', 'national-team-kits', 'International tournament and national federation football jerseys from around the world.', '/images/collection-national.jpg', 2, 1),
  ('Retro & Classics', 'retro-classics', 'Timeless heritage silhouettes and classic archival editions from memorable football eras.', '/images/collection-retro.jpg', 3, 1),
  ('Training & Lifestyle', 'training-lifestyle', 'Pre-match tops, training wear, and minimal off-pitch football lifestyle garments.', '/images/collection-away.jpg', 4, 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  description = VALUES(description),
  image_url = VALUES(image_url),
  sort_order = VALUES(sort_order),
  is_active = VALUES(is_active);

-- ----------------------------------------------------------------------------
-- 3. Brands / Kit Manufacturers
-- ----------------------------------------------------------------------------
INSERT INTO brands (name, slug, logo_url, cover_image_url, description, country, website_url, is_featured, sort_order, is_active) VALUES
  ('Adidas', 'adidas', '/images/brands/adidas.svg', '/images/collection-home.jpg', 'German sportswear house behind iconic three-stripe football kits for leading European clubs and national federations.', 'Germany', 'https://www.adidas.com', 1, 1, 1),
  ('Nike', 'nike', '/images/brands/nike.svg', '/images/collection-away.jpg', 'Global athletic innovator engineering lightweight match and stadium football jerseys across top-flight leagues.', 'United States', 'https://www.nike.com', 1, 2, 1),
  ('Puma', 'puma', '/images/brands/puma.svg', '/images/collection-retro.jpg', 'Heritage sportswear label combining technical football silhouettes with contemporary streetwear direction.', 'Germany', 'https://www.puma.com', 1, 3, 1),
  ('New Balance', 'new-balance', '/images/brands/new-balance.svg', '/images/collection-national.jpg', 'Performance footwear and apparel brand known for refined, understated football club kits.', 'United States', 'https://www.newbalance.com', 1, 4, 1),
  ('Erspo', 'erspo', '/images/brands/erspo.webp', '/images/collection-national.jpg', 'Indonesian sportswear label crafting contemporary football apparel and national team collections.', 'Indonesia', NULL, 1, 5, 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  logo_url = VALUES(logo_url),
  description = VALUES(description),
  country = VALUES(country),
  cover_image_url = VALUES(cover_image_url),
  is_featured = VALUES(is_featured),
  sort_order = VALUES(sort_order),
  is_active = VALUES(is_active);

-- ----------------------------------------------------------------------------
-- 4. Football Clubs (14 Required Initial Clubs — Verified Crest URLs)
-- ----------------------------------------------------------------------------
INSERT INTO clubs (name, short_name, slug, entity_type, league, country, logo_url, cover_image_url, description, is_featured, sort_order, is_active) VALUES
  ('Manchester United', 'Man United', 'manchester-united', 'club', 'Premier League', 'England', 'https://crests.football-data.org/66.png', '/images/collection-home.jpg', 'Historic English football club from Old Trafford, celebrated for its iconic crimson home shirts and heritage silhouettes.', 1, 1, 1),
  ('Real Madrid', 'Real Madrid', 'real-madrid', 'club', 'La Liga', 'Spain', 'https://crests.football-data.org/86.png', '/images/collection-away.jpg', 'Record European champions from Madrid, defined by timeless all-white match kits and minimalist gold accents.', 1, 2, 1),
  ('FC Barcelona', 'Barcelona', 'fc-barcelona', 'club', 'La Liga', 'Spain', 'https://crests.football-data.org/81.png', '/images/collection-home.jpg', 'Catalan powerhouse renowned for its unmistakable Blaugrana stripes and progressive jersey design.', 1, 3, 1),
  ('Liverpool', 'Liverpool', 'liverpool', 'club', 'Premier League', 'England', 'https://crests.football-data.org/64.png', '/images/collection-home.jpg', 'Merseyside club with a storied European legacy and signature all-red Anfield matchwear.', 1, 4, 1),
  ('Arsenal', 'Arsenal', 'arsenal', 'club', 'Premier League', 'England', 'https://crests.football-data.org/57.png', '/images/collection-home.jpg', 'North London club pairing classic red-and-white sleeves with sought-after contemporary away editions.', 1, 5, 1),
  ('Chelsea', 'Chelsea', 'chelsea', 'club', 'Premier League', 'England', 'https://crests.football-data.org/61.png', '/images/collection-away.jpg', 'West London club recognized globally for royal blue home shirts and clean tailored collars.', 1, 6, 1),
  ('Manchester City', 'Man City', 'manchester-city', 'club', 'Premier League', 'England', 'https://crests.football-data.org/65.png', '/images/collection-national.jpg', 'Modern English football force characterized by sky blue home kits and subtle Mancunian graphic motifs.', 1, 7, 1),
  ('Juventus', 'Juventus', 'juventus', 'club', 'Serie A', 'Italy', 'https://crests.football-data.org/109.png', '/images/collection-away.jpg', 'Turin institution synonymous with monochromatic black-and-white Bianconeri stripes and Italian minimalism.', 1, 8, 1),
  ('Bayern Munich', 'Bayern Munich', 'bayern-munich', 'club', 'Bundesliga', 'Germany', 'https://crests.football-data.org/5.png', '/images/collection-home.jpg', 'Bavarian record champions showcasing bold red-and-white club identity across domestic and European campaigns.', 1, 9, 1),
  ('Paris Saint-Germain', 'PSG', 'paris-saint-germain', 'club', 'Ligue 1', 'France', 'https://crests.football-data.org/524.png', '/images/collection-away.jpg', 'Parisian club bridging elite football and high-fashion culture through Hechter-inspired navy kits.', 1, 10, 1),
  ('Inter Milan', 'Inter Milan', 'inter-milan', 'club', 'Serie A', 'Italy', 'https://crests.football-data.org/108.png', '/images/collection-retro.jpg', 'Milanese club famed for its deep blue-and-black Nerazzurri vertical stripes and architectural heritage.', 1, 11, 1),
  ('AC Milan', 'AC Milan', 'ac-milan', 'club', 'Serie A', 'Italy', 'https://crests.football-data.org/98.png', '/images/collection-home.jpg', 'Seven-time European champions wearing classic red-and-black Rossoneri stripes.', 1, 12, 1),
  ('Borussia Dortmund', 'Dortmund', 'borussia-dortmund', 'club', 'Bundesliga', 'Germany', 'https://crests.football-data.org/4.png', '/images/collection-retro.jpg', 'Westphalian club instantly recognizable by its striking yellow-and-black match shirts.', 1, 13, 1),
  ('Tottenham Hotspur', 'Tottenham', 'tottenham-hotspur', 'club', 'Premier League', 'England', 'https://crests.football-data.org/73.png', '/images/collection-away.jpg', 'North London club distinguished by crisp lilywhite home jerseys and refined navy details.', 1, 14, 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  short_name = VALUES(short_name),
  league = VALUES(league),
  country = VALUES(country),
  logo_url = VALUES(logo_url),
  cover_image_url = VALUES(cover_image_url),
  description = VALUES(description),
  is_featured = VALUES(is_featured),
  sort_order = VALUES(sort_order),
  is_active = VALUES(is_active);

-- ----------------------------------------------------------------------------
-- 5. National Teams (9 Initial Federations — Verified Flag Emblems)
-- ----------------------------------------------------------------------------
INSERT INTO clubs (name, short_name, slug, entity_type, league, country, logo_url, cover_image_url, description, is_featured, sort_order, is_active) VALUES
  ('Argentina', 'Argentina', 'argentina', 'national_team', 'CONMEBOL', 'Argentina', 'https://flagcdn.com/w320/ar.png', '/images/collection-national.jpg', 'La Albiceleste — sky blue and white vertical stripes steeped in World Cup history.', 1, 1, 1),
  ('Brazil', 'Brazil', 'brazil', 'national_team', 'CONMEBOL', 'Brazil', 'https://flagcdn.com/w320/br.png', '/images/collection-national.jpg', 'Seleção Brasileira — iconic canary yellow and green football heritage.', 1, 2, 1),
  ('France', 'France', 'france', 'national_team', 'UEFA', 'France', 'https://flagcdn.com/w320/fr.png', '/images/collection-national.jpg', 'Les Bleus — refined midnight navy and tricolore French national match kits.', 1, 3, 1),
  ('Germany', 'Germany', 'germany', 'national_team', 'UEFA', 'Germany', 'https://flagcdn.com/w320/de.png', '/images/collection-national.jpg', 'Die Mannschaft — classic crisp white shirts paired with timeless black accents.', 1, 4, 1),
  ('Portugal', 'Portugal', 'portugal', 'national_team', 'UEFA', 'Portugal', 'https://flagcdn.com/w320/pt.png', '/images/collection-national.jpg', 'A Seleção — deep crimson and emerald green national team jerseys.', 1, 5, 1),
  ('England', 'England', 'england', 'national_team', 'UEFA', 'England', 'https://flagcdn.com/w320/gb-eng.png', '/images/collection-national.jpg', 'The Three Lions — clean white football tailoring with heritage navy trims.', 1, 6, 1),
  ('Netherlands', 'Netherlands', 'netherlands', 'national_team', 'UEFA', 'Netherlands', 'https://flagcdn.com/w320/nl.png', '/images/collection-national.jpg', 'Oranje — unmistakable vibrant orange tournament jerseys.', 1, 7, 1),
  ('Japan', 'Japan', 'japan', 'national_team', 'AFC', 'Japan', 'https://flagcdn.com/w320/jp.png', '/images/collection-national.jpg', 'Samurai Blue — intricate Japanese textile patterns and precision sportswear craft.', 1, 8, 1),
  ('Indonesia', 'Indonesia', 'indonesia', 'national_team', 'AFC', 'Indonesia', 'https://flagcdn.com/w320/id.png', '/images/collection-national.jpg', 'Timnas Garuda — proud crimson and white Indonesian national football kits.', 1, 9, 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  short_name = VALUES(short_name),
  league = VALUES(league),
  country = VALUES(country),
  logo_url = VALUES(logo_url),
  cover_image_url = VALUES(cover_image_url),
  description = VALUES(description),
  is_featured = VALUES(is_featured),
  sort_order = VALUES(sort_order),
  is_active = VALUES(is_active);

-- ----------------------------------------------------------------------------
-- 6. Popular Editorial Collections
-- ----------------------------------------------------------------------------
INSERT INTO collections (name, slug, subtitle, description, image_url, filter_type, filter_value, is_featured, sort_order, is_active) VALUES
  ('Home Jerseys', 'home-jerseys', 'Primary Club Colors', 'Signature matchday home shirts representing each club''s unmistakable identity.', '/images/collection-home.jpg', 'product_type', 'Home Jersey', 1, 1, 1),
  ('Away & Third Kits', 'away-third-kits', 'Alternate Editions', 'Contemporary away and third shirts exploring refined seasonal color palettes.', '/images/collection-away.jpg', 'product_type', 'Away Jersey', 1, 2, 1),
  ('Retro & Classics', 'retro-classics', 'Archival Silhouettes', 'Heritage jerseys inspired by iconic football seasons and vintage collars.', '/images/collection-retro.jpg', 'product_type', 'Retro Jersey', 1, 3, 1),
  ('National Teams', 'national-teams', 'International Stage', 'Tournament jerseys from historic national federations across the globe.', '/images/collection-national.jpg', 'entity_type', 'national_team', 1, 4, 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  subtitle = VALUES(subtitle),
  description = VALUES(description),
  image_url = VALUES(image_url),
  filter_type = VALUES(filter_type),
  filter_value = VALUES(filter_value),
  is_featured = VALUES(is_featured),
  sort_order = VALUES(sort_order),
  is_active = VALUES(is_active);

