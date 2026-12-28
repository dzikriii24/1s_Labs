import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { Scene01Problem } from './scenes/Scene01Problem';
import { Scene02BrandReveal } from './scenes/Scene02BrandReveal';
import { Scene03PublicCatalog } from './scenes/Scene03PublicCatalog';
import { Scene04AdminDashboard } from './scenes/Scene04AdminDashboard';
import { Scene05Customization } from './scenes/Scene05Customization';
import { Scene06Responsive } from './scenes/Scene06Responsive';
import { Scene07Closing } from './scenes/Scene07Closing';
import { SCENES } from './theme';

export interface KolektDemoProps {
  enableAudio?: boolean;
}

const SFX_CUES: Array<{ frame: number; file: string; volume: number }> = [
  // Scene 01 — Manual Ordering Problem (0–6s, 0–360)
  { frame: 92, file: 'assets/audio/sfx/click-ui.wav', volume: 0.36 }, // Select Size L
  { frame: 140, file: 'assets/audio/sfx/click-ui.wav', volume: 0.38 }, // Click Order via WhatsApp
  { frame: 188, file: 'assets/audio/sfx/pop-soft.wav', volume: 0.24 }, // WA message 1
  { frame: 214, file: 'assets/audio/sfx/pop-soft.wav', volume: 0.22 }, // WA message 2
  { frame: 238, file: 'assets/audio/sfx/pop-soft.wav', volume: 0.22 }, // WA message 3
  { frame: 262, file: 'assets/audio/sfx/pop-soft.wav', volume: 0.24 }, // WA message 4
  { frame: 288, file: 'assets/audio/sfx/pop-soft.wav', volume: 0.2 }, // Overload notification
  { frame: 346, file: 'assets/audio/sfx/whoosh-soft.wav', volume: 0.32 },

  // Scene 02 — Brand Reveal (6–9s, 360–540)
  { frame: SCENES.brandReveal.start + 12, file: 'assets/audio/sfx/brand-reveal.wav', volume: 0.4 },
  { frame: SCENES.publicCatalog.start - 12, file: 'assets/audio/sfx/whoosh-soft.wav', volume: 0.3 },

  // Scene 03 — Product Catalog (9–17s, 540–1020)
  { frame: SCENES.publicCatalog.start + 122, file: 'assets/audio/sfx/click-ui.wav', volume: 0.36 },
  { frame: SCENES.publicCatalog.start + 222, file: 'assets/audio/sfx/click-ui.wav', volume: 0.36 },
  { frame: SCENES.publicCatalog.start + 324, file: 'assets/audio/sfx/click-ui.wav', volume: 0.38 },
  { frame: SCENES.publicCatalog.start + 394, file: 'assets/audio/sfx/click-ui.wav', volume: 0.34 },
  { frame: SCENES.publicCatalog.start + 438, file: 'assets/audio/sfx/click-ui.wav', volume: 0.38 },
  { frame: SCENES.adminDashboard.start - 12, file: 'assets/audio/sfx/whoosh-soft.wav', volume: 0.3 },

  // Scene 04 — Admin Dashboard (17–27s, 1020–1620)
  { frame: SCENES.adminDashboard.start + 114, file: 'assets/audio/sfx/click-ui.wav', volume: 0.38 },
  { frame: SCENES.adminDashboard.start + 248, file: 'assets/audio/sfx/click-ui.wav', volume: 0.36 },
  { frame: SCENES.adminDashboard.start + 300, file: 'assets/audio/sfx/pop-soft.wav', volume: 0.24 },
  { frame: SCENES.adminDashboard.start + 336, file: 'assets/audio/sfx/click-ui.wav', volume: 0.36 },
  { frame: SCENES.adminDashboard.start + 436, file: 'assets/audio/sfx/click-ui.wav', volume: 0.36 },
  { frame: SCENES.adminDashboard.start + 536, file: 'assets/audio/sfx/click-ui.wav', volume: 0.38 },
  { frame: SCENES.adminDashboard.start + 542, file: 'assets/audio/sfx/success-chime.wav', volume: 0.36 },
  { frame: SCENES.customization.start - 12, file: 'assets/audio/sfx/whoosh-soft.wav', volume: 0.3 },

  // Scene 05 — Customization (27–37s, 1620–2220)
  { frame: SCENES.customization.start + 90, file: 'assets/audio/sfx/click-ui.wav', volume: 0.36 },
  { frame: SCENES.customization.start + 150, file: 'assets/audio/sfx/click-ui.wav', volume: 0.34 },
  { frame: SCENES.customization.start + 188, file: 'assets/audio/sfx/click-ui.wav', volume: 0.36 },
  { frame: SCENES.customization.start + 218, file: 'assets/audio/sfx/click-ui.wav', volume: 0.36 },
  { frame: SCENES.customization.start + 368, file: 'assets/audio/sfx/click-ui.wav', volume: 0.36 },
  { frame: SCENES.customization.start + 426, file: 'assets/audio/sfx/toggle-on.wav', volume: 0.42 },
  { frame: SCENES.customization.start + 486, file: 'assets/audio/sfx/toggle-on.wav', volume: 0.42 },
  { frame: SCENES.customization.start + 536, file: 'assets/audio/sfx/toggle-on.wav', volume: 0.44 },
  { frame: SCENES.responsive.start - 12, file: 'assets/audio/sfx/whoosh-soft.wav', volume: 0.3 },

  // Scene 06 — Responsive Experience (37–46s, 2220–2760)
  { frame: SCENES.responsive.start + 310, file: 'assets/audio/sfx/pop-soft.wav', volume: 0.25 },
  { frame: SCENES.closing.start - 14, file: 'assets/audio/sfx/whoosh-soft.wav', volume: 0.32 },

  // Scene 07 — Closing (46–52s, 2760–3120)
  { frame: SCENES.closing.start + 106, file: 'assets/audio/sfx/brand-reveal.wav', volume: 0.42 },
];

