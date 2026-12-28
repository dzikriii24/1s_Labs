import React from 'react';
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { KOLEKT_PRODUCTS, KolektProductItem } from '../data/kolektData';
import { THEME } from '../theme';
import { ProductCard } from './ProductCard';
import { ProductIllustration } from './ProductIllustrations';

export interface CatalogBrowserProps {
  width?: number;
  height?: number;
  url?: string;
  startFrame?: number;
  activeCategory?: 'All Items' | 'Football Jerseys' | 'National Team Kits' | 'Retro & Classics';
  searchQuery?: string;
  searchFocused?: boolean;
  selectedProduct?: KolektProductItem | null;
  selectedDetailSize?: string;
  orderButtonHighlight?: boolean;
  brandColor?: string;
  collectionsNavLabel?: string;
  showFeaturedSection?: boolean;
  showPromoBanner?: boolean;
  scrollY?: number;
  highlightedProductId?: string;
  perspectiveStart?: number;
  showBrowserChrome?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

const CATEGORIES: Array<'All Items' | 'Football Jerseys' | 'National Team Kits' | 'Retro & Classics'> = [
  'All Items',
  'Football Jerseys',
  'National Team Kits',
  'Retro & Classics',
];

/**
 * High-fidelity, 100% code-built KOLEKT Public Catalog mockup inside a clean
 * floating browser window. Zero screenshots — completely resolution-independent.
 */
export const CatalogBrowser: React.FC<CatalogBrowserProps> = ({
  width = 1520,
  height = 790,
  url = 'kolekt.1slabs.my.id',
  startFrame = 0,
  activeCategory = 'All Items',
  searchQuery = '',
  searchFocused = false,
  selectedProduct = null,
  selectedDetailSize = 'M',
  orderButtonHighlight = false,
  brandColor = THEME.colors.ink,
  collectionsNavLabel = 'Collections',
  showFeaturedSection = true,
  showPromoBanner = false,
  scrollY = 0,
  highlightedProductId,
  perspectiveStart = 4.5,
  showBrowserChrome = true,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - startFrame);

  const entrance = spring({
    frame: local,
    fps,
    config: THEME.springs.gentle,
  });

  const enterY = interpolate(entrance, [0, 1], [34, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const enterScale = interpolate(entrance, [0, 1], [0.96, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rotX = interpolate(entrance, [0, 1], [perspectiveStart, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = interpolate(entrance, [0, 0.4, 1], [0, 1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Filter real KOLEKT products dynamically
  const filteredProducts = KOLEKT_PRODUCTS.filter((p) => {
    const matchCat = activeCategory === 'All Items' || p.category === activeCategory;
    const matchQ =
      searchQuery.trim() === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.club.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQ;
  }).slice(0, 4);

  return (
    <div style={{ perspective: 1800, opacity, ...style }}>
      <div
        style={{
          width,
          height,
          borderRadius: showBrowserChrome ? 18 : 14,
          backgroundColor: '#FFFFFF',
          boxShadow: THEME.shadows.browser,
          border: `1px solid ${THEME.colors.border}`,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          transform: `translateY(${enterY}px) scale(${enterScale}) rotateX(${rotX}deg)`,
        }}
      >
        {/* Minimal Browser Top Chrome */}
        {showBrowserChrome && (
          <div
            style={{
              height: 42,
              minHeight: 42,
              padding: '0 18px',
              backgroundColor: '#FAFAFA',
              borderBottom: `1px solid ${THEME.colors.borderSubtle}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, width: 90 }}>
              <div style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: '#E5E7EB' }} />
              <div style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: '#E5E7EB' }} />
              <div style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: '#E5E7EB' }} />
            </div>

            <div
              style={{
                height: 26,
                padding: '0 22px',
                borderRadius: 7,
                backgroundColor: '#F3F4F6',
                fontSize: 12.5,
                fontWeight: 500,
                color: THEME.colors.inkSecondary,
                display: 'flex',
                alignItems: 'center',
                gap: 7,
              }}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              <span>{url}</span>
            </div>

            <div style={{ width: 90 }} />
          </div>
        )}

        {/* Code-Built KOLEKT Public Catalog Viewport */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            overflow: 'hidden',
            backgroundColor: '#FFFFFF',
          }}
        >
          {/* KOLEKT Navbar */}
          <div
            style={{
              height: 62,
              padding: '0 44px',
              borderBottom: `1px solid ${THEME.colors.borderSubtle}`,
              backgroundColor: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              position: 'relative',
              zIndex: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
              <Img
                src={staticFile('assets/brand/logo-kolekt.png')}
                style={{ height: 22, width: 'auto', display: 'block', objectFit: 'contain' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 13.5, fontWeight: 500 }}>
                <span style={{ color: THEME.colors.ink, fontWeight: 600 }}>Catalog</span>
                <span style={{ color: THEME.colors.inkSecondary }}>Categories</span>
                <span
                  style={{
                    color: collectionsNavLabel !== 'Collections' ? brandColor : THEME.colors.inkSecondary,
                    fontWeight: collectionsNavLabel !== 'Collections' ? 600 : 500,
                  }}
                >
                  {collectionsNavLabel}
                </span>
                <span style={{ color: THEME.colors.inkSecondary }}>Brands</span>
                <span style={{ color: THEME.colors.inkSecondary }}>About</span>
              </div>
            </div>

            {/* Search Input Pill */}
            <div
              style={{
                width: 248,
                height: 36,
                padding: '0 14px',
                borderRadius: 10,
                backgroundColor: searchFocused ? '#FFFFFF' : '#F8FAFC',
                border: `1.5px solid ${searchFocused ? brandColor : THEME.colors.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 13,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#737373" strokeWidth="2.2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <span style={{ color: searchQuery ? THEME.colors.ink : '#9CA3AF', fontWeight: searchQuery ? 500 : 400 }}>
                  {searchQuery || 'Search catalog...'}
                </span>
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#9CA3AF',
                  padding: '2px 6px',
                  borderRadius: 5,
                  border: '1px solid #E5E7EB',
                  backgroundColor: '#FFFFFF',
                }}
              >
                ⌘K
              </span>
            </div>
          </div>

          {/* Scrollable Catalog Canvas */}
          <div
            style={{
              padding: '26px 44px 36px',
              transform: `translateY(${-scrollY}px)`,
            }}
          >
            {/* Optional Promo Banner (toggled in Scene 05) */}
            {showPromoBanner && (
              <div
                style={{
                  marginBottom: 18,
                  padding: '12px 20px',
                  borderRadius: 12,
                  backgroundColor: brandColor,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                <span>New Season 2026 Official Match Editions — Available Now</span>
                <span style={{ fontWeight: 700, fontSize: 12 }}>Explore Collection →</span>
              </div>
            )}

            {/* Compact Editorial Hero Banner */}
            <div
              style={{
                borderRadius: 16,
                padding: '28px 36px',
                background: `linear-gradient(135deg, ${brandColor} 0%, #0F172A 100%)`,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 24,
              }}
            >
              <div style={{ maxWidth: 520 }}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    opacity: 0.72,
                    marginBottom: 8,
                  }}
                >
                  CURATED PRODUCT ARCHIVE
                </div>
                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 700,
                    letterSpacing: '-0.03em',
                    lineHeight: 1.12,
                    marginBottom: 8,
                  }}
                >
                  Your Club. Your Colors.
                </div>
                <div style={{ fontSize: 14, opacity: 0.82, lineHeight: 1.45 }}>
                  Explore verified match jerseys and seasonal drops with structured sizing and instant ordering.
                </div>
              </div>

              {/* Clean Trio of Vector Jersey Miniatures inside Hero */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {(['argentina-away', 'man-united-home', 'japan-home'] as const).map((t) => (
                  <div
                    key={t}
                    style={{
                      width: 96,
                      height: 112,
                      borderRadius: 12,
                      overflow: 'hidden',
                      border: '1px solid rgba(255,255,255,0.16)',
                    }}
                  >
                    <ProductIllustration type={t} size={86} />
                  </div>
                ))}
              </div>
            </div>

            {/* Category Navigation Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 20,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <div
                      key={cat}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 999,
                        fontSize: 13,
                        fontWeight: isActive ? 600 : 500,
                        backgroundColor: isActive ? brandColor : '#F4F4F5',
                        color: isActive ? '#FFFFFF' : THEME.colors.inkSecondary,
                      }}
                    >
                      {cat}
                    </div>
                  );
                })}
              </div>
              <span style={{ fontSize: 13, fontWeight: 500, color: THEME.colors.inkMuted }}>
                {filteredProducts.length} items shown
              </span>
            </div>

            {/* Featured Product Grid (can be toggled in Scene 05) */}
            {showFeaturedSection && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  gap: 20,
                }}
              >
                {filteredProducts.map((item, idx) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    startFrame={startFrame + 14 + idx * 5}
                    brandColor={brandColor}
                    highlighted={highlightedProductId === item.id}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Smooth Product Detail Drawer / View (Scene 03) */}
          {selectedProduct && (
            <div
              style={{
                position: 'absolute',
                inset: '62px 0 0 0',
                backgroundColor: '#FFFFFF',
                zIndex: 25,
                padding: '34px 48px',
                display: 'grid',
                gridTemplateColumns: '1.05fr 1fr',
                gap: 48,
                alignItems: 'center',
              }}
            >
              {/* Left Product Visual */}
              <div
                style={{
                  height: 540,
                  borderRadius: 18,
                  overflow: 'hidden',
                  border: `1px solid ${THEME.colors.border}`,
                }}
              >
                <ProductIllustration type={selectedProduct.illustration} size={410} />
              </div>

              {/* Right Details & Order Action */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: THEME.colors.inkMuted }}>
                  {selectedProduct.category} · {selectedProduct.club} · {selectedProduct.brand}
                </div>
                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 700,
                    color: THEME.colors.ink,
                    letterSpacing: '-0.03em',
                    lineHeight: 1.15,
                  }}
                >
                  {selectedProduct.name}
                </div>
                <div style={{ fontSize: 28, fontWeight: 700, color: brandColor }}>
                  {selectedProduct.price}
                </div>
                <div style={{ fontSize: 15, color: THEME.colors.inkSecondary, lineHeight: 1.55 }}>
                  {selectedProduct.description}
                </div>

                {/* Size Selector */}
                <div style={{ marginTop: 6 }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: THEME.colors.inkMuted,
                      letterSpacing: '0.08em',
                      marginBottom: 10,
                    }}
                  >
                    SELECT SIZE · {selectedDetailSize}
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {selectedProduct.sizes.map((sz) => {
                      const active = sz === selectedDetailSize;
                      return (
                        <div
                          key={sz}
                          style={{
                            width: 52,
                            height: 44,
                            borderRadius: 10,
                            border: `1.5px solid ${active ? brandColor : THEME.colors.border}`,
                            backgroundColor: active ? brandColor : '#FFFFFF',
                            color: active ? '#FFFFFF' : THEME.colors.ink,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 14,
                            fontWeight: 600,
                          }}
                        >
                          {sz}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Order CTA */}
                <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                  <div
                    style={{
                      flex: 1,
                      height: 52,
                      borderRadius: 11,
                      backgroundColor: orderButtonHighlight ? THEME.colors.accent : brandColor,
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                      fontSize: 15,
                      fontWeight: 600,
                      transform: orderButtonHighlight ? 'scale(0.985)' : 'scale(1)',
                    }}
                  >
                    <span>Order via WhatsApp</span>
                  </div>
                  <div
                    style={{
                      width: 116,
                      height: 52,
                      borderRadius: 11,
                      border: `1.5px solid ${THEME.colors.border}`,
                      color: THEME.colors.ink,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  >
                    Size Chart
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Optional overlay slot (AnimatedCursor, etc.) */}
          {children}
        </div>
      </div>
    </div>
  );
};
