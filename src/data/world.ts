import {COMP_HEIGHT, COMP_WIDTH} from './timing';
import {createRng} from '../lib/anim';
import type {SlotName} from '../lib/slots';

/**
 * Tipe geometri dunia, kurva rute Catmull-Rom, koordinat pin, dan partikel hujan (STORYBOARD.md).
 */
export interface Point {
  x: number;
  y: number;
}

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface MapPoly {
  points: Point[];
  bounds: Bounds;
}

export interface RoadSegment {
  points: Point[];
  width: number;
  major: boolean;
  bounds: Bounds;
}

export interface RouteData {
  points: Point[];
  cumLen: number[];
  totalLength: number;
}

export interface PinDef {
  slot: SlotName;
  x: number;
  y: number;
  appearFrame: number;
}

export interface RainDrop {
  x: number;
  y: number;
  speed: number;
  len: number;
  alpha: number;
}

export interface RippleSeed {
  wx: number;
  wy: number;
  period: number;
  phase: number;
}

export interface MapWorldGeometry {
  waters: MapPoly[];
  parks: MapPoly[];
  blocks: MapPoly[];
  roads: RoadSegment[];
  streetLamps: Point[];
}

export const WORLD_WIDTH = 3000;
export const WORLD_HEIGHT = 4600;
export const WORLD_PAD = 1500;

export const subdividePolyline = (pts: readonly Point[], maxSegLen = 80): Point[] => {
  if (pts.length <= 1) return [...pts];
  const out: Point[] = [pts[0]];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.max(1, Math.ceil(dist / maxSegLen));
    for (let s = 1; s <= steps; s += 1) {
      const k = s / steps;
      out.push({x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k});
    }
  }
  return out;
};

export const computeBounds = (pts: readonly Point[]): Bounds => {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < pts.length; i += 1) {
    const p = pts[i];
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return {minX, minY, maxX, maxY};
};

export const subdivideClosedPoly = (pts: readonly Point[], maxSegLen = 80): Point[] => {
  if (pts.length < 3) return [...pts];
  return subdividePolyline([...pts, pts[0]], maxSegLen).slice(0, -1);
};

export const rectPoly = (x: number, y: number, w: number, h: number): MapPoly => {
  const raw: Point[] = [
    {x, y},
    {x: x + w, y},
    {x: x + w, y: y + h},
    {x, y: y + h},
  ];
  const points = subdivideClosedPoly(raw, 80);
  return {points, bounds: {minX: x, minY: y, maxX: x + w, maxY: y + h}};
};

const buildCatmullRom = (controlPts: readonly Point[], samplesPerSeg = 22): RouteData => {
  const raw: Point[] = [];
  const n = controlPts.length;
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = controlPts[Math.max(0, i - 1)];
    const p1 = controlPts[i];
    const p2 = controlPts[i + 1];
    const p3 = controlPts[Math.min(n - 1, i + 2)];
    for (let s = 0; s < samplesPerSeg; s += 1) {
      const t = s / samplesPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      raw.push({x, y});
    }
  }
  raw.push(controlPts[n - 1]);

  const cumLen: number[] = [0];
  let total = 0;
  for (let i = 1; i < raw.length; i += 1) {
    total += Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y);
    cumLen.push(total);
  }
  return {points: raw, cumLen, totalLength: total};
};

export const pointAtLength = (route: RouteData, len: number): Point => {
  const clamped = Math.max(0, Math.min(route.totalLength, len));
  const {points, cumLen} = route;
  let lo = 0;
  let hi = cumLen.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (cumLen[mid] <= clamped) lo = mid;
    else hi = mid;
  }
  const seg = cumLen[hi] - cumLen[lo];
  const k = seg === 0 ? 0 : (clamped - cumLen[lo]) / seg;
  return {
    x: points[lo].x + (points[hi].x - points[lo].x) * k,
    y: points[lo].y + (points[hi].y - points[lo].y) * k,
  };
};

export const sliceRouteByLength = (
  route: RouteData,
  startLen: number,
  endLen: number
): Point[] => {
  const s = Math.max(0, Math.min(route.totalLength, startLen));
  const e = Math.max(0, Math.min(route.totalLength, endLen));
  if (e <= s) return [];
  const out: Point[] = [pointAtLength(route, s)];
  for (let i = 0; i < route.points.length; i += 1) {
    const l = route.cumLen[i];
    if (l > s && l < e) out.push(route.points[i]);
  }
  out.push(pointAtLength(route, e));
  return out;
};

