import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {TL} from './timing';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="ElderWand"
    component={Main}
    durationInFrames={TL.totalFrames}
    fps={TL.fps}
    width={1080}
    height={1920}
  />
);
