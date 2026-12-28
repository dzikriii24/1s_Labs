import React from 'react';
import { ProductIllustrationType } from '../data/kolektData';

interface ProductIllustrationProps {
  type: ProductIllustrationType;
  size?: number;
  style?: React.CSSProperties;
}

const PALETTES: Record<
  ProductIllustrationType,
  {
    bg: string;
    body: string;
    bodyShade: string;
    sleeve: string;
    collar: string;
    accent: string;
    stripe?: string;
    crest: string;
    pattern: 'swirl' | 'stripes' | 'halves' | 'chevron' | 'minimal' | 'band';
  }
> = {
  'argentina-away': {
    bg: '#F1F5F9',
    body: '#111827',
    bodyShade: '#0B1120',
    sleeve: '#111827',
    collar: '#38BDF8',
    accent: '#38BDF8',
    crest: '#E0F2FE',
    pattern: 'swirl',
  },
  'man-united-home': {
    bg: '#F8F7F6',
    body: '#B91C1C',
    bodyShade: '#991B1B',
    sleeve: '#B91C1C',
    collar: '#FFFFFF',
    accent: '#FFFFFF',
    crest: '#FDE68A',
    pattern: 'minimal',
  },
  'ac-milan-home': {
    bg: '#F4F4F5',
    body: '#DC2626',
    bodyShade: '#B91C1C',
    sleeve: '#18181B',
    collar: '#18181B',
    accent: '#18181B',
    stripe: '#18181B',
    crest: '#F5F5F5',
    pattern: 'stripes',
  },
  'man-city-home': {
    bg: '#F0F7FC',
    body: '#7DD3FC',
    bodyShade: '#38BDF8',
    sleeve: '#7DD3FC',
    collar: '#FFFFFF',
    accent: '#0369A1',
    crest: '#0C4A6E',
    pattern: 'minimal',
  },
  'japan-home': {
    bg: '#EFF4FA',
    body: '#1E3A8A',
    bodyShade: '#172554',
    sleeve: '#1E3A8A',
    collar: '#60A5FA',
    accent: '#93C5FD',
    crest: '#F8FAFC',
    pattern: 'chevron',
  },
  'portugal-away': {
    bg: '#F7F7F5',
    body: '#FAFAF9',
    bodyShade: '#E7E5E4',
    sleeve: '#FAFAF9',
    collar: '#991B1B',
    accent: '#166534',
    crest: '#991B1B',
    pattern: 'band',
  },
  'germany-retro': {
    bg: '#F5F5F5',
    body: '#FFFFFF',
    bodyShade: '#E5E7EB',
    sleeve: '#FFFFFF',
    collar: '#171717',
    accent: '#DC2626',
    stripe: '#EAB308',
    crest: '#171717',
    pattern: 'band',
  },
  'barcelona-home': {
    bg: '#F2F4F8',
    body: '#1D4ED8',
    bodyShade: '#1E3A8A',
    sleeve: '#9F1239',
    collar: '#1E3A8A',
    accent: '#9F1239',
    stripe: '#9F1239',
    crest: '#FACC15',
    pattern: 'halves',
  },
};

/**
 * Resolution-independent, studio-clean vector football jersey illustration
 * tailored to real KOLEKT catalog items. Zero raster artifacts at any zoom level.
 */
