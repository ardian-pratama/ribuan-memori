import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {COMP_FPS, COMP_HEIGHT, COMP_WIDTH, SCENES, visualPulse} from '../data/timing';
import {getMarkerState} from '../data/marker';
import {ALT_ROUTE, LENGTHS, MAIN_ROUTE, pointAtLength, sliceRouteByLength} from '../data/world';
import {COLORS} from '../design/tokens';
import {getCamera, project, projectPolylineToPath} from '../lib/project';

/**
 * S03 (frame 312-462): Penanda berhenti di FORK (369), cabang abu-abu tergambar (331),
 * cabang biru dan abu-abu menyala bergantian tiap ketukan (369-462).
 */
export const SceneS03: React.FC = () => {
  const localFrame = useCurrentFrame();
  const globalFrame = SCENES.S03.startFrame + localFrame;
  const cam = getCamera(globalFrame);
  const marker = getMarkerState(globalFrame);
  const markerPt = project(marker.x, marker.y, cam);
  const forkPt = project(1150, 2800, cam);

  const altProgress = interpolate(globalFrame, [331, 369], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const altHeadWorld = pointAtLength(ALT_ROUTE, ALT_ROUTE.totalLength * altProgress);
  const altHeadPt = project(altHeadWorld.x, altHeadWorld.y, cam);
  const altSpark = interpolate(globalFrame, [331, 338, 364, 372], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const beatIndex = Math.floor((globalFrame / COMP_FPS - 0.41) / 0.625);
  const isChoiceActive = globalFrame >= 369;
  const blueLit = isChoiceActive && beatIndex % 2 === 0;
  const altLit = isChoiceActive && beatIndex % 2 !== 0;
  const beat = visualPulse(globalFrame / COMP_FPS);

  const blueStubPts = sliceRouteByLength(MAIN_ROUTE, LENGTHS.FORK, LENGTHS.FORK + 420);
  const blueStubPath = projectPolylineToPath(blueStubPts, cam, 80);
  const altStubPts = sliceRouteByLength(ALT_ROUTE, 0, Math.min(ALT_ROUTE.totalLength, 420));
  const altStubPath = projectPolylineToPath(altStubPts, cam, 80);

  const stopRipple = interpolate(globalFrame, [369, 405], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(71,85,105,0.34) 0%, rgba(148,163,184,0.14) 55%, rgba(71,85,105,0.28) 100%)',
          opacity: 0.36,
        }}
      />

      <svg
        width={COMP_WIDTH}
        height={COMP_HEIGHT}
        viewBox={`0 0 ${COMP_WIDTH} ${COMP_HEIGHT}`}
        style={{position: 'absolute', inset: 0}}
      >
        <defs>
          <radialGradient id="rm-s03-spark" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
            <stop offset="45%" stopColor={COLORS.routeAlt} stopOpacity={0.85} />
            <stop offset="100%" stopColor={COLORS.routeAlt} stopOpacity={0} />
          </radialGradient>
        </defs>

        {altSpark > 0.01 && (
          <g opacity={altSpark}>
            <circle cx={altHeadPt.x} cy={altHeadPt.y} r={28} fill="url(#rm-s03-spark)" />
            <circle cx={altHeadPt.x} cy={altHeadPt.y} r={7} fill="#FFFFFF" />
          </g>
        )}

        {stopRipple > 0 && stopRipple < 1 && (
          <circle
            cx={forkPt.x}
            cy={forkPt.y}
            r={26 + stopRipple * 124}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={5 * (1 - stopRipple)}
            opacity={(1 - stopRipple) * 0.8}
          />
        )}

        {isChoiceActive && (
          <g>
            <circle
              cx={forkPt.x}
              cy={forkPt.y}
              r={46 + beat * 30}
              fill="none"
              stroke={blueLit ? COLORS.route : COLORS.routeAlt}
              strokeWidth={4}
              opacity={0.32 + beat * 0.42}
            />
            {blueLit && (
              <path
                d={blueStubPath}
                fill="none"
                stroke={COLORS.route}
                strokeWidth={28 + beat * 8}
                strokeLinecap="round"
                opacity={0.22 + beat * 0.25}
              />
            )}
            {altLit && (
              <path
                d={altStubPath}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={26 + beat * 8}
                strokeLinecap="round"
                opacity={0.24 + beat * 0.26}
              />
            )}
            <circle
              cx={markerPt.x + marker.swayX + (blueLit ? 44 : -44)}
              cy={markerPt.y}
              r={8 + beat * 5}
              fill={blueLit ? COLORS.route : '#CBD5E1'}
              opacity={0.45 + beat * 0.45}
            />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
