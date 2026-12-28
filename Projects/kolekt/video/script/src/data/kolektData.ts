export type ProductIllustrationType =
  | 'argentina-away'
  | 'man-united-home'
  | 'ac-milan-home'
  | 'man-city-home'
  | 'japan-home'
  | 'portugal-away'
  | 'germany-retro'
  | 'barcelona-home';

export interface KolektProductItem {
  id: string;
  name: string;
  club: string;
  brand: string;
  season: string;
  category: 'Football Jerseys' | 'National Team Kits' | 'Retro & Classics';
  price: string;
  status: 'Published' | 'Draft';
  featured?: boolean;
  sizes: string[];
  illustration: ProductIllustrationType;
  description: string;
}

/**
 * Shared real KOLEKT catalog dataset used consistently across
 * Scene 01, Scene 03, Scene 04, Scene 05, and Scene 06.
 */
export const KOLEKT_PRODUCTS: KolektProductItem[] = [
  {
    id: 'argentina-2026-away',
    name: 'Argentina 2026 Away Authentic Jersey',
    club: 'Argentina',
    brand: 'Adidas',
    season: '2026',
    category: 'National Team Kits',
    price: 'Rp 2.000.000',
    status: 'Published',
    featured: true,
    sizes: ['S', 'M', 'L', 'XL'],
    illustration: 'argentina-away',
    description:
      'Authentic midnight-navy match jersey with swirling albiceleste graphic detailing, lightweight breathable mesh, and woven federation crest.',
  },
  {
    id: 'man-united-home',
    name: 'Manchester United 24/25 Home Jersey',
    club: 'Manchester United',
    brand: 'Adidas',
    season: '2024/2025',
    category: 'Football Jerseys',
    price: 'Rp 1.200.000',
    status: 'Published',
    featured: true,
    sizes: ['S', 'M', 'L', 'XL'],
    illustration: 'man-united-home',
    description:
      'Official home shirt featuring tonal crimson gradient panels, crisp white three-stripe shoulder trim, and structured crew collar.',
  },
  {
    id: 'ac-milan-home',
    name: 'AC Milan 2026/27 Home Jersey',
    club: 'AC Milan',
    brand: 'Puma',
    season: '2026/2027',
    category: 'Football Jerseys',
    price: 'Rp 1.199.000',
    status: 'Published',
    featured: true,
    sizes: ['S', 'M', 'L', 'XL'],
    illustration: 'ac-milan-home',
    description:
      'Classic red and black vertical stripe silhouette with athletic tapered fit and breathable back panel.',
  },
  {
    id: 'man-city-home',
    name: 'Manchester City 2025/26 Home Jersey',
    club: 'Manchester City',
    brand: 'Puma',
    season: '2025/2026',
    category: 'Football Jerseys',
    price: 'Rp 1.199.000',
    status: 'Published',
    featured: true,
    sizes: ['S', 'M', 'L', 'XL'],
    illustration: 'man-city-home',
    description:
      'Signature sky blue club kit finished with crisp white trim and engineered moisture-wicking fabric.',
  },
  {
    id: 'japan-2026-home',
    name: 'Japan 2026 Home Authentic Jersey',
    club: 'Japan',
    brand: 'Adidas',
    season: '2026',
    category: 'National Team Kits',
    price: 'Rp 1.200.000',
    status: 'Published',
    sizes: ['S', 'M', 'L', 'XL'],
    illustration: 'japan-home',
    description:
      'Deep samurai blue national team jersey with subtle geometric wave pattern and minimal collar construction.',
  },
  {
    id: 'portugal-2026-away',
    name: 'Portugal 2026 Away Player Jersey',
    club: 'Portugal',
    brand: 'Puma',
    season: '2026',
    category: 'National Team Kits',
    price: 'Rp 1.999.000',
    status: 'Published',
    sizes: ['S', 'M', 'L', 'XL'],
    illustration: 'portugal-away',
    description:
      'Clean ivory away kit accented with subtle crimson and forest green trim inspired by classic heritage detailing.',
  },
  {
    id: 'germany-2007-retro',
    name: 'Germany 2007 Home Retro Jersey',
    club: 'Germany',
    brand: 'Adidas',
    season: 'Retro',
    category: 'Retro & Classics',
    price: 'Rp 1.200.000',
    status: 'Published',
    sizes: ['M', 'L', 'XL'],
    illustration: 'germany-retro',
    description:
      'Archival white classic jersey featuring iconic horizontal tricolor chest detail and relaxed vintage cut.',
  },
  {
    id: 'barcelona-home',
    name: 'FC Barcelona 2025/26 Home Jersey',
    club: 'FC Barcelona',
    brand: 'Nike',
    season: '2025/2026',
    category: 'Football Jerseys',
    price: 'Rp 1.979.000',
    status: 'Published',
    sizes: ['S', 'M', 'L', 'XL'],
    illustration: 'barcelona-home',
    description:
      'Deep blaugrana halved match jersey with precision knitted texture and modern athletic collar.',
  },
];

export const KOLEKT_CATEGORIES = [
  { name: 'Football Jerseys', slug: 'football-jerseys', products: 23, status: 'Active' },
  { name: 'National Team Kits', slug: 'national-team-kits', products: 5, status: 'Active' },
  { name: 'Retro & Classics', slug: 'retro-classics', products: 1, status: 'Active' },
  { name: 'Training & Lifestyle', slug: 'training-lifestyle', products: 4, status: 'Active' },
];

export const KOLEKT_COLLECTIONS = [
  { name: 'Argentina', subtitle: 'CONMEBOL', type: 'National Team', products: 3, status: 'Active' },
  { name: 'Home Jerseys', subtitle: 'Primary Club Colors', type: 'Curated', products: 16, status: 'Active' },
  { name: 'Manchester United', subtitle: 'Premier League', type: 'Football Club', products: 4, status: 'Active' },
  { name: 'Away & Third Kits', subtitle: 'Alternate Editions', type: 'Curated', products: 6, status: 'Active' },
  { name: 'Real Madrid', subtitle: 'La Liga', type: 'Football Club', products: 3, status: 'Active' },
];
