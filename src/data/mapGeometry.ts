import {createRng} from '../lib/anim';
import {
  MAIN_ROUTE,
  WORLD_HEIGHT,
  WORLD_PAD,
  WORLD_WIDTH,
  computeBounds,
  pointAtLength,
  rectPoly,
  subdivideClosedPoly,
  subdividePolyline,
  type MapPoly,
  type MapWorldGeometry,
  type Point,
  type RoadSegment,
} from './world';

const isNearMainRoute = (x: number, y: number, threshold = 115): boolean => {
  for (let i = 0; i < MAIN_ROUTE.points.length; i += 5) {
    const p = MAIN_ROUTE.points[i];
    if (Math.abs(p.x - x) < threshold && Math.abs(p.y - y) < threshold) return true;
  }
  return false;
};

/**
 * Pembangkitan prosedural perairan, taman, blok, jalan, dan lampu jalan (PRNG benih 2026).
 * Seluruh fitur diperluas 1500 px melewati batas dunia agar tepi layar tidak pernah kosong.
 */
const buildWorldGeometry = (): MapWorldGeometry => {
  const rng = createRng(2026);
  const minX = -WORLD_PAD;
  const maxX = WORLD_WIDTH + WORLD_PAD;
  const minY = -WORLD_PAD;
  const maxY = WORLD_HEIGHT + WORLD_PAD;

  const westRiverPts: Point[] = [
    {x: minX, y: -1500},
    {x: -180, y: -1500},
    {x: -60, y: -400},
    {x: -240, y: 600},
    {x: -80, y: 1650},
    {x: -180, y: 2700},
    {x: -120, y: 3750},
    {x: 140, y: 4500},
    {x: 260, y: 6100},
    {x: minX, y: 6100},
  ];

  const eastLakePts: Point[] = [
    {x: 2820, y: 300},
    {x: 3320, y: 120},
    {x: 3820, y: 340},
    {x: 3920, y: 900},
    {x: 3560, y: 1320},
    {x: 3080, y: 1240},
    {x: 2760, y: 780},
  ];

  const southBayPts: Point[] = [
    {x: minX, y: 4950},
    {x: 650, y: 4720},
    {x: 1500, y: 4860},
    {x: 2450, y: 4680},
    {x: 3450, y: 4920},
    {x: maxX, y: 4760},
    {x: maxX, y: maxY},
    {x: minX, y: maxY},
  ];

  const westRiverSub = subdivideClosedPoly(westRiverPts, 80);
  const eastLakeSub = subdivideClosedPoly(eastLakePts, 80);
  const southBaySub = subdivideClosedPoly(southBayPts, 80);

  const waters: MapPoly[] = [
    {points: westRiverSub, bounds: computeBounds(westRiverSub)},
    {points: eastLakeSub, bounds: computeBounds(eastLakeSub)},
    {points: southBaySub, bounds: computeBounds(southBaySub)},
  ];

  const parkCenters: readonly [number, number, number][] = [
    [260, 3450, 230],
    [1380, 3920, 210],
    [1640, 3160, 240],
    [480, 2020, 260],
    [1180, 1820, 220],
    [2740, 2750, 230],
    [2580, 1480, 200],
    [1020, 1020, 250],
    [2520, 420, 220],
    [-650, 1200, 320],
    [3580, 3100, 340],
    [3400, 2100, 260],
    [800, -450, 320],
    [2200, -520, 290],
  ];

  const parks: MapPoly[] = [];
  for (let i = 0; i < parkCenters.length; i += 1) {
    const [cx, cy, baseR] = parkCenters[i];
    const pts: Point[] = [];
    const sides = 10;
    for (let s = 0; s < sides; s += 1) {
      const ang = (s / sides) * Math.PI * 2;
      const rad = baseR * (0.76 + rng() * 0.36);
      pts.push({x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad});
    }
    const densePark = subdivideClosedPoly(pts, 80);
    parks.push({points: densePark, bounds: computeBounds(densePark)});
  }

  const roads: RoadSegment[] = [];
  const stepX = 360;
  const stepY = 380;
  const xCoords: number[] = [];
  const yCoords: number[] = [];

  for (let x = minX; x <= maxX; x += stepX) xCoords.push(x);
  for (let y = minY; y <= maxY; y += stepY) yCoords.push(y);

  const blocks: MapPoly[] = [];
  for (let xi = 0; xi < xCoords.length - 1; xi += 1) {
    for (let yi = 0; yi < yCoords.length - 1; yi += 1) {
      const bx = xCoords[xi] + 34;
      const by = yCoords[yi] + 34;
      const bw = xCoords[xi + 1] - xCoords[xi] - 68;
      const bh = yCoords[yi + 1] - yCoords[yi] - 68;
      const cx = bx + bw / 2;
      const cy = by + bh / 2;

      if (cx < -100 || cy > 4660) continue;
      if (cx > 2760 && cx < 3920 && cy > 140 && cy < 1300) continue;
      if (rng() < 0.16) continue;
      if (isNearMainRoute(cx, cy, 90)) continue;

      if (rng() < 0.55) {
        blocks.push(rectPoly(bx, by, bw, bh));
      } else {
        const splitW = bw * (0.42 + rng() * 0.16);
        blocks.push(rectPoly(bx, by, splitW - 12, bh));
        blocks.push(rectPoly(bx + splitW + 12, by, bw - splitW - 12, bh));
      }
    }
  }

  for (let xi = 0; xi < xCoords.length; xi += 1) {
    const x = xCoords[xi];
    const major = xi % 3 === 0;
    const pts = subdividePolyline(
      [
        {x, y: minY},
        {x, y: maxY},
      ],
      80
    );
    roads.push({
      points: pts,
      width: major ? 28 : 14,
      major,
      bounds: {minX: x - 20, minY, maxX: x + 20, maxY},
    });
  }

  for (let yi = 0; yi < yCoords.length; yi += 1) {
    const y = yCoords[yi];
    const major = yi % 3 === 0;
    const pts = subdividePolyline(
      [
        {x: minX, y},
        {x: maxX, y},
      ],
      80
    );
    roads.push({
      points: pts,
      width: major ? 28 : 14,
      major,
      bounds: {minX, minY: y - 20, maxX, maxY: y + 20},
    });
  }

  const diagLines: readonly [Point, Point][] = [
    [
      {x: -1200, y: 4200},
      {x: 4200, y: 1200},
    ],
    [
      {x: -800, y: 1000},
      {x: 3800, y: 4000},
    ],
  ];
  for (let i = 0; i < diagLines.length; i += 1) {
    const [a, b] = diagLines[i];
    const pts = subdividePolyline([a, b], 80);
    roads.push({points: pts, width: 32, major: true, bounds: computeBounds(pts)});
  }

  const streetLamps: Point[] = [];
  for (let l = 200; l < MAIN_ROUTE.totalLength; l += 210) {
    const p = pointAtLength(MAIN_ROUTE, l);
    const pNext = pointAtLength(MAIN_ROUTE, Math.min(MAIN_ROUTE.totalLength, l + 16));
    const ang = Math.atan2(pNext.y - p.y, pNext.x - p.x) + Math.PI / 2;
    const side = Math.floor(l / 210) % 2 === 0 ? 1 : -1;
    streetLamps.push({
      x: p.x + Math.cos(ang) * 44 * side,
      y: p.y + Math.sin(ang) * 44 * side,
    });
  }

  return {waters, parks, blocks, roads, streetLamps};
};

export const WORLD_GEOMETRY: MapWorldGeometry = buildWorldGeometry();