export const ProductIllustration: React.FC<ProductIllustrationProps> = ({
  type,
  size = 180,
  style,
}) => {
  const p = PALETTES[type];
  const clipId = `jersey-clip-${type}`;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: p.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Subtle architectural floor shadow */}
      <div
        style={{
          position: 'absolute',
          bottom: '8%',
          width: '54%',
          height: '8%',
          borderRadius: '999px',
          background: 'radial-gradient(ellipse at center, rgba(15,23,42,0.12) 0%, rgba(15,23,42,0) 75%)',
        }}
      />

      <svg
        width={size}
        height={size}
        viewBox="0 0 240 240"
        fill="none"
        style={{
          filter: 'drop-shadow(0 12px 20px rgba(15, 23, 42, 0.11))',
        }}
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M78 36 L102 36 C106 49 134 49 138 36 L162 36 L210 68 L194 106 L171 92 L171 204 C171 209 167 212 162 212 L78 212 C73 212 69 209 69 204 L69 92 L46 106 L30 68 Z" />
          </clipPath>
        </defs>

        {/* Main Jersey Silhouette */}
        <g clipPath={`url(#${clipId})`}>
          <rect x="20" y="25" width="200" height="200" fill={p.body} />

          {/* Subtle torso side shading for tailored volume */}
          <rect x="64" y="30" width="16" height="190" fill={p.bodyShade} opacity="0.32" />
          <rect x="160" y="30" width="16" height="190" fill={p.bodyShade} opacity="0.32" />

          {/* Pattern variants */}
          {p.pattern === 'stripes' && (
            <g fill={p.stripe || '#18181B'} opacity="0.92">
              <rect x="78" y="30" width="14" height="190" />
              <rect x="106" y="30" width="14" height="190" />
              <rect x="134" y="30" width="14" height="190" />
              <rect x="162" y="30" width="14" height="190" />
            </g>
          )}

          {p.pattern === 'halves' && (
            <rect x="120" y="30" width="95" height="190" fill={p.stripe || '#9F1239'} />
          )}

          {p.pattern === 'swirl' && (
            <g stroke={p.accent} strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.55">
              <path d="M62 110 C92 86, 132 130, 178 96" />
              <path d="M58 140 C98 112, 136 164, 182 128" />
              <path d="M66 172 C104 148, 138 190, 176 160" />
            </g>
          )}

          {p.pattern === 'chevron' && (
            <g stroke={p.accent} strokeWidth="4.5" fill="none" opacity="0.36">
              <path d="M66 96 L120 122 L174 96" />
              <path d="M66 126 L120 152 L174 126" />
              <path d="M66 156 L120 182 L174 156" />
            </g>
          )}

          {p.pattern === 'band' && (
            <g>
              <rect x="65" y="102" width="110" height="8" fill={p.collar} />
              <rect x="65" y="110" width="110" height="8" fill={p.accent} />
              {p.stripe && <rect x="65" y="118" width="110" height="7" fill={p.stripe} />}
            </g>
          )}

          {/* Shoulder accent stripes */}
          <path d="M72 40 L40 62" stroke={p.accent} strokeWidth="3.5" opacity="0.85" />
          <path d="M77 46 L46 68" stroke={p.accent} strokeWidth="3.5" opacity="0.85" />
          <path d="M168 40 L200 62" stroke={p.accent} strokeWidth="3.5" opacity="0.85" />
          <path d="M163 46 L194 68" stroke={p.accent} strokeWidth="3.5" opacity="0.85" />

          {/* Sleeve cuffs */}
          <path d="M32 69 L48 104" stroke={p.collar} strokeWidth="6" />
          <path d="M208 69 L192 104" stroke={p.collar} strokeWidth="6" />

          {/* Collar ribbing */}
          <path
            d="M99 34 C105 53 135 53 141 34"
            stroke={p.collar}
            strokeWidth="7"
            fill="none"
            strokeLinecap="round"
          />

          {/* Subtle Brand Mark (left chest) & Club Crest (right chest) */}
          <rect x="86" y="76" width="16" height="4" rx="2" fill={p.crest} opacity="0.9" />
          <rect x="86" y="83" width="11" height="3.5" rx="1.75" fill={p.crest} opacity="0.65" />

          <path
            d="M144 73 L156 73 L156 84 C156 89 150 93 150 93 C150 93 144 89 144 84 Z"
            fill={p.crest}
            opacity="0.92"
          />

          {/* Subtle clean fabric highlight */}
          <path
            d="M78 36 L102 36 C106 49 134 49 138 36 L162 36 L210 68 L194 106 L171 92 L171 204 C171 209 167 212 162 212 L78 212 C73 212 69 209 69 204 L69 92 L46 106 L30 68 Z"
            stroke="rgba(15, 23, 42, 0.08)"
            strokeWidth="2"
            fill="none"
          />
        </g>
      </svg>
    </div>
  );
};
