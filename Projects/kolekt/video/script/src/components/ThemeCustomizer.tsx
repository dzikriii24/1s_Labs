import React from 'react';
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { KOLEKT_PRODUCTS } from '../data/kolektData';
import { THEME } from '../theme';
import { ProductIllustration } from './ProductIllustrations';

export type CustomizerTab = 'theme' | 'navigation' | 'sections';

interface ThemeCustomizerProps {
  activeTab: CustomizerTab;
  brandColor: string;
  selectedSwatchHex: string;
  collectionsLabel: string;
  featuredEnabled: boolean;
  featuredScale: number; // smooth 0..1 animation for section expand/collapse
  promoEnabled: boolean;
  promoScale: number; // smooth 0..1 animation for promo banner expand/collapse
  width?: number;
  height?: number;
  startFrame?: number;
  children?: React.ReactNode;
}

const SWATCHES = [
  { hex: '#171717', name: 'Charcoal' },
  { hex: '#1E3A8A', name: 'Deep Navy' },
  { hex: '#0F766E', name: 'Forest Teal' },
  { hex: '#9F1239', name: 'Crimson' },
];

/**
 * Code-built KOLEKT Visual Studio & Theme Customizer split interface:
 * Left control panel (Theme Colors, Navigation Labels, Section Toggles)
 * synchronized in real time with the Right Live Catalog Preview.
 */
