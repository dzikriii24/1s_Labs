import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { THEME } from '../theme';

export interface CameraKeyframe {
  frame: number;
  scale: number;
  focusX: number; // percentage 0..100
  focusY: number; // percentage 0..100
}

interface CameraControllerProps {
  keyframes: CameraKeyframe[];
  children: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * Deterministic cinematic camera controller guiding viewer focus smoothly
 * toward active UI areas without sudden cuts or jarring motion.
 */
export const CameraController: React.FC<CameraControllerProps> = ({
  keyframes,
  children,
  style,
}) => {
  const frame = useCurrentFrame();

  let scale = keyframes[0]?.scale ?? 1;
  let focusX = keyframes[0]?.focusX ?? 50;
  let focusY = keyframes[0]?.focusY ?? 50;

  if (keyframes.length > 1) {
    const last = keyframes[keyframes.length - 1];
    if (frame >= last.frame) {
      scale = last.scale;
      focusX = last.focusX;
      focusY = last.focusY;
    } else if (frame > keyframes[0].frame) {
      for (let i = 0; i < keyframes.length - 1; i++) {
        const a = keyframes[i];
        const b = keyframes[i + 1];
        if (frame >= a.frame && frame <= b.frame) {
          const p = interpolate(frame, [a.frame, Math.max(a.frame + 1, b.frame)], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: THEME.easings.inOut,
          });
          scale = a.scale + (b.scale - a.scale) * p;
          focusX = a.focusX + (b.focusX - a.focusX) * p;
          focusY = a.focusY + (b.focusY - a.focusY) * p;
          break;
        }
      }
    }
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        transformOrigin: `${focusX}% ${focusY}%`,
        transform: `scale(${scale})`,
        willChange: 'transform',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
