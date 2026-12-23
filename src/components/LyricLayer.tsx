import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY } from '../design/tokens';
import type { Line } from '../lib/parseLrc';

export interface LyricLayerProps {
  lines: readonly Line[];
}

/**
 * Kartu lirik global di atas seluruh scene (x 60-940, y 1130-1500, sudut 48).
 */
export const LyricLayer: React.FC<LyricLayerProps> = ({ lines }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!lines || lines.length === 0) return null;

  const t = frame / fps;
  let foundLine: Line | null = null;
  for (let i = 0; i < lines.length; i += 1) {
    const ln = lines[i];
    if (t >= ln.start && t < ln.end) {
      foundLine = ln;
      break;
    }
  }
  if (!foundLine || foundLine.words.length === 0) return null;
  const activeLine: Line = foundLine;

  const lineStartFrame = activeLine.start * fps;
  const enter = interpolate(
    frame,
    [lineStartFrame, lineStartFrame + 8],
    [0, 1],
    {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    }
  );
  const totalChars = activeLine.words.reduce(
    (acc, w) => acc + w.w.length + 1,
    0
  );
  const fontSize = totalChars > 46 ? 68 : 72;

  return (
    <div
      style={{
        position: 'absolute',
        left: 36,
        right: 36,
        width: 'auto',
        top: 1130,
        height: 370,
        borderRadius: 48,
        padding: 36,
        boxSizing: 'border-box',
        backgroundColor: COLORS.lyricGlass,
        backdropFilter: 'blur(30px)',
        WebkitBackdropFilter: 'blur(30px)',
        border: '2px solid rgba(255,255,255,0.14)',
        boxShadow: '0 26px 64px rgba(0,0,0,0.42)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        opacity: enter,
        transform: `translateY(${(1 - enter) * 24}px)`,
        pointerEvents: 'none',
        fontFamily: FONT_FAMILY
      }}
    >
      <div
        style={{
          fontSize,
          fontWeight: 700,
          lineHeight: 1.2,
          letterSpacing: '-0.02em',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignContent: 'center',
          columnGap: '0.26em',
          rowGap: '0.06em',
          maxHeight: '3.6em',
          overflow: 'hidden'
        }}
      >
        {activeLine.words.map((word, idx) => {
          const nextT =
            idx + 1 < activeLine.words.length
              ? activeLine.words[idx + 1].t
              : activeLine.end;
          const isCurrent = t >= word.t && t < nextT;
          const isPast = t >= nextT;
          const color = isCurrent
            ? COLORS.accent
            : isPast
              ? COLORS.ink
              : COLORS.inkDim;
          return (
            <span
              key={`${activeLine.start}-${idx}`}
              style={{ color }}
            >
              {word.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
