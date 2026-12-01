import type { LineMap } from './types';

/** Читает PNG в карту: канал R → a, G → b (рельеф), B → c (толщина для тёмной темы). */
export async function loadMap(url: string, full = false): Promise<LineMap> {
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  const n = c.width * c.height;
  const a = new Float32Array(n);
  const b = full ? new Float32Array(n) : undefined;
  const dark = full ? new Float32Array(n) : undefined;
  for (let i = 0; i < n; i++) {
    a[i] = d[i * 4] / 255;
    // G хранит рельеф, нормированный на 0.8
    if (b) b[i] = (d[i * 4 + 1] / 255) * 0.8;
    if (dark) dark[i] = d[i * 4 + 2] / 255;
  }
  return { width: c.width, height: c.height, a, b, c: dark };
}

/** Каркасы трёх страниц: визы, курсы, клининг. Рисуются кодом и становятся толщиной линий. */
export function wireMap(): LineMap {
  const W = 360;
  const H = 120;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  const box = (x: number, y: number, w: number, h: number, v: number) => {
    const k = Math.round(v * 255);
    g.fillStyle = `rgb(${k},${k},${k})`;
    g.fillRect(x, y, w, h);
  };
  const page = (x: number) => {
    const w = 112;
    box(x, 0, w, H, 0.1);
    box(x + 6, 5, 18, 3, 0.75);
    box(x + 62, 5, 10, 3, 0.45);
    box(x + 76, 5, 10, 3, 0.45);
    box(x + 90, 4, 16, 5, 0.9);
    return { x, w };
  };
  // 1 — табло направлений
  let p = page(2);
  box(p.x + 6, 18, 58, 6, 0.95);
  box(p.x + 6, 27, 44, 6, 0.95);
  box(p.x + 6, 38, 36, 2, 0.4);
  for (let i = 0; i < 6; i++) {
    box(p.x + 6, 50 + i * 11, 100, 7, 0.28);
    box(p.x + 10, 52 + i * 11, 26 + ((i * 7) % 14), 3, 0.85);
    box(p.x + 58, 52 + i * 11, 14, 3, 0.6);
    box(p.x + 86, 52 + i * 11, 16, 3, 0.95);
  }
  // 2 — учебный центр
  p = page(124);
  box(p.x + 6, 18, 46, 6, 0.95);
  box(p.x + 6, 27, 38, 6, 0.95);
  box(p.x + 6, 42, 24, 7, 0.9);
  g.fillStyle = 'rgb(200,200,200)';
  g.beginPath();
  g.arc(p.x + 82, 34, 18, 0, Math.PI * 2);
  g.fill();
  for (let i = 0; i < 3; i++) {
    box(p.x + 6 + i * 34, 62, 30, 24, 0.5);
    box(p.x + 9 + i * 34, 90, 22, 3, 0.75);
    box(p.x + 9 + i * 34, 96, 16, 2, 0.4);
  }
  box(p.x + 6, 106, 100, 10, 0.8);
  // 3 — клининг
  p = page(246);
  box(p.x, 14, p.w, 46, 0.42);
  box(p.x + 8, 22, 52, 6, 1);
  box(p.x + 8, 31, 40, 6, 1);
  box(p.x + 70, 20, 36, 34, 0.12);
  box(p.x + 74, 25, 28, 4, 0.7);
  box(p.x + 74, 33, 28, 4, 0.5);
  box(p.x + 74, 45, 28, 5, 1);
  for (let i = 0; i < 4; i++) {
    box(p.x + 6, 68 + i * 12, 22, 8, 0.7);
    box(p.x + 34, 69 + i * 12, 46 + ((i * 11) % 22), 2, 0.5);
    box(p.x + 34, 73 + i * 12, 34, 2, 0.35);
  }
  const d = g.getImageData(0, 0, W, H).data;
  const a = new Float32Array(W * H);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4] / 255;
  return { width: W, height: H, a };
}
