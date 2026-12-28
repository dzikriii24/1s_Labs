# KOLEKT by 1sLabs — Premium SaaS Product Demo Video (Code-Native V2)

Programmatic `1920 × 1080 @ 60 FPS` SaaS product launch film for **KOLEKT** (`kolekt.1slabs.my.id`) built with **Remotion**, **React**, **TypeScript**, and **SVG** — featuring 100% code-rendered, resolution-independent KOLEKT UI mockups, direct unboxed official logo reveals, curved cursor interactions, live theme & section customization preview, and deterministic studio audio.

## Specifications

- **Resolution:** `1920 × 1080` (16:9, strict 5% safe margin)
- **Frame Rate:** `60 FPS`
- **Duration:** `52 seconds` (`3,120 frames`)
- **Output:** H.264 MP4 (`out/kolekt-product-demo.mp4`, `yuv420p`)
- **Storyboard:** [storyboard.md](./storyboard.md)

## Modular Architecture

```text
Projects/kolekt/video/script/
├── public/assets/
│   ├── brand/logo-kolekt.png         # Official KOLEKT logo (direct unboxed reveal)
│   └── audio/                        # Deterministic royalty-free BGM + UI SFX WAVs
├── scripts/
│   └── generate-audio.mjs            # Deterministic 44.1kHz stereo audio synthesizer
├── src/
│   ├── theme.ts                      # Centralized tokens, Inter font, 5% safe area, springs & easings
│   ├── data/kolektData.ts            # Shared consistent KOLEKT catalog dataset
│   ├── index.ts                      # Remotion root entry
│   ├── Root.tsx                      # Master & per-scene preview compositions
│   ├── KolektProductDemo.tsx         # 52s timeline & synchronized audio cues
│   ├── components/
│   │   ├── AdminDashboard.tsx        # Native KOLEKT Admin CMS (Overview, Add, Categories, Collections)
│   │   ├── AnimatedCursor.tsx        # Curved Bezier path cursor with anticipation pause & ripple
│   │   ├── BrandLogoReveal.tsx       # Direct unboxed masked official logo reveal
│   │   ├── CameraController.tsx      # Smooth cubic-eased camera focus controller
│   │   ├── CanvasStage.tsx           # Clean minimalist studio canvas
│   │   ├── CatalogBrowser.tsx        # Native KOLEKT Public Catalog + Detail view
│   │   ├── KineticTypography.tsx     # Masked word & tracking typography reveals
│   │   ├── MobilePreview.tsx         # Native responsive mobile catalog mockup
│   │   ├── OrderFlowConnector.tsx    # Animated SVG bezier order flow connector
│   │   ├── ProductCard.tsx           # Native KOLEKT product card
│   │   ├── ProductIllustrations.tsx  # Resolution-independent SVG jersey artworks
│   │   ├── SceneTransition.tsx       # Smooth safe-area scene transitions
│   │   ├── ThemeCustomizer.tsx       # Split Visual Studio + real-time live catalog preview
│   │   └── WhatsAppConversation.tsx  # Native WhatsApp-style order conversation mockup
│   └── scenes/
│       ├── Scene01Problem.tsx        # 0–6s: Manual ordering flow (Product -> Order -> WhatsApp)
│       ├── Scene02BrandReveal.tsx    # 6–9s: Direct unboxed KOLEKT logo reveal
│       ├── Scene03PublicCatalog.tsx  # 9–17s: Filter, Search & Product Detail interaction
│       ├── Scene04AdminDashboard.tsx # 17–27s: Overview, Add Product, Categories, Collections, Save
│       ├── Scene05Customization.tsx  # 27–37s: Live brand colors, navigation edit & section toggles
│       ├── Scene06Responsive.tsx     # 37–46s: Balanced Desktop + Mobile responsive experience
│       └── Scene07Closing.tsx        # 46–52s: Create. Manage. Showcase. + KOLEKT + 1sLabs
└── remotion.config.ts
```

## Setup, Preview & Rendering

```bash
# Install dependencies
npm install

# Typecheck
npm run typecheck

# Interactive Preview in Remotion Studio
npm run preview

# Render final 1920x1080 @ 60fps MP4
npm run render
```
