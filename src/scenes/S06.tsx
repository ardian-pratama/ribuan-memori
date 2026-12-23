import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {COMP_HEIGHT, COMP_WIDTH, SCENES} from '../data/timing';
import {getMarkerState} from '../data/marker';
import {COLORS, THEMES} from '../design/tokens';
import {createRng} from '../lib/anim';
import {getCamera, project} from '../lib/project';

interface StarPoint {
  x: number;
  y: number;
  r: number;
  phase: number;
}

const NIGHT_STARS: readonly StarPoint[] = (() => {
  const rng = createRng(6060);
  const arr: StarPoint[] = [];
  for (let i = 0; i < 42; i += 1) {
    arr.push({
      x: rng() * COMP_WIDTH,
      y: rng() * 980,
      r: 1.5 + rng() * 3.0,
      phase: rng() * Math.PI * 2,
    });
  }
  return arr;
})();

/**
 * S06 (frame 800-950): Keemasan -> malam (800-830), malam -> fajar (880-950),
 * jejak ekor cahaya orbit radius 90 px, bintang malam, dan kabut tipis menyambut hujan.
 */
export const SceneS06: React.FC = () => {
  const localFrame = useCurrentFrame();
  const globalFrame = SCENES.S06.startFrame + localFrame;
  const cam = getCamera(globalFrame);
  const marker = getMarkerState(globalFrame);
  const markerPt = project(marker.x, marker.y, cam);

  const starOpacity = interpolate(globalFrame, [804, 830, 882, 928], [0, 0.85, 0.85, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dawnWash = interpolate(globalFrame, [880, 950], [0, 0.65], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mistCarry = interpolate(globalFrame, [920, 950], [0, 0.24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const orbitEnv = interpolate(globalFrame, [800, 822, 932, 950], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg
        width={COMP_WIDTH}
        height={COMP_HEIGHT}
        viewBox={`0 0 ${COMP_WIDTH} ${COMP_HEIGHT}`}
        style={{position: 'absolute', inset: 0}}
      >
        <defs>
          <linearGradient id="rm-s06-dawn" x1="0.8" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#FFD2BC" stopOpacity={0.72} />
            <stop offset="38%" stopColor={THEMES.fajar.land} stopOpacity={0.42} />
            <stop offset="72%" stopColor={THEMES.fajar.water} stopOpacity={0.14} />
            <stop offset="100%" stopColor={THEMES.fajar.water} stopOpacity={0} />
          </linearGradient>
        </defs>

        {starOpacity > 0.01 && (
          <g opacity={starOpacity}>
            {NIGHT_STARS.map((st, idx) => {
              const twinkle = 0.55 + Math.sin(globalFrame * 0.09 + st.phase) * 0.45;
              return (
                <circle
                  key={`st-${idx}`}
                  cx={st.x}
                  cy={st.y}
                  r={st.r}
                  fill="#FFF8E6"
                  opacity={twinkle}
                />
              );
            })}
          </g>
        )}

        {orbitEnv > 0.01 && (
          <g opacity={orbitEnv}>
            {[1, 2, 3, 4, 5, 6].map((step) => {
              const a = (globalFrame - step * 2.2) * 0.06;
              const tx = markerPt.x + Math.cos(a) * 90;
              const ty = markerPt.y + Math.sin(a) * 90;
              return (
                <circle
                  key={`tail-${step}`}
                  cx={tx}
                  cy={ty}
                  r={Math.max(2, 10 - step * 1.2)}
                  fill={COLORS.accent}
                  opacity={(1 - step / 7) * 0.56}
                />
              );
            })}
          </g>
        )}

        {dawnWash > 0.01 && (
          <rect
            x={0}
            y={0}
            width={COMP_WIDTH}
            height={1180}
            fill="url(#rm-s06-dawn)"
            opacity={dawnWash}
          />
        )}

        {mistCarry > 0.01 && (
          <rect
            x={0}
            y={0}
            width={COMP_WIDTH}
            height={COMP_HEIGHT}
            fill="#1E293B"
            opacity={mistCarry}
          />
        )}
      </svg>
    </AbsoluteFill>
  );
};
