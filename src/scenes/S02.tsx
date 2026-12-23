import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, spring, useCurrentFrame} from 'remotion';
import {COMP_FPS, COMP_HEIGHT, COMP_WIDTH, SCENES} from '../data/timing';
import {PINS} from '../data/world';
import {SlotMedia} from '../components/SlotMedia';
import {getCamera, project} from '../lib/project';

/**
 * S02 (frame 181-312): Penanda P1->P2 (181-240), kartu momen membesar di frame 219,
 * saturasi turun 1->0.15 (250-305), kartu menyusut kembali ke pin (296-312).
 */
export const SceneS02: React.FC = () => {
  const localFrame = useCurrentFrame();
  const globalFrame = SCENES.S02.startFrame + localFrame;
  const cam = getCamera(globalFrame);
  const momenPin = PINS.find((p) => p.slot === 'momen') ?? PINS[4];
  const pinPt = project(momenPin.x, momenPin.y, cam);

  const arriveRipple = interpolate(globalFrame, [215, 250], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const openSpring =
    globalFrame >= 219
      ? spring({
          frame: globalFrame - 219,
          fps: COMP_FPS,
          config: {damping: 14, stiffness: 130},
        })
      : 0;
  const closeProg = interpolate(globalFrame, [296, 312], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const morph = Math.max(0, openSpring * (1 - closeProg));

  const targetX = 200;
  const targetY = 260;
  const targetW = 680;
  const targetH = 840;
  const startDiam = 124;
  const startX = pinPt.x - startDiam / 2;
  const startY = pinPt.y - 22 - startDiam;

  const curX = startX + (targetX - startX) * morph;
  const curY = startY + (targetY - startY) * morph;
  const curW = startDiam + (targetW - startDiam) * morph;
  const curH = startDiam + (targetH - startDiam) * morph;
  const curRadius = 62 + (48 - 62) * morph;

  const cardSaturation = interpolate(globalFrame, [250, 305], [1, 0.15], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const overcastOpacity = interpolate(globalFrame, [250, 305, 312], [0, 0.34, 0.36], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const closePress = interpolate(globalFrame, [293, 297, 301], [0, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardOpacity = interpolate(morph, [0, 0.12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {overcastOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(71,85,105,0.42) 0%, rgba(148,163,184,0.16) 55%, rgba(71,85,105,0.28) 100%)',
            opacity: overcastOpacity,
          }}
        />
      )}

      {arriveRipple > 0 && arriveRipple < 1 && (
        <svg
          width={COMP_WIDTH}
          height={COMP_HEIGHT}
          viewBox={`0 0 ${COMP_WIDTH} ${COMP_HEIGHT}`}
          style={{position: 'absolute', inset: 0}}
        >
          <circle
            cx={pinPt.x}
            cy={pinPt.y}
            r={24 + arriveRipple * 130}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={6 * (1 - arriveRipple)}
            opacity={(1 - arriveRipple) * 0.85}
          />
        </svg>
      )}

      {globalFrame >= 219 && cardOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: curX,
            top: curY,
            width: curW,
            height: curH,
            borderRadius: curRadius,
            overflow: 'hidden',
            backgroundColor: '#1E293B',
            border: '6px solid rgba(255,255,255,0.9)',
            boxShadow: '0 36px 90px rgba(15,23,42,0.42)',
            opacity: cardOpacity,
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              filter: `saturate(${cardSaturation.toFixed(3)})`,
            }}
          >
            <Sequence from={219 - SCENES.S02.startFrame} durationInFrames={95}>
              <SlotMedia slot="momen" uid="s02-card" />
            </Sequence>
          </div>

          <div
            style={{
              position: 'absolute',
              top: 28,
              right: 28,
              width: 76,
              height: 76,
              borderRadius: 38,
              backgroundColor: 'rgba(18,20,30,0.62)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '2px solid rgba(255,255,255,0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: interpolate(morph, [0.45, 0.9], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
              transform: `scale(${1 - closePress * 0.14})`,
            }}
          >
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <line x1="9" y1="9" x2="23" y2="23" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
              <line x1="23" y1="9" x2="9" y2="23" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
