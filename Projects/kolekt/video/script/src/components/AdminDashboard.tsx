import React from 'react';
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  KOLEKT_CATEGORIES,
  KOLEKT_COLLECTIONS,
  KOLEKT_PRODUCTS,
} from '../data/kolektData';
import { THEME } from '../theme';
import { ProductIllustration } from './ProductIllustrations';

export type AdminTab = 'overview' | 'add-product' | 'categories' | 'collections';

interface AdminDashboardProps {
  activeTab: AdminTab;
  typedProductName?: string;
  typedPrice?: string;
  uploadProgress?: number; // 0..100
  savedState?: boolean;
  width?: number;
  height?: number;
  startFrame?: number;
  children?: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: AdminTab | 'visual' | 'theme'; label: string; section: string }> = [
  { id: 'overview', label: 'Dashboard', section: 'OVERVIEW' },
  { id: 'visual', label: 'Visual Studio', section: 'CONTENT' },
  { id: 'add-product', label: 'Products', section: 'CATALOG' },
  { id: 'categories', label: 'Categories', section: 'CATALOG' },
  { id: 'collections', label: 'Collections', section: 'CATALOG' },
  { id: 'theme', label: 'Theme & Appearance', section: 'WEBSITE' },
];

/**
 * 100% code-built KOLEKT Admin CMS mockup faithful to the real application:
 * Dashboard Overview, Add Product + Media Upload, Categories, Collections, Save Toast.
 */
