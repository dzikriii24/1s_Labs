import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { THEME } from '../theme';

interface ChatMessage {
  text: string;
  time: string;
  appearFrame: number;
  incoming?: boolean;
  sender?: string;
}

interface WhatsAppConversationProps {
  startFrame?: number;
  messages: ChatMessage[];
  typingWindows?: Array<{ from: number; to: number }>;
  overloadBadges?: Array<{ text: string; time: string; appearFrame: number }>;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}

/**
 * Fully coded, crisp WhatsApp-style conversation mockup for Scene 01
 * showing staggered customer order bubbles, typing indicator, and manual inbox overload.
 */
export const WhatsAppConversation: React.FC<WhatsAppConversationProps> = ({
  startFrame = 24,
  messages,
  typingWindows = [],
  overloadBadges = [],
  width = 500,
  height = 590,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: THEME.springs.gentle,
  });

  const enterY = interpolate(enter, [0, 1], [30, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const enterOpacity = interpolate(enter, [0, 0.5, 1], [0, 1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isTyping = typingWindows.some((w) => frame >= w.from && frame <= w.to);
  const unreadCount = overloadBadges.filter((b) => frame >= b.appearFrame).length;

  return (
    <div
      style={{
        width,
        height,
        position: 'relative',
        opacity: enterOpacity,
        transform: `translateY(${enterY}px)`,
        ...style,
      }}
    >
      {/* Main Chat Container */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 20,
          backgroundColor: THEME.colors.waBg,
          border: `1px solid ${THEME.colors.border}`,
          boxShadow: THEME.shadows.browser,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* WhatsApp Top Bar */}
        <div
          style={{
            height: 66,
            padding: '0 20px',
            backgroundColor: THEME.colors.waHeader,
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              CS
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.01em' }}>
                Store Admin · Orders
              </div>
              <div style={{ fontSize: 12, opacity: 0.8 }}>
                {isTyping ? 'customer is typing...' : 'online'}
              </div>
            </div>
          </div>

          {/* Unread counter pill appearing as inbox fills up */}
          {unreadCount > 0 && (
            <div
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                backgroundColor: THEME.colors.waGreen,
                color: '#052E16',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              +{unreadCount + 3} chats
            </div>
          )}
        </div>

        {/* Message Stream */}
        <div
          style={{
            flex: 1,
            padding: '18px 18px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            overflow: 'hidden',
          }}
        >
          {/* Date chip */}
          <div
            style={{
              alignSelf: 'center',
              padding: '4px 12px',
              borderRadius: 8,
              backgroundColor: 'rgba(255, 255, 255, 0.85)',
              fontSize: 11,
              fontWeight: 600,
              color: '#64748B',
              marginBottom: 4,
            }}
          >
            TODAY
          </div>

          {messages.map((msg, idx) => {
            if (frame < msg.appearFrame) return null;
            const spr = spring({
              frame: frame - msg.appearFrame,
              fps,
              config: THEME.springs.snappy,
            });
            const y = interpolate(spr, [0, 1], [16, 0]);
            const scale = interpolate(spr, [0, 1], [0.95, 1]);
            const op = interpolate(spr, [0, 0.45, 1], [0, 1, 1]);

            const isOut = !msg.incoming;

            return (
              <div
                key={`${msg.text}-${idx}`}
                style={{
                  alignSelf: isOut ? 'flex-end' : 'flex-start',
                  maxWidth: '84%',
                  padding: '10px 14px 8px',
                  borderRadius: isOut ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
                  backgroundColor: isOut ? THEME.colors.waBubbleOut : THEME.colors.waBubbleIn,
                  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.08)',
                  opacity: op,
                  transform: `translateY(${y}px) scale(${scale})`,
                }}
              >
                {msg.sender && (
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: THEME.colors.accent,
                      marginBottom: 2,
                    }}
                  >
                    {msg.sender}
                  </div>
                )}
                <div
                  style={{
                    fontSize: 14.5,
                    fontWeight: 500,
                    color: '#111827',
                    lineHeight: 1.38,
                  }}
                >
                  {msg.text}
                </div>
                <div
                  style={{
                    marginTop: 4,
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 10.5,
                    color: '#64748B',
                  }}
                >
                  <span>{msg.time}</span>
                  {isOut && (
                    <span style={{ color: '#2563EB', fontWeight: 700, letterSpacing: '-2px' }}>
                      ✓✓
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {/* Subtle Typing Indicator Dots */}
          {isTyping && (
            <div
              style={{
                alignSelf: 'flex-end',
                padding: '10px 16px',
                borderRadius: '14px 4px 14px 14px',
                backgroundColor: THEME.colors.waBubbleOut,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.08)',
              }}
            >
              {[0, 1, 2].map((dot) => {
                const wave = Math.sin((frame / 6) - dot * 0.9);
                const dy = wave > 0 ? -wave * 3.5 : 0;
                return (
                  <div
                    key={dot}
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: 999,
                      backgroundColor: '#4B5563',
                      transform: `translateY(${dy}px)`,
                      opacity: 0.55 + (wave > 0 ? 0.45 : 0),
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Input Bar */}
        <div
          style={{
            height: 54,
            padding: '0 14px',
            backgroundColor: '#F0F2F5',
            borderTop: '1px solid rgba(15, 23, 42, 0.06)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div
            style={{
              flex: 1,
              height: 36,
              borderRadius: 999,
              backgroundColor: '#FFFFFF',
              padding: '0 16px',
              display: 'flex',
              alignItems: 'center',
              fontSize: 13,
              color: '#94A3B8',
            }}
          >
            Type a reply manually...
          </div>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 999,
              backgroundColor: THEME.colors.waHeader,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Stacked Incoming Chat Notifications (Manual Overload Complexity) */}
      <div
        style={{
          position: 'absolute',
          right: -18,
          bottom: 66,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          zIndex: 25,
        }}
      >
        {overloadBadges.map((b, idx) => {
          if (frame < b.appearFrame) return null;
          const spr = spring({
            frame: frame - b.appearFrame,
            fps,
            config: THEME.springs.crisp,
          });
          const x = interpolate(spr, [0, 1], [28, 0]);
          const op = interpolate(spr, [0, 0.45, 1], [0, 1, 1]);
          return (
            <div
              key={`${b.text}-${idx}`}
              style={{
                padding: '9px 14px',
                borderRadius: 12,
                backgroundColor: '#FFFFFF',
                border: `1px solid ${THEME.colors.border}`,
                boxShadow: THEME.shadows.card,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                opacity: op,
                transform: `translateX(${x}px)`,
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: THEME.colors.waGreen,
                  flexShrink: 0,
                }}
              />
              <span style={{ fontSize: 12.5, fontWeight: 600, color: THEME.colors.ink, whiteSpace: 'nowrap' }}>
                {b.text}
              </span>
              <span style={{ fontSize: 11, color: THEME.colors.inkMuted }}>{b.time}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
