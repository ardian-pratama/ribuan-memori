import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, spring, useCurrentFrame} from 'remotion';
import {COMP_FPS, COMP_HEIGHT, COMP_WIDTH, SCENES, visualPulse} from '../data/timing';
import {getRmsAt} from '../data/audio';
import {PINS} from '../data/world';
import {COLORS} from '../design/tokens';
import {SlotMedia} from '../components/SlotMedia';
import {getCamera, project} from '../lib/project';
import type {SlotName} from '../lib/slots';

interface ReffCardSpec {
  slot: SlotName;
  appearFrame: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

const REFF_CARDS: readonly ReffCardSpec[] = [
  {slot: 'reff-1', appearFrame: 650, x: 90, y: 200, w: 360, h: 480},
  {slot: 'reff-2', appearFrame: 687, x: 580, y: 330, w: 360, h: 480},
  {slot: 'reff-3', appearFrame: 725, x: 90, y: 700, w: 300, h: 400},
];

/**
 * S05 (frame 650-800): Jalan keemasan berdenyut mengikuti RMS,
 * 3 kartu kenangan reff-1..3 muncul dengan spring, garis ke pin, Ken Burns 1.00->1.06,
 * lalu mengecil kembali ke pinnya pada frame 782-800.
 */
export const SceneS05: React.FC = () => {
  const localFrame = useCurrentFrame();
  const globalFrame = SCENES.S05.startFrame + localFrame;
  const cam = getCamera(globalFrame);
  const rms = getRmsAt(globalFrame / COMP_FPS);
  const beat = visualPulse(globalFrame / COMP_FPS);

  const rayOpacity = interpolate(globalFrame, [650, 668, 785, 800], [0.1, 0.34, 0.3, 0.08], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const closeProg = interpolate(globalFrame, [782, 800], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg
        width={COMP_WIDTH}
        height={COMP_HEIGHT}
        viewBox={`0 0 ${COMP_WIDTH} ${COMP_HEIGHT}`}
        style={{position: 'absolute', inset: 0}}
      >
        <defs>
          <linearGradient id="rm-s05-ray" x1="1" y1="0" x2="0.1" y2="1">
            <stop offset="0%" stopColor="#FFF5D6" stopOpacity={0.78} />
            <stop offset="50%" stopColor={COLORS.accent} stopOpacity={0.22} />
            <stop offset="100%" stopColor={COLORS.accent} stopOpacity={0} />
          </linearGradient>
        </defs>

        <g opacity={rayOpacity * (0.75 + rms * 0.25 + beat * 0.12)}>
          <polygon points="1080,-40 1080,260 280,1080 40,860" fill="url(#rm-s05-ray)" />
          <polygon
            points="780,-40 1020,-40 620,980 390,900"
            fill="url(#rm-s05-ray)"
            opacity={0.62}
          />
        </g>

        {REFF_CARDS.map((card) => {
          if (globalFrame < card.appearFrame) return null;
          const pin = PINS.find((p) => p.slot === card.slot);
          if (!pin) return null;
          const openS = spring({
            frame: globalFrame - card.appearFrame,
            fps: COMP_FPS,
            config: {damping: 14, stiffness: 135},
          });
          const active = Math.max(0, openS * (1 - closeProg));
          if (active <= 0.04) return null;
          const pt = project(pin.x, pin.y, cam);
          const cx = card.x + card.w / 2;
          const cy = card.y + card.h / 2;
          return (
            <line
              key={`link-${card.slot}`}
              x1={cx}
              y1={cy}
              x2={pt.x}
              y2={pt.y - 40}
              stroke="#FFF8E6"
              strokeWidth={3.5}
              strokeDasharray="10 10"
              opacity={active * 0.72}
            />
          );
        })}
      </svg>

      {REFF_CARDS.map((card) => {
        if (globalFrame < card.appearFrame) return null;
        const pin = PINS.find((p) => p.slot === card.slot);
        const pt = pin
          ? project(pin.x, pin.y, cam)
          : {x: card.x + card.w / 2, y: card.y + card.h / 2};
        const openS = spring({
          frame: globalFrame - card.appearFrame,
          fps: COMP_FPS,
          config: {damping: 13, stiffness: 140},
        });
        const k = Math.max(0, openS * (1 - closeProg));
        if (k <= 0.02) return null;

        const targetCx = card.x + card.w / 2;
        const targetCy = card.y + card.h / 2;
        const curCx = pt.x + (targetCx - pt.x) * k;
        const curCy = pt.y - 36 + (targetCy - (pt.y - 36)) * k;
        const kbScale = interpolate(globalFrame, [card.appearFrame, 782], [1.0, 1.06], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

        return (
          <div
            key={card.slot}
            style={{
              position: 'absolute',
              left: curCx - card.w / 2,
              top: curCy - card.h / 2,
              width: card.w,
              height: card.h,
              borderRadius: 36,
              overflow: 'hidden',
              backgroundColor: '#1E293B',
              border: '5px solid rgba(255,250,235,0.92)',
              boxShadow: '0 26px 64px rgba(15,23,42,0.34)',
              transform: `scale(${k.toFixed(4)})`,
              opacity: Math.min(1, k * 1.4),
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                transform: `scale(${kbScale.toFixed(4)})`,
              }}
            >
              <Sequence from={card.appearFrame - SCENES.S05.startFrame} durationInFrames={160}>
                <SlotMedia slot={card.slot} uid={`s05-${card.slot}`} />
              </Sequence>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
