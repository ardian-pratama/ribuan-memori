/**
 * Utilitas PRNG deterministik mulberry32 (ARCHITECTURE.md) dan pemformat jam status bar.
 */
export const createRng = (seed: number): (() => number) => {
  let state = seed >>> 0;
  return (): number => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const formatClockFromMinutes = (totalMinutes: number): string => {
  const wrapped = ((Math.round(totalMinutes) % (24 * 60)) + 24 * 60) % (24 * 60);
  const hh = Math.floor(wrapped / 60)
    .toString()
    .padStart(2, '0');
  const mm = (wrapped % 60).toString().padStart(2, '0');
  return `${hh}.${mm}`;
};

export const interpolateS06Clock = (progress: number): string => {
  const startMin = 19 * 60;
  const spanMin = 620; // 19.00 -> 05.20 (10 jam 20 menit)
  return formatClockFromMinutes(startMin + Math.max(0, Math.min(1, progress)) * spanMin);
};
