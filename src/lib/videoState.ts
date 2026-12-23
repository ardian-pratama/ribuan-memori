import {Easing, interpolate} from 'remotion';
import {COMP_FPS, SCENES, visualPulse} from '../data/timing';
import {LENGTHS, MAIN_ROUTE} from '../data/world';
import type {SlotName} from './slots';

export interface VideoTimelineState {
  saturation: number;
  mainDrawEndLength: number;
  altDrawProgress: number;
  blueHighlight: number;
  altHighlight: number;
  warmProgress: number;
  altOpacity: number;
  trafficRedProgress: number;
  waveWarmProgress: number;
  nightLampIntensity: number;
  orbitLightOpacity: number;
  rainOpacity: number;
  cloudShadowOpacity: number;
  tunnelProgress: number;
  whiteFlash: number;
  goldenGlow: number;
  sunSweep: number;
  pinAppearOverrides: Partial<Record<SlotName, number>> | undefined;
  pinOpacities: Partial<Record<SlotName, number>> | undefined;
}

/**
 * Menghitung seluruh parameter visual global peta, rute, cuaca, cahaya, dan pin pada frame aktif.
 */
export const getVideoTimelineState = (frame: number): VideoTimelineState => {
  let saturation = 1;
  if (frame >= 250 && frame < 305) {
    saturation = interpolate(frame, [250, 305], [1, 0.15], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame >= 305 && frame < 500) {
    saturation = 0.15;
  } else if (frame >= 500 && frame < 540) {
    saturation = interpolate(frame, [500, 540], [0.15, 0.85], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame >= 950 && frame < 970) {
    saturation = interpolate(frame, [950, 970], [1, 0.35], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame >= 970 && frame < 1100) {
    saturation = 0.35;
  } else if (frame >= 1100 && frame < 1180) {
    saturation = interpolate(frame, [1100, 1180], [0.35, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  let mainDrawEndLength = MAIN_ROUTE.totalLength;
  if (frame < 12) {
    mainDrawEndLength = 0;
  } else if (frame < 150) {
    mainDrawEndLength = interpolate(frame, [12, 150], [LENGTHS.P0, LENGTHS.P1], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame < 181) {
    mainDrawEndLength = LENGTHS.P1;
  } else if (frame < 240) {
    mainDrawEndLength = interpolate(frame, [181, 240], [LENGTHS.P1, LENGTHS.P2], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame < 312) {
    mainDrawEndLength = LENGTHS.P2;
  } else if (frame < 369) {
    mainDrawEndLength = interpolate(frame, [312, 369], [LENGTHS.P2, LENGTHS.FORK], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame < 500) {
    mainDrawEndLength = LENGTHS.FORK + 420;
  } else {
    mainDrawEndLength = MAIN_ROUTE.totalLength;
  }

  const altDrawProgress = interpolate(frame, [331, 369], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  let blueHighlight = 0;
  let altHighlight = 0;
  if (frame >= 369 && frame < 462) {
    const beatIndex = Math.floor((frame / COMP_FPS - 0.41) / 0.625);
    const p = visualPulse(frame / COMP_FPS);
    if (beatIndex % 2 === 0) blueHighlight = p;
    else altHighlight = p;
  }

  const warmProgress = interpolate(frame, [500, 526], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const altOpacity = interpolate(frame, [500, 524], [1, 0.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const trafficRedProgress =
    frame < 950
      ? 0
      : frame < 1100
        ? interpolate(frame, [950, 972], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : interpolate(frame, [1100, 1130], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
  const waveWarmProgress = interpolate(frame, [1100, 1130], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const nightLampIntensity = interpolate(frame, [806, 830, 882, 932], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const orbitLightOpacity = interpolate(frame, [800, 822, 932, 950], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const rainOpacity =
    frame < 950
      ? 0
      : frame < 1100
        ? interpolate(frame, [950, 970], [0, 0.9], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : interpolate(frame, [1100, 1160], [0.9, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
  const cloudShadowOpacity =
    frame >= 250 && frame < 462
      ? interpolate(frame, [250, 300], [0, 0.85], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : frame >= 950 && frame < 1140
        ? interpolate(frame, [950, 975, 1100, 1140], [0, 0.9, 0.8, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 0;

  const tunnelProgress =
    frame >= 556 && frame < 650
      ? interpolate(frame, [556, 650], [0.25, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const whiteFlash =
    frame >= 638 && frame < 650
      ? interpolate(frame, [638, 650], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : frame >= 650 && frame <= 662
        ? interpolate(frame, [650, 662], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 0;
  const goldenGlow =
    frame >= 650 && frame < 816
      ? interpolate(frame, [650, 672, 795, 816], [0, 1, 0.9, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const sunSweep =
    frame >= 1100
      ? interpolate(frame, [1100, 1180, 1295], [0, 0.82, 0.45], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const pinAppearOverrides: Partial<Record<SlotName, number>> | undefined =
    frame >= SCENES.S09.startFrame
      ? {
          momen: 1250,
          'reff-1': 1255,
          'reff-2': 1260,
          'reff-3': 1265,
        }
      : undefined;

  const momenFadeOut = interpolate(frame, [548, 562], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const reffFadeOut = interpolate(frame, [936, 950], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const pinOpacities: Partial<Record<SlotName, number>> | undefined =
    frame >= SCENES.S09.startFrame
      ? undefined
      : {
          momen: momenFadeOut,
          'reff-1': reffFadeOut,
          'reff-2': reffFadeOut,
          'reff-3': reffFadeOut,
        };

  return {
    saturation,
    mainDrawEndLength,
    altDrawProgress,
    blueHighlight,
    altHighlight,
    warmProgress,
    altOpacity,
    trafficRedProgress,
    waveWarmProgress,
    nightLampIntensity,
    orbitLightOpacity,
    rainOpacity,
    cloudShadowOpacity,
    tunnelProgress,
    whiteFlash,
    goldenGlow,
    sunSweep,
    pinAppearOverrides,
    pinOpacities,
  };
};
