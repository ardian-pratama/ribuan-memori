/**
 * Konstanta dimensi, frame rate, durasi, jadwal scene, dan fungsi ketukan (SPEC.md).
 */
export const COMP_WIDTH = 1080;
export const COMP_HEIGHT = 1920;
export const COMP_FPS = 30;
export const DURATION_FRAMES = 1302;
export const DURATION_SEC = 43.4;
export const LRC_OFFSET = 0;

export type SceneId =
  | 'S01'
  | 'S02'
  | 'S03'
  | 'S04'
  | 'S05'
  | 'S06'
  | 'S07'
  | 'S08'
  | 'S09';

export interface SceneMeta {
  id: SceneId;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
}

export const SCENES: Record<SceneId, SceneMeta> = {
  S01: {id: 'S01', startFrame: 0, endFrame: 181, durationInFrames: 181},
  S02: {id: 'S02', startFrame: 181, endFrame: 312, durationInFrames: 131},
  S03: {id: 'S03', startFrame: 312, endFrame: 462, durationInFrames: 150},
  S04: {id: 'S04', startFrame: 462, endFrame: 650, durationInFrames: 188},
  S05: {id: 'S05', startFrame: 650, endFrame: 800, durationInFrames: 150},
  S06: {id: 'S06', startFrame: 800, endFrame: 950, durationInFrames: 150},
  S07: {id: 'S07', startFrame: 950, endFrame: 1100, durationInFrames: 150},
  S08: {id: 'S08', startFrame: 1100, endFrame: 1250, durationInFrames: 150},
  S09: {id: 'S09', startFrame: 1250, endFrame: 1302, durationInFrames: 52},
};

export const SCENE_LIST: readonly SceneMeta[] = [
  SCENES.S01,
  SCENES.S02,
  SCENES.S03,
  SCENES.S04,
  SCENES.S05,
  SCENES.S06,
  SCENES.S07,
  SCENES.S08,
  SCENES.S09,
];

export const beatT = (n: number): number => 0.41 + n * 0.625;
export const beatF = (n: number): number => Math.round(beatT(n) * COMP_FPS);
export const pulse = (t: number): number =>
  Math.exp(-((((t - 0.41) % 0.625) + 0.625) % 0.625) / 0.12);

/**
 * Pulsa visual dengan pergeseran setengah ketukan pada rentang 22-28 dtk sesuai SPEC.md.
 */
export const visualPulse = (t: number): number => {
  const shifted = t >= 22 && t <= 28 ? t - 0.3125 : t;
  return pulse(shifted);
};
