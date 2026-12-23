export type Word = {t: number; w: string};
export type Line = {start: number; end: number; words: Word[]};
const TIME = /\[(\d+):(\d+(?:\.\d+)?)\]/g;
const WORD = /<(\d+):(\d+(?:\.\d+)?)>\s*([^<]*)/g;

export const parseLrc = (raw: string, lrcOffset: number, total: number): Line[] => {
  const tag = raw.match(/\[offset:\s*([+-]?\d+)\]/i);
  // Tag [offset] dalam milidetik; nilai positif berarti lirik tampil lebih awal.
  const shift = lrcOffset + (tag ? Number(tag[1]) / 1000 : 0);
  const rows: {start: number; body: string}[] = [];
  for (const row of raw.split(/\r?\n/)) {
    const times = [...row.matchAll(TIME)];
    const body = row.replace(TIME, '').trim();
    for (const m of times) rows.push({start: Number(m[1]) * 60 + Number(m[2]) - shift, body});
  }
  rows.sort((a, b) => a.start - b.start);
  const lines: Line[] = [];
  rows.forEach((r, i) => {
    if (!r.body) return;
    const end = i + 1 < rows.length ? rows[i + 1].start : total;
    const stamped = [...r.body.matchAll(WORD)];
    let words: Word[];
    if (stamped.length) {
      words = stamped.map((m) => ({t: Number(m[1]) * 60 + Number(m[2]) - shift, w: m[3].trim()})).filter((x) => x.w);
    } else {
      const parts = r.body.split(/\s+/);
      const step = ((end - r.start) * 0.8) / parts.length;
      words = parts.map((w, k) => ({t: r.start + k * step, w}));
    }
    lines.push({start: r.start, end, words});
  });
  return lines;
};
