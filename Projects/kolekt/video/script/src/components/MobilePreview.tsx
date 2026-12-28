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
import { ProductIllustration } from './ProductIllustrations';

interface MobilePreviewProps {
  brandColor?: string;
  collectionsNavLabel?: string;
  scrollY?: number;
  detailProduct?: KolektProductItem | null;
  detailProgress?: number; // 0..1 smooth slide-in for mobile detail sheet
  width?: number;
  height?: number;
  startFrame?: number;
  style?: React.CSSProperties;
}

/**
 * Clean, flat architectural Mobile Preview running a 100% code-built
 * responsive KOLEKT mobile catalog sharing exact product & brand state.
 */
export const MobilePreview: React.FC<MobilePreviewProps> = ({
  brandColor = THEME.colors.accent,
  scrollY = 0,
  detailProduct = null,
  detailProgress = 0,
  width = 338,
  height = 680,
  startFrame = 12,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: THEME.springs.gentle,
  });

  const enterY = interpolate(enter, [0, 1], [36, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const enterOpacity = interpolate(enter, [0, 0.45, 1], [0, 1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 44,
        padding: 10,
        backgroundColor: '#171717',
        boxShadow: THEME.shadows.phone,
        border: '1px solid rgba(255, 255, 255, 0.14)',
        opacity: enterOpacity,
        transform: `translateY(${enterY}px)`,
        ...style,
      }}
    >
      {/* Inner Display */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 35,
          backgroundColor: '#FFFFFF',
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Status Bar + Dynamic Island */}
        <div
          style={{
            height: 36,
            padding: '0 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#FFFFFF',
            zIndex: 20,
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 700, color: THEME.colors.ink }}>9:41</span>
          <div style={{ width: 76, height: 20, borderRadius: 999, backgroundColor: '#171717' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 14, height: 8, borderRadius: 2, border: '1.2px solid #171717', padding: 1 }}>
              <div style={{ width: '80%', height: '100%', backgroundColor: '#171717', borderRadius: 1 }} />
            </div>
          </div>
        </div>

        {/* Mobile KOLEKT Header */}
        <div
          style={{
            height: 46,
            padding: '0 18px',
            borderBottom: `1px solid ${THEME.colors.borderSubtle}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#FFFFFF',
            zIndex: 15,
          }}
        >
          <Img
            src={staticFile('assets/brand/logo-kolekt.png')}
            style={{ height: 16, width: 'auto', objectFit: 'contain' }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: THEME.colors.ink }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </div>
        </div>

        {/* Responsive Mobile Catalog Body */}
        <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
          <div
            style={{
              padding: '14px 16px 28px',
              transform: `translateY(${-scrollY}px)`,
            }}
          >
            {/* Mobile Hero Card */}
            <div
              style={{
                borderRadius: 14,
                padding: '18px 16px',
                background: `linear-gradient(145deg, ${brandColor} 0%, #0F172A 100%)`,
                color: '#FFFFFF',
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: '0.14em', opacity: 0.72 }}>
                KOLEKT CATALOG
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.025em', marginTop: 4, lineHeight: 1.15 }}>
                Your Club. Your Colors.
              </div>
              <div style={{ fontSize: 11.5, opacity: 0.82, marginTop: 6, lineHeight: 1.4 }}>
                Browse verified jerseys & order seamlessly on any screen.
              </div>
            </div>

            {/* Responsive 2-Column Product Grid */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 700, color: THEME.colors.ink }}>
                Featured Products
              </span>
              <span style={{ fontSize: 11, fontWeight: 600, color: brandColor }}>All →</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {KOLEKT_PRODUCTS.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  style={{
                    borderRadius: 11,
                    border: `1px solid ${THEME.colors.border}`,
                    overflow: 'hidden',
                    backgroundColor: '#FFFFFF',
                  }}
                >
                  <div style={{ height: 122 }}>
                    <ProductIllustration type={p.illustration} size={102} />
                  </div>
                  <div style={{ padding: '8px 9px 10px' }}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: THEME.colors.ink,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {p.club}
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: brandColor, marginTop: 2 }}>
                      {p.price}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Smooth Sliding Mobile Product Detail Sheet */}
          {detailProduct && detailProgress > 0.01 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: '#FFFFFF',
                padding: '14px 16px 24px',
                transform: `translateY(${(1 - detailProgress) * 100}%)`,
                opacity: interpolate(detailProgress, [0, 0.25, 1], [0, 1, 1]),
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                zIndex: 18,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: THEME.colors.inkMuted }}>
                ← Back to Catalog
              </div>
              <div style={{ height: 224, borderRadius: 14, overflow: 'hidden', border: `1px solid ${THEME.colors.border}` }}>
                <ProductIllustration type={detailProduct.illustration} size={196} />
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: THEME.colors.inkMuted }}>
                  {detailProduct.club} · {detailProduct.brand}
                </div>
                <div style={{ fontSize: 16.5, fontWeight: 700, color: THEME.colors.ink, marginTop: 2, lineHeight: 1.25 }}>
                  {detailProduct.name}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: brandColor, marginTop: 4 }}>
                  {detailProduct.price}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {detailProduct.sizes.map((sz) => (
                  <div
                    key={sz}
                    style={{
                      flex: 1,
                      height: 32,
                      borderRadius: 8,
                      border: `1.5px solid ${sz === 'M' ? brandColor : THEME.colors.border}`,
                      backgroundColor: sz === 'M' ? brandColor : '#FFFFFF',
                      color: sz === 'M' ? '#FFFFFF' : THEME.colors.ink,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {sz}
                  </div>
                ))}
              </div>
              <div
                style={{
                  marginTop: 'auto',
                  height: 44,
                  borderRadius: 10,
                  backgroundColor: brandColor,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                Order via WhatsApp
              </div>
            </div>
          )}
        </div>

        {/* Home Indicator */}
        <div
          style={{
            position: 'absolute',
            bottom: 7,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 104,
            height: 4,
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 42, 0.22)',
            zIndex: 25,
          }}
        />
      </div>
    </div>
  );
};
