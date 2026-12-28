import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { KolektProductItem } from '../data/kolektData';
import { THEME } from '../theme';
import { ProductIllustration } from './ProductIllustrations';

interface ProductCardProps {
  product: KolektProductItem;
  startFrame?: number;
  selectedSize?: string;
  showOrderButton?: boolean;
  orderPressed?: boolean;
  highlighted?: boolean;
  brandColor?: string;
  compact?: boolean;
  style?: React.CSSProperties;
}

/**
 * Resolution-independent KOLEKT product card built natively in React + SVG.
 */
export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  startFrame = 0,
  selectedSize,
  showOrderButton = false,
  orderPressed = false,
  highlighted = false,
  brandColor = THEME.colors.ink,
  compact = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: THEME.springs.gentle,
  });

  const translateY = interpolate(enter, [0, 1], [24, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(enter, [0, 1], [0.96, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = interpolate(enter, [0, 0.45, 1], [0, 1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        backgroundColor: THEME.colors.bgSurface,
        borderRadius: compact ? 12 : 16,
        border: `1.5px solid ${highlighted ? brandColor : THEME.colors.border}`,
        boxShadow: highlighted ? THEME.shadows.card : THEME.shadows.subtle,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        ...style,
      }}
    >
      {/* Vector Product Artwork */}
      <div
        style={{
          width: '100%',
          height: compact ? 148 : showOrderButton ? 228 : 196,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <ProductIllustration
          type={product.illustration}
          size={compact ? 128 : showOrderButton ? 198 : 164}
        />
      </div>

      {/* Product Metadata */}
      <div
        style={{
          padding: compact ? '10px 12px 12px' : showOrderButton ? '18px 20px 20px' : '14px 16px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: compact ? 4 : 6,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: compact ? 10 : 11.5,
            fontWeight: 500,
            color: THEME.colors.inkMuted,
          }}
        >
          <span>{product.club}</span>
          <span>{product.season}</span>
        </div>

        <div
          style={{
            fontSize: compact ? 12.5 : showOrderButton ? 17 : 14.5,
            fontWeight: 600,
            color: THEME.colors.ink,
            letterSpacing: '-0.015em',
            lineHeight: 1.3,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {product.name}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 2,
          }}
        >
          <span
            style={{
              fontSize: compact ? 12.5 : showOrderButton ? 18 : 14.5,
              fontWeight: 700,
              color: brandColor,
            }}
          >
            {product.price}
          </span>
          <span
            style={{
              fontSize: compact ? 10 : 11.5,
              fontWeight: 500,
              color: THEME.colors.inkSubtle,
            }}
          >
            {product.brand}
          </span>
        </div>

        {/* Optional Interactive Size Row + Order CTA (Scene 01) */}
        {showOrderButton && (
          <>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginTop: 10,
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 600, color: THEME.colors.inkMuted, marginRight: 4 }}>
                Size
              </span>
              {product.sizes.map((sz) => {
                const isActive = selectedSize === sz;
                return (
                  <div
                    key={sz}
                    style={{
                      width: 38,
                      height: 32,
                      borderRadius: 8,
                      border: `1.5px solid ${isActive ? THEME.colors.ink : THEME.colors.border}`,
                      backgroundColor: isActive ? THEME.colors.ink : '#FFFFFF',
                      color: isActive ? '#FFFFFF' : THEME.colors.ink,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    {sz}
                  </div>
                );
              })}
            </div>

            <div
              style={{
                marginTop: 12,
                height: 46,
                borderRadius: 10,
                backgroundColor: orderPressed ? '#15803D' : THEME.colors.ink,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 9,
                fontSize: 14,
                fontWeight: 600,
                transform: orderPressed ? 'scale(0.975)' : 'scale(1)',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>Order via WhatsApp</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
