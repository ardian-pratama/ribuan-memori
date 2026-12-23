import React from 'react';
import {COMP_FPS} from '../data/timing';
import {getRmsAt} from '../data/audio';
import {ALT_ROUTE, MAIN_ROUTE, sliceRouteByLength} from '../data/world';
import {COLORS, interpolateColors} from '../design/tokens';
import {projectPolylineToPath, type Cam} from '../lib/project';

export interface RouteProps {
  cam: Cam;
  frame: number;
  markerLength: number;
  mainDrawEndLength: number;
  altDrawProgress: number;
  altHighlight: number;
  blueHighlight: number;
  warmProgress: number;
  altOpacity: number;
  trafficRedProgress: number;
  waveWarmProgress: number;
}

/**
 * Menggambar rute utama, cabang alternatif, jejak perjalanan, segmen macet, dan gelombang hangat.
 */
export const Route: React.FC<RouteProps> = ({
  cam,
  frame,
  markerLength,
  mainDrawEndLength,
  altDrawProgress,
  altHighlight,
  blueHighlight,
  warmProgress,
  altOpacity,
  trafficRedProgress,
  waveWarmProgress,
}) => {
  const strokeBase = Math.max(10, Math.min(26, 18 * Math.pow(cam.zoom, 0.35)));
  const mainDrawnPts = sliceRouteByLength(MAIN_ROUTE, 0, mainDrawEndLength);
  const mainDrawnPath = projectPolylineToPath(mainDrawnPts, cam, 80);

  const mainBaseColor = interpolateColors(COLORS.route, COLORS.routeWarm, warmProgress);

  const altEnd = ALT_ROUTE.totalLength * Math.max(0, Math.min(1, altDrawProgress));
  const altPts = altEnd > 1 ? sliceRouteByLength(ALT_ROUTE, 0, altEnd) : [];
  const altPath = projectPolylineToPath(altPts, cam, 80);

  const aheadEnd = Math.min(MAIN_ROUTE.totalLength, markerLength + 760);
  const aheadPts =
    trafficRedProgress > 0.01 && aheadEnd > markerLength + 4
      ? sliceRouteByLength(MAIN_ROUTE, markerLength, aheadEnd)
      : [];
  const aheadPath = aheadPts.length > 1 ? projectPolylineToPath(aheadPts, cam, 80) : '';

  const waveEnd =
    markerLength + (aheadEnd - markerLength) * Math.max(0, Math.min(1, waveWarmProgress));
  const wavePts =
    waveWarmProgress > 0.01 && waveEnd > markerLength + 4
      ? sliceRouteByLength(MAIN_ROUTE, markerLength, waveEnd)
      : [];
  const wavePath = wavePts.length > 1 ? projectPolylineToPath(wavePts, cam, 80) : '';

  const trailPts = sliceRouteByLength(MAIN_ROUTE, 0, markerLength);
  const trailPath = trailPts.length > 1 ? projectPolylineToPath(trailPts, cam, 80) : '';
  const pulseBoost = frame >= 650 && frame < 800 ? getRmsAt(frame / COMP_FPS) * 0.25 : 0;

  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {altPath && (
        <g opacity={altOpacity}>
          {altHighlight > 0.02 && (
            <path
              d={altPath}
              stroke="#FFFFFF"
              strokeWidth={strokeBase + 14}
              opacity={altHighlight * 0.55}
            />
          )}
          <path d={altPath} stroke="#FFFFFF" strokeWidth={strokeBase + 6} opacity={0.85} />
          <path
            d={altPath}
            stroke={interpolateColors(COLORS.routeAlt, '#CBD5E1', altHighlight * 0.6)}
            strokeWidth={strokeBase}
          />
        </g>
      )}

      {mainDrawnPath && (
        <path
          d={mainDrawnPath}
          stroke={mainBaseColor}
          strokeWidth={strokeBase + 16 + blueHighlight * 10}
          opacity={0.18 + blueHighlight * 0.34 + pulseBoost}
        />
      )}

      {mainDrawnPath && (
        <path d={mainDrawnPath} stroke="#FFFFFF" strokeWidth={strokeBase + 7} opacity={0.95} />
      )}

      {mainDrawnPath && (
        <path d={mainDrawnPath} stroke={mainBaseColor} strokeWidth={strokeBase} />
      )}

      {trailPath && warmProgress > 0.01 && (
        <path
          d={trailPath}
          stroke={COLORS.routeWarm}
          strokeWidth={strokeBase}
          opacity={Math.min(1, warmProgress * 0.9)}
        />
      )}

      {aheadPath && (
        <path
          d={aheadPath}
          stroke={COLORS.traffic}
          strokeWidth={strokeBase}
          opacity={trafficRedProgress}
        />
      )}

      {wavePath && (
        <path d={wavePath} stroke={COLORS.routeWarm} strokeWidth={strokeBase + 1} opacity={1} />
      )}
    </g>
  );
};
