import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {COMP_FPS, COMP_HEIGHT, COMP_WIDTH, SCENES, visualPulse} from '../data/timing';
import {getMarkerState} from '../data/marker';
import {
  LENGTHS,
  MAIN_ROUTE,
  RAIN_RIPPLE_SEEDS,
  pointAtLength,
  sliceRouteByLength,
} from '../data/world';
import {COLORS} from '../design/tokens';
import {createRng} from '../lib/anim';
import {getCamera, project, projectPolylineToPath} from '../lib/project';

interface SunMote {
  x: number;
  y: number;
  r: number;
  driftX: number;
  driftY: number;
  phase: number;
}

const MORNING_MOTES: readonly SunMote[] = (() => {
  const rng = createRng(8088);
  const out: SunMote[] = [];
  for (let i = 0; i < 24; i += 1) {
    out.push({
      x: 100 + rng() * 900,
      y: 120 + rng() * 940,
      r: 3 + rng() * 5,
      driftX: 12 + rng() * 24,
      driftY: 16 + rng() * 34,
      phase: rng() * Math.PI * 2,
    });
  }
  return out;
})();

/**
 * S08 (frame 1100-1250): Gelombang hangat merah->jingga (1100-1130),
 * hujan reda (1100-1160), sapuan matahari pagi dari kanan atas, penanda melaju mulus P7->P8.
 */
export const SceneS08: React.FC = () => {
  const localFrame = useCurrentFrame();
  const globalFrame = SCENES.S08.startFrame + localFrame;
  const cam = getCamera(globalFrame);
  const marker = getMarkerState(globalFrame);
  const markerPt = project(marker.x, marker.y, cam);
  const beat = visualPulse(globalFrame / COMP_FPS);

  const cloudCarry = interpolate(globalFrame, [1100, 1145], [0.32, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rippleFade = interpolate(globalFrame, [1100, 1152], [0.9, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const waveProg = interpolate(globalFrame, [1100, 1130], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const waveEndLen = Math.min(MAIN_ROUTE.totalLength, LENGTHS.P7 + 680 * waveProg);
  const wavePts =
    waveProg > 0.01 ? sliceRouteByLength(MAIN_ROUTE, LENGTHS.P7, waveEndLen) : [];
  const wavePath = wavePts.length > 1 ? projectPolylineToPath(wavePts, cam, 80) : '';
  const waveHeadWorld = pointAtLength(MAIN_ROUTE, waveEndLen);
  const waveHeadPt = project(waveHeadWorld.x, waveHeadWorld.y, cam);
  const waveGlowFade = interpolate(globalFrame, [1100, 1108, 1132, 1158], [0, 1, 0.9, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const beaconFade = interpolate(globalFrame, [1100, 1126], [0.95, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const beaconWorld = pointAtLength(MAIN_ROUTE, Math.min(MAIN_ROUTE.totalLength, LENGTHS.P7 + 680));
  const beaconPt = project(beaconWorld.x, beaconWorld.y, cam);

  const morningRays = interpolate(globalFrame, [1110, 1175, 1250], [0, 0.34, 0.28], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const moteOpacity = interpolate(globalFrame, [1130, 1185, 1250], [0, 0.62, 0.56], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {cloudCarry > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#1E293B',
            opacity: cloudCarry,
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
          <radialGradient id="rm-s08-wave-head" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
            <stop offset="35%" stopColor={COLORS.accent} stopOpacity={0.9} />
            <stop offset="100%" stopColor={COLORS.routeWarm} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="rm-s08-sunray" x1="1" y1="0" x2="0.1" y2="1">
            <stop offset="0%" stopColor="#FFFBE8" stopOpacity={0.88} />
            <stop offset="48%" stopColor="#FFE8B5" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#FFE8B5" stopOpacity={0} />
          </linearGradient>
        </defs>

        {rippleFade > 0.02 && (
          <g opacity={rippleFade}>
            {RAIN_RIPPLE_SEEDS.map((rp, idx) => {
              const p = ((globalFrame + rp.phase) % rp.period) / rp.period;
              const pr = project(rp.wx, rp.wy, cam);
              if (pr.x < -80 || pr.x > COMP_WIDTH + 80 || pr.y < -80 || pr.y > COMP_HEIGHT + 80) {
                return null;
              }
              return (
                <ellipse
                  key={`rp8-${idx}`}
                  cx={pr.x}
                  cy={pr.y}
                  rx={8 + p * 36}
                  ry={(8 + p * 36) * 0.56}
                  fill="none"
                  stroke="#DCE8F8"
                  strokeWidth={2.0}
                  opacity={(1 - p) * 0.36}
                />
              );
            })}
          </g>
        )}

        {beaconFade > 0.01 && (
          <circle
            cx={beaconPt.x}
            cy={beaconPt.y}
            r={44 + (1 - beaconFade) * 34}
            fill="url(#rm-s08-wave-head)"
            opacity={beaconFade * 0.85}
          />
        )}

        {waveGlowFade > 0.01 && wavePath && (
          <g opacity={waveGlowFade}>
            <path
              d={wavePath}
              fill="none"
              stroke={COLORS.routeWarm}
              strokeWidth={34}
              strokeLinecap="round"
              opacity={0.42}
            />
            <circle cx={waveHeadPt.x} cy={waveHeadPt.y} r={54} fill="url(#rm-s08-wave-head)" />
            <circle
              cx={markerPt.x}
              cy={markerPt.y}
              r={36 + waveProg * 185}
              fill="none"
              stroke={COLORS.accent}
              strokeWidth={7 * (1 - waveProg)}
              opacity={(1 - waveProg) * 0.78}
            />
          </g>
        )}

        {morningRays > 0.01 && (
          <g opacity={morningRays}>
            <polygon points="1080,-20 1080,340 220,1160 -20,860" fill="url(#rm-s08-sunray)" />
            <polygon
              points="760,-20 1080,-20 620,1040 340,940"
              fill="url(#rm-s08-sunray)"
              opacity={0.58}
            />
          </g>
        )}

        {moteOpacity > 0.01 && (
          <g opacity={moteOpacity}>
            {MORNING_MOTES.map((m, idx) => {
              const t = localFrame / 150;
              const mx = m.x - t * m.driftX + Math.sin(globalFrame * 0.05 + m.phase) * 8;
              const my = m.y + t * m.driftY;
              const twinkle = 0.45 + 0.55 * Math.sin(globalFrame * 0.08 + m.phase);
              return (
                <circle
                  key={`mote-${idx}`}
                  cx={mx}
                  cy={my}
                  r={m.r + beat * 1.2}
                  fill="#FFF9E6"
                  opacity={twinkle}
                />
              );
            })}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
