import React from 'react';
import {spring} from 'remotion';
import {COMP_FPS, visualPulse} from '../data/timing';
import type {MarkerState} from '../data/marker';
import {PINS, type PinDef} from '../data/world';
import {COLORS, PIN_FALLBACK_COLORS} from '../design/tokens';
import {project, type Cam} from '../lib/project';
import type {SlotName} from '../lib/slots';

export interface MemoryPinProps {
  pin: PinDef;
  cam: Cam;
  frame: number;
  appearFrameOverride?: number;
  opacityMultiplier?: number;
  renderContent?: (slot: SlotName) => React.ReactNode;
}

export const MemoryPin: React.FC<MemoryPinProps> = ({
  pin,
  cam,
  frame,
  appearFrameOverride,
  opacityMultiplier = 1,
  renderContent,
}) => {
  const startF = appearFrameOverride ?? pin.appearFrame;
  if (frame < startF || opacityMultiplier <= 0.005) return null;

  const pop = spring({
    frame: frame - startF,
    fps: COMP_FPS,
    config: {damping: 12, stiffness: 140},
  });
  const beat = visualPulse(frame / COMP_FPS);
  const scale = pop * (1 + beat * 0.08);
  const opacity = Math.min(1, (frame - startF) / 6) * opacityMultiplier;

  const pt = project(pin.x, pin.y, cam);
  const isMini = pin.slot.startsWith('foto');
  const diam = isMini ? 150 : 124;
  const r = diam / 2;
  const cy = -r - 22;
  const clipId = `rm-pin-clip-${pin.slot}`;
  const gradId = `rm-pin-grad-${pin.slot}`;
  const [cTop, cBottom] = PIN_FALLBACK_COLORS[pin.slot];

  return (
    <g
      transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) scale(${scale.toFixed(4)})`}
      opacity={opacity}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx={0} cy={cy} r={r - 7} />
        </clipPath>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={cTop} />
          <stop offset="100%" stopColor={cBottom} />
        </linearGradient>
      </defs>

      <circle cx={0} cy={0} r={9} fill="#FFFFFF" opacity={0.95} />
      <circle cx={0} cy={0} r={5} fill={COLORS.route} />

      <g filter="url(#rm-soft-shadow)">
        <path d={`M -16,${cy + r - 12} L 16,${cy + r - 12} L 0,${-4} Z`} fill="#FFFFFF" />
        <circle cx={0} cy={cy} r={r} fill="#FFFFFF" />
      </g>

      <g clipPath={`url(#${clipId})`}>
        <rect x={-r} y={cy - r} width={diam} height={diam} fill={`url(#${gradId})`} />
        {renderContent ? (
          <foreignObject x={-(r - 7)} y={cy - (r - 7)} width={diam - 14} height={diam - 14}>
            <div style={{width: '100%', height: '100%', overflow: 'hidden', borderRadius: '50%'}}>
              {renderContent(pin.slot)}
            </div>
          </foreignObject>
        ) : null}
      </g>
    </g>
  );
};

export interface PlayerMarkerProps {
  cam: Cam;
  frame: number;
  marker: MarkerState;
  orbitLightOpacity: number;
}

export const PlayerMarker: React.FC<PlayerMarkerProps> = ({
  cam,
  frame,
  marker,
  orbitLightOpacity,
}) => {
  const pt = project(marker.x, marker.y, cam);
  const mx = pt.x + marker.swayX;
  const my = pt.y;
  const beat = visualPulse(frame / COMP_FPS);
  const haloR = 46 + beat * 24;

  const orbitAngle = frame * 0.06;
  const ox = mx + Math.cos(orbitAngle) * 90;
  const oy = my + Math.sin(orbitAngle) * 90;

  return (
    <g>
      <defs>
        <radialGradient id="rm-marker-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={COLORS.route} stopOpacity={0.38} />
          <stop offset="100%" stopColor={COLORS.route} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="rm-orbit-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF4CC" stopOpacity={1} />
          <stop offset="40%" stopColor={COLORS.accent} stopOpacity={0.75} />
          <stop offset="100%" stopColor={COLORS.accent} stopOpacity={0} />
        </radialGradient>
      </defs>

      <circle cx={mx} cy={my} r={haloR} fill="url(#rm-marker-halo)" />

      <circle
        cx={mx}
        cy={my}
        r={27}
        fill={COLORS.route}
        stroke="#FFFFFF"
        strokeWidth={8}
        filter="url(#rm-soft-shadow)"
      />

      {orbitLightOpacity > 0.01 && (
        <g opacity={orbitLightOpacity}>
          <circle cx={ox} cy={oy} r={38} fill="url(#rm-orbit-glow)" />
          <circle cx={ox} cy={oy} r={9} fill="#FFF9E6" />
        </g>
      )}
    </g>
  );
};

export interface MarkersProps {
  cam: Cam;
  frame: number;
  marker: MarkerState;
  pinAppearOverrides?: Partial<Record<SlotName, number>>;
  pinOpacities?: Partial<Record<SlotName, number>>;
  orbitLightOpacity?: number;
  renderPinContent?: (slot: SlotName) => React.ReactNode;
}

export const Markers: React.FC<MarkersProps> = ({
  cam,
  frame,
  marker,
  pinAppearOverrides,
  pinOpacities,
  orbitLightOpacity = 0,
  renderPinContent,
}) => (
  <g>
    {PINS.map((pin) => (
      <MemoryPin
        key={pin.slot}
        pin={pin}
        cam={cam}
        frame={frame}
        appearFrameOverride={pinAppearOverrides?.[pin.slot]}
        opacityMultiplier={pinOpacities?.[pin.slot] ?? 1}
        renderContent={renderPinContent}
      />
    ))}
    <PlayerMarker
      cam={cam}
      frame={frame}
      marker={marker}
      orbitLightOpacity={orbitLightOpacity}
    />
  </g>
);
