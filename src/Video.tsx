import React, { useCallback, useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame
} from 'remotion';
import { DURATION_SEC, LRC_OFFSET, SCENES } from './data/timing';
import { getMarkerState } from './data/marker';
import { getThemeAtFrame } from './design/tokens';
import { getCamera } from './lib/project';
import { parseLrc, type Line } from './lib/parseLrc';
import { getVideoTimelineState } from './lib/videoState';
import { MapCanvas } from './components/MapCanvas';
import { Route } from './components/Route';
import { Markers } from './components/Markers';
import { SlotMedia } from './components/SlotMedia';
import { IosChrome } from './components/IosChrome';
import { computeChromeProps } from './components/chromeState';
import { LyricLayer } from './components/LyricLayer';
import { WeatherFx } from './fx/Weather';
import { LightFx } from './fx/Light';
import { SceneS01 } from './scenes/S01';
import { SceneS02 } from './scenes/S02';
import { SceneS03 } from './scenes/S03';
import { SceneS04 } from './scenes/S04';
import { SceneS05 } from './scenes/S05';
import { SceneS06 } from './scenes/S06';
import { SceneS07 } from './scenes/S07';
import { SceneS08 } from './scenes/S08';
import { SceneS09 } from './scenes/S09';

/**
 * Komposisi global Remotion v4: MapCanvas -> Route & Markers -> Weather ->
 * Sequence S01-S09 -> Light -> IosChrome -> LyricLayer -> Audio (fade akhir).
 */
export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const [lines, setLines] = useState<Line[]>([]);
  const [handle] = useState(() => delayRender('Memuat lyrics.lrc'));

  const loadLyrics = useCallback(async () => {
    try {
      const res = await fetch(staticFile('audio/ribuan-memori.lrc'));
      if (!res.ok) {
        setLines([]);
        return;
      }
      const raw = await res.text();
      setLines(raw.trim() ? parseLrc(raw, LRC_OFFSET, DURATION_SEC) : []);
    } catch {
      setLines([]);
    } finally {
      continueRender(handle);
    }
  }, [handle]);

  useEffect(() => {
    void loadLyrics();
  }, [loadLyrics]);

  const cam = getCamera(frame);
  const marker = getMarkerState(frame);
  const theme = getThemeAtFrame(frame);
  const state = getVideoTimelineState(frame);
  const chromeProps = computeChromeProps(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.land, overflow: 'hidden' }}>
      <MapCanvas
        cam={cam}
        theme={theme}
        frame={frame}
        saturation={state.saturation}
        nightLampIntensity={state.nightLampIntensity}
      >
        <Route
          cam={cam}
          frame={frame}
          markerLength={marker.length}
          mainDrawEndLength={state.mainDrawEndLength}
          altDrawProgress={state.altDrawProgress}
          altHighlight={state.altHighlight}
          blueHighlight={state.blueHighlight}
          warmProgress={state.warmProgress}
          altOpacity={state.altOpacity}
          trafficRedProgress={state.trafficRedProgress}
          waveWarmProgress={state.waveWarmProgress}
        />
        <Markers
          cam={cam}
          frame={frame}
          marker={marker}
          pinAppearOverrides={state.pinAppearOverrides}
          pinOpacities={state.pinOpacities}
          orbitLightOpacity={state.orbitLightOpacity}
          renderPinContent={slot => (
            <SlotMedia
              slot={slot}
              freezeVideoAtZero
              uid={`pin-${slot}`}
            />
          )}
        />
      </MapCanvas>

      <WeatherFx
        frame={frame}
        rainOpacity={state.rainOpacity}
        cloudShadowOpacity={state.cloudShadowOpacity}
      />

      <Sequence
        from={SCENES.S01.startFrame}
        durationInFrames={SCENES.S01.durationInFrames}
        name='S01'
      >
        <SceneS01 />
      </Sequence>
      <Sequence
        from={SCENES.S02.startFrame}
        durationInFrames={SCENES.S02.durationInFrames}
        name='S02'
      >
        <SceneS02 />
      </Sequence>
      <Sequence
        from={SCENES.S03.startFrame}
        durationInFrames={SCENES.S03.durationInFrames}
        name='S03'
      >
        <SceneS03 />
      </Sequence>
      <Sequence
        from={SCENES.S04.startFrame}
        durationInFrames={SCENES.S04.durationInFrames}
        name='S04'
      >
        <SceneS04 />
      </Sequence>
      <Sequence
        from={SCENES.S05.startFrame}
        durationInFrames={SCENES.S05.durationInFrames}
        name='S05'
      >
        <SceneS05 />
      </Sequence>
      <Sequence
        from={SCENES.S06.startFrame}
        durationInFrames={SCENES.S06.durationInFrames}
        name='S06'
      >
        <SceneS06 />
      </Sequence>
      <Sequence
        from={SCENES.S07.startFrame}
        durationInFrames={SCENES.S07.durationInFrames}
        name='S07'
      >
        <SceneS07 />
      </Sequence>
      <Sequence
        from={SCENES.S08.startFrame}
        durationInFrames={SCENES.S08.durationInFrames}
        name='S08'
      >
        <SceneS08 />
      </Sequence>
      <Sequence
        from={SCENES.S09.startFrame}
        durationInFrames={SCENES.S09.durationInFrames}
        name='S09'
      >
        <SceneS09 />
      </Sequence>

      <LightFx
        frame={frame}
        tunnelProgress={state.tunnelProgress}
        whiteFlash={state.whiteFlash}
        goldenGlow={state.goldenGlow}
        sunSweep={state.sunSweep}
      />

      <IosChrome {...chromeProps} />

      <LyricLayer lines={lines} />

      <Audio
        src={staticFile('audio/ribuan-memori.mp3')}
        volume={f =>
          interpolate(f, [1287, 1301], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp'
          })
        }
      />
    </AbsoluteFill>
  );
};
