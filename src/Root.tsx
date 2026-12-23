import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {COMP_FPS, COMP_HEIGHT, COMP_WIDTH, DURATION_FRAMES} from './data/timing';

/**
 * Definisi composition utama Remotion v4 untuk Ribuan Memori.
 */
export const Root: React.FC = () => {
  return (
    <Composition
      id="Video"
      component={Video}
      durationInFrames={DURATION_FRAMES}
      fps={COMP_FPS}
      width={COMP_WIDTH}
      height={COMP_HEIGHT}
    />
  );
};
