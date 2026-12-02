import React from 'react';
import { Composition, Still } from 'remotion';
import { STILLS } from './stills';
import { FPS, TOTAL, Video } from './Video';

export const Root: React.FC = () => (
  <>
    {STILLS.map((s) => <Still key={s.id} id={s.id} component={s.component} width={s.width} height={s.height} />)}
    <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
  </>
);
