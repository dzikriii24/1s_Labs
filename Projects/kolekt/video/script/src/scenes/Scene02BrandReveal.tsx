import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BrandLogoReveal } from '../components/BrandLogoReveal';
import { CanvasStage } from '../components/CanvasStage';
import { KineticTypography } from '../components/KineticTypography';
import { SceneTransition } from '../components/SceneTransition';
import { THEME } from '../theme';

/**
 * Scene 02 — KOLEKT Brand Reveal (6–9s, 180 frames)
 * - No "Meet KOLEKT" text
 * - No card, container, box, or decorative background around the logo
 * - Official KOLEKT logo integrated directly on a clean branded canvas
 */
export const Scene02BrandReveal: React.FC = () => {
  return (
    <CanvasStage variant="brand">
      <SceneTransition enterFrames={18} exitFrames={16} enterStyle="clean" exitStyle="subtleZoom">
        <AbsoluteFill
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 28,
          }}
        >
          <BrandLogoReveal startFrame={12} logoWidth={470} />

          <KineticTypography
            text="Your Product Catalog, Simplified."
            startFrame={54}
            fontSize={28}
            fontWeight={500}
            color={THEME.colors.inkSecondary}
            align="center"
            variant="trackingExpand"
            maxWidth={720}
          />
        </AbsoluteFill>
      </SceneTransition>
    </CanvasStage>
  );
};
