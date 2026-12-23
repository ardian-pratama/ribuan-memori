import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {COMP_FPS, COMP_HEIGHT, COMP_WIDTH, SCENES, visualPulse} from '../data/timing';
import {getMarkerState} from '../data/marker';
import {LENGTHS, MAIN_ROUTE, PINS, pointAtLength} from '../data/world';
import {COLORS} from '../design/tokens';
import {getCamera, project} from '../lib/project';

/**
 * S01 (frame 0-181): Peta sore hangat, rute P0->P1 tergambar (12-150),
 * penanda bergerak (13-181), pin foto-1..4 muncul di frame 31, 69, 106, 144.
 */
export const SceneS01: React.FC = () => {
  const localFrame = useCurrentFrame();
  const globalFrame = SCENES.S01.startFrame + localFrame;
  const cam = getCamera(globalFrame);
  const marker = getMarkerState(globalFrame);
  const markerPt = project(marker.x, marker.y, cam);
  const beat = visualPulse(globalFrame / COMP_FPS);

  const p0Pt = project(500, 4100, cam);
  const departProgress = interpolate(globalFrame, [12, 48], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const routeEndLen = interpolate(globalFrame, [12, 150], [LENGTHS.P0, LENGTHS.P1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const headWorld = pointAtLength(MAIN_ROUTE, routeEndLen);
  const headPt = project(headWorld.x, headWorld.y, cam);
  const sparkOpacity = interpolate(globalFrame, [12, 22, 142, 156], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const warmWash = interpolate(globalFrame, [0, 60, 181], [0.24, 0.34, 0.22], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const fotoPins = PINS.filter((p) => p.slot.startsWith('foto'));

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg
        width={COMP_WIDTH}
        height={COMP_HEIGHT}
        viewBox={`0 0 ${COMP_WIDTH} ${COMP_HEIGHT}`}
        style={{position: 'absolute', inset: 0}}
      >
        <defs>
          <radialGradient id="rm-s01-sun" cx="18%" cy="14%" r="72%">
            <stop offset="0%" stopColor="#FFE1AC" stopOpacity={0.62} />
            <stop offset="55%" stopColor="#FFB774" stopOpacity={0.18} />
            <stop offset="100%" stopColor="#FFB774" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="rm-s01-spark" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
            <stop offset="40%" stopColor={COLORS.route} stopOpacity={0.85} />
            <stop offset="100%" stopColor={COLORS.route} stopOpacity={0} />
          </radialGradient>
        </defs>

        <rect
          x={0}
          y={0}
          width={COMP_WIDTH}
          height={COMP_HEIGHT}
          fill="url(#rm-s01-sun)"
          opacity={warmWash}
        />

        {departProgress > 0 && departProgress < 1 && (
          <circle
            cx={p0Pt.x}
            cy={p0Pt.y}
            r={26 + departProgress * 120}
            fill="none"
            stroke={COLORS.route}
            strokeWidth={5 * (1 - departProgress)}
            opacity={(1 - departProgress) * 0.72}
          />
        )}

        {fotoPins.map((pin) => {
          const dt = globalFrame - pin.appearFrame;
          if (dt < 0 || dt > 26) return null;
          const pr = dt / 26;
          const pt = project(pin.x, pin.y, cam);
          return (
            <circle
              key={`s01-rip-${pin.slot}`}
              cx={pt.x}
              cy={pt.y}
              r={18 + pr * 96}
              fill="none"
              stroke={COLORS.accent}
              strokeWidth={6 * (1 - pr)}
              opacity={(1 - pr) * 0.85}
            />
          );
        })}

        {sparkOpacity > 0.01 && (
          <g opacity={sparkOpacity}>
            <circle cx={headPt.x} cy={headPt.y} r={34 + beat * 12} fill="url(#rm-s01-spark)" />
            <circle cx={headPt.x} cy={headPt.y} r={8} fill="#FFFFFF" />
          </g>
        )}

        <circle
          cx={markerPt.x}
          cy={markerPt.y}
          r={52 + beat * 28}
          fill="none"
          stroke={COLORS.route}
          strokeWidth={3.5}
          opacity={0.14 + beat * 0.22}
        />
      </svg>
    </AbsoluteFill>
  );
};