const findClosestLength = (route: RouteData, target: Point): number => {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < route.points.length; i += 1) {
    const d = Math.hypot(route.points[i].x - target.x, route.points[i].y - target.y);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return route.cumLen[bestIdx];
};

export const MAIN_WAYPOINTS: readonly Point[] = [
  {x: 500, y: 4100},
  {x: 1050, y: 3700},
  {x: 700, y: 3200},
  {x: 1150, y: 2800},
  {x: 1450, y: 2650},
  {x: 1750, y: 2480},
  {x: 2000, y: 2400},
  {x: 2350, y: 2200},
  {x: 2500, y: 1900},
  {x: 2300, y: 1600},
  {x: 1900, y: 1500},
  {x: 1600, y: 1350},
  {x: 1650, y: 1100},
  {x: 1900, y: 900},
  {x: 2200, y: 800},
  {x: 2300, y: 700},
];

export const ALT_WAYPOINTS: readonly Point[] = [
  {x: 1150, y: 2800},
  {x: 800, y: 2600},
  {x: 600, y: 2400},
  {x: 400, y: 2150},
];

export const MAIN_ROUTE: RouteData = buildCatmullRom(MAIN_WAYPOINTS, 22);
export const ALT_ROUTE: RouteData = buildCatmullRom(ALT_WAYPOINTS, 20);

export const LENGTHS = {
  P0: 0,
  P1: findClosestLength(MAIN_ROUTE, {x: 1050, y: 3700}),
  P2: findClosestLength(MAIN_ROUTE, {x: 700, y: 3200}),
  FORK: findClosestLength(MAIN_ROUTE, {x: 1150, y: 2800}),
  TUNNEL_START: findClosestLength(MAIN_ROUTE, {x: 1450, y: 2650}),
  TUNNEL_END: findClosestLength(MAIN_ROUTE, {x: 1950, y: 2420}),
  P4: findClosestLength(MAIN_ROUTE, {x: 2000, y: 2400}),
  P5: findClosestLength(MAIN_ROUTE, {x: 2500, y: 1900}),
  P6: findClosestLength(MAIN_ROUTE, {x: 1900, y: 1500}),
  P7: findClosestLength(MAIN_ROUTE, {x: 1600, y: 1350}),
  P8: findClosestLength(MAIN_ROUTE, {x: 2200, y: 800}),
  P9: MAIN_ROUTE.totalLength,
} as const;

export const PINS: readonly PinDef[] = [
  {slot: 'foto-1', x: 420, y: 3850, appearFrame: 31},
  {slot: 'foto-2', x: 900, y: 3950, appearFrame: 69},
  {slot: 'foto-3', x: 650, y: 3550, appearFrame: 106},
  {slot: 'foto-4', x: 1250, y: 3500, appearFrame: 144},
  {slot: 'momen', x: 700, y: 3200, appearFrame: 210},
  {slot: 'reff-1', x: 2150, y: 2300, appearFrame: 650},
  {slot: 'reff-2', x: 2450, y: 2150, appearFrame: 687},
  {slot: 'reff-3', x: 2350, y: 1850, appearFrame: 725},
];

export const RAIN_DROPS: readonly RainDrop[] = (() => {
  const rng = createRng(2027);
  const drops: RainDrop[] = [];
  for (let i = 0; i < 90; i += 1) {
    drops.push({
      x: rng() * COMP_WIDTH,
      y: rng() * COMP_HEIGHT,
      speed: 26 + rng() * 22,
      len: 44 + rng() * 52,
      alpha: 0.25 + rng() * 0.45,
    });
  }
  return drops;
})();

export const RAIN_RIPPLE_SEEDS: readonly RippleSeed[] = (() => {
  const rng = createRng(7077);
  const out: RippleSeed[] = [];
  for (let i = 0; i < 16; i += 1) {
    out.push({
      wx: 1450 + rng() * 980,
      wy: 1120 + rng() * 760,
      period: 28 + Math.floor(rng() * 18),
      phase: Math.floor(rng() * 32),
    });
  }
  return out;
})();
