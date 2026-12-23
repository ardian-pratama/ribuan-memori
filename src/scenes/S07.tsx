import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {COMP_FPS, COMP_HEIGHT, COMP_WIDTH, SCENES, beatF, visualPulse} from '../data/timing';
import {getMarkerState} from '../data/marker';
import {
  LENGTHS,
  MAIN_ROUTE,
  RAIN_RIPPLE_SEEDS,
  pointAtLength,
  sliceRouteByLength,
} from '../data/world';
import {COLORS, THEMES} from '../design/tokens';
import {getCamera, project, projectPolylineToPath} from '../lib/project';

/**
 * S07 (frame 950-1100): Hujan deras, rute merah padat di depan,
 * penanda tersendat tiap ketukan, dan titik cahaya hangat jauh di depan (1080-1100).
 */
export const SceneS07: React.FC = () => {
  const localFrame = useCurrentFrame();
  const globalFrame = SCENES.S07.startFrame + localFrame;
  const cam = getCamera(globalFrame);
  const marker = getMarkerState(globalFrame);
  const markerPt = project(marker.x, marker.y, cam);
  const beat = visualPulse(globalFrame / COMP_FPS);

  const overcastVeil = interpolate(globalFrame, [950, 975, 1080, 1100], [0.24, 0.38, 0.36, 0.32], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dawnCarry = interpolate(globalFrame, [950, 970], [0.65, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cloudShadowOpacity = interpolate(globalFrame, [950, 972, 1100], [0.18, 0.56, 0.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const trafficAuraOpacity = interpolate(globalFrame, [952, 974, 1100], [0, 0.42, 0.42], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const aheadEndLen = Math.min(MAIN_ROUTE.totalLength, marker.length + 760);
  const aheadPts = sliceRouteByLength(MAIN_ROUTE, marker.length, aheadEndLen);
  const aheadPath = projectPolylineToPath(aheadPts, cam, 80);

  const rippleEnv = interpolate(globalFrame, [952, 972, 1100], [0, 1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  let stutterRing = 0;
  for (let n = 45; n <= 62; n += 1) {
    const bf = beatF(n);
    if (bf >= 950 && bf < 1100 && globalFrame >= bf && globalFrame <= bf + 16) {
      stutterRing = Math.max(stutterRing, 1 - (globalFrame - bf) / 16);
    }
  }

  const beaconOpacity = interpolate(globalFrame, [1080, 1100], [0, 0.95], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const beaconWorld = pointAtLength(MAIN_ROUTE, Math.min(MAIN_ROUTE.totalLength, LENGTHS.P7 + 680));
  const beaconPt = project(beaconWorld.x, beaconWorld.y, cam);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#1E293B',
          opacity: overcastVeil,
        }}
      />

      <svg
        width={COMP_WIDTH}
        height={COMP_HEIGHT}
        viewBox={`0 0 ${COMP_WIDTH} ${COMP_HEIGHT}`}
        style={{position: 'absolute', inset: 0}}
      >
        <defs>
          <radialGradient id="rm-s07-beacon-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF7DC" stopOpacity={1} />
            <stop offset="30%" stopColor="#FFD28A" stopOpacity={0.78} />
            <stop offset="65%" stopColor={COLORS.accent} stopOpacity={0.32} />
            <stop offset="100%" stopColor={COLORS.accent} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="rm-s07-dawn-carry" x1="0.8" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#FFD2BC" stopOpacity={0.72} />
            <stop offset="38%" stopColor={THEMES.fajar.land} stopOpacity={0.42} />
            <stop offset="72%" stopColor={THEMES.fajar.water} stopOpacity={0.14} />
            <stop offset="100%" stopColor={THEMES.fajar.water} stopOpacity={0} />
          </linearGradient>
          <radialGradient id="rm-s07-cloud" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0F172A" stopOpacity={0.34} />
            <stop offset="100%" stopColor="#0F172A" stopOpacity={0} />
          </radialGradient>
        </defs>

        {dawnCarry > 0.01 && (
          <rect
            x={0}
            y={0}
            width={COMP_WIDTH}
            height={1180}
            fill="url(#rm-s07-dawn-carry)"
            opacity={dawnCarry}
          />
        )}

        <g opacity={cloudShadowOpacity}>
          <ellipse
            cx={120 + (localFrame / 150) * 180}
            cy={340}
            rx={420}
            ry={200}
            fill="url(#rm-s07-cloud)"
          />
          <ellipse
            cx={940 - (localFrame / 150) * 140}
            cy={680}
            rx={460}
            ry={230}
            fill="url(#rm-s07-cloud)"
          />
        </g>

        {aheadPath && trafficAuraOpacity > 0.01 && (
          <path
            d={aheadPath}
            fill="none"
            stroke={COLORS.traffic}
            strokeWidth={38 + beat * 14}
            strokeLinecap="round"
            opacity={trafficAuraOpacity * (0.45 + beat * 0.35)}
          />
        )}

        {rippleEnv > 0.01 && (
          <g opacity={rippleEnv}>
            {RAIN_RIPPLE_SEEDS.map((rp, idx) => {
              const p = ((globalFrame + rp.phase) % rp.period) / rp.period;
              const pr = project(rp.wx, rp.wy, cam);
              if (pr.x < -80 || pr.x > COMP_WIDTH + 80 || pr.y < -80 || pr.y > COMP_HEIGHT + 80) {
                return null;
              }
              return (
                <ellipse
                  key={`rp-${idx}`}
                  cx={pr.x}
                  cy={pr.y}
                  rx={8 + p * 36}
                  ry={(8 + p * 36) * 0.56}
                  fill="none"
                  stroke="#DCE8F8"
                  strokeWidth={2.2}
                  opacity={(1 - p) * 0.42}
                />
              );
            })}
          </g>
        )}

        {stutterRing > 0.02 && (
          <circle
            cx={markerPt.x}
            cy={markerPt.y}
            r={30 + (1 - stutterRing) * 62}
            fill="none"
            stroke={COLORS.traffic}
            strokeWidth={4 * stutterRing}
            opacity={stutterRing * 0.65}
          />
        )}

        {beaconOpacity > 0.01 && (
          <g opacity={beaconOpacity}>
            <circle
              cx={beaconPt.x}
              cy={beaconPt.y}
              r={42 + beat * 18}
              fill="url(#rm-s07-beacon-glow)"
            />
            <circle cx={beaconPt.x} cy={beaconPt.y} r={9 + beat * 3} fill="#FFFDF5" />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