export const KolektProductDemo: React.FC<KolektDemoProps> = ({
  enableAudio = true,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#FFFFFF' }}>
      {enableAudio && (
        <Audio
          src={staticFile('assets/audio/bgm-ambient-saas.wav')}
          volume={0.44}
        />
      )}

      {enableAudio &&
        SFX_CUES.map((cue, index) => (
          <Sequence
            key={`${cue.file}-${cue.frame}-${index}`}
            from={cue.frame}
            durationInFrames={120}
            layout="none"
          >
            <Audio src={staticFile(cue.file)} volume={cue.volume} />
          </Sequence>
        ))}

      <Sequence
        name="Scene 01 — Manual Ordering Problem"
        from={SCENES.problem.start}
        durationInFrames={SCENES.problem.duration}
      >
        <Scene01Problem />
      </Sequence>

      <Sequence
        name="Scene 02 — Brand Reveal"
        from={SCENES.brandReveal.start}
        durationInFrames={SCENES.brandReveal.duration}
      >
        <Scene02BrandReveal />
      </Sequence>

      <Sequence
        name="Scene 03 — Product Catalog"
        from={SCENES.publicCatalog.start}
        durationInFrames={SCENES.publicCatalog.duration}
      >
        <Scene03PublicCatalog />
      </Sequence>

      <Sequence
        name="Scene 04 — Admin Dashboard"
        from={SCENES.adminDashboard.start}
        durationInFrames={SCENES.adminDashboard.duration}
      >
        <Scene04AdminDashboard />
      </Sequence>

      <Sequence
        name="Scene 05 — Customization"
        from={SCENES.customization.start}
        durationInFrames={SCENES.customization.duration}
      >
        <Scene05Customization />
      </Sequence>

      <Sequence
        name="Scene 06 — Responsive Experience"
        from={SCENES.responsive.start}
        durationInFrames={SCENES.responsive.duration}
      >
        <Scene06Responsive />
      </Sequence>

      <Sequence
        name="Scene 07 — Closing"
        from={SCENES.closing.start}
        durationInFrames={SCENES.closing.duration}
      >
        <Scene07Closing />
      </Sequence>
    </AbsoluteFill>
  );
};
