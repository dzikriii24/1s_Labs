import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { AdminDashboard, AdminTab } from '../components/AdminDashboard';
import { AnimatedCursor, CurvedCursorWaypoint } from '../components/AnimatedCursor';
import { CameraController, CameraKeyframe } from '../components/CameraController';
import { CanvasStage } from '../components/CanvasStage';
import { KineticTypography } from '../components/KineticTypography';
import { SceneTransition } from '../components/SceneTransition';
import { SAFE_X, SAFE_Y, THEME } from '../theme';

const STEPS = [
  { id: 'overview', label: 'Overview', from: 0, to: 116 },
  { id: 'add', label: 'Add Product', from: 116, to: 336 },
  { id: 'cat', label: 'Categories', from: 336, to: 436 },
  { id: 'col', label: 'Collections', from: 436, to: 512 },
  { id: 'save', label: 'Saved', from: 512, to: 600 },
];

// Cursor waypoints (% inside AdminDashboard workspace 1520x748)
const CURSOR_PATH: CurvedCursorWaypoint[] = [
  { frame: 36, x: 52, y: 46 },
  { frame: 100, x: 91, y: 8.5, clickAtFrame: 114 }, // Click + Add Product
  { frame: 234, x: 59, y: 55.5, clickAtFrame: 248 }, // Click + Upload Image
  { frame: 322, x: 8.5, y: 31, clickAtFrame: 336 }, // Click Sidebar -> Categories
  { frame: 422, x: 8.5, y: 37.5, clickAtFrame: 436 }, // Click Sidebar -> Collections
  { frame: 522, x: 90.5, y: 8.2, clickAtFrame: 536 }, // Click Save Changes
];

const CAMERA_KEYS: CameraKeyframe[] = [
  { frame: 0, scale: 1.0, focusX: 50, focusY: 50 },
  { frame: 105, scale: 1.03, focusX: 60, focusY: 42 },
  { frame: 155, scale: 1.045, focusX: 50, focusY: 50 }, // Gentle focus on Product Form & Upload (zero sidebar crop)
  { frame: 305, scale: 1.0, focusX: 50, focusY: 50 }, // Pull back for Categories
  { frame: 430, scale: 1.025, focusX: 50, focusY: 50 }, // Collections
  { frame: 525, scale: 1.045, focusX: 62, focusY: 42 }, // Gentle focus toward Save Changes & Toast
  { frame: 600, scale: 1.03, focusX: 56, focusY: 50 },
];

const FULL_NAME = 'Argentina 2026 Away Authentic Jersey';
const FULL_PRICE = 'Rp 2.000.000';

export const Scene04AdminDashboard: React.FC = () => {
  const frame = useCurrentFrame();

  const activeTab: AdminTab =
    frame < 116
      ? 'overview'
      : frame < 336
        ? 'add-product'
        : frame < 436
          ? 'categories'
          : frame < 512
            ? 'collections'
            : 'add-product';

  // Deterministic form typing when Add Product opens (f=132..234)
  const nameChars =
    frame < 132
      ? 0
      : Math.min(FULL_NAME.length, Math.floor((frame - 132) / 2) + 1);
  const priceChars =
    frame < 208
      ? 0
      : Math.min(FULL_PRICE.length, Math.floor((frame - 208) / 2) + 1);

  const uploadProgress =
    frame < 248
      ? 0
      : interpolate(frame, [248, 302], [8, 100], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: THEME.easings.smooth,
        });

  const savedState = frame >= 538;

  return (
    <CanvasStage variant="clean">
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
                ADMIN DASHBOARD
              </span>
              <KineticTypography
                text="Manage everything in one place."
                startFrame={8}
                fontSize={40}
                fontWeight={700}
                maxWidth={760}
                accentWord="one"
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
                      padding: '7px 13px',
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

          {/* Centered Code-Built Admin Dashboard with Gentle Safe Camera Focus (zero edge cropping) */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flex: 1,
              paddingTop: 18,
            }}
          >
            <CameraController
              keyframes={CAMERA_KEYS}
              style={{ width: 1460, height: 764, display: 'flex', justifyContent: 'center', alignItems: 'center' }}
            >
              <AdminDashboard
                activeTab={activeTab}
                typedProductName={frame >= 512 ? FULL_NAME : FULL_NAME.slice(0, nameChars)}
                typedPrice={frame >= 512 ? FULL_PRICE : FULL_PRICE.slice(0, priceChars)}
                uploadProgress={frame >= 512 ? 100 : uploadProgress}
                savedState={savedState}
                width={1460}
                height={764}
                startFrame={4}
              >
                <AnimatedCursor waypoints={CURSOR_PATH} unit="percent" fadeOutFrame={574} />
              </AdminDashboard>
            </CameraController>
          </div>
        </AbsoluteFill>
      </SceneTransition>
    </CanvasStage>
  );
};
