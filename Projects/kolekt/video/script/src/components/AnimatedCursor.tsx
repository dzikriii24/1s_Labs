import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { THEME } from '../theme';

export interface CurvedCursorWaypoint {
  /** Frame when cursor arrives at this point */
  frame: number;
  /** X position in px (or % if unit="percent") */
  x: number;
  /** Y position in px (or % if unit="percent") */
  y: number;
  /** Optional quadratic Bezier control point offset from segment midpoint for natural arc */
  curveOffsetX?: number;
  curveOffsetY?: number;
  /** Brief anticipation pause frames before clicking */
  clickAtFrame?: number;
}

interface AnimatedCursorProps {
  waypoints: CurvedCursorWaypoint[];
  unit?: 'px' | 'percent';
  fadeOutFrame?: number;
  accentColor?: string;
}

/**
 * Natural SaaS cursor moving along smooth quadratic Bezier curves
 * with anticipation pauses before clicking and crisp click ripple feedback.
 * Never teleports and stays strictly bounded inside its target container.
 */
export const AnimatedCursor: React.FC<AnimatedCursorProps> = ({
  waypoints,
  unit = 'percent',
  fadeOutFrame,
  accentColor = THEME.colors.accentBright,
}) => {
  const frame = useCurrentFrame();
  if (waypoints.length === 0) return null;

  const first = waypoints[0];
  const last = waypoints[waypoints.length - 1];

  let x = first.x;
  let y = first.y;

  if (frame >= last.frame) {
    x = last.x;
    y = last.y;
  } else if (frame > first.frame) {
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      // Cursor stays held at point A until its click completes (anticipation + click hold)
      const moveStart = a.clickAtFrame ? a.clickAtFrame + 10 : a.frame;
      if (frame >= a.frame && frame <= b.frame) {
        if (frame <= moveStart) {
          x = a.x;
          y = a.y;
        } else {
          const span = Math.max(1, b.frame - moveStart);
          const t = interpolate(frame, [moveStart, b.frame], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: THEME.easings.inOut,
          });
          // Natural curved arc via quadratic Bezier midpoint offset
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const autoCurveX = b.curveOffsetX ?? -dy * 0.14;
          const autoCurveY = b.curveOffsetY ?? dx * 0.1;
          const cx = (a.x + b.x) / 2 + autoCurveX;
          const cy = (a.y + b.y) / 2 + autoCurveY;

          const inv = 1 - t;
          x = inv * inv * a.x + 2 * inv * t * cx + t * t * b.x;
          y = inv * inv * a.y + 2 * inv * t * cy + t * t * b.y;
        }
        break;
      }
    }
  }

  const enterOpacity = interpolate(frame, [first.frame - 12, first.frame + 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: THEME.easings.smooth,
  });

  const exitOpacity =
    fadeOutFrame !== undefined
      ? interpolate(frame, [fadeOutFrame, fadeOutFrame + 16], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: THEME.easings.exit,
        })
      : 1;

  // Click press anticipation & ripple feedback
  let pressScale = 1;
  let ripple = -1;
  for (const wp of waypoints) {
    if (wp.clickAtFrame === undefined) continue;
    const dt = frame - wp.clickAtFrame;
    if (dt >= 0 && dt <= 26) {
      if (dt <= 10) {
        pressScale = interpolate(dt, [0, 4, 10], [1, 0.85, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
      }
      ripple = dt / 26;
    }
  }

  const leftVal = unit === 'percent' ? `${x}%` : `${x}px`;
  const topVal = unit === 'percent' ? `${y}%` : `${y}px`;

  return (
    <div
      style={{
        position: 'absolute',
        left: leftVal,
        top: topVal,
        zIndex: 80,
        pointerEvents: 'none',
        opacity: enterOpacity * exitOpacity,
        transform: `translate(-3px, -2px) scale(${pressScale})`,
        transformOrigin: '3px 2px',
      }}
    >
      {/* Subtle Click Feedback Ring */}
      {ripple >= 0 && (
        <div
          style={{
            position: 'absolute',
            left: -18,
            top: -18,
            width: 40,
            height: 40,
            borderRadius: 999,
            border: `2px solid ${accentColor}`,
            backgroundColor: 'rgba(37, 99, 235, 0.12)',
            transform: `scale(${0.4 + ripple * 1.35})`,
            opacity: Math.max(0, 1 - ripple),
          }}
        />
      )}

      {/* Precision macOS-style Vector Pointer */}
      <svg
        width="26"
        height="30"
        viewBox="0 0 28 32"
        fill="none"
        style={{
          filter: 'drop-shadow(0 6px 10px rgba(15, 23, 42, 0.24))',
        }}
      >
        <path
          d="M3 2.5L23.5 16.2L14.2 18.1L18.4 27.2L14.3 29.1L10.1 20L3.4 25.3L3 2.5Z"
          fill="#171717"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
