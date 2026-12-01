import type { RGB } from './types';

export function parseColor(v: string, fallback: RGB): RGB {
  const s = v.trim();
  const m = /^#([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(s);
  if (m) {
    const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const n = /rgba?\(([^)]+)\)/.exec(s);
  if (n) {
    const p = n[1].split(/[\s,/]+/).map(Number);
    return [p[0], p[1], p[2]];
  }
  return fallback;
}
