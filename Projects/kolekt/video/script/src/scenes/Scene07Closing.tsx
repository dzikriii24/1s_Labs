import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BrandLogoReveal } from '../components/BrandLogoReveal';
import { CanvasStage } from '../components/CanvasStage';
import { SceneTransition } from '../components/SceneTransition';
import { THEME } from '../theme';

/**
 * Scene 07 — Closing (46–52s, 360 frames)
 * "Create." / "Manage." / "Showcase."
 * -> Direct unboxed official KOLEKT logo reveal (no box/card/container)
 * -> "Powered by 1sLabs"
 * -> Official KOLEKT URL
 */
export const Scene07Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = ['Create.', 'Manage.', 'Showcase.'];

  const poweredSpr = spring({
    frame: frame - 188,
    fps,
    config: THEME.springs.gentle,
  });

  const urlSpr = spring({
    frame: frame - 208,
    fps,
    config: THEME.springs.gentle,
  });

  return (
    <CanvasStage variant="brand">
      <SceneTransition enterFrames={22} skipExit enterStyle="clean">
        <AbsoluteFill
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 44,
          }}
        >
          {/* Confident Kinetic Triad */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            {words.map((word, idx) => {
              const spr = spring({
                frame: frame - (16 + idx * 22),
                fps,
                config: THEME.springs.snappy,
              });
              const y = interpolate(spr, [0, 1], [30, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const op = interpolate(spr, [0, 0.45, 1], [0, 1, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              return (
                <span
                  key={word}
                  style={{
                    display: 'inline-block',
                    overflow: 'hidden',
                    paddingBottom: 6,
                  }}
                >
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: 52,
                      fontWeight: 700,
                      letterSpacing: '-0.035em',
                      color: idx === 2 ? THEME.colors.accent : THEME.colors.ink,
                      transform: `translateY(${y}px)`,
                      opacity: op,
                    }}
                  >
                    {word}
                  </span>
                </span>
              );
            })}
          </div>

          {/* Direct Unboxed Official KOLEKT Logo */}
          <BrandLogoReveal startFrame={106} logoWidth={430} />

          {/* Minimalist Attribution & Official URL */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                opacity: interpolate(poweredSpr, [0, 0.5, 1], [0, 1, 1]),
                transform: `translateY(${interpolate(poweredSpr, [0, 1], [14, 0])}px)`,
              }}
            >
              <div style={{ width: 28, height: 1, backgroundColor: THEME.colors.borderStrong }} />
              <span style={{ fontSize: 19, fontWeight: 500, color: THEME.colors.inkSecondary }}>
                Powered by <strong style={{ color: THEME.colors.ink, fontWeight: 700 }}>1sLabs</strong>
              </span>
              <div style={{ width: 28, height: 1, backgroundColor: THEME.colors.borderStrong }} />
            </div>

            <div
              style={{
                fontSize: 22,
                fontWeight: 600,
                color: THEME.colors.accent,
                letterSpacing: '-0.015em',
                opacity: interpolate(urlSpr, [0, 0.5, 1], [0, 1, 1]),
                transform: `translateY(${interpolate(urlSpr, [0, 1], [12, 0])}px)`,
              }}
            >
              kolekt.1slabs.my.id
            </div>
          </div>
        </AbsoluteFill>
      </SceneTransition>
    </CanvasStage>
  );
};
