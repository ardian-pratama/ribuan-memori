import type React from 'react';
import {COLORS} from '../design/tokens';

export type BannerConfig =
  | {mode: 'none'}
  | {mode: 'nav'; arrow: 'left' | 'straight'; distanceText: string; slideProgress: number}
  | {mode: 'traffic-heavy'; slideProgress: number}
  | {mode: 'traffic-clear'; slideProgress: number};

export type BottomSheetConfig =
  | {mode: 'search'; showButtons: boolean; slideProgress: number}
  | {mode: 'route-picker'; pressProgress: number; slideProgress: number}
  | {mode: 'nav'; etaText: string; minutesText: string; kmText: string; slideProgress: number}
  | {mode: 'done'; slideProgress: number};

export interface IosChromeProps {
  timeText: string;
  darkSurface?: boolean;
  banner: BannerConfig;
  bottomSheet: BottomSheetConfig;
}

export const glassSurface = (dark: boolean): React.CSSProperties => ({
  backgroundColor: dark ? 'rgba(22, 26, 36, 0.72)' : COLORS.uiGlass,
  backdropFilter: 'blur(30px)',
  WebkitBackdropFilter: 'blur(30px)',
  border: dark ? '2px solid rgba(255,255,255,0.16)' : '2px solid rgba(255,255,255,0.75)',
  boxShadow: dark ? '0 24px 60px rgba(0,0,0,0.42)' : '0 20px 56px rgba(15,23,42,0.14)',
  color: dark ? '#FFFFFF' : COLORS.uiText,
});
