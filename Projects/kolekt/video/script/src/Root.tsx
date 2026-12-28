import React from 'react';
import { Composition } from 'remotion';
import { KolektProductDemo } from './KolektProductDemo';
import { Scene01Problem } from './scenes/Scene01Problem';
import { Scene02BrandReveal } from './scenes/Scene02BrandReveal';
import { Scene03PublicCatalog } from './scenes/Scene03PublicCatalog';
import { Scene04AdminDashboard } from './scenes/Scene04AdminDashboard';
import { Scene05Customization } from './scenes/Scene05Customization';
import { Scene06Responsive } from './scenes/Scene06Responsive';
import { Scene07Closing } from './scenes/Scene07Closing';
import { FPS, HEIGHT, SCENES, TOTAL_FRAMES, WIDTH } from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="KolektProductDemo"
        component={KolektProductDemo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{ enableAudio: true }}
      />

      {/* Individual Scene Compositions for Rapid Preview & Inspection */}
      <Composition
        id="Scene01Problem"
        component={Scene01Problem}
        durationInFrames={SCENES.problem.duration}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="Scene02BrandReveal"
        component={Scene02BrandReveal}
        durationInFrames={SCENES.brandReveal.duration}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="Scene03PublicCatalog"
        component={Scene03PublicCatalog}
        durationInFrames={SCENES.publicCatalog.duration}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="Scene04AdminDashboard"
        component={Scene04AdminDashboard}
        durationInFrames={SCENES.adminDashboard.duration}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="Scene05Customization"
        component={Scene05Customization}
        durationInFrames={SCENES.customization.duration}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="Scene06Responsive"
        component={Scene06Responsive}
        durationInFrames={SCENES.responsive.duration}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="Scene07Closing"
        component={Scene07Closing}
        durationInFrames={SCENES.closing.duration}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
