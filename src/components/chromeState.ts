import {Easing, interpolate, spring} from 'remotion';
import {COMP_FPS, SCENES} from '../data/timing';
import {formatClockFromMinutes, interpolateS06Clock} from '../lib/anim';
import type {IosChromeProps} from './chromeTypes';

/**
 * Menghitung teks jam, banner navigasi/lalu lintas, dan panel bawah iOS per frame.
 */
export const computeChromeProps = (frame: number): IosChromeProps => {
  if (frame < SCENES.S02.startFrame) {
    return {
      timeText: '15.30',
      darkSurface: false,
      banner: {mode: 'none'},
      bottomSheet: {
        mode: 'search',
        showButtons: true,
        slideProgress: spring({frame, fps: COMP_FPS, config: {damping: 200}}),
      },
    };
  }
  if (frame < SCENES.S03.startFrame) {
    return {
      timeText: '16.10',
      darkSurface: false,
      banner: {mode: 'none'},
      bottomSheet: {
        mode: 'search',
        showButtons: false,
        slideProgress: 1,
      },
    };
  }
  if (frame < SCENES.S04.startFrame) {
    return {
      timeText: '16.40',
      darkSurface: false,
      banner: {mode: 'none'},
      bottomSheet: {
        mode: 'route-picker',
        pressProgress: 0,
        slideProgress: spring({frame: frame - 312, fps: COMP_FPS, config: {damping: 200}}),
      },
    };
  }
  if (frame < SCENES.S05.startFrame) {
    const pressProgress = interpolate(frame, [498, 502, 514], [0, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const isNavBar = frame >= 518;
    return {
      timeText: '17.05',
      darkSurface: frame >= 548,
      banner: {
        mode: 'nav',
        arrow: frame < 500 ? 'left' : 'straight',
        distanceText: '300 m',
        slideProgress: interpolate(frame, [462, 480], [0, 1], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      },
      bottomSheet: isNavBar
        ? {
            mode: 'nav',
            etaText: '17.19',
            minutesText: '14',
            kmText: '5,2',
            slideProgress: 1,
          }
        : {
            mode: 'route-picker',
            pressProgress,
            slideProgress: 1,
          },
    };
  }
  if (frame < SCENES.S06.startFrame) {
    return {
      timeText: '17.30',
      darkSurface: false,
      banner: {
        mode: 'nav',
        arrow: 'straight',
        distanceText: '300 m',
        slideProgress: interpolate(frame, [650, 664], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      },
      bottomSheet: {
        mode: 'nav',
        etaText: '17.40',
        minutesText: '10',
        kmText: '3,8',
        slideProgress: 1,
      },
    };
  }
  if (frame < SCENES.S07.startFrame) {
    const clockProg = interpolate(frame, [800, 950], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const currentMin = 19 * 60 + clockProg * 620;
    return {
      timeText: interpolateS06Clock(clockProg),
      darkSurface: frame >= 816 && frame <= 922,
      banner: {
        mode: 'nav',
        arrow: 'straight',
        distanceText: '200 m',
        slideProgress: interpolate(frame, [800, 822], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      },
      bottomSheet: {
        mode: 'nav',
        etaText: formatClockFromMinutes(currentMin + 7),
        minutesText: '7',
        kmText: '2,6',
        slideProgress: 1,
      },
    };
  }
  if (frame < SCENES.S08.startFrame) {
    return {
      timeText: '05.50',
      darkSurface: true,
      banner: {mode: 'traffic-heavy', slideProgress: 1},
      bottomSheet: {
        mode: 'nav',
        etaText: '05.59',
        minutesText: '9',
        kmText: '2,1',
        slideProgress: 1,
      },
    };
  }
  if (frame < SCENES.S09.startFrame) {
    return {
      timeText: '06.30',
      darkSurface: frame < 1140,
      banner: {mode: 'traffic-clear', slideProgress: 1},
      bottomSheet: {
        mode: 'nav',
        etaText: '06.33',
        minutesText: '3',
        kmText: '0,9',
        slideProgress: 1,
      },
    };
  }
  return {
    timeText: '07.00',
    darkSurface: false,
    banner: {mode: 'none'},
    bottomSheet: {
      mode: 'done',
      slideProgress: spring({frame: frame - 1250, fps: COMP_FPS, config: {damping: 200}}),
    },
  };
};