export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  activeTab,
  typedProductName = '',
  typedPrice = '',
  uploadProgress = 0,
  savedState = false,
  width = 1520,
  height = 790,
  startFrame = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - startFrame);

  const entrance = spring({
    frame: local,
    fps,
    config: THEME.springs.gentle,
  });

  const urlSuffix =
    activeTab === 'overview'
      ? ''
      : activeTab === 'add-product'
        ? '/products/new'
        : `/${activeTab}`;

  // Smooth KPI count-up in overview
  const kpiProgress = interpolate(local, [8, 52], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: THEME.easings.editorial,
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
        opacity: interpolate(entrance, [0, 0.45, 1], [0, 1, 1]),
        transform: `translateY(${interpolate(entrance, [0, 1], [28, 0])}px) scale(${interpolate(entrance, [0, 1], [0.97, 1])})`,
      }}
    >
      {/* Clean Browser Bar */}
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
          <span>kolekt.1slabs.my.id/admin{urlSuffix}</span>
        </div>
        <div style={{ width: 90 }} />
      </div>

      {/* Admin Layout: Left Sidebar + Main Workspace */}
      <div style={{ position: 'relative', flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left Sidebar */}
        <div
          style={{
            width: 248,
            minWidth: 248,
            backgroundColor: '#FAFAFA',
            borderRight: `1px solid ${THEME.colors.border}`,
            padding: '20px 14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '2px 10px 20px',
                borderBottom: `1px solid ${THEME.colors.borderSubtle}`,
                marginBottom: 16,
              }}
            >
              <Img
                src={staticFile('assets/brand/logo-kolekt.png')}
                style={{ height: 19, width: 'auto', objectFit: 'contain' }}
              />
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: 5,
                  backgroundColor: '#F1F5F9',
                  color: THEME.colors.inkMuted,
                }}
              >
                CMS
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {NAV_ITEMS.map((item) => {
                const isActive = item.id === activeTab;
                return (
                  <div
                    key={item.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 9,
                      backgroundColor: isActive ? THEME.colors.ink : 'transparent',
                      color: isActive ? '#FFFFFF' : THEME.colors.inkSecondary,
                      fontSize: 13.5,
                      fontWeight: isActive ? 600 : 500,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: 999,
                          backgroundColor: '#60A5FA',
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Account Pill */}
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              backgroundColor: '#FFFFFF',
              border: `1px solid ${THEME.colors.border}`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, color: THEME.colors.ink }}>Store Admin</div>
            <div style={{ fontSize: 11.5, color: THEME.colors.inkMuted }}>Administrator</div>
          </div>
        </div>

        {/* Main Workspace Panel */}
        <div
          style={{
            flex: 1,
            backgroundColor: '#FFFFFF',
            padding: '28px 36px',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {/* VIEW 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 24,
                }}
              >
                <div>
                  <div style={{ fontSize: 26, fontWeight: 700, color: THEME.colors.ink, letterSpacing: '-0.025em' }}>
                    Overview
                  </div>
                  <div style={{ fontSize: 13.5, color: THEME.colors.inkMuted, marginTop: 4 }}>
                    Real-time summary of your KOLEKT catalog and publishing status.
                  </div>
                </div>
                <div
                  style={{
                    padding: '11px 18px',
                    borderRadius: 10,
                    backgroundColor: THEME.colors.ink,
                    color: '#FFFFFF',
                    fontSize: 13.5,
                    fontWeight: 600,
                  }}
                >
                  + Add Product
                </div>
              </div>

              {/* 4 KPI Cards */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  gap: 16,
                  marginBottom: 26,
                }}
              >
                {[
                  { label: 'Total Products', value: Math.round(29 * kpiProgress), sub: 'All published' },
                  { label: 'Categories', value: Math.round(4 * kpiProgress), sub: 'Active taxonomy' },
                  { label: 'Brands', value: Math.round(5 * kpiProgress), sub: 'Verified makers' },
                  { label: 'Collections', value: Math.round(27 * kpiProgress), sub: 'Curated & clubs' },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    style={{
                      padding: '18px 20px',
                      borderRadius: 14,
                      border: `1px solid ${THEME.colors.border}`,
                      backgroundColor: '#FAFAFA',
                    }}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 500, color: THEME.colors.inkMuted }}>
                      {kpi.label}
                    </div>
                    <div style={{ fontSize: 32, fontWeight: 700, color: THEME.colors.ink, marginTop: 6 }}>
                      {kpi.value}
                    </div>
                    <div style={{ fontSize: 11.5, color: THEME.colors.inkSubtle, marginTop: 4 }}>
                      {kpi.sub}
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent Products Table */}
              <div
                style={{
                  borderRadius: 14,
                  border: `1px solid ${THEME.colors.border}`,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    padding: '14px 20px',
                    borderBottom: `1px solid ${THEME.colors.border}`,
                    backgroundColor: '#FAFAFA',
                    fontSize: 13.5,
                    fontWeight: 600,
                    color: THEME.colors.ink,
                  }}
                >
                  Recently Updated Products
                </div>
                {KOLEKT_PRODUCTS.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    style={{
                      padding: '12px 20px',
                      borderBottom: `1px solid ${THEME.colors.borderSubtle}`,
                      display: 'grid',
                      gridTemplateColumns: '2.2fr 1.2fr 1fr 0.7fr',
                      alignItems: 'center',
                      fontSize: 13.5,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 38, height: 38, borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                        <ProductIllustration type={p.illustration} size={34} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: THEME.colors.ink }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: THEME.colors.inkMuted }}>{p.brand}</div>
                      </div>
                    </div>
                    <div style={{ color: THEME.colors.inkSecondary }}>{p.category}</div>
                    <div style={{ fontWeight: 600, color: THEME.colors.ink }}>{p.price}</div>
                    <div>
                      <span
                        style={{
                          padding: '4px 10px',
                          borderRadius: 999,
                          backgroundColor: THEME.colors.successSoft,
                          color: THEME.colors.success,
                          fontSize: 11.5,
                          fontWeight: 600,
                        }}
                      >
                        Published
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 2: ADD / EDIT PRODUCT */}
          {activeTab === 'add-product' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 24,
                }}
              >
                <div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: THEME.colors.ink, letterSpacing: '-0.025em' }}>
                    Add New Product
                  </div>
                  <div style={{ fontSize: 13.5, color: THEME.colors.inkMuted, marginTop: 4 }}>
                    Universal product editor with dynamic category attributes & media gallery.
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <div
                    style={{
                      padding: '10px 16px',
                      borderRadius: 9,
                      border: `1px solid ${THEME.colors.border}`,
                      fontSize: 13,
                      fontWeight: 600,
                      color: THEME.colors.inkSecondary,
                    }}
                  >
                    Save Draft
                  </div>
                  <div
                    style={{
                      padding: '10px 18px',
                      borderRadius: 9,
                      backgroundColor: savedState ? THEME.colors.success : THEME.colors.ink,
                      color: '#FFFFFF',
                      fontSize: 13.5,
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                    }}
                  >
                    <span>{savedState ? 'Saved & Published ✓' : 'Save Changes'}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.45fr 1fr', gap: 24 }}>
                {/* Left Column: Product Info & Gallery Upload */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div
                    style={{
                      padding: 20,
                      borderRadius: 14,
                      border: `1px solid ${THEME.colors.border}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                    }}
                  >
                    <div style={{ fontSize: 14, fontWeight: 700, color: THEME.colors.ink }}>
                      General Information
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: THEME.colors.inkMuted, marginBottom: 6 }}>
                        Product Name *
                      </div>
                      <div
                        style={{
                          height: 42,
                          padding: '0 14px',
                          borderRadius: 9,
                          border: `1.5px solid ${typedProductName ? THEME.colors.accent : THEME.colors.border}`,
                          display: 'flex',
                          alignItems: 'center',
                          fontSize: 14,
                          fontWeight: 500,
                          color: THEME.colors.ink,
                        }}
                      >
                        {typedProductName || 'Enter product title...'}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: THEME.colors.inkMuted, marginBottom: 6 }}>
                          Price (IDR) *
                        </div>
                        <div
                          style={{
                            height: 42,
                            padding: '0 14px',
                            borderRadius: 9,
                            border: `1px solid ${THEME.colors.border}`,
                            display: 'flex',
                            alignItems: 'center',
                            fontSize: 14,
                            fontWeight: 600,
                            color: THEME.colors.ink,
                          }}
                        >
                          {typedPrice || 'Rp 0'}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: THEME.colors.inkMuted, marginBottom: 6 }}>
                          Brand / Maker
                        </div>
                        <div
                          style={{
                            height: 42,
                            padding: '0 14px',
                            borderRadius: 9,
                            border: `1px solid ${THEME.colors.border}`,
                            display: 'flex',
                            alignItems: 'center',
                            fontSize: 14,
                            color: THEME.colors.ink,
                          }}
                        >
                          Adidas
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Product Gallery Upload Box */}
                  <div
                    style={{
                      padding: 20,
                      borderRadius: 14,
                      border: `1px solid ${THEME.colors.border}`,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 14,
                      }}
                    >
                      <span style={{ fontSize: 14, fontWeight: 700, color: THEME.colors.ink }}>
                        Product Gallery
                      </span>
                      <span
                        style={{
                          padding: '6px 12px',
                          borderRadius: 8,
                          border: `1px solid ${THEME.colors.border}`,
                          fontSize: 12,
                          fontWeight: 600,
                          color: THEME.colors.ink,
                        }}
                      >
                        + Upload Image
                      </span>
                    </div>

                    <div
                      style={{
                        height: 142,
                        borderRadius: 12,
                        border: `1.5px dashed ${uploadProgress > 0 ? THEME.colors.accent : THEME.colors.borderStrong}`,
                        backgroundColor: '#FAFAFA',
                        padding: 16,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 18,
                      }}
                    >
                      <div
                        style={{
                          width: 108,
                          height: 108,
                          borderRadius: 10,
                          overflow: 'hidden',
                          opacity: uploadProgress > 15 ? 1 : 0.25,
                        }}
                      >
                        <ProductIllustration type="argentina-away" size={96} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: THEME.colors.ink }}>
                          {uploadProgress >= 100
                            ? 'argentina-2026-away.svg · Uploaded ✓'
                            : uploadProgress > 0
                              ? `Uploading product visual · ${Math.round(uploadProgress)}%`
                              : 'Drop high-resolution product visuals here'}
                        </div>
                        <div
                          style={{
                            marginTop: 10,
                            height: 6,
                            borderRadius: 999,
                            backgroundColor: '#E5E7EB',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${Math.min(100, Math.max(0, uploadProgress))}%`,
                              height: '100%',
                              borderRadius: 999,
                              backgroundColor:
                                uploadProgress >= 100 ? THEME.colors.success : THEME.colors.accent,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Organization & Visibility */}
                <div
                  style={{
                    padding: 20,
                    borderRadius: 14,
                    border: `1px solid ${THEME.colors.border}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 16,
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 700, color: THEME.colors.ink }}>
                    Organization & Visibility
                  </div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: THEME.colors.inkMuted, marginBottom: 6 }}>
                      Publication Status
                    </div>
                    <div
                      style={{
                        height: 40,
                        padding: '0 14px',
                        borderRadius: 9,
                        border: `1px solid ${THEME.colors.border}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: 13.5,
                        fontWeight: 500,
                      }}
                    >
                      <span>Published (Live)</span>
                      <span style={{ color: THEME.colors.success, fontWeight: 700 }}>●</span>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: THEME.colors.inkMuted, marginBottom: 6 }}>
                      Category *
                    </div>
                    <div
                      style={{
                        height: 40,
                        padding: '0 14px',
                        borderRadius: 9,
                        border: `1px solid ${THEME.colors.border}`,
                        display: 'flex',
                        alignItems: 'center',
                        fontSize: 13.5,
                      }}
                    >
                      National Team Kits
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: THEME.colors.inkMuted, marginBottom: 8 }}>
                      Collections
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {['Argentina', 'Away & Third Kits', 'Match Editions'].map((c, idx) => (
                        <div
                          key={c}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            fontSize: 13.5,
                            color: THEME.colors.ink,
                          }}
                        >
                          <div
                            style={{
                              width: 17,
                              height: 17,
                              borderRadius: 5,
                              backgroundColor: idx < 2 ? THEME.colors.ink : '#FFFFFF',
                              border: `1.5px solid ${idx < 2 ? THEME.colors.ink : THEME.colors.borderStrong}`,
                              color: '#FFFFFF',
                              fontSize: 11,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {idx < 2 ? '✓' : ''}
                          </div>
                          <span>{c}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: CATEGORIES */}
          {activeTab === 'categories' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 24,
                }}
              >
                <div>
                  <div style={{ fontSize: 26, fontWeight: 700, color: THEME.colors.ink }}>Categories</div>
                  <div style={{ fontSize: 13.5, color: THEME.colors.inkMuted, marginTop: 4 }}>
                    Dynamic product categories with attribute templates and size chart defaults.
                  </div>
                </div>
                <div
                  style={{
                    padding: '10px 18px',
                    borderRadius: 9,
                    backgroundColor: THEME.colors.ink,
                    color: '#FFFFFF',
                    fontSize: 13.5,
                    fontWeight: 600,
                  }}
                >
                  + Add Category
                </div>
              </div>

              <div style={{ borderRadius: 14, border: `1px solid ${THEME.colors.border}`, overflow: 'hidden' }}>
                <div
                  style={{
                    padding: '12px 22px',
                    backgroundColor: '#FAFAFA',
                    borderBottom: `1px solid ${THEME.colors.border}`,
                    display: 'grid',
                    gridTemplateColumns: '2fr 1.5fr 0.8fr 0.8fr',
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: THEME.colors.inkMuted,
                    letterSpacing: '0.06em',
                  }}
                >
                  <span>CATEGORY</span>
                  <span>SLUG</span>
                  <span>PRODUCTS</span>
                  <span>STATUS</span>
                </div>
                {KOLEKT_CATEGORIES.map((cat) => (
                  <div
                    key={cat.slug}
                    style={{
                      padding: '18px 22px',
                      borderBottom: `1px solid ${THEME.colors.borderSubtle}`,
                      display: 'grid',
                      gridTemplateColumns: '2fr 1.5fr 0.8fr 0.8fr',
                      alignItems: 'center',
                      fontSize: 14,
                    }}
                  >
                    <span style={{ fontWeight: 600, color: THEME.colors.ink }}>{cat.name}</span>
                    <span style={{ fontFamily: 'monospace', fontSize: 13, color: THEME.colors.inkMuted }}>
                      {cat.slug}
                    </span>
                    <span style={{ fontWeight: 600, color: THEME.colors.ink }}>{cat.products}</span>
                    <span>
                      <span
                        style={{
                          padding: '4px 10px',
                          borderRadius: 999,
                          backgroundColor: THEME.colors.successSoft,
                          color: THEME.colors.success,
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {cat.status}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 4: COLLECTIONS */}
          {activeTab === 'collections' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 24,
                }}
              >
                <div>
                  <div style={{ fontSize: 26, fontWeight: 700, color: THEME.colors.ink }}>Collections</div>
                  <div style={{ fontSize: 13.5, color: THEME.colors.inkMuted, marginTop: 4 }}>
                    Universal product groupings — clubs, seasonal drops, or curated editions.
                  </div>
                </div>
                <div
                  style={{
                    padding: '10px 18px',
                    borderRadius: 9,
                    backgroundColor: THEME.colors.ink,
                    color: '#FFFFFF',
                    fontSize: 13.5,
                    fontWeight: 600,
                  }}
                >
                  + Add Collection
                </div>
              </div>

              <div style={{ borderRadius: 14, border: `1px solid ${THEME.colors.border}`, overflow: 'hidden' }}>
                <div
                  style={{
                    padding: '12px 22px',
                    backgroundColor: '#FAFAFA',
                    borderBottom: `1px solid ${THEME.colors.border}`,
                    display: 'grid',
                    gridTemplateColumns: '2fr 1.2fr 0.8fr 0.8fr',
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: THEME.colors.inkMuted,
                    letterSpacing: '0.06em',
                  }}
                >
                  <span>COLLECTION</span>
                  <span>TYPE</span>
                  <span>PRODUCTS</span>
                  <span>STATUS</span>
                </div>
                {KOLEKT_COLLECTIONS.map((col) => (
                  <div
                    key={col.name}
                    style={{
                      padding: '15px 22px',
                      borderBottom: `1px solid ${THEME.colors.borderSubtle}`,
                      display: 'grid',
                      gridTemplateColumns: '2fr 1.2fr 0.8fr 0.8fr',
                      alignItems: 'center',
                      fontSize: 14,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, color: THEME.colors.ink }}>{col.name}</div>
                      <div style={{ fontSize: 12, color: THEME.colors.inkMuted }}>{col.subtitle}</div>
                    </div>
                    <span style={{ fontSize: 13, color: THEME.colors.inkSecondary }}>{col.type}</span>
                    <span style={{ fontWeight: 600, color: THEME.colors.ink }}>{col.products}</span>
                    <span>
                      <span
                        style={{
                          padding: '4px 10px',
                          borderRadius: 999,
                          backgroundColor: THEME.colors.successSoft,
                          color: THEME.colors.success,
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {col.status}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Save Confirmation Toast inside Admin Workspace */}
          {savedState && (
            <div
              style={{
                position: 'absolute',
                right: 36,
                bottom: 28,
                padding: '12px 18px',
                borderRadius: 12,
                backgroundColor: '#0F172A',
                color: '#FFFFFF',
                boxShadow: THEME.shadows.card,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontSize: 13.5,
                fontWeight: 600,
              }}
            >
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 999,
                  backgroundColor: THEME.colors.success,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                }}
              >
                ✓
              </span>
              <span>Product published to live catalog</span>
            </div>
          )}
        </div>

        {/* Cursor Overlay Slot */}
        {children}
      </div>
    </div>
  );
};
