import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { AnimatedCursor, CurvedCursorWaypoint } from '../components/AnimatedCursor';
import { CanvasStage } from '../components/CanvasStage';
import { KineticTypography } from '../components/KineticTypography';
import { OrderFlowConnector } from '../components/OrderFlowConnector';
import { ProductCard } from '../components/ProductCard';
import { SceneTransition } from '../components/SceneTransition';
import { WhatsAppConversation } from '../components/WhatsAppConversation';
import { KOLEKT_PRODUCTS } from '../data/kolektData';
import { SAFE_X, SAFE_Y, THEME } from '../theme';

const FLOW_STEPS = [
  { label: 'Product', from: 0 },
  { label: 'Order', from: 136 },
  { label: 'WhatsApp', from: 174 },
  { label: 'Manual Chat', from: 255 },
];

const CHAT_MESSAGES = [
  { text: 'Hi, saya mau pesan produk ini.', time: '14:21', appearFrame: 188 },
  { text: 'Ukuran: L', time: '14:21', appearFrame: 214 },
  { text: 'Jumlah: 2', time: '14:22', appearFrame: 238 },
  { text: 'Apakah masih tersedia?', time: '14:22', appearFrame: 262 },
];

const TYPING_WINDOWS = [
  { from: 172, to: 187 },
  { from: 200, to: 213 },
  { from: 226, to: 237 },
  { from: 250, to: 261 },
];

const OVERLOAD_BADGES = [
  { text: 'Kak, size M masih ready?', time: '14:22', appearFrame: 288 },
  { text: 'Bisa kirim hari ini ke Bandung?', time: '14:23', appearFrame: 306 },
  { text: 'Cek stok warna navy ya min', time: '14:23', appearFrame: 322 },
];

// Coordinates in px inside the 1728 x 972 safe stage
const CURSOR_PATH: CurvedCursorWaypoint[] = [
  { frame: 44, x: 196, y: 380 },
  { frame: 78, x: 320, y: 646, clickAtFrame: 92 }, // Select Size L (centered on L button)
  { frame: 126, x: 318, y: 710, clickAtFrame: 140 }, // Click Order via WhatsApp (centered on button)
];

export const Scene01Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const primaryProduct = KOLEKT_PRODUCTS[1]; // Manchester United 24/25 Home Jersey
  const secondaryProduct = KOLEKT_PRODUCTS[0]; // Argentina 2026 Away

  const selectedSize = frame >= 92 ? 'L' : 'M';
  const orderPressed = frame >= 140 && frame <= 154;

  // Subtle background card parallax
  const backCardSpr = spring({
    frame: frame - 18,
    fps,
    config: THEME.springs.gentle,
  });

  return (
    <CanvasStage variant="clean" showGrid>
      <SceneTransition skipEnter enterFrames={18} exitFrames={16} exitStyle="subtleZoom">
        {/* Strict 5% Safe Area Container: 1728 x 972 */}
        <AbsoluteFill
          style={{
            padding: `${SAFE_Y}px ${SAFE_X}px`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* Top Safe Header: Short Kinetic Headline + Clear Flow Breadcrumb */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              paddingTop: 12,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  color: THEME.colors.accent,
                  textTransform: 'uppercase',
                }}
              >
                THE MANUAL WORKFLOW
              </span>
              <KineticTypography
                text="Still managing orders manually?"
                startFrame={10}
                fontSize={48}
                fontWeight={700}
                maxWidth={900}
                accentWord="manually"
                staggerFrames={4}
              />
            </div>

            {/* Flow Step Indicator: Product -> Order -> WhatsApp -> Manual Chat */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 14px',
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: `1px solid ${THEME.colors.border}`,
                boxShadow: THEME.shadows.subtle,
              }}
            >
              {FLOW_STEPS.map((step, idx) => {
                const active = frame >= step.from;
                return (
                  <React.Fragment key={step.label}>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: active ? 600 : 500,
                        color: active ? THEME.colors.ink : THEME.colors.inkSubtle,
                      }}
                    >
                      {step.label}
                    </span>
                    {idx < FLOW_STEPS.length - 1 && (
                      <span style={{ fontSize: 12, color: THEME.colors.borderStrong }}>→</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Center Composition: Product Card -> Order Connector -> WhatsApp Chat */}
          <div
            style={{
              position: 'relative',
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 24px 12px',
            }}
          >
            {/* Left: Layered Code-Built Product Cards */}
            <div style={{ position: 'relative', width: 470, height: 590, display: 'flex', alignItems: 'center' }}>
              {/* Subtle secondary product card peeking behind for catalog context */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 38,
                  width: 310,
                  opacity: interpolate(backCardSpr, [0, 0.5, 1], [0, 0.72, 0.72]),
                  transform: `translateX(${interpolate(backCardSpr, [0, 1], [-24, 0])}px)`,
                }}
              >
                <ProductCard product={secondaryProduct} startFrame={16} compact />
              </div>

              {/* Primary Interactive Product Card */}
              <div style={{ position: 'relative', marginLeft: 82, width: 380, zIndex: 10 }}>
                <ProductCard
                  product={primaryProduct}
                  startFrame={10}
                  selectedSize={selectedSize}
                  showOrderButton
                  orderPressed={orderPressed}
                  highlighted={frame >= 88}
                />
              </div>
            </div>

            {/* Center: Smooth Animated Flow Connector */}
            <OrderFlowConnector
              startFrame={148}
              durationFrames={44}
              width={430}
              height={260}
              label="Manual order message"
              style={{ marginTop: 112, marginLeft: -16, marginRight: -10 }}
            />

            {/* Right: Native WhatsApp Conversation Panel */}
            <WhatsAppConversation
              startFrame={26}
              messages={CHAT_MESSAGES}
              typingWindows={TYPING_WINDOWS}
              overloadBadges={OVERLOAD_BADGES}
              width={530}
              height={600}
              style={{ marginRight: 22 }}
            />
          </div>
        </AbsoluteFill>

        {/* Curved Animated Cursor inside 5% Safe Stage */}
        <div style={{ position: 'absolute', inset: `${SAFE_Y}px ${SAFE_X}px`, pointerEvents: 'none' }}>
          <AnimatedCursor waypoints={CURSOR_PATH} unit="px" fadeOutFrame={178} />
        </div>
      </SceneTransition>
    </CanvasStage>
  );
};
