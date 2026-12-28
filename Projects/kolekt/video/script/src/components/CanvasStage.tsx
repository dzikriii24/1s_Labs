import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../theme';

interface CanvasStageProps {
  children: React.ReactNode;
  variant?: 'clean' | 'slate' | 'brand';
  showGrid?: boolean;
}

/**
 * Refined minimalist SaaS studio canvas:
 * Clean white & subtle architectural gradient, restrained micro-grid,
 * zero AI-glow bloat, deterministic texture & soft vignette.
 */
export const CanvasStage: React.FC<CanvasStageProps> = ({
  children,
  variant = 'clean',
  showGrid = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Extremely gentle drift so the canvas feels alive without distraction
  const gradX = 24 + Math.sin(t * 0.3) * 4;
  const gradY = 18 + Math.cos(t * 0.25) * 3;

  const baseBg =
    variant === 'brand'
      ? `linear-gradient(180deg, ${THEME.colors.bgWhite} 0%, #F7FAFF 100%)`
      : variant === 'slate'
        ? `linear-gradient(165deg, #FAFCFF 0%, ${THEME.colors.bgCanvas} 60%, #F1F5FB 100%)`
        : `linear-gradient(180deg, ${THEME.colors.bgWhite} 0%, ${THEME.colors.bgCanvas} 100%)`;

  return (
    <AbsoluteFill
      style={{
        fontFamily: THEME.fonts.sans,
        background: baseBg,
        overflow: 'hidden',
      }}
    >
      {/* Subtle architectural radial sheen */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(1100px 720px at ${gradX}% ${gradY}%, rgba(30, 58, 138, 0.035) 0%, rgba(255,255,255,0) 70%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Optional ultra-light architectural dot grid */}
      {showGrid && (
        <AbsoluteFill
          style={{
            backgroundImage: 'radial-gradient(rgba(15, 23, 42, 0.085) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
            opacity: 0.42,
            maskImage:
              'radial-gradient(ellipse 84% 80% at 50% 50%, black 30%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 84% 80% at 50% 50%, black 30%, transparent 100%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Main Content */}
      <AbsoluteFill>{children}</AbsoluteFill>

      {/* Ultra-subtle deterministic grain & micro-vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          opacity: 0.016,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: '180px 180px',
        }}
      />
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse 92% 90% at 50% 50%, rgba(255,255,255,0) 68%, rgba(15,23,42,0.04) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
