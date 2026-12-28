import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { THEME } from '../theme';

interface OrderFlowConnectorProps {
  startFrame: number;
  durationFrames?: number;
  width?: number;
  height?: number;
  label?: string;
  style?: React.CSSProperties;
}

/**
 * Smooth animated SVG bezier path connecting the Product Card Order CTA
 * directly into the WhatsApp conversation panel with traveling signal pulse.
 */
export const OrderFlowConnector: React.FC<OrderFlowConnectorProps> = ({
  startFrame,
  durationFrames = 44,
  width = 300,
  height = 240,
  label = 'Manual chat redirect',
  style,
}) => {
  const frame = useCurrentFrame();

  const drawP = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: THEME.easings.editorial,
  });

  // Secondary pulse traveling cleanly along the completed path
  const pulseP = interpolate(
    frame,
    [startFrame + 8, startFrame + durationFrames + 18],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: THEME.easings.inOut,
    }
  );

  const labelOpacity = interpolate(
    frame,
    [startFrame + 16, startFrame + 36],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: THEME.easings.smooth,
    }
  );

  // Cubic curve from left bottom-ish (order button) to right center (WhatsApp chat)
  const x0 = 12;
  const y0 = 186;
  const cx1 = 126;
  const cy1 = 186;
  const cx2 = 166;
  const cy2 = 72;
  const x3 = width - 16;
  const y3 = 72;

  const pathD = `M ${x0} ${y0} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x3} ${y3}`;
  const pathLength = 560;
  const dashOffset = pathLength * (1 - drawP);

  // Exact point on cubic Bezier at pulseP
  const u = 1 - pulseP;
  const dotX =
    u * u * u * x0 +
    3 * u * u * pulseP * cx1 +
    3 * u * pulseP * pulseP * cx2 +
    pulseP * pulseP * pulseP * x3;
  const dotY =
    u * u * u * y0 +
    3 * u * u * pulseP * cy1 +
    3 * u * pulseP * pulseP * cy2 +
    pulseP * pulseP * pulseP * y3;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        pointerEvents: 'none',
        ...style,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        style={{ opacity: drawP > 0.005 ? 1 : 0 }}
      >
        {/* Subtle guide track */}
        <path
          d={pathD}
          stroke="#CBD5E1"
          strokeWidth="2"
          strokeDasharray="5 6"
          opacity={drawP * 0.6}
        />

        {/* Animated active connector path */}
        <path
          d={pathD}
          stroke={THEME.colors.accent}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray={pathLength}
          strokeDashoffset={dashOffset}
        />

        {/* Origin dot */}
        <circle cx={x0} cy={y0} r={5} fill={THEME.colors.accent} opacity={drawP} />

        {/* Arrowhead at destination */}
        <path
          d={`M ${x3 - 10} ${y3 - 6} L ${x3} ${y3} L ${x3 - 10} ${y3 + 6}`}
          stroke={THEME.colors.accent}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={interpolate(drawP, [0.82, 1], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })}
        />

        {/* Traveling flow dot */}
        {pulseP > 0 && pulseP < 1 && (
          <circle cx={dotX} cy={dotY} r={6} fill={THEME.colors.waGreen} stroke="#FFFFFF" strokeWidth="2" />
        )}
      </svg>

      {/* Clean small flow tag */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 98,
          transform: 'translateX(-50%)',
          padding: '6px 12px',
          borderRadius: 999,
          backgroundColor: '#FFFFFF',
          border: `1px solid ${THEME.colors.border}`,
          boxShadow: THEME.shadows.subtle,
          fontSize: 12,
          fontWeight: 600,
          color: THEME.colors.inkSecondary,
          whiteSpace: 'nowrap',
          opacity: labelOpacity,
        }}
      >
        {label}
      </div>
    </div>
  );
};
