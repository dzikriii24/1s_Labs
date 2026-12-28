import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { THEME } from '../theme';

interface SceneTransitionProps {
  children: React.ReactNode;
  enterFrames?: number;
  exitFrames?: number;
  enterStyle?: 'subtleZoom' | 'glideUp' | 'glideLeft' | 'clean';
  exitStyle?: 'subtleZoom' | 'glideUp' | 'clean';
  skipEnter?: boolean;
  skipExit?: boolean;
}

/**
 * Restrained studio scene transition wrapper maintaining safe-area boundaries
 * throughout entrance and exit frames.
 */
export const SceneTransition: React.FC<SceneTransitionProps> = ({
  children,
  enterFrames = 20,
  exitFrames = 14,
  enterStyle = 'subtleZoom',
  exitStyle = 'subtleZoom',
  skipEnter = false,
  skipExit = false,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const enterP = skipEnter
    ? 1
    : interpolate(frame, [0, enterFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: THEME.easings.editorial,
      });

  const exitP = skipExit
    ? 0
    : interpolate(
        frame,
        [durationInFrames - exitFrames, durationInFrames],
        [0, 1],
        {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: THEME.easings.exit,
        }
      );

  const opacity = enterP * (1 - exitP);

  const enterScale =
    enterStyle === 'subtleZoom' ? interpolate(enterP, [0, 1], [0.975, 1]) : 1;
  const exitScale =
    exitStyle === 'subtleZoom' ? interpolate(exitP, [0, 1], [1, 1.02]) : 1;

  const enterY =
    enterStyle === 'glideUp' ? interpolate(enterP, [0, 1], [22, 0]) : 0;
  const exitY =
    exitStyle === 'glideUp' ? interpolate(exitP, [0, 1], [0, -18]) : 0;

  const enterX =
    enterStyle === 'glideLeft' ? interpolate(enterP, [0, 1], [28, 0]) : 0;

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `translate(${enterX}px, ${enterY + exitY}px) scale(${enterScale * exitScale})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
