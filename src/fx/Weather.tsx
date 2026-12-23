import React from 'react';
import {COMP_HEIGHT, COMP_WIDTH} from '../data/timing';
import {RAIN_DROPS} from '../data/world';

export interface WeatherFxProps {
  frame: number;
  rainOpacity: number;
  cloudShadowOpacity: number;
}

/**
 * Efek bayangan awan bergerak (S02-S03) dan 90 garis hujan deterministik (S07-S08).
 */
export const WeatherFx: React.FC<WeatherFxProps> = ({
  frame,
  rainOpacity,
  cloudShadowOpacity,
}) => {
  if (rainOpacity <= 0.01 && cloudShadowOpacity <= 0.01) return null;

  const cloudShift = ((frame * 0.9) % 1400) - 300;

  return (
    <svg
      width={COMP_WIDTH}
      height={COMP_HEIGHT}
      viewBox={`0 0 ${COMP_WIDTH} ${COMP_HEIGHT}`}
      style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
    >
      {cloudShadowOpacity > 0.01 && (
        <g opacity={cloudShadowOpacity}>
          <ellipse cx={cloudShift} cy={420} rx={480} ry={220} fill="#1E293B" opacity={0.14} />
          <ellipse cx={cloudShift + 620} cy={880} rx={520} ry={260} fill="#0F172A" opacity={0.12} />
          <ellipse cx={cloudShift - 360} cy={1260} rx={460} ry={210} fill="#1E293B" opacity={0.1} />
        </g>
      )}

      {rainOpacity > 0.01 && (
        <g opacity={rainOpacity} stroke="#DCE8F8" strokeLinecap="round">
          {RAIN_DROPS.map((d, i) => {
            const x = ((d.x - frame * d.speed * 0.18 + 50000) % (COMP_WIDTH + 120)) - 60;
            const y = ((d.y + frame * d.speed) % (COMP_HEIGHT + 160)) - 80;
            return (
              <line
                key={`rain-${i}`}
                x1={x}
                y1={y}
                x2={x - d.len * 0.18}
                y2={y + d.len}
                strokeWidth={2.2}
                opacity={d.alpha}
              />
            );
          })}
        </g>
      )}
    </svg>
  );
};
