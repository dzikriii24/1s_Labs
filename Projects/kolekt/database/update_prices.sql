-- ============================================================================
-- KOLEKT — Official Indonesia Retail Prices (IDR) Update
-- Grounded in official Adidas Indonesia, Nike Indonesia, and PUMA Indonesia MSRP
-- ============================================================================

SET NAMES utf8mb4;

-- Adidas Authentic / HEAT.RDY Match Jerseys (Rp 2.000.000)
UPDATE products SET price = 2000000.00, currency = 'IDR' WHERE slug IN (
  'manchester-united-2024-25-home-authentic-jersey',
  'liverpool-fc-2025-26-away-authentic-jersey',
  'arsenal-2025-26-home-authentic-jersey',
  'argentina-2026-away-authentic-jersey'
);

-- Adidas Fan / Stadium AEROREADY & Heritage Jerseys (Rp 1.200.000)
UPDATE products SET price = 1200000.00, currency = 'IDR' WHERE slug IN (
  'manchester-united-2024-25-third-jersey',
  'real-madrid-2024-25-home-jersey',
  'real-madrid-2024-25-away-jersey',
  'real-madrid-2025-26-third-jersey',
  'liverpool-fc-2025-26-home-jersey',
  'arsenal-2024-25-home-jersey',
  'arsenal-2025-26-away-jersey',
  'juventus-2024-25-home-jersey',
  'fc-bayern-munich-2024-25-home-jersey',
  'fc-bayern-munich-2025-26-home-jersey',
  'germany-2024-home-jersey',
  'germany-2007-home-retro-jersey',
  'japan-2026-home-jersey'
);

-- Nike Match / Dri-FIT ADV Jerseys (Rp 1.979.000)
UPDATE products SET price = 1979000.00, currency = 'IDR' WHERE slug IN (
  'fc-barcelona-home-match-jersey',
  'chelsea-fc-home-match-jersey'
);

-- Nike Stadium / Dri-FIT Replica Jerseys (Rp 1.099.000)
UPDATE products SET price = 1099000.00, currency = 'IDR' WHERE slug IN (
  'chelsea-fc-away-stadium-jersey',
  'paris-saint-germain-third-stadium-jersey'
);

-- PUMA Authentic / ULTRAWEAVE Player Jerseys (Rp 1.999.000)
UPDATE products SET price = 1999000.00, currency = 'IDR' WHERE slug IN (
  'manchester-city-cp-company-authentic-jersey',
  'portugal-2026-home-player-jersey',
  'portugal-2026-away-authentic-player-jersey'
);

-- PUMA Replica / dryCELL Jerseys (Rp 1.199.000)
UPDATE products SET price = 1199000.00, currency = 'IDR' WHERE slug IN (
  'manchester-city-2025-26-home-jersey',
  'ac-milan-home-jersey',
  'ac-milan-third-jersey',
  'borussia-dortmund-home-jersey'
);
