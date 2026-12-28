import { Easing } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Inter';

const { fontFamily: interFont } = loadFont('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
});

export const FPS = 60;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const DURATION_SECONDS = 52;
export const TOTAL_FRAMES = DURATION_SECONDS * FPS; // 3120 frames

// 5% Safe Area Margins around 1920x1080 canvas
export const SAFE_X = 96; // 5% of 1920
export const SAFE_Y = 54; // 5% of 1080

export const SCENES = {
  problem: { start: 0, duration: 6 * FPS }, // 0–6s (0–360)
  brandReveal: { start: 6 * FPS, duration: 3 * FPS }, // 6–9s (360–540)
  publicCatalog: { start: 9 * FPS, duration: 8 * FPS }, // 9–17s (540–1020)
  adminDashboard: { start: 17 * FPS, duration: 10 * FPS }, // 17–27s (1020–1620)
  customization: { start: 27 * FPS, duration: 10 * FPS }, // 27–37s (1620–2220)
  responsive: { start: 37 * FPS, duration: 9 * FPS }, // 37–46s (2220–2760)
  closing: { start: 46 * FPS, duration: 6 * FPS }, // 46–52s (2760–3120)
} as const;

export const THEME = {
  fonts: {
    sans: `${interFont}, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`,
  },
  colors: {
    // Architectural pure white & refined slate canvas (zero neon/AI bloat)
    bgWhite: '#FFFFFF',
    bgCanvas: '#F8FAFC',
    bgCanvasTint: '#F1F5F9',
    bgSurface: '#FFFFFF',
    bgSurfaceSubtle: '#F8F8F8',

    // KOLEKT Authentic Ink Hierarchy
    ink: '#171717',
    inkNavy: '#0F172A',
    inkSecondary: '#525252',
    inkMuted: '#737373',
    inkSubtle: '#A3A3A3',

    // Restrained Brand Accent (Navy / Cobalt)
    accent: '#1E3A8A',
    accentBright: '#2563EB',
    accentSoft: '#EFF6FF',
    accentBorder: '#BFDBFE',

    // WhatsApp Authentic Palette (Scene 01)
    waHeader: '#075E54',
    waGreen: '#25D366',
    waBubbleOut: '#DCF8C6',
    waBubbleIn: '#FFFFFF',
    waBg: '#EFEAE2',

    // Status
    success: '#059669',
    successSoft: '#ECFDF5',
    successBorder: '#A7F3D0',

    // Crisp Hairlines
    border: '#E5E7EB',
    borderSubtle: '#EFEFEF',
    borderStrong: '#D4D4D8',
  },
  shadows: {
    browser:
      '0 32px 72px -24px rgba(15, 23, 42, 0.14), 0 12px 28px -12px rgba(15, 23, 42, 0.08), 0 0 0 1px rgba(15, 23, 42, 0.06)',
    card:
      '0 18px 40px -16px rgba(15, 23, 42, 0.11), 0 6px 16px -8px rgba(15, 23, 42, 0.06), 0 0 0 1px rgba(15, 23, 42, 0.06)',
    subtle:
      '0 8px 20px -8px rgba(15, 23, 42, 0.09), 0 0 0 1px rgba(15, 23, 42, 0.05)',
    phone:
      '0 28px 64px -18px rgba(15, 23, 42, 0.22), 0 10px 24px -10px rgba(15, 23, 42, 0.12)',
  },
  easings: {
    smooth: Easing.bezier(0.22, 1, 0.36, 1),
    editorial: Easing.bezier(0.16, 1, 0.3, 1),
    decel: Easing.bezier(0.12, 0.9, 0.24, 1),
    exit: Easing.bezier(0.4, 0, 0.85, 0.35),
    inOut: Easing.bezier(0.65, 0, 0.35, 1),
  },
  springs: {
    gentle: { damping: 26, stiffness: 115, mass: 0.95 },
    snappy: { damping: 22, stiffness: 180, mass: 0.85 },
    crisp: { damping: 18, stiffness: 210, mass: 0.78 },
    subtleBounce: { damping: 16, stiffness: 165, mass: 0.85 },
  },
} as const;
