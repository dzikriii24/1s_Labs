import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { AnimatedCursor, CurvedCursorWaypoint } from '../components/AnimatedCursor';
import { CameraController, CameraKeyframe } from '../components/CameraController';
import { CanvasStage } from '../components/CanvasStage';
import { CatalogBrowser } from '../components/CatalogBrowser';
import { KineticTypography } from '../components/KineticTypography';
import { SceneTransition } from '../components/SceneTransition';
import { KOLEKT_PRODUCTS } from '../data/kolektData';
import { SAFE_X, SAFE_Y, THEME } from '../theme';

const STEPS = [
  { id: 'catalog', label: 'Catalog', from: 0, to: 122 },
  { id: 'filter', label: 'Categories', from: 122, to: 224 },
  { id: 'search', label: 'Search', from: 224, to: 326 },
  { id: 'detail', label: 'Product Detail', from: 326, to: 480 },
];

// Cursor waypoints (% inside CatalogBrowser viewport 1460x718)
const CURSOR_PATH: CurvedCursorWaypoint[] = [
  { frame: 40, x: 52, y: 58 },
  { frame: 108, x: 25.5, y: 41.2, clickAtFrame: 122 }, // Click "National Team Kits" category pill
  { frame: 208, x: 85, y: 4.4, clickAtFrame: 222 }, // Click Search catalog bar
  { frame: 310, x: 14.5, y: 68, clickAtFrame: 324 }, // Click Argentina 2026 Away card
  { frame: 382, x: 59.5, y: 69.5, clickAtFrame: 394 }, // Select Size M in Detail view
  { frame: 426, x: 67.5, y: 81.5, clickAtFrame: 438 }, // Click Order via WhatsApp
];

const CAMERA_KEYS: CameraKeyframe[] = [
  { frame: 0, scale: 1.0, focusX: 50, focusY: 50 },
  { frame: 125, scale: 1.025, focusX: 46, focusY: 54 },
  { frame: 230, scale: 1.04, focusX: 60, focusY: 36 }, // Gentle push toward Search without cropping UI
  { frame: 335, scale: 1.0, focusX: 50, focusY: 50 }, // Pull clean for Product Detail reveal
  { frame: 415, scale: 1.045, focusX: 58, focusY: 56 }, // Subtle focus on Size + Order CTA
  { frame: 480, scale: 1.05, focusX: 58, focusY: 56 },
];

const SEARCH_TEXT = 'Argentina';

export const Scene03PublicCatalog: React.FC = () => {
  const frame = useCurrentFrame();

  const activeCategory =
    frame >= 122 ? ('National Team Kits' as const) : ('All Items' as const);

  // Deterministic character-by-character typing in Search input (f=228..264)
  const charsTyped =
    frame < 228
      ? 0
      : Math.min(SEARCH_TEXT.length, Math.floor((frame - 228) / 4) + 1);
  const searchQuery = SEARCH_TEXT.slice(0, charsTyped);
  const searchFocused = frame >= 222 && frame < 324;

  const selectedProduct = frame >= 326 ? KOLEKT_PRODUCTS[0] : null;
  const selectedDetailSize = frame >= 394 ? 'M' : 'L';
  const orderButtonHighlight = frame >= 438 && frame <= 454;

  const currentUrl =
    frame < 122
      ? 'kolekt.1slabs.my.id'
      : frame < 326
        ? 'kolekt.1slabs.my.id/products'
        : 'kolekt.1slabs.my.id/product/argentina-2026-away';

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
                PRODUCT CATALOG
              </span>
              <KineticTypography
                text="Showcase your products beautifully."
                startFrame={8}
                fontSize={40}
                fontWeight={700}
                maxWidth={780}
                accentWord="beautifully"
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
                      backgroundColor: active ? THEME.colors.ink : 'transparent',
                      color: active ? '#FFFFFF' : THEME.colors.inkMuted,
                    }}
                  >
                    {s.label}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Centered Floating Code-Built Catalog Browser (zoom stays strictly inside 5% safe zone, zero UI crop) */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, paddingTop: 18 }}>
            <CameraController
              keyframes={CAMERA_KEYS}
              style={{ width: 1460, height: 764, display: 'flex', justifyContent: 'center', alignItems: 'center' }}
            >
              <CatalogBrowser
                width={1460}
                height={764}
                url={currentUrl}
                startFrame={4}
                activeCategory={activeCategory}
                searchQuery={searchQuery}
                searchFocused={searchFocused}
                selectedProduct={selectedProduct}
                selectedDetailSize={selectedDetailSize}
                orderButtonHighlight={orderButtonHighlight}
                highlightedProductId={frame >= 270 && frame < 326 ? 'argentina-2026-away' : undefined}
                perspectiveStart={3}
              >
                <AnimatedCursor waypoints={CURSOR_PATH} unit="percent" fadeOutFrame={460} />
              </CatalogBrowser>
            </CameraController>
          </div>
        </AbsoluteFill>
      </SceneTransition>
    </CanvasStage>
  );
};
