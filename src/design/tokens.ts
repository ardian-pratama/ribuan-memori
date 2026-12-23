import type {SlotName} from '../lib/slots';

/**
 * Token warna, tema peta, tipografi, dan interpolasi warna RGB linear (DESIGN.md).
 */
export type ThemeName =
  | 'sore'
  | 'mendung'
  | 'terowongan'
  | 'keemasan'
  | 'malam'
  | 'fajar'
  | 'hujan'
  | 'pagi';

export interface ThemePalette {
  land: string;
  water: string;
  park: string;
  road: string;
  block: string;
}

export const THEMES: Record<ThemeName, ThemePalette> = {
  sore: {land: '#F3E9DA', water: '#A9CBE8', park: '#CBE3B5', road: '#FFFFFF', block: '#E8DCC8'},
  mendung: {land: '#D9DCE1', water: '#9FB0C2', park: '#BCC8B8', road: '#F4F5F7', block: '#CBCFD6'},
  terowongan: {land: '#12141C', water: '#12141C', park: '#12141C', road: '#2A2E3B', block: '#1B1E29'},
  keemasan: {land: '#FFE2B8', water: '#8FB8D8', park: '#D9D89A', road: '#FFF6E6', block: '#F4CF9E'},
  malam: {land: '#1A2236', water: '#101A30', park: '#1E3034', road: '#34405C', block: '#222B42'},
  fajar: {land: '#E9C9CF', water: '#93AED6', park: '#B9CDB8', road: '#FFF1EC', block: '#D9B9C4'},
  hujan: {land: '#3C4654', water: '#2B3A4D', park: '#37483F', road: '#59657A', block: '#465162'},
  pagi: {land: '#EAF4FF', water: '#8EC5F5', park: '#BFE8B0', road: '#FFFFFF', block: '#DCE8F4'},
};

export const COLORS = {
  route: '#0A84FF',
  routeWarm: '#FF9F0A',
  routeAlt: '#8E8E93',
  traffic: '#FF453A',
  accent: '#FFB340',
  ink: '#FFFFFF',
  inkDim: 'rgba(255,255,255,0.38)',
  lyricGlass: 'rgba(18,20,30,0.74)',
  uiGlass: 'rgba(255,255,255,0.72)',
  uiText: '#1C1C1E',
  silhouette: '#1B1A24',
} as const;

export const FONT_FAMILY =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export const PIN_FALLBACK_COLORS: Record<SlotName, readonly [string, string]> = {
  'foto-1': ['#FFB774', '#FFE3B0'],
  'foto-2': ['#9AB8F0', '#F6D5C4'],
  'foto-3': ['#8C9BB5', '#D5DCE6'],
  'foto-4': ['#C79BD0', '#FFD0A8'],
  momen: ['#FF8E6B', '#FFD58A'],
  'reff-1': ['#FFA85C', '#FFE7A8'],
  'reff-2': ['#6FB7E8', '#FFE9C2'],
  'reff-3': ['#5B6FB0', '#FFB59A'],
};

const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? `${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const toHex = (v: number): string =>
  Math.max(0, Math.min(255, Math.round(v)))
    .toString(16)
    .padStart(2, '0');

export const interpolateColors = (a: string, b: string, t: number): string => {
  const k = Math.max(0, Math.min(1, t));
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return `#${toHex(ar + (br - ar) * k)}${toHex(ag + (bg - ag) * k)}${toHex(ab + (bb - ab) * k)}`;
};

const lerpTheme = (a: ThemePalette, b: ThemePalette, t: number): ThemePalette => ({
  land: interpolateColors(a.land, b.land, t),
  water: interpolateColors(a.water, b.water, t),
  park: interpolateColors(a.park, b.park, t),
  road: interpolateColors(a.road, b.road, t),
  block: interpolateColors(a.block, b.block, t),
});

export const getThemeAtFrame = (frame: number): ThemePalette => {
  if (frame < 250) return THEMES.sore;
  if (frame < 305) return lerpTheme(THEMES.sore, THEMES.mendung, (frame - 250) / 55);
  if (frame < 540) return THEMES.mendung;
  if (frame < 562) return lerpTheme(THEMES.mendung, THEMES.terowongan, (frame - 540) / 22);
  if (frame < 646) return THEMES.terowongan;
  if (frame < 652) return lerpTheme(THEMES.terowongan, THEMES.keemasan, (frame - 646) / 6);
  if (frame < 800) return THEMES.keemasan;
  if (frame < 830) return lerpTheme(THEMES.keemasan, THEMES.malam, (frame - 800) / 30);
  if (frame < 880) return THEMES.malam;
  if (frame < 950) return lerpTheme(THEMES.malam, THEMES.fajar, (frame - 880) / 70);
  if (frame < 970) return lerpTheme(THEMES.fajar, THEMES.hujan, (frame - 950) / 20);
  if (frame < 1100) return THEMES.hujan;
  if (frame < 1180) return lerpTheme(THEMES.hujan, THEMES.pagi, (frame - 1100) / 80);
  return THEMES.pagi;
};
