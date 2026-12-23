import { Easing, interpolate } from 'remotion';
import { COMP_FPS, beatF } from './timing';
import { LENGTHS, MAIN_ROUTE, pointAtLength } from './world';

export interface MarkerState {
  x: number;
  y: number;
  length: number;
  headingRad: number;
  swayX: number;
}

/**
 * Menghitung posisi penanda utama di sepanjang rute pada frame tertentu.
 * Termasuk ayunan +-14 px di FORK (S03) dan gerak tersendat 6 frame/ketukan di S07.
 */
export const getMarkerState = (frame: number): MarkerState => {
  // FIX: Tambahkan tipe number agar tidak dianggap sebagai literal type 0.
  let len: number = LENGTHS.P0;
  let swayX = 0;

  if (frame <= 13) {
    len = LENGTHS.P0;
  } else if (frame <= 181) {
    len = interpolate(frame, [13, 181], [LENGTHS.P0, LENGTHS.P1], {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    });
  } else if (frame <= 240) {
    len = interpolate(frame, [181, 240], [LENGTHS.P1, LENGTHS.P2], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    });
  } else if (frame <= 312) {
    len = LENGTHS.P2;
  } else if (frame <= 369) {
    len = interpolate(frame, [312, 369], [LENGTHS.P2, LENGTHS.FORK], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    });
  } else if (frame <= 500) {
    len = LENGTHS.FORK;

    if (frame <= 462) {
      const env = interpolate(frame, [369, 381, 452, 462], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp'
      });

      const t = frame / COMP_FPS;
      swayX = Math.sin(((t - 0.41) / 0.625) * Math.PI) * 14 * env;
    }
  } else if (frame <= 650) {
    len = interpolate(frame, [500, 650], [LENGTHS.FORK, LENGTHS.P4], {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    });
  } else if (frame <= 800) {
    len = interpolate(frame, [650, 800], [LENGTHS.P4, LENGTHS.P5], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    });
  } else if (frame <= 950) {
    len = interpolate(frame, [800, 950], [LENGTHS.P5, LENGTHS.P6], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    });
  } else if (frame <= 1100) {
    const beatFrames: number[] = [];

    for (let n = 45; n <= 62; n += 1) {
      const bf = beatF(n);

      if (bf >= 950 && bf < 1100) {
        beatFrames.push(bf);
      }
    }

    const moveDur = 6;
    const totalActive = beatFrames.length * moveDur;

    let moved = 0;

    for (let i = 0; i < beatFrames.length; i += 1) {
      const bf = beatFrames[i];

      if (frame >= bf + moveDur) {
        moved += moveDur;
      } else if (frame > bf) {
        const local = (frame - bf) / moveDur;
        moved += Easing.out(Easing.quad)(local) * moveDur;
      }
    }

    const frac = totalActive > 0 ? Math.min(1, moved / totalActive) : 1;

    len = LENGTHS.P6 + frac * (LENGTHS.P7 - LENGTHS.P6);
  } else if (frame <= 1250) {
    len = interpolate(frame, [1100, 1250], [LENGTHS.P7, LENGTHS.P8], {
      easing: Easing.inOut(Easing.sin),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    });
  } else {
    len = interpolate(frame, [1250, 1301], [LENGTHS.P8, LENGTHS.P9], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp'
    });
  }

  const p = pointAtLength(MAIN_ROUTE, len);

  const pAhead = pointAtLength(
    MAIN_ROUTE,
    Math.min(MAIN_ROUTE.totalLength, len + 24)
  );

  const pBehind = pointAtLength(MAIN_ROUTE, Math.max(0, len - 24));

  const headingRad = Math.atan2(pAhead.y - pBehind.y, pAhead.x - pBehind.x);

  return {
    x: p.x,
    y: p.y,
    length: len,
    headingRad,
    swayX
  };
};
