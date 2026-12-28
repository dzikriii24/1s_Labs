import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { THEME } from '../theme';

interface KineticTypographyProps {
  text: string;
  startFrame?: number;
  exitFrame?: number;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  letterSpacing?: string;
  lineHeight?: number;
  staggerFrames?: number;
  maxWidth?: number;
  accentWord?: string;
  accentColor?: string;
  variant?: 'maskUp' | 'trackingExpand';
  style?: React.CSSProperties;
}

/**
 * Editorial kinetic typography supporting varied entrance choreography
 * (masked word rise or subtle tracking settle) with crisp faster exits.
 */
export const KineticTypography: React.FC<KineticTypographyProps> = ({
  text,
  startFrame = 0,
  exitFrame,
  fontSize = 44,
  fontWeight = 700,
  color = THEME.colors.ink,
  align = 'left',
  letterSpacing = '-0.03em',
  lineHeight = 1.14,
  staggerFrames = 4,
  maxWidth = 1040,
  accentWord,
  accentColor = THEME.colors.accent,
  variant = 'maskUp',
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(' ');

  const exitP =
    exitFrame !== undefined
      ? interpolate(frame, [exitFrame, exitFrame + 14], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: THEME.easings.exit,
        })
      : 0;

  const containerOpacity = 1 - exitP;
  const containerY = exitP * -14;

  if (variant === 'trackingExpand') {
    const p = interpolate(frame, [startFrame, startFrame + 32], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: THEME.easings.editorial,
    });
    const curTracking = interpolate(p, [0, 1], [0.04, -0.02]);
    return (
      <div
        style={{
          fontSize,
          fontWeight,
          lineHeight,
          letterSpacing: `${curTracking}em`,
          color,
          maxWidth,
          textAlign: align,
          opacity: p * containerOpacity,
          transform: `translateY(${interpolate(p, [0, 1], [12, 0]) + containerY}px)`,
          ...style,
        }}
      >
        {text}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent:
          align === 'center'
            ? 'center'
            : align === 'right'
              ? 'flex-end'
              : 'flex-start',
        columnGap: Math.round(fontSize * 0.27),
        rowGap: Math.round(fontSize * 0.14),
        fontSize,
        fontWeight,
        lineHeight,
        letterSpacing,
        color,
        maxWidth,
        opacity: containerOpacity,
        transform: `translateY(${containerY}px)`,
        ...style,
      }}
    >
      {words.map((word, idx) => {
        const spr = spring({
          frame: frame - (startFrame + idx * staggerFrames),
          fps,
          config: THEME.springs.snappy,
        });
        const y = interpolate(spr, [0, 1], [Math.round(fontSize * 0.72), 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const op = interpolate(spr, [0, 0.45, 1], [0, 1, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const isAccent =
          accentWord &&
          word.replace(/[.,!?]/g, '').toLowerCase() === accentWord.toLowerCase();

        return (
          <span
            key={`${word}-${idx}`}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              paddingBottom: Math.round(fontSize * 0.12),
              marginBottom: -Math.round(fontSize * 0.12),
            }}
          >
            <span
              style={{
                display: 'inline-block',
                transform: `translateY(${y}px)`,
                opacity: op,
                color: isAccent ? accentColor : color,
              }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </div>
  );
};
