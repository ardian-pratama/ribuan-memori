import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {COMP_HEIGHT, COMP_WIDTH, SCENES} from '../data/timing';
import {LENGTHS, MAIN_ROUTE, sliceRouteByLength} from '../data/world';
import {COLORS} from '../design/tokens';
import {getCamera, project, projectPolylineToPath} from '../lib/project';

/**
 * S04 (frame 462-650): Konfirmasi "Mulai" (500), rute jingga hangat,
 * penanda menuju terowongan (556), lampu terowongan makin cepat (608), kilat putih (638-650).
 */
export const SceneS04: React.FC = () => {
  const localFrame = useCurrentFrame();
  const globalFrame = SCENES.S04.startFrame + localFrame;
  const cam = getCamera(globalFrame);
  const forkPt = project(1150, 2800, cam);

  const overcastFade = interpolate(globalFrame, [462, 540, 560], [0.36, 0.28, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const confirmRipple = interpolate(globalFrame, [500, 536], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const chevronEnv = interpolate(globalFrame, [500, 514, 546, 562], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tunnelStartPts = sliceRouteByLength(MAIN_ROUTE, LENGTHS.FORK, LENGTHS.TUNNEL_START);
  const tunnelStartPath =
    chevronEnv > 0.01 ? projectPolylineToPath(tunnelStartPts, cam, 80) : '';

  const tunnelEnv = interpolate(globalFrame, [550, 564, 646, 650], [0, 1, 1, 0.92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mouthGrow = interpolate(globalFrame, [608, 650], [0, 1], {
    easing: Easing.in(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const accelShift =
    globalFrame > 608 ? (globalFrame - 608) * (globalFrame - 608) * 0.0014 : 0;
  const ribPhaseBase = (Math.max(0, globalFrame - 550) * 0.032 + accelShift) % 1;

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {overcastFade > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(71,85,105,0.38) 0%, rgba(148,163,184,0.16) 55%, rgba(71,85,105,0.28) 100%)',
            opacity: overcastFade,
          }}
        />
      )}

      <svg
        width={COMP_WIDTH}
        height={COMP_HEIGHT}
        viewBox={`0 0 ${COMP_WIDTH} ${COMP_HEIGHT}`}
        style={{position: 'absolute', inset: 0}}
      >
        <defs>
          <radialGradient id="rm-s04-mouth-core" cx="50%" cy="38%" r="52%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
            <stop offset="40%" stopColor="#FFF0CE" stopOpacity={0.62} />
            <stop offset="100%" stopColor="#0E121C" stopOpacity={0} />
          </radialGradient>
        </defs>

        {confirmRipple > 0 && confirmRipple < 1 && (
          <circle
            cx={forkPt.x}
            cy={forkPt.y}
            r={26 + confirmRipple * 160}
            fill="none"
            stroke={COLORS.routeWarm}
            strokeWidth={8 * (1 - confirmRipple)}
            opacity={(1 - confirmRipple) * 0.9}
          />
        )}

        {chevronEnv > 0.01 && tunnelStartPath && (
          <path
            d={tunnelStartPath}
            fill="none"
            stroke="#FFF4D2"
            strokeWidth={10}
            strokeDasharray="24 38"
            strokeDashoffset={-((globalFrame - 500) * 14)}
            strokeLinecap="round"
            opacity={chevronEnv * 0.78}
          />
        )}

        {tunnelEnv > 0.01 && (
          <g opacity={tunnelEnv}>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const p = (ribPhaseBase + i / 6) % 1;
              const spread = 120 + p * p * 560;
              const yTop = 580 - p * 460;
              const yBot = 620 + p * 620;
              const sw = 4 + p * 12;
              return (
                <g key={`rib-${i}`} stroke="#FFE9BF" strokeWidth={sw} opacity={0.12 + p * 0.52}>
                  <line
                    x1={540 - spread}
                    y1={yTop}
                    x2={540 - spread * 1.15}
                    y2={yBot}
                    strokeLinecap="round"
                  />
                  <line
                    x1={540 + spread}
                    y1={yTop}
                    x2={540 + spread * 1.15}
                    y2={yBot}
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            {mouthGrow > 0.01 && (
              <ellipse
                cx={540}
                cy={560}
                rx={90 + mouthGrow * 620}
                ry={80 + mouthGrow * 560}
                fill="url(#rm-s04-mouth-core)"
                opacity={0.28 + mouthGrow * 0.65}
              />
            )}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
