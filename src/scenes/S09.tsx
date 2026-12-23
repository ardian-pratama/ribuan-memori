import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {COMP_FPS, COMP_HEIGHT, COMP_WIDTH, SCENES, visualPulse} from '../data/timing';
import {getMarkerState} from '../data/marker';
import {MAIN_ROUTE, PINS} from '../data/world';
import {COLORS, THEMES} from '../design/tokens';
import {getCamera, project, projectPolylineToPath} from '../lib/project';

/**
 * S09 (frame 1250-1302): Kamera mundur menampilkan seluruh rute, seluruh pin kembali tampil,
 * lalu lapisan warna land pagi memudar menutup frame 1280-1301 (0 -> 0.7).
 */
export const SceneS09: React.FC = () => {
  const localFrame = useCurrentFrame();
  const globalFrame = SCENES.S09.startFrame + localFrame;
  const cam = getCamera(globalFrame);
  const marker = getMarkerState(globalFrame);
  const markerPt = project(marker.x, marker.y, cam);
  const beat = visualPulse(globalFrame / COMP_FPS);

  const wholeRoutePath = projectPolylineToPath(MAIN_ROUTE.points, cam, 80);
  const routeAuraOpacity = interpolate(globalFrame, [1250, 1272, 1295], [0.12, 0.36, 0.3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rayCarry = interpolate(globalFrame, [1250, 1292], [0.28, 0.16], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const landFade = interpolate(globalFrame, [1280, 1301], [0, 0.7], {
    easing: Easing.inOut(Easing.sin),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const restoredPins: ReadonlyArray<{slot: string; appear: number}> = [
    {slot: 'momen', appear: 1250},
    {slot: 'reff-1', appear: 1255},
    {slot: 'reff-2', appear: 1260},
    {slot: 'reff-3', appear: 1265},
  ];

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg
        width={COMP_WIDTH}
        height={COMP_HEIGHT}
        viewBox={`0 0 ${COMP_WIDTH} ${COMP_HEIGHT}`}
        style={{position: 'absolute', inset: 0}}
      >
        <defs>
          <linearGradient id="rm-s09-sunray" x1="1" y1="0" x2="0.1" y2="1">
            <stop offset="0%" stopColor="#FFFBE8" stopOpacity={0.82} />
            <stop offset="50%" stopColor="#FFE8B5" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#FFE8B5" stopOpacity={0} />
          </linearGradient>
        </defs>

        <polygon
          points="1080,-20 1080,340 220,1160 -20,860"
          fill="url(#rm-s09-sunray)"
          opacity={rayCarry}
        />

        {wholeRoutePath && (
          <path
            d={wholeRoutePath}
            fill="none"
            stroke={COLORS.routeWarm}
            strokeWidth={28 + beat * 8}
            strokeLinecap="round"
            opacity={routeAuraOpacity}
          />
        )}

        {restoredPins.map((rp) => {
          const dt = globalFrame - rp.appear;
          if (dt < 0 || dt > 22) return null;
          const pin = PINS.find((p) => p.slot === rp.slot);
          if (!pin) return null;
          const pr = project(pin.x, pin.y, cam);
          const frac = dt / 22;
          return (
            <circle
              key={`s09-rip-${rp.slot}`}
              cx={pr.x}
              cy={pr.y}
              r={14 + frac * 70}
              fill="none"
              stroke={COLORS.accent}
              strokeWidth={4.5 * (1 - frac)}
              opacity={(1 - frac) * 0.78}
            />
          );
        })}

        <circle
          cx={markerPt.x}
          cy={markerPt.y}
          r={40 + beat * 20}
          fill="none"
          stroke={COLORS.route}
          strokeWidth={3.5}
          opacity={0.2 + beat * 0.25}
        />
      </svg>

      {landFade > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: THEMES.pagi.land,
            opacity: landFade,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
