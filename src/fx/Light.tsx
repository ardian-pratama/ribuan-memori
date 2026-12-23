import React from 'react';
import {interpolate} from 'remotion';
import {COMP_FPS, COMP_HEIGHT, COMP_WIDTH} from '../data/timing';
import {getRmsAt} from '../data/audio';

export interface LightFxProps {
  frame: number;
  tunnelProgress: number;
  whiteFlash: number;
  goldenGlow: number;
  sunSweep: number;
}

/**
 * Efek cahaya terowongan, pendaran senja berbasis RMS, sapuan matahari pagi, dan kilat putih.
 */
export const LightFx: React.FC<LightFxProps> = ({
  frame,
  tunnelProgress,
  whiteFlash,
  goldenGlow,
  sunSweep,
}) => {
  const rms = getRmsAt(frame / COMP_FPS);

  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden'}}>
      {tunnelProgress > 0.01 && (
        <svg
          width={COMP_WIDTH}
          height={COMP_HEIGHT}
          viewBox={`0 0 ${COMP_WIDTH} ${COMP_HEIGHT}`}
          style={{position: 'absolute', inset: 0, opacity: tunnelProgress}}
        >
          <defs>
            <radialGradient id="rm-tunnel-mouth" cx="50%" cy="32%" r="48%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
              <stop offset="45%" stopColor="#FFE8BE" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#0E121C" stopOpacity={0} />
            </radialGradient>
          </defs>

          <rect x={0} y={0} width={COMP_WIDTH} height={COMP_HEIGHT} fill="#080A10" opacity={0.42} />

          <ellipse
            cx={540}
            cy={600}
            rx={120 + tunnelProgress * 520}
            ry={90 + tunnelProgress * 460}
            fill="url(#rm-tunnel-mouth)"
          />

          {[0, 1, 2, 3, 4].map((idx) => {
            const speed =
              1 +
              interpolate(frame, [608, 650], [0, 1.4], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
            const phase = (((frame * 0.045 * speed + idx * 0.2) % 1) + 1) % 1;
            const y = -80 + phase * phase * 1400;
            const w = 140 + phase * 560;
            const h = 14 + phase * 26;
            return (
              <rect
                key={`tl-${idx}`}
                x={540 - w / 2}
                y={y}
                width={w}
                height={h}
                rx={h / 2}
                fill="#FFE9C2"
                opacity={0.18 + phase * 0.65}
              />
            );
          })}
        </svg>
      )}

      {goldenGlow > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 52% 28%, rgba(255,214,132,0.52) 0%, rgba(255,159,10,0.16) 45%, rgba(255,159,10,0) 76%)',
            opacity: goldenGlow * (0.68 + rms * 0.32),
          }}
        />
      )}

      {sunSweep > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 92% 10%, rgba(255,248,220,0.92) 0%, rgba(255,220,145,0.44) 30%, rgba(255,240,200,0) 68%)',
            opacity: sunSweep,
          }}
        />
      )}

      {whiteFlash > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#FFFFFF',
            opacity: Math.max(0, Math.min(1, whiteFlash)),
          }}
        />
      )}
    </div>
  );
};
