import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COMP_FPS, visualPulse} from '../data/timing';
import {COLORS, PIN_FALLBACK_COLORS} from '../design/tokens';
import type {SlotName} from '../lib/slots';

interface PersonShapeProps {
  cx: number;
  baseY: number;
  scale?: number;
  sway?: number;
  jumpY?: number;
  waveArm?: 'none' | 'left' | 'right';
}

const PersonShape: React.FC<PersonShapeProps> = ({
  cx,
  baseY,
  scale = 1,
  sway = 0,
  jumpY = 0,
  waveArm = 'none',
}) => {
  const x = cx + sway;
  const y = baseY - jumpY;
  const headR = 14 * scale;
  const torsoTop = y - 76 * scale;
  const hipY = y - 34 * scale;
  const headY = torsoTop - headR - 3 * scale;

  return (
    <g fill={COLORS.silhouette}>
      <circle cx={x} cy={headY} r={headR} />
      <path
        d={`M ${x - 16 * scale},${torsoTop + 8 * scale} Q ${x},${torsoTop - 4 * scale} ${x + 16 * scale},${torsoTop + 8 * scale} L ${x + 13 * scale},${hipY} Q ${x},${hipY + 6 * scale} ${x - 13 * scale},${hipY} Z`}
      />
      <path
        d={`M ${x - 11 * scale},${hipY} L ${x - 13 * scale},${y} Q ${x - 8 * scale},${y + 4 * scale} ${x - 4 * scale},${y} L ${x - 2 * scale},${hipY} Z`}
      />
      <path
        d={`M ${x + 2 * scale},${hipY} L ${x + 4 * scale},${y} Q ${x + 9 * scale},${y + 4 * scale} ${x + 13 * scale},${y} L ${x + 11 * scale},${hipY} Z`}
      />
      {waveArm === 'right' && (
        <path
          d={`M ${x + 13 * scale},${torsoTop + 10 * scale} Q ${x + 32 * scale},${torsoTop - 4 * scale} ${x + 30 * scale},${torsoTop - 32 * scale}`}
          fill="none"
          stroke={COLORS.silhouette}
          strokeWidth={8 * scale}
          strokeLinecap="round"
        />
      )}
      {waveArm === 'left' && (
        <path
          d={`M ${x - 13 * scale},${torsoTop + 10 * scale} Q ${x - 32 * scale},${torsoTop - 4 * scale} ${x - 30 * scale},${torsoTop - 32 * scale}`}
          fill="none"
          stroke={COLORS.silhouette}
          strokeWidth={8 * scale}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

export interface SilhouetteProps {
  slot: SlotName;
  frame?: number;
  uid?: string;
}

/**
 * Ilustrasi siluet SVG viewBox 300x400 untuk slot media kosong (ASSETS.md).
 */
export const Silhouette: React.FC<SilhouetteProps> = ({slot, frame: frameProp, uid = 'main'}) => {
  const ctxFrame = useCurrentFrame();
  const f = frameProp ?? ctxFrame;
  const [skyTop, skyBottom] = PIN_FALLBACK_COLORS[slot];
  const gradId = `rm-sil-sky-${slot}-${uid}`;
  const sway = (idx: number): number => Math.sin(f / 18 + idx) * 3;
  const jumpBeat = slot === 'reff-2' ? visualPulse(f / COMP_FPS) : 0;

  return (
    <svg
      viewBox="0 0 300 400"
      preserveAspectRatio="xMidYMid slice"
      style={{width: '100%', height: '100%', display: 'block'}}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="300" height="400" fill={`url(#${gradId})`} />

      {slot === 'foto-1' && (
        <g>
          <circle cx="150" cy="214" r="56" fill="#FFF7DE" opacity="0.72" />
          <path d="M -20,310 Q 95,215 190,260 T 320,250 L 320,420 L -20,420 Z" fill={COLORS.silhouette} />
          <PersonShape cx={126} baseY={248} scale={0.96} sway={sway(0)} />
          <PersonShape cx={174} baseY={252} scale={0.9} sway={sway(1)} />
        </g>
      )}

      {slot === 'foto-2' && (
        <g>
          <circle cx="215" cy="145" r="42" fill="#FFF4E6" opacity="0.55" />
          <rect x="0" y="258" width="300" height="160" fill={COLORS.silhouette} opacity="0.22" />
          <path d="M 38,256 Q 150,248 262,256 L 262,282 Q 150,276 38,282 Z" fill={COLORS.silhouette} />
          <PersonShape cx={108} baseY={280} scale={0.9} sway={sway(0) * 0.6} />
          <PersonShape cx={150} baseY={280} scale={0.94} sway={sway(1) * 0.6} />
          <PersonShape cx={192} baseY={280} scale={0.9} sway={sway(2) * 0.6} />
        </g>
      )}

      {slot === 'foto-3' && (
        <g>
          <g stroke="#FFFFFF" strokeWidth="2" opacity="0.35" strokeLinecap="round">
            {[40, 82, 124, 178, 224, 260].map((rx, idx) => (
              <line
                key={idx}
                x1={rx}
                y1={((f * 6 + idx * 70) % 340) + 20}
                x2={rx - 6}
                y2={((f * 6 + idx * 70) % 340) + 52}
              />
            ))}
          </g>
          <path d="M -20,304 Q 150,292 320,308 L 320,420 L -20,420 Z" fill={COLORS.silhouette} opacity="0.35" />
          <PersonShape cx={126} baseY={304} scale={0.96} sway={sway(0) * 0.7} />
          <PersonShape cx={174} baseY={304} scale={0.92} sway={sway(1) * 0.7} />
          <path d="M 80,174 Q 150,108 220,174 Z" fill={COLORS.silhouette} />
          <line x1="150" y1="138" x2="150" y2="236" stroke={COLORS.silhouette} strokeWidth="5" strokeLinecap="round" />
        </g>
      )}

      {slot === 'foto-4' && (
        <g>
          <circle cx="96" cy="182" r="46" fill="#FFF0DB" opacity="0.58" />
          <path d="M -20,302 Q 150,264 320,306 L 320,420 L -20,420 Z" fill={COLORS.silhouette} opacity="0.28" />
          <PersonShape cx={104} baseY={292} scale={1.0} sway={sway(0)} waveArm="right" />
          <PersonShape cx={210} baseY={276} scale={0.72} sway={sway(2)} />
        </g>
      )}

      {slot === 'momen' && (
        <g>
          <circle cx="150" cy="215" r="78" fill="#FFF3CC" opacity="0.78" />
          <path d="M -20,306 Q 150,278 320,306 L 320,420 L -20,420 Z" fill={COLORS.silhouette} />
          <PersonShape cx={78} baseY={302} scale={0.86} sway={sway(0)} />
          <PersonShape cx={114} baseY={299} scale={0.92} sway={sway(1)} />
          <PersonShape cx={150} baseY={297} scale={0.98} sway={sway(2)} />
          <PersonShape cx={186} baseY={299} scale={0.92} sway={sway(3)} />
          <PersonShape cx={222} baseY={302} scale={0.86} sway={sway(4)} />
          <path
            d={`M ${84 + sway(0)},236 Q 150,224 ${216 + sway(4)},236`}
            fill="none"
            stroke={COLORS.silhouette}
            strokeWidth="12"
            strokeLinecap="round"
          />
        </g>
      )}

      {slot === 'reff-1' && (
        <g>
          <circle cx="206" cy="176" r="56" fill="#FFF6D6" opacity="0.68" />
          <path d="M -20,296 L 320,296 L 320,420 L -20,420 Z" fill={COLORS.silhouette} opacity="0.28" />
          <g transform={`translate(${sway(0)}, ${Math.sin(f / 6) * 2})`}>
            <circle cx="96" cy="274" r="24" fill="none" stroke={COLORS.silhouette} strokeWidth="9" />
            <circle cx="204" cy="274" r="24" fill="none" stroke={COLORS.silhouette} strokeWidth="9" />
            <path
              d="M 96,262 L 156,262 L 188,224 L 204,264 M 112,244 L 180,244"
              fill="none"
              stroke={COLORS.silhouette}
              strokeWidth="11"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <PersonShape cx={166} baseY={248} scale={0.82} />
            <PersonShape cx={128} baseY={252} scale={0.78} />
          </g>
        </g>
      )}

      {slot === 'reff-2' && (
        <g>
          <circle cx="150" cy="152" r="58" fill="#FFF9E0" opacity="0.62" />
          <path d="M -20,308 L 320,308 L 320,420 L -20,420 Z" fill={COLORS.silhouette} opacity="0.26" />
          <PersonShape cx={76} baseY={286} scale={0.82} sway={sway(0)} jumpY={18 + jumpBeat * 30} waveArm="left" />
          <PersonShape cx={126} baseY={284} scale={0.88} sway={sway(1)} jumpY={26 + jumpBeat * 36} waveArm="right" />
          <PersonShape cx={176} baseY={284} scale={0.88} sway={sway(2)} jumpY={22 + jumpBeat * 32} waveArm="left" />
          <PersonShape cx={226} baseY={286} scale={0.82} sway={sway(3)} jumpY={16 + jumpBeat * 28} waveArm="right" />
        </g>
      )}

      {slot === 'reff-3' && (
        <g>
          <circle cx="150" cy="196" r="46" fill="#FFE6C2" opacity="0.72" />
          <rect x="0" y="216" width="300" height="200" fill="#2A3A60" opacity="0.32" />
          {[0, 1, 2].map((rIdx) => (
            <line
              key={rIdx}
              x1={110 + rIdx * 10 + Math.sin(f / 14 + rIdx) * 6}
              y1={232 + rIdx * 18}
              x2={190 - rIdx * 10 + Math.sin(f / 14 + rIdx) * 6}
              y2={232 + rIdx * 18}
              stroke="#FFE8BE"
              strokeWidth="3"
              opacity={0.48 - rIdx * 0.1}
              strokeLinecap="round"
            />
          ))}
          <rect x="44" y="274" width="212" height="16" rx="4" fill={COLORS.silhouette} />
          <rect x="66" y="290" width="14" height="72" fill={COLORS.silhouette} />
          <rect x="220" y="290" width="14" height="72" fill={COLORS.silhouette} />
          <PersonShape cx={128} baseY={296} scale={0.82} sway={sway(0) * 0.5} />
          <PersonShape cx={170} baseY={296} scale={0.82} sway={sway(1) * 0.5} />
        </g>
      )}
    </svg>
  );
};
