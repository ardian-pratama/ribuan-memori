import React from 'react';
import {COLORS} from '../design/tokens';
import {glassSurface, type BottomSheetConfig} from './chromeTypes';

export interface IosBottomSheetProps {
  bottomSheet: BottomSheetConfig;
  darkSurface: boolean;
  statusInk: string;
}

/**
 * Panel bawah kaca tembus pandang iOS (y 1560-1920) dengan teks sesuai CONTENT.md.
 */
export const IosBottomSheet: React.FC<IosBottomSheetProps> = ({
  bottomSheet,
  darkSurface,
  statusInk,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: 36,
        right: 36,
        bottom: 36,
        borderRadius: 68,
        transform: `translateY(${(1 - bottomSheet.slideProgress) * 380}px)`,
        opacity: bottomSheet.slideProgress,
        padding: '28px 44px 48px',
        ...glassSurface(darkSurface),
      }}
    >
      <div
        style={{
          width: 108,
          height: 12,
          borderRadius: 6,
          backgroundColor: darkSurface ? 'rgba(255,255,255,0.28)' : 'rgba(28,28,30,0.22)',
          margin: '0 auto 30px',
        }}
      />

      {bottomSheet.mode === 'search' && (
        <div
          style={{
            height: 124,
            borderRadius: 62,
            backgroundColor: darkSurface ? 'rgba(255,255,255,0.14)' : 'rgba(118,118,128,0.16)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 40px',
            gap: 26,
          }}
        >
          <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
            <circle cx="20" cy="20" r="13" stroke={statusInk} strokeWidth="5" opacity="0.58" />
            <line
              x1="30"
              y1="30"
              x2="40"
              y2="40"
              stroke={statusInk}
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.58"
            />
          </svg>
          <div style={{fontSize: 44, fontWeight: 500, opacity: 0.62}}>Cari di Peta</div>
        </div>
      )}

      {bottomSheet.mode === 'route-picker' && (
        <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
          <div style={{fontSize: 48, fontWeight: 700}}>Rute</div>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20}}>
            <div style={{display: 'flex', flexDirection: 'column', gap: 14, flex: 1}}>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    backgroundColor: COLORS.route,
                    display: 'inline-block',
                  }}
                />
                <span style={{fontSize: 44, fontWeight: 700}}>14 menit</span>
                <span style={{fontSize: 42, opacity: 0.62}}>5,2 km</span>
              </div>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    backgroundColor: COLORS.routeAlt,
                    display: 'inline-block',
                  }}
                />
                <span style={{fontSize: 42, fontWeight: 600, opacity: 0.72}}>18 menit</span>
                <span style={{fontSize: 42, opacity: 0.52}}>6,4 km</span>
              </div>
            </div>
            <div
              style={{
                height: 120,
                padding: '0 54px',
                borderRadius: 60,
                backgroundColor: bottomSheet.pressProgress > 0.5 ? COLORS.routeWarm : '#30D158',
                color: '#FFFFFF',
                fontSize: 46,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${1 - bottomSheet.pressProgress * 0.08})`,
              }}
            >
              Mulai
            </div>
          </div>
        </div>
      )}

      {bottomSheet.mode === 'nav' && (
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 56}}>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{fontSize: 52, fontWeight: 700}}>{bottomSheet.etaText}</div>
              <div style={{fontSize: 42, opacity: 0.62}}>tiba</div>
            </div>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{fontSize: 52, fontWeight: 700}}>{bottomSheet.minutesText}</div>
              <div style={{fontSize: 42, opacity: 0.62}}>menit</div>
            </div>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{fontSize: 52, fontWeight: 700}}>{bottomSheet.kmText}</div>
              <div style={{fontSize: 42, opacity: 0.62}}>km</div>
            </div>
          </div>
          <div
            style={{
              height: 112,
              padding: '0 46px',
              borderRadius: 56,
              backgroundColor: COLORS.traffic,
              color: '#FFFFFF',
              fontSize: 44,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            Akhiri
          </div>
        </div>
      )}

      {bottomSheet.mode === 'done' && (
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div style={{fontSize: 50, fontWeight: 700}}>Selesai</div>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 48,
              backgroundColor: COLORS.route,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
              <path
                d="M11 24 L20 33 L35 14"
                stroke="#FFFFFF"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};
