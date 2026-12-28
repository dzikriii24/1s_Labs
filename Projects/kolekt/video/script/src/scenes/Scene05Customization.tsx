import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  interpolateColors,
  useCurrentFrame,
} from 'remotion';
import { AnimatedCursor, CurvedCursorWaypoint } from '../components/AnimatedCursor';
import { CanvasStage } from '../components/CanvasStage';
import { KineticTypography } from '../components/KineticTypography';
import { SceneTransition } from '../components/SceneTransition';
import { CustomizerTab, ThemeCustomizer } from '../components/ThemeCustomizer';
import { SAFE_X, SAFE_Y, THEME } from '../theme';

const STEPS = [
  { id: 'theme', label: 'Brand Colors', from: 0, to: 218 },
  { id: 'nav', label: 'Navigation', from: 218, to: 368 },
  { id: 'sections', label: 'Sections & Preview', from: 368, to: 600 },
];

// Cursor waypoints (% inside ThemeCustomizer 1520x740 split workspace)
const CURSOR_PATH: CurvedCursorWaypoint[] = [
  { frame: 32, x: 14, y: 42 },
  { frame: 76, x: 19.5, y: 21.5, clickAtFrame: 90 }, // Click Deep Navy (#1E3A8A)
  { frame: 136, x: 9.2, y: 31.5, clickAtFrame: 150 }, // Click Forest Teal (#0F766E)
  { frame: 176, x: 19.5, y: 21.5, clickAtFrame: 188 }, // Settle on Deep Navy (#1E3A8A)
  { frame: 206, x: 13.2, y: 6.2, clickAtFrame: 218 }, // Switch to Navigation tab
  { frame: 248, x: 13.2, y: 36.5, clickAtFrame: 260 }, // Focus Collections nav label
  { frame: 354, x: 21.4, y: 6.2, clickAtFrame: 368 }, // Switch to Sections tab
  { frame: 412, x: 22.8, y: 37.5, clickAtFrame: 426 }, // Toggle Featured Products OFF
  { frame: 472, x: 22.8, y: 37.5, clickAtFrame: 486 }, // Toggle Featured Products ON
  { frame: 522, x: 22.8, y: 17.5, clickAtFrame: 536 }, // Toggle Announcement Promo Strip ON
];

const NEW_NAV_LABEL = 'Curated Drops';

export const Scene05Customization: React.FC = () => {
  const frame = useCurrentFrame();

  const activeTab: CustomizerTab =
    frame < 218 ? 'theme' : frame < 368 ? 'navigation' : 'sections';

  // Smooth real-time brand color morphing across the entire Live Catalog Preview
  const brandColor = interpolateColors(
    frame,
    [0, 90, 122, 150, 174, 188, 212],
    ['#171717', '#171717', '#1E3A8A', '#1E3A8A', '#0F766E', '#0F766E', '#1E3A8A']
  );

  const selectedSwatchHex =
    frame < 90
      ? '#171717'
      : frame < 150
        ? '#1E3A8A'
        : frame < 188
          ? '#0F766E'
          : '#1E3A8A';

  // Live Navigation label edit: "Collections" -> "Curated Drops"
  let collectionsLabel = 'Collections';
  if (frame >= 264 && frame < 280) {
    const remain = Math.max(0, 11 - Math.floor((frame - 264) / 1.4));
    collectionsLabel = 'Collections'.slice(0, remain);
  } else if (frame >= 280) {
    const typed = Math.min(NEW_NAV_LABEL.length, Math.floor((frame - 280) / 3) + 1);
    collectionsLabel = NEW_NAV_LABEL.slice(0, typed);
  }

  // Smooth section toggle transitions (Featured Products OFF at 426, ON at 486; Promo ON at 536)
  const featuredEnabled = frame < 426 || frame >= 486;
  const featuredScale =
    frame < 426
      ? 1
      : frame < 486
        ? interpolate(frame, [426, 452], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: THEME.easings.editorial,
          })
        : interpolate(frame, [486, 514], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: THEME.easings.editorial,
          });

  const promoEnabled = frame >= 536;
  const promoScale = interpolate(frame, [536, 566], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: THEME.easings.editorial,
  });

  return (
    <CanvasStage variant="slate">
      <SceneTransition enterFrames={20} exitFrames={14} enterStyle="glideUp" exitStyle="subtleZoom">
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
                CUSTOMIZATION
              </span>
              <KineticTypography
                text="Make it yours."
                startFrame={8}
                fontSize={44}
                fontWeight={700}
                maxWidth={680}
                accentWord="yours"
                accentColor={brandColor}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: 5,
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: `1px solid ${THEME.colors.border}`,
                boxShadow: THEME.shadows.subtle,
              }}
            >
              {STEPS.map((s) => {
                const active = frame >= s.from && frame < s.to;
                return (
                  <div
                    key={s.id}
                    style={{
                      padding: '7px 14px',
                      borderRadius: 999,
                      fontSize: 12.5,
                      fontWeight: active ? 600 : 500,
                      backgroundColor: active ? brandColor : 'transparent',
                      color: active ? '#FFFFFF' : THEME.colors.inkMuted,
                    }}
                  >
                    {s.label}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Real-Time Code-Built Split Theme & Section Customizer */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, paddingTop: 18 }}>
            <ThemeCustomizer
              activeTab={activeTab}
              brandColor={brandColor}
              selectedSwatchHex={selectedSwatchHex}
              collectionsLabel={collectionsLabel}
              featuredEnabled={featuredEnabled}
              featuredScale={featuredScale}
              promoEnabled={promoEnabled}
              promoScale={promoScale}
              width={1520}
              height={792}
              startFrame={4}
            >
              <AnimatedCursor
                waypoints={CURSOR_PATH}
                unit="percent"
                fadeOutFrame={574}
                accentColor={brandColor}
              />
            </ThemeCustomizer>
          </div>
        </AbsoluteFill>
      </SceneTransition>
    </CanvasStage>
  );
};
