import React from 'react';
import {interpolate} from 'remotion';
import {COMP_HEIGHT, COMP_WIDTH} from '../data/timing';
import {WORLD_GEOMETRY} from '../data/mapGeometry';
import {LENGTHS, MAIN_ROUTE, sliceRouteByLength} from '../data/world';
import {COLORS, type ThemePalette} from '../design/tokens';
import {
  isBoundsVisible,
  project,
  projectPolygonToPath,
  projectPolylineToPath,
  type Cam,
} from '../lib/project';

export interface MapCanvasProps {
  cam: Cam;
  theme: ThemePalette;
  frame: number;
  saturation: number;
  nightLampIntensity: number;
  children?: React.ReactNode;
}

/**
 * Kanvas SVG global 1080x1920 untuk daratan, perairan, taman, blok, jalan, terowongan, dan lampu.
 */
export const MapCanvas: React.FC<MapCanvasProps> = ({
  cam,
  theme,
  frame,
  saturation,
  nightLampIntensity,
  children,
}) => {
  const tunnelPts = sliceRouteByLength(MAIN_ROUTE, LENGTHS.TUNNEL_START, LENGTHS.TUNNEL_END);
  const tunnelPath = projectPolylineToPath(tunnelPts, cam, 80);
  const tunnelOpacity = interpolate(frame, [500, 540, 645, 665], [0.55, 0.96, 0.96, 0.35], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const roadScale = Math.max(0.28, Math.min(1.65, cam.zoom));

  return (
    <svg
      width={COMP_WIDTH}
      height={COMP_HEIGHT}
      viewBox={`0 0 ${COMP_WIDTH} ${COMP_HEIGHT}`}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        filter: saturation < 0.995 ? `saturate(${saturation.toFixed(3)})` : undefined,
      }}
    >
      <defs>
        <filter id="rm-soft-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#0F172A" floodOpacity="0.22" />
        </filter>
        <radialGradient id="rm-vignette" cx="50%" cy="46%" r="72%">
          <stop offset="65%" stopColor="#000000" stopOpacity={0} />
          <stop offset="100%" stopColor="#0B1020" stopOpacity={0.28} />
        </radialGradient>
        <radialGradient id="rm-lamp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE1A0" stopOpacity={0.95} />
          <stop offset="35%" stopColor={COLORS.accent} stopOpacity={0.42} />
          <stop offset="100%" stopColor={COLORS.accent} stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect x={0} y={0} width={COMP_WIDTH} height={COMP_HEIGHT} fill={theme.land} />

      <g>
        {WORLD_GEOMETRY.waters.map((poly, idx) =>
          isBoundsVisible(poly.bounds, cam) ? (
            <path key={`w-${idx}`} d={projectPolygonToPath(poly.points, cam)} fill={theme.water} />
          ) : null
        )}
      </g>

      <g>
        {WORLD_GEOMETRY.parks.map((poly, idx) =>
          isBoundsVisible(poly.bounds, cam) ? (
            <path key={`p-${idx}`} d={projectPolygonToPath(poly.points, cam)} fill={theme.park} />
          ) : null
        )}
      </g>

      <g>
        {WORLD_GEOMETRY.blocks.map((poly, idx) =>
          isBoundsVisible(poly.bounds, cam) ? (
            <path
              key={`b-${idx}`}
              d={projectPolygonToPath(poly.points, cam)}
              fill={theme.block}
              stroke={theme.land}
              strokeWidth={1.2}
            />
          ) : null
        )}
      </g>

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {WORLD_GEOMETRY.roads.map((road, idx) => {
          if (!isBoundsVisible(road.bounds, cam)) return null;
          return (
            <path
              key={`r-${idx}`}
              d={projectPolylineToPath(road.points, cam, 0)}
              stroke={theme.road}
              strokeWidth={Math.max(1.5, road.width * roadScale)}
              opacity={road.major ? 0.96 : 0.78}
            />
          );
        })}
      </g>

      {tunnelPath && (
        <g opacity={tunnelOpacity}>
          <path
            d={tunnelPath}
            fill="none"
            stroke="#1C2030"
            strokeWidth={Math.max(14, 72 * roadScale)}
            strokeLinecap="round"
            opacity={0.42}
          />
          <path
            d={tunnelPath}
            fill="none"
            stroke="#2E3548"
            strokeWidth={Math.max(10, 56 * roadScale)}
            strokeLinecap="round"
            opacity={0.62}
          />
        </g>
      )}

      {nightLampIntensity > 0.01 && (
        <g opacity={nightLampIntensity}>
          {WORLD_GEOMETRY.streetLamps.map((lp, idx) => {
            const pr = project(lp.x, lp.y, cam);
            if (pr.x < -80 || pr.x > COMP_WIDTH + 80 || pr.y < -80 || pr.y > COMP_HEIGHT + 80) {
              return null;
            }
            const r = Math.max(10, 34 * pr.s * Math.min(1.5, cam.zoom));
            return (
              <g key={`lamp-${idx}`}>
                <circle cx={pr.x} cy={pr.y} r={r} fill="url(#rm-lamp-glow)" />
                <circle cx={pr.x} cy={pr.y} r={Math.max(2, r * 0.14)} fill="#FFF4D2" />
              </g>
            );
          })}
        </g>
      )}

      {children}

      <rect x={0} y={0} width={COMP_WIDTH} height={COMP_HEIGHT} fill="url(#rm-vignette)" />
    </svg>
  );
};
