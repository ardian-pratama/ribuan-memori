import {Easing, interpolate} from 'remotion';
import {COMP_HEIGHT, COMP_WIDTH, SCENES} from '../data/timing';
import {getMarkerState} from '../data/marker';
import {subdividePolyline, type Bounds, type Point} from '../data/world';

/**
 * Proyeksi peta perspektif 2.5D murni dalam koordinat SVG 1080x1920 (tanpa CSS 3D)
 * agar rute, pin, dan penanda selalu menempel sempurna pada peta.
 */
export interface Cam {
  x: number;
  y: number;
  zoom: number;
  tilt: number;
  rot: number;
  ax: number;
  ay: number;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  s: number;
}

export const project = (wx: number, wy: number, c: Cam): ProjectedPoint => {
  const r = (c.rot * Math.PI) / 180;
  const t = (c.tilt * Math.PI) / 180;
  const ux = (wx - c.x) * c.zoom;
  const uy = (wy - c.y) * c.zoom;
  const dx = ux * Math.cos(r) - uy * Math.sin(r);
  const dy = ux * Math.sin(r) + uy * Math.cos(r);
  const s = 1800 / Math.max(300, 1800 - dy * Math.sin(t));
  return {x: c.ax + dx * s, y: c.ay + dy * Math.cos(t) * s, s};
};

export const projectPolylineToPath = (
  pts: readonly Point[],
  cam: Cam,
  maxSegLen = 80
): string => {
  if (pts.length === 0) return '';
  const dense = maxSegLen > 0 ? subdividePolyline(pts, maxSegLen) : pts;
  const parts: string[] = [];
  for (let i = 0; i < dense.length; i += 1) {
    const pr = project(dense[i].x, dense[i].y, cam);
    parts.push(`${i === 0 ? 'M' : 'L'}${pr.x.toFixed(1)},${pr.y.toFixed(1)}`);
  }
  return parts.join(' ');
};

export const projectPolygonToPath = (pts: readonly Point[], cam: Cam): string => {
  if (pts.length < 3) return '';
  const parts: string[] = [];
  for (let i = 0; i < pts.length; i += 1) {
    const pr = project(pts[i].x, pts[i].y, cam);
    parts.push(`${i === 0 ? 'M' : 'L'}${pr.x.toFixed(1)},${pr.y.toFixed(1)}`);
  }
  parts.push('Z');
  return parts.join(' ');
};

export const isBoundsVisible = (b: Bounds, cam: Cam): boolean => {
  const c0 = project(b.minX, b.minY, cam);
  const c1 = project(b.maxX, b.minY, cam);
  const c2 = project(b.maxX, b.maxY, cam);
  const c3 = project(b.minX, b.maxY, cam);
  const minX = Math.min(c0.x, c1.x, c2.x, c3.x);
  const maxX = Math.max(c0.x, c1.x, c2.x, c3.x);
  const minY = Math.min(c0.y, c1.y, c2.y, c3.y);
  const maxY = Math.max(c0.y, c1.y, c2.y, c3.y);
  return maxX >= -260 && minX <= COMP_WIDTH + 260 && maxY >= -260 && minY <= COMP_HEIGHT + 260;
};

/**
 * Interpolasi kamera global kontinu S01-S09 sesuai tabel STORYBOARD.md.
 */
export const getCamera = (frame: number): Cam => {
  const m = getMarkerState(frame);
  const ease = Easing.inOut(Easing.cubic);

  if (frame < SCENES.S02.startFrame) {
    const u = interpolate(frame, [0, 181], [0, 1], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return {
      x: 800 + (m.x - 800) * u,
      y: 3800 + (m.y - 3800) * u,
      zoom: 0.55 + (0.75 - 0.55) * u,
      tilt: 0,
      rot: 0,
      ax: 540,
      ay: 760,
    };
  }

  if (frame < SCENES.S03.startFrame) {
    const m181 = getMarkerState(181);
    const u = interpolate(frame, [181, 312], [0, 1], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return {
      x: m181.x + (700 - m181.x) * u,
      y: m181.y + (3200 - m181.y) * u,
      zoom: 0.75 + (1.2 - 0.75) * u,
      tilt: 0,
      rot: 0,
      ax: 540,
      ay: 760,
    };
  }

  if (frame < SCENES.S04.startFrame) {
    const u = interpolate(frame, [312, 462], [0, 1], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const cu = interpolate(frame, [312, 342], [0, 1], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return {
      x: 700 + (1100 - 700) * cu,
      y: 3200 + (2650 - 3200) * cu,
      zoom: 1.2 + (0.65 - 1.2) * u,
      tilt: 0,
      rot: 0,
      ax: 540,
      ay: 760,
    };
  }

  if (frame < SCENES.S05.startFrame) {
    const u = interpolate(frame, [462, 650], [0, 1], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const cu = interpolate(frame, [462, 492], [0, 1], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const tilt = interpolate(frame, [500, 540], [0, 50], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return {
      x: 1100 + (m.x - 1100) * cu,
      y: 2650 + (m.y - 2650) * cu,
      zoom: 0.65 + (1.4 - 0.65) * u,
      tilt,
      rot: 20 * u,
      ax: 540,
      ay: 760,
    };
  }

  if (frame < SCENES.S06.startFrame) {
    const u = interpolate(frame, [650, 800], [0, 1], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return {
      x: m.x,
      y: m.y,
      zoom: 1.4 + (1.1 - 1.4) * u,
      tilt: 50 + (35 - 50) * u,
      rot: 20 + (0 - 20) * u,
      ax: 540,
      ay: 760,
    };
  }

  if (frame < SCENES.S07.startFrame) {
    const u = interpolate(frame, [800, 950], [0, 1], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return {
      x: m.x,
      y: m.y,
      zoom: 1.1 + (1.2 - 1.1) * u,
      tilt: 35 + (40 - 35) * u,
      rot: 0,
      ax: 540,
      ay: 760,
    };
  }

  if (frame < SCENES.S08.startFrame) {
    const u = interpolate(frame, [950, 1100], [0, 1], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return {
      x: m.x,
      y: m.y,
      zoom: 1.2 + (1.8 - 1.2) * u,
      tilt: 40 + (20 - 40) * u,
      rot: 0,
      ax: 540,
      ay: 760,
    };
  }

  if (frame < SCENES.S09.startFrame) {
    const u = interpolate(frame, [1100, 1250], [0, 1], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return {
      x: m.x,
      y: m.y,
      zoom: 1.8 + (0.9 - 1.8) * u,
      tilt: 20 + (15 - 20) * u,
      rot: 0,
      ax: 540,
      ay: 760,
    };
  }

  const m1250 = getMarkerState(1250);
  const uz = interpolate(frame, [1250, 1295], [0, 1], {
    easing: ease,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const uc = interpolate(frame, [1250, 1301], [0, 1], {
    easing: ease,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return {
    x: m1250.x + (1450 - m1250.x) * uc,
    y: m1250.y + (2400 - m1250.y) * uc,
    zoom: 0.9 + (0.26 - 0.9) * uz,
    tilt: 15 + (0 - 15) * uc,
    rot: 0,
    ax: 540,
    ay: 760 + (650 - 760) * uc,
  };
};
