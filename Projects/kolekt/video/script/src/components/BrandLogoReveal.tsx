import React from 'react';
import {
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { THEME } from '../theme';

interface BrandLogoRevealProps {
  startFrame?: number;
  logoWidth?: number;
  style?: React.CSSProperties;
}

/**
 * Direct, unboxed official KOLEKT logo reveal.
 * - Zero card, frame, border, or decorative container around the logo.
 * - Uses smooth clip-path horizontal reveal + subtle scale-in + gentle deceleration.
 * - Preserves original KOLEKT logo proportions and colors verbatim.
 */
export const BrandLogoReveal: React.FC<BrandLogoRevealProps> = ({
  startFrame = 0,
  logoWidth = 440,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - startFrame);

  // Smooth clip-path mask reveal from left-center outward with editorial deceleration
  const maskProgress = interpolate(local, [0, 44], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: THEME.easings.editorial,
  });

  // Subtle vertical lift + micro scale settle (0.94 -> 1.0)
  const scale = interpolate(local, [0, 56], [0.94, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: THEME.easings.decel,
  });

  const translateY = interpolate(local, [0, 42], [18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: THEME.easings.editorial,
  });

  const opacity = interpolate(local, [0, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: THEME.easings.smooth,
  });

  // Very subtle poised breathing after settle
  const settleBreath =
    local > 56 ? 1 + Math.sin(((local - 56) / fps) * 1.4) * 0.004 : 1;

  // Clip-path wipe from right edge opening cleanly
  const rightInset = (1 - maskProgress) * 100;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
        transform: `translateY(${translateY}px) scale(${scale * settleBreath})`,
        ...style,
      }}
    >
      <div
        style={{
          clipPath: `inset(0% ${rightInset}% 0% 0%)`,
          WebkitClipPath: `inset(0% ${rightInset}% 0% 0%)`,
        }}
      >
        <Img
          src={staticFile('assets/brand/logo-kolekt.png')}
          style={{
            width: logoWidth,
            height: 'auto',
            display: 'block',
            objectFit: 'contain',
          }}
        />
      </div>
    </div>
  );
};
