import React from 'react';
import {Freeze, Img, OffthreadVideo} from 'remotion';
import {findSlot, type SlotName} from '../lib/slots';
import {Silhouette} from './Silhouette';

export interface SlotMediaProps {
  slot: SlotName;
  style?: React.CSSProperties;
  freezeVideoAtZero?: boolean;
  uid?: string;
}

/**
 * Menampilkan media slot dari folder public/ melalui findSlot(),
 * atau otomatis beralih ke ilustrasi siluet jika slot kosong.
 */
export const SlotMedia: React.FC<SlotMediaProps> = ({
  slot,
  style,
  freezeVideoAtZero = false,
  uid = 'main',
}) => {
  const file = findSlot(slot);
  if (!file) {
    return (
      <div style={{width: '100%', height: '100%', ...style}}>
        <Silhouette slot={slot} uid={uid} />
      </div>
    );
  }
  if (file.kind === 'video') {
    const vid = (
      <OffthreadVideo
        src={file.src}
        muted
        style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...style}}
      />
    );
    return freezeVideoAtZero ? <Freeze frame={0}>{vid}</Freeze> : vid;
  }
  return (
    <Img
      src={file.src}
      style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...style}}
    />
  );
};