export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({
  activeTab,
  brandColor,
  selectedSwatchHex,
  collectionsLabel,
  featuredEnabled,
  featuredScale,
  promoEnabled,
  promoScale,
  width = 1520,
  height = 790,
  startFrame = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: THEME.springs.gentle,
  });

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 18,
        backgroundColor: '#FFFFFF',
        boxShadow: THEME.shadows.browser,
        border: `1px solid ${THEME.colors.border}`,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        opacity: interpolate(enter, [0, 0.45, 1], [0, 1, 1]),
        transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px) scale(${interpolate(enter, [0, 1], [0.97, 1])})`,
      }}
    >
      {/* Top Studio Bar */}
      <div
        style={{
          height: 50,
          minHeight: 50,
          padding: '0 22px',
          backgroundColor: '#FAFAFA',
          borderBottom: `1px solid ${THEME.colors.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Img
            src={staticFile('assets/brand/logo-kolekt.png')}
            style={{ height: 18, width: 'auto', objectFit: 'contain' }}
          />
          <span style={{ color: THEME.colors.borderStrong }}>/</span>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: THEME.colors.ink }}>
            Visual Studio & Theme
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              padding: '5px 12px',
              borderRadius: 999,
              backgroundColor: THEME.colors.successSoft,
              color: THEME.colors.success,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            ● Live Sync Active
          </span>
          <div
            style={{
              padding: '7px 14px',
              borderRadius: 8,
              backgroundColor: brandColor,
              color: '#FFFFFF',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            Publish Live
          </div>
        </div>
      </div>

      {/* Split Workspace: Left Controls (390px) + Right Real-Time Live Preview */}
      <div style={{ position: 'relative', flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left Control Inspector */}
        <div
          style={{
            width: 400,
            minWidth: 400,
            backgroundColor: '#FFFFFF',
            borderRight: `1px solid ${THEME.colors.border}`,
            padding: '22px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          {/* Mode Tabs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 6,
              padding: 4,
              borderRadius: 11,
              backgroundColor: '#F3F4F6',
            }}
          >
            {(
              [
                { id: 'theme', label: 'Theme' },
                { id: 'navigation', label: 'Navigation' },
                { id: 'sections', label: 'Sections' },
              ] as const
            ).map((t) => {
              const active = activeTab === t.id;
              return (
                <div
                  key={t.id}
                  style={{
                    height: 36,
                    borderRadius: 8,
                    backgroundColor: active ? '#FFFFFF' : 'transparent',
                    color: active ? THEME.colors.ink : THEME.colors.inkMuted,
                    boxShadow: active ? '0 1px 3px rgba(15,23,42,0.08)' : undefined,
                    fontSize: 13,
                    fontWeight: active ? 600 : 500,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {t.label}
                </div>
              );
            })}
          </div>

          {/* PANEL 1: THEME & BRAND COLORS */}
          {activeTab === 'theme' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: THEME.colors.inkMuted, letterSpacing: '0.08em', marginBottom: 12 }}>
                  BRAND PRIMARY COLOR
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {SWATCHES.map((sw) => {
                    const selected = selectedSwatchHex === sw.hex;
                    return (
                      <div
                        key={sw.hex}
                        style={{
                          padding: '12px 14px',
                          borderRadius: 12,
                          border: `1.5px solid ${selected ? sw.hex : THEME.colors.border}`,
                          backgroundColor: selected ? '#F8FAFC' : '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                        }}
                      >
                        <div
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 999,
                            backgroundColor: sw.hex,
                            boxShadow: selected ? `0 0 0 3px #FFFFFF, 0 0 0 5px ${sw.hex}` : undefined,
                          }}
                        />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: THEME.colors.ink }}>{sw.name}</div>
                          <div style={{ fontSize: 11, fontFamily: 'monospace', color: THEME.colors.inkMuted }}>
                            {sw.hex}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  padding: 16,
                  borderRadius: 12,
                  backgroundColor: '#F8FAFC',
                  border: `1px solid ${THEME.colors.border}`,
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: THEME.colors.inkMuted, marginBottom: 10 }}>
                  TYPOGRAPHY & RADIUS
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
                  <span style={{ color: THEME.colors.inkSecondary }}>Heading Font</span>
                  <span style={{ fontWeight: 600, color: THEME.colors.ink }}>Inter</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: THEME.colors.inkSecondary }}>Card Radius</span>
                  <span style={{ fontWeight: 600, color: THEME.colors.ink }}>12px</span>
                </div>
              </div>
            </div>
          )}

          {/* PANEL 2: NAVIGATION LABELS */}
          {activeTab === 'navigation' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: THEME.colors.inkMuted, letterSpacing: '0.08em', marginBottom: 4 }}>
                HEADER NAVIGATION LABELS
              </div>
              {[
                { label: 'Catalog', route: '/products', editing: false },
                { label: 'Categories', route: '/categories', editing: false },
                { label: collectionsLabel, route: '/collections', editing: true },
                { label: 'Brands', route: '/brands', editing: false },
                { label: 'About', route: '/about', editing: false },
              ].map((nav) => (
                <div
                  key={nav.route}
                  style={{
                    padding: '11px 14px',
                    borderRadius: 11,
                    border: `1.5px solid ${nav.editing ? brandColor : THEME.colors.border}`,
                    backgroundColor: nav.editing ? '#F8FAFC' : '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: THEME.colors.ink }}>
                      {nav.label}
                      {nav.editing && (
                        <span style={{ color: brandColor, marginLeft: 1 }}>|</span>
                      )}
                    </div>
                    <div style={{ fontSize: 11.5, color: THEME.colors.inkMuted }}>{nav.route}</div>
                  </div>
                  <span style={{ fontSize: 12, color: THEME.colors.inkSubtle }}>⋮⋮</span>
                </div>
              ))}
            </div>
          )}

          {/* PANEL 3: SECTION MANAGEMENT */}
          {activeTab === 'sections' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: THEME.colors.inkMuted, letterSpacing: '0.08em', marginBottom: 4 }}>
                HOMEPAGE SECTIONS
              </div>
              {[
                { name: 'Announcement Promo Strip', enabled: promoEnabled, sub: 'Top campaign bar' },
                { name: 'Hero Banner', enabled: true, sub: 'Editorial showcase' },
                { name: 'Featured Products', enabled: featuredEnabled, sub: '4-column catalog grid' },
                { name: 'Category Explorer', enabled: true, sub: 'Quick taxonomy pills' },
              ].map((sec) => (
                <div
                  key={sec.name}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 12,
                    border: `1px solid ${THEME.colors.border}`,
                    backgroundColor: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: THEME.colors.ink }}>{sec.name}</div>
                    <div style={{ fontSize: 11.5, color: THEME.colors.inkMuted, marginTop: 2 }}>{sec.sub}</div>
                  </div>
                  {/* Animated Toggle Pill */}
                  <div
                    style={{
                      width: 44,
                      height: 24,
                      borderRadius: 999,
                      backgroundColor: sec.enabled ? brandColor : '#E5E7EB',
                      padding: 3,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: sec.enabled ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 999,
                        backgroundColor: '#FFFFFF',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Real-Time Live Catalog Preview Canvas */}
        <div
          style={{
            flex: 1,
            backgroundColor: '#F3F4F6',
            padding: 24,
            display: 'flex',
            alignItems: 'stretch',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              flex: 1,
              backgroundColor: '#FFFFFF',
              borderRadius: 14,
              border: `1px solid ${THEME.colors.border}`,
              boxShadow: THEME.shadows.subtle,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Live Preview Navbar */}
            <div
              style={{
                height: 52,
                padding: '0 28px',
                borderBottom: `1px solid ${THEME.colors.borderSubtle}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <Img
                  src={staticFile('assets/brand/logo-kolekt.png')}
                  style={{ height: 18, width: 'auto', objectFit: 'contain' }}
                />
                <div style={{ display: 'flex', gap: 18, fontSize: 12.5, fontWeight: 500 }}>
                  <span style={{ color: THEME.colors.ink, fontWeight: 600 }}>Catalog</span>
                  <span style={{ color: THEME.colors.inkSecondary }}>Categories</span>
                  <span
                    style={{
                      color: collectionsLabel !== 'Collections' ? brandColor : THEME.colors.inkSecondary,
                      fontWeight: collectionsLabel !== 'Collections' ? 700 : 500,
                    }}
                  >
                    {collectionsLabel}
                  </span>
                  <span style={{ color: THEME.colors.inkSecondary }}>Brands</span>
                </div>
              </div>
              <div
                style={{
                  padding: '6px 12px',
                  borderRadius: 8,
                  backgroundColor: brandColor,
                  color: '#FFFFFF',
                  fontSize: 11.5,
                  fontWeight: 600,
                }}
              >
                Explore Catalog
              </div>
            </div>

            {/* Live Preview Body */}
            <div style={{ padding: '18px 28px', flex: 1, overflow: 'hidden' }}>
              {/* Smoothly Expanding/Collapsing Promo Strip */}
              <div
                style={{
                  height: Math.round(42 * promoScale),
                  marginBottom: Math.round(14 * promoScale),
                  opacity: promoScale,
                  overflow: 'hidden',
                  borderRadius: 10,
                  backgroundColor: brandColor,
                  color: '#FFFFFF',
                  padding: promoScale > 0.1 ? '0 18px' : '0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                <span>Season 2026 Official Match Editions — Ready to Order</span>
                <span>View All →</span>
              </div>

              {/* Live Branded Hero */}
              <div
                style={{
                  borderRadius: 14,
                  padding: '22px 26px',
                  background: `linear-gradient(135deg, ${brandColor} 0%, #0F172A 100%)`,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 18,
                }}
              >
                <div>
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', opacity: 0.72 }}>
                    LIVE CATALOG PREVIEW
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.03em', marginTop: 4 }}>
                    Your Club. Your Colors.
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  {(['argentina-away', 'japan-home'] as const).map((t) => (
                    <div key={t} style={{ width: 72, height: 84, borderRadius: 10, overflow: 'hidden' }}>
                      <ProductIllustration type={t} size={66} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Smoothly Collapsing/Expanding Featured Products Section */}
              <div
                style={{
                  opacity: featuredScale,
                  transform: `translateY(${(1 - featuredScale) * 14}px) scale(${0.97 + featuredScale * 0.03})`,
                  transformOrigin: 'top center',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <span style={{ fontSize: 16, fontWeight: 700, color: THEME.colors.ink }}>
                    Featured Products
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: brandColor }}>
                    View all →
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
                  {KOLEKT_PRODUCTS.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      style={{
                        borderRadius: 11,
                        border: `1px solid ${THEME.colors.border}`,
                        overflow: 'hidden',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <div style={{ height: 136 }}>
                        <ProductIllustration type={item.illustration} size={112} />
                      </div>
                      <div style={{ padding: '10px 10px 11px' }}>
                        <div
                          style={{
                            fontSize: 11.5,
                            fontWeight: 600,
                            color: THEME.colors.ink,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {item.name}
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: brandColor, marginTop: 3 }}>
                          {item.price}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cursor Overlay Slot */}
        {children}
      </div>
    </div>
  );
};
