import { getStaticFiles, staticFile } from 'remotion';

export type SlotName =
  | 'foto-1'
  | 'foto-2'
  | 'foto-3'
  | 'foto-4'
  | 'momen'
  | 'reff-1'
  | 'reff-2'
  | 'reff-3';
export type SlotFile = { kind: 'image' | 'video'; src: string } | null;

export const findSlot = (slot: SlotName): SlotFile => {
  const allowVideo = !slot.startsWith('foto');
  const exts = allowVideo
    ? ['mp4', 'jpg', 'jpeg', 'png']
    : ['jpg', 'jpeg', 'png'];
  const files = getStaticFiles().map(f => f.name.replace(/\\/g, '/'));

  for (const ext of exts) {
    const target = `photo/${slot}.${ext}`;
    const name = files.find(n => n.toLowerCase() === target);
    if (name)
      return { kind: ext === 'mp4' ? 'video' : 'image', src: staticFile(name) };
  }
  return null;
};
