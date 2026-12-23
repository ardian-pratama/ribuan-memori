import React from 'react';
import { COLORS, FONT_FAMILY } from '../design/tokens';
import { IosBottomSheet } from './IosBottomSheet';
import { glassSurface, type IosChromeProps } from './chromeTypes';

/**
 * Antarmuka Peta iOS (status bar, banner navigasi/lalu lintas, kompas/lokasi, dan lembar bawah).
 */
export const IosChrome: React.FC<IosChromeProps> = ({
  timeText,
  darkSurface = false,
  banner,
  bottomSheet
}) => {
  const statusInk = darkSurface ? '#FFFFFF' : COLORS.uiText;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: FONT_FAMILY
      }}
    >
      {/* Status Bar (y 0-140) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 140,
          padding: '0 72px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: statusInk
        }}
      >
        <div
          style={{ fontSize: 48, fontWeight: 700, letterSpacing: '-0.02em' }}
        >
          {timeText}
        </div>

        <div
          style={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 300,
            height: 82,
            borderRadius: 42,
            backgroundColor: '#0A0A0D'
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <svg
            width='54'
            height='36'
            viewBox='0 0 54 36'
          >
            <rect
              x='2'
              y='22'
              width='8'
              height='12'
              rx='3'
              fill={statusInk}
            />
            <rect
              x='16'
              y='16'
              width='8'
              height='18'
              rx='3'
              fill={statusInk}
            />
            <rect
              x='30'
              y='9'
              width='8'
              height='25'
              rx='3'
              fill={statusInk}
            />
            <rect
              x='44'
              y='2'
              width='8'
              height='32'
              rx='3'
              fill={statusInk}
            />
          </svg>
          <svg
            width='46'
            height='36'
            viewBox='0 0 46 36'
            fill='none'
          >
            <path
              d='M4 12 C16 0, 30 0, 42 12'
              stroke={statusInk}
              strokeWidth='4.5'
              strokeLinecap='round'
            />
            <path
              d='M11 20 C18 13, 28 13, 35 20'
              stroke={statusInk}
              strokeWidth='4.5'
              strokeLinecap='round'
            />
            <circle
              cx='23'
              cy='29'
              r='4'
              fill={statusInk}
            />
          </svg>
          <svg
            width='74'
            height='36'
            viewBox='0 0 74 36'
          >
            <rect
              x='2'
              y='4'
              width='60'
              height='28'
              rx='9'
              fill='none'
              stroke={statusInk}
              strokeWidth='4'
            />
            <rect
              x='8'
              y='10'
              width='46'
              height='16'
              rx='5'
              fill={statusInk}
            />
            <rect
              x='65'
              y='12'
              width='6'
              height='12'
              rx='3'
              fill={statusInk}
              opacity='0.7'
            />
          </svg>
        </div>
      </div>

      {/* Banner Navigasi / Lalu Lintas (y 170-320, x 60-940) */}
      {banner.mode !== 'none' && (
        <div
          style={{
            position: 'absolute',
            left: 36,
            right: 36,
            width: 'auto',
            top: 170,
            height: 150,
            borderRadius: 44,
            transform: `translateY(${(1 - banner.slideProgress) * -220}px)`,
            opacity: banner.slideProgress,
            display: 'flex',
            alignItems: 'center',
            padding: '0 40px',
            gap: 32,
            ...(banner.mode === 'traffic-heavy'
              ? {
                  backgroundColor: 'rgba(255, 69, 58, 0.88)',
                  backdropFilter: 'blur(30px)',
                  WebkitBackdropFilter: 'blur(30px)',
                  color: '#FFFFFF',
                  boxShadow: '0 22px 54px rgba(255, 69, 58, 0.34)'
                }
              : banner.mode === 'traffic-clear'
                ? {
                    backgroundColor: 'rgba(48, 209, 88, 0.86)',
                    backdropFilter: 'blur(30px)',
                    WebkitBackdropFilter: 'blur(30px)',
                    color: '#FFFFFF',
                    boxShadow: '0 22px 54px rgba(48, 209, 88, 0.28)'
                  }
                : {
                    backgroundColor: 'rgba(20, 26, 36, 0.82)',
                    backdropFilter: 'blur(30px)',
                    WebkitBackdropFilter: 'blur(30px)',
                    color: '#FFFFFF',
                    border: '2px solid rgba(255,255,255,0.16)',
                    boxShadow: '0 24px 56px rgba(0,0,0,0.34)'
                  })
          }}
        >
          {banner.mode === 'nav' && (
            <>
              <div
                style={{
                  width: 88,
                  height: 88,
                  borderRadius: 26,
                  backgroundColor: 'rgba(255,255,255,0.14)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <svg
                  width='56'
                  height='56'
                  viewBox='0 0 56 56'
                  fill='none'
                >
                  {banner.arrow === 'left' ? (
                    <path
                      d='M36 46 V24 C36 18 32 14 26 14 H14 M22 6 L12 14 L22 22'
                      stroke='#FFFFFF'
                      strokeWidth='6'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    />
                  ) : (
                    <path
                      d='M28 48 V10 M16 22 L28 10 L40 22'
                      stroke='#FFFFFF'
                      strokeWidth='6'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    />
                  )}
                </svg>
              </div>
              <div
                style={{
                  fontSize: 54,
                  fontWeight: 700,
                  letterSpacing: '-0.02em'
                }}
              >
                {banner.distanceText}
              </div>
            </>
          )}

          {banner.mode === 'traffic-heavy' && (
            <>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 36,
                  backgroundColor: 'rgba(255,255,255,0.22)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <svg
                  width='40'
                  height='40'
                  viewBox='0 0 40 40'
                  fill='none'
                >
                  <path
                    d='M20 7 L35 33 H5 Z'
                    stroke='#FFFFFF'
                    strokeWidth='4'
                    strokeLinejoin='round'
                  />
                  <line
                    x1='20'
                    y1='16'
                    x2='20'
                    y2='24'
                    stroke='#FFFFFF'
                    strokeWidth='4'
                    strokeLinecap='round'
                  />
                  <circle
                    cx='20'
                    cy='29'
                    r='2.2'
                    fill='#FFFFFF'
                  />
                </svg>
              </div>
              <div style={{ fontSize: 48, fontWeight: 700 }}>
                Lalu lintas padat
              </div>
            </>
          )}

          {banner.mode === 'traffic-clear' && (
            <>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 36,
                  backgroundColor: 'rgba(255,255,255,0.22)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <svg
                  width='40'
                  height='40'
                  viewBox='0 0 40 40'
                  fill='none'
                >
                  <path
                    d='M9 21 L17 29 L31 12'
                    stroke='#FFFFFF'
                    strokeWidth='5'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                </svg>
              </div>
              <div style={{ fontSize: 48, fontWeight: 700 }}>
                Lalu lintas lancar
              </div>
            </>
          )}
        </div>
      )}

      {/* Tombol Kompas & Lokasi (S01) */}
      {bottomSheet.mode === 'search' && bottomSheet.showButtons && (
        <div
          style={{
            position: 'absolute',
            right: 60,
            bottom: 320,
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
            opacity: bottomSheet.slideProgress
          }}
        >
          <div
            style={{
              ...glassSurface(darkSurface),
              width: 112,
              height: 112,
              borderRadius: 56,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <svg
              width='52'
              height='52'
              viewBox='0 0 52 52'
            >
              <circle
                cx='26'
                cy='26'
                r='21'
                fill='none'
                stroke={statusInk}
                strokeWidth='3.5'
                opacity='0.55'
              />
              <polygon
                points='26,8 33,26 26,23 19,26'
                fill={COLORS.traffic}
              />
              <polygon
                points='26,44 33,26 26,29 19,26'
                fill={statusInk}
                opacity='0.7'
              />
            </svg>
          </div>
          <div
            style={{
              ...glassSurface(darkSurface),
              width: 112,
              height: 112,
              borderRadius: 56,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <svg
              width='46'
              height='46'
              viewBox='0 0 46 46'
            >
              <polygon
                points='40,6 22,40 19,24 6,21'
                fill={COLORS.route}
              />
            </svg>
          </div>
        </div>
      )}

      <IosBottomSheet
        bottomSheet={bottomSheet}
        darkSurface={darkSurface}
        statusInk={statusInk}
      />
    </div>
  );
};
