import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { CanvasStage } from '../components/CanvasStage';
import { CatalogBrowser } from '../components/CatalogBrowser';
import { KineticTypography } from '../components/KineticTypography';
import { MobilePreview } from '../components/MobilePreview';
import { SceneTransition } from '../components/SceneTransition';
import { KOLEKT_PRODUCTS } from '../data/kolektData';
import { SAFE_X, SAFE_Y, THEME } from '../theme';

/**
 * Scene 06 — Responsive Experience (37–46s, 540 frames)
 * Balanced, clean side-by-side Desktop + Mobile composition built 100% in code
 * carrying the customized Deep Navy brand theme & identical product catalog data.
 */
export const Scene06Responsive: React.FC = () => {
  const frame = useCurrentFrame();

  const brandColor = '#1E3A8A';

  // Gentle synchronized catalog scroll on both devices (f=150..265)
  const syncScrollY = interpolate(frame, [150, 265], [0, 82], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: THEME.easings.inOut,
  });

  // Mobile smoothly opens Product Detail sheet (f=310..365) matching Desktop highlight
  const mobileDetailProgress = interpolate(frame, [310, 362], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: THEME.easings.editorial,
  });

  const highlightedId = frame >= 300 ? 'argentina-2026-away' : undefined;

  return (
    <CanvasStage variant="clean">
      <SceneTransition enterFrames={20} exitFrames={16} enterStyle="glideUp" exitStyle="subtleZoom">
        <AbsoluteFill
          style={{
            padding: `${SAFE_Y}px ${SAFE_X}px`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* Top Safe Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              paddingLeft: 104,
              paddingRight: 104,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  color: THEME.colors.accent,
                  textTransform: 'uppercase',
                }}
              >
                RESPONSIVE EXPERIENCE
              </span>
              <KineticTypography
                text="One catalog. Every screen."
                startFrame={8}
                fontSize={42}
                fontWeight={700}
                maxWidth={760}
                accentWord="Every"
              />
            </div>

            <div
              style={{
                padding: '9px 16px',
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: `1px solid ${THEME.colors.border}`,
                boxShadow: THEME.shadows.subtle,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13,
                fontWeight: 600,
                color: THEME.colors.ink,
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: THEME.colors.success }} />
              <span>Desktop & Mobile · Unified Data</span>
            </div>
          </div>

          {/* Balanced Side-by-Side Composition (1130 + 52 + 338 = 1520px, strictly inside safe zone) */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 52,
              paddingTop: 18,
            }}
          >
            <CatalogBrowser
              width={1130}
              height={730}
              url="kolekt.1slabs.my.id"
              startFrame={6}
              brandColor={brandColor}
              collectionsNavLabel="Curated Drops"
              showPromoBanner
              scrollY={syncScrollY}
              highlightedProductId={highlightedId}
              perspectiveStart={0}
            />

            <MobilePreview
              width={338}
              height={704}
              startFrame={18}
              brandColor={brandColor}
              scrollY={syncScrollY * 1.1}
              detailProduct={KOLEKT_PRODUCTS[0]}
              detailProgress={mobileDetailProgress}
            />
          </div>
        </AbsoluteFill>
      </SceneTransition>
    </CanvasStage>
  );
};
