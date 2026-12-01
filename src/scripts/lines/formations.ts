import type { Buffers, Env, FigureName, Formation, LineMap, Rect, RGB, Tint } from './types';

const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Билинейная выборка из карты. u по ширине, v по высоте, обе 0…1. */
function sample(map: LineMap, ch: Float32Array, u: number, v: number): number {
  const fx = clamp(u) * (map.width - 1);
  const fy = clamp(v) * (map.height - 1);
  const x0 = fx | 0;
  const y0 = fy | 0;
  const x1 = x0 + 1 < map.width ? x0 + 1 : x0;
  const y1 = y0 + 1 < map.height ? y0 + 1 : y0;
  const tx = fx - x0;
  const ty = fy - y0;
  const W = map.width;
  const a = ch[y0 * W + x0] * (1 - tx) + ch[y0 * W + x1] * tx;
  const b = ch[y1 * W + x0] * (1 - tx) + ch[y1 * W + x1] * tx;
  return a * (1 - ty) + b * ty;
}

/* ------------------------------------------------------------------ портрет */

/** Гравюра: горизонтальные линии, толщина — тон фотографии, изгиб — её рельеф. */
const portrait: Formation = ({ N, M, t, vw, dark, portrait: map }, r, o) => {
  const tone = map && dark && map.c ? map.c : map?.a;
  const pitch = r.h / N;
  const extL = r.w * 0.3;
  const extR = Math.max(r.w * 0.16, vw - (r.x + r.w) + 24);
  const uL = 0.1;
  const uR = 0.9;
  for (let i = 0; i < N; i++) {
    const v = (i + 0.5) / N;
    const y0 = r.y + v * r.h;
    const row = i * M;
    // верхние и нижние линии короче, чтобы поле не выглядело прямоугольником
    const cut = 1 - 0.5 * Math.abs(Math.sin(i * 12.9898) % 1);
    for (let j = 0; j < M; j++) {
      const u = j / (M - 1);
      let x: number;
      let s: number;
      let out = 0;
      if (u < uL) {
        out = 1 - u / uL;
        x = r.x - extL * cut * out;
        s = 0;
      } else if (u > uR) {
        out = (u - uR) / (1 - uR);
        x = r.x + r.w + extR * out;
        s = 1;
      } else {
        s = (u - uL) / (uR - uL);
        x = r.x + s * r.w;
      }
      let thick = 0;
      let relief = 0;
      if (map) {
        thick = out ? 0 : sample(map, tone!, s, v);
        relief = map.b ? sample(map, map.b, s, v) : 0;
        if (out) relief *= 1 - out;
      }
      const calm = 1 - Math.min(1, thick * 3);
      const wave = Math.sin(x * 0.0065 + i * 0.11 + t * 0.7) * 1.5 + Math.sin(x * 0.013 - i * 0.05 - t * 0.5) * 0.8;
      const k = row + j;
      o.x[k] = x;
      o.y[k] = y0 - relief * 4.727 * pitch + wave * (0.12 + 0.88 * calm);
      const left = u < uL ? smooth(0, 0.9, 1 - out) : 1;
      const thin = Math.min(0.34, pitch * 0.07);
      o.w[k] = Math.max(thin * left, thick * pitch * 0.455);
    }
    o.a[i] = 1;
  }
};

/* ------------------------------------------------------------------ изолинии */

/** Те же изолинии, что в дизайн-системе GeoPro: формула колец взята из её плагина. */
const contours: Formation = ({ N, M, t }, r, o) => {
  const cx = r.x + r.w * 0.5;
  const cy = r.y + r.h * 0.5;
  const R = Math.max(r.w, r.h) * 0.66;
  const rings = N / 2;
  const step = R / rings;
  const seed = 1.9 + t * 0.06;
  for (let i = 0; i < N; i++) {
    const k = i / 2;
    const r0 = step * (k + 0.6);
    const major = i % 10 === 0;
    const row = i * M;
    const w = i % 2 ? 0 : major ? 0.85 : 0.42;
    for (let j = 0; j < M; j++) {
      const th = (j / (M - 1)) * TAU + Math.PI;
      const rr =
        r0 *
        (1 +
          0.16 * Math.sin(3 * th + seed + k * 0.036) +
          0.07 * Math.sin(5 * th - seed * 1.7 + k * 0.03) +
          0.05 * Math.sin(2 * th + k * 0.05));
      o.x[row + j] = cx + rr * Math.cos(th);
      o.y[row + j] = cy + rr * Math.sin(th) * 0.88;
      o.w[row + j] = w;
    }
    const far = k / rings;
    o.a[i] = (major ? 1 : 0.78) * (1 - 0.55 * far * far);
  }
};

/* ------------------------------------------------------------------- голос */

/** Три ленты звука: русский, английский, казахский. */
const waves: Formation = ({ N, M, t }, r, o) => {
  const per = N / 3;
  for (let i = 0; i < N; i++) {
    const g = Math.min(2, (i / per) | 0);
    const k = ((i - g * per) / (per - 1)) * 2 - 1;
    const row = i * M;
    const yc = r.y + r.h * (0.2 + 0.3 * g);
    const H = r.h * 0.125;
    for (let j = 0; j < M; j++) {
      const u = j / (M - 1);
      const s = u * 11 - t * (0.55 + g * 0.12) + g * 4.3;
      const talk = Math.pow(0.5 + 0.5 * Math.sin(s * 1.13 + Math.sin(s * 0.37) * 1.6), 2.2);
      const grain = 0.62 + 0.38 * Math.sin(s * 5.1 + Math.sin(s * 1.9) * 2);
      const win = Math.pow(Math.sin(Math.PI * u), 0.55);
      const amp = H * (0.05 + 0.95 * talk * grain) * win;
      const drift = Math.sin(u * 5.2 + t * 0.35 + g * 1.9) * r.h * 0.018;
      const kk = row + j;
      o.x[kk] = r.x + u * r.w;
      o.y[kk] = yc + drift + k * amp + k * 0.6;
      o.w[kk] = 0.36 + 0.5 * talk * (1 - Math.abs(k)) * win;
    }
    o.a[i] = 0.5 + 0.5 * (1 - Math.abs(k));
  }
};

/* ------------------------------------------------------------------ ступени */

/** «Qadam» — по-казахски «шаг»: лестница, по которой бежит огонёк. */
const steps: Formation = ({ N, M, t }, r, o) => {
  const n = 4;
  const D = r.w * 0.2;
  const W = r.w - D;
  const H = r.h * 0.72;
  const x0 = r.x;
  const y0 = r.y + r.h * 0.97;
  const phase = (t * 0.16) % 1.25;
  for (let i = 0; i < N; i++) {
    const d = i / (N - 1);
    const row = i * M;
    const ox = d * D;
    const oy = -d * D * 0.36;
    for (let j = 0; j < M; j++) {
      const q = j / (M - 1);
      const u = q * n;
      const s = Math.min(n - 1, u | 0);
      const f = u - s;
      const tread = f < 0.5 ? f * 2 : 1;
      const rise = f < 0.5 ? 0 : (f - 0.5) * 2;
      const kk = row + j;
      o.x[kk] = x0 + ((s + tread) / n) * W + ox;
      o.y[kk] = y0 - ((s + rise) / n) * H + oy;
      const g = (q - phase + d * 0.06) * 13;
      const vertical = f >= 0.5 ? 0.16 : 0;
      o.w[kk] = 0.34 + vertical + 0.95 * Math.exp(-g * g);
    }
    o.a[i] = 0.5 + 0.5 * d;
  }
};

/* ------------------------------------------------------------------- глобус */

const ALMATY: [number, number] = [43.24, 76.9];
const ROUTES: [number, number][] = [
  [48.86, 2.35], // Париж
  [51.5, -0.13], // Лондон
  [40.71, -74], // Нью-Йорк
  [35.68, 139.7], // Токио
];
const toVec = ([lat, lon]: [number, number]) => {
  const c = Math.cos(lat * RAD);
  return [c * Math.cos(lon * RAD), c * Math.sin(lon * RAD), Math.sin(lat * RAD)] as const;
};

/** Гравюрный глобус: параллели тоньше над водой и толще над сушей, плюс маршруты из Алматы. */
const globe: Formation = ({ N, M, t, land }, r, o) => {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const R = Math.min(r.w, r.h) * 0.47;
  const tilt = 22 * RAD;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const lon0 = 58 + 26 * Math.sin(t * 0.16);
  const P = Math.round(N * 0.8);
  const pitch = (R * Math.PI) / P;
  for (let i = 0; i < P; i++) {
    const lat = (84 - (168 * i) / (P - 1)) * RAD;
    const cl = Math.cos(lat);
    const sl = Math.sin(lat);
    const lim = -Math.tan(lat) * Math.tan(tilt);
    const max = lim <= -1 ? Math.PI : lim >= 1 ? 0.0001 : Math.acos(lim);
    const row = i * M;
    const v = 0.5 - lat / Math.PI;
    for (let j = 0; j < M; j++) {
      const dl = (j / (M - 1)) * 2 * max - max;
      const x = cl * Math.sin(dl);
      const z = cl * Math.cos(dl);
      const yy = ct * sl - st * z;
      const depth = ct * z + st * sl;
      const kk = row + j;
      o.x[kk] = cx + R * x;
      o.y[kk] = cy - R * yy;
      let l = 0;
      if (land) {
        let u = (lon0 + dl / RAD + 180) / 360;
        u -= Math.floor(u);
        l = sample(land, land.a, u, v);
      }
      const edge = clamp(depth * 2.4 + 0.1);
      const squeeze = 0.35 + 0.65 * Math.abs(ct * cl + st * sl);
      o.w[kk] = (0.26 + l * pitch * 0.31 * squeeze) * edge;
    }
    o.a[i] = 1;
  }
  const rest = N - P;
  const bundle = Math.floor(rest / ROUTES.length);
  const from = toVec(ALMATY);
  for (let i = P; i < N; i++) {
    const q = i - P;
    const ri = Math.min(ROUTES.length - 1, Math.floor(q / bundle));
    const inB = q - ri * bundle;
    const to = toVec(ROUTES[ri]);
    const dot = clamp(from[0] * to[0] + from[1] * to[1] + from[2] * to[2], -1, 1);
    const om = Math.acos(dot);
    const so = Math.sin(om) || 1;
    const row = i * M;
    const lift = 0.02 + om * 0.04 + inB * 0.004;
    const run = (t * 0.22 + ri * 0.27) % 1.4;
    for (let j = 0; j < M; j++) {
      const s = j / (M - 1);
      const a = Math.sin((1 - s) * om) / so;
      const b = Math.sin(s * om) / so;
      const alt = 1 + lift * Math.sin(Math.PI * s);
      const X = (from[0] * a + to[0] * b) * alt;
      const Y = (from[1] * a + to[1] * b) * alt;
      const Z = (from[2] * a + to[2] * b) * alt;
      const cL = Math.cos(lon0 * RAD);
      const sL = Math.sin(lon0 * RAD);
      const fz = X * cL + Y * sL;
      const fx = -X * sL + Y * cL;
      const yy = ct * Z - st * fz;
      const depth = ct * fz + st * Z;
      const kk = row + j;
      o.x[kk] = cx + R * fx;
      o.y[kk] = cy - R * yy;
      const g = (s - run) * 9;
      const main = inB === 0 ? 1.05 + 1.3 * Math.exp(-g * g) : 0;
      // точка скрыта, только если она за сферой: сзади и внутри её контура
      const seen = Math.max(smooth(-0.06, 0.06, depth), smooth(0.99, 1.015, Math.hypot(fx, yy)));
      o.w[kk] = main * seen;
    }
    o.a[i] = 1;
  }
};

/* ------------------------------------------------------------- каркасы сайтов */

/** Толщина линий из нарисованных каркасов трёх страниц. */
const wire: Formation = ({ N, M, t, wire: map }, r, o) => {
  const pitch = r.h / N;
  for (let i = 0; i < N; i++) {
    const v = (i + 0.5) / N;
    const row = i * M;
    for (let j = 0; j < M; j++) {
      const u = j / (M - 1);
      const kk = row + j;
      o.x[kk] = r.x + u * r.w;
      o.y[kk] = r.y + v * r.h + Math.sin(u * 9 + i * 0.16 + t * 0.6) * 0.5;
      o.w[kk] = map ? sample(map, map.a, u, v) * pitch * 0.42 : 0.3;
    }
    o.a[i] = 1;
  }
};

/* ------------------------------------------------------------------- пласты */

/** Профиль высот от Атырау до Алматы, разложенный на пласты. */
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Ломаный шум: линейная интерполяция даёт острые гребни, как у гор. */
const ridge = (x: number) => {
  const i = Math.floor(x);
  const f = x - i;
  return hash(i) * (1 - f) + hash(i + 1) * f;
};

export const ROUTE_PROFILE = (u: number, detail = 1) => {
  // 0 — Каспий и Атырау (ниже уровня моря), 0.5 — Астана, 0.82 — Алматы, дальше Заилийский Алатау
  const sea = -0.03 * (1 - smooth(0, 0.22, u));
  const steppe = 0.1 * smooth(0.12, 0.5, u) + 0.018 * Math.sin(u * 17) * smooth(0.08, 0.3, u);
  const foothill = 0.15 * smooth(0.56, 0.84, u);
  const m = smooth(0.78, 0.93, u) * (1 - 0.35 * smooth(0.94, 1, u));
  const jag = 0.34 * ridge(u * 34 + 3) + 0.15 * ridge(u * 83) + 0.06 * ridge(u * 190);
  const peaks = m * (0.2 + 0.27 * (1 - detail) + jag * detail);
  const rough = 0.012 * detail * smooth(0.4, 0.8, u) * ridge(u * 120);
  return sea + steppe + foothill + peaks + rough;
};

const strata: Formation = ({ N, M, t }, r, o) => {
  const base = r.y + r.h * 0.9;
  for (let i = 0; i < N; i++) {
    const d = i / (N - 1); // 0 — верх рельефа, 1 — основание
    const row = i * M;
    const f = Math.pow(1 - d, 1.15);
    for (let j = 0; j < M; j++) {
      const u = j / (M - 1);
      const h = ROUTE_PROFILE(u, f * f * f) * r.h * 0.86;
      const fold = Math.sin(u * 7 + d * 6 + t * 0.18) * 5 * (1 - f) + Math.sin(u * 19 - d * 9) * 1.6 * (1 - f);
      const kk = row + j;
      o.x[kk] = r.x + u * r.w;
      o.y[kk] = base - h * f + (1 - f) * r.h * 0.1 + fold;
      o.w[kk] = (i === 0 ? 1.15 : 0.32 + 0.3 * f) * smooth(0, 0.04, u) * smooth(1, 0.97, u);
    }
    o.a[i] = i === 0 ? 1 : 0.35 + 0.6 * f;
  }
};

/* ---------------------------------------------------------------- шаңырақ */

/** Шаңырақ: круг юрты с перекрестием и расходящимися жердями. */
const shanyrak: Formation = ({ N, M, t }, r, o) => {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const R = Math.min(r.w, r.h) * 0.31;
  const nRing = Math.round(N * 0.2);
  const nLat = Math.round(N * 0.4);
  const breathe = 1 + 0.012 * Math.sin(t * 0.8);
  for (let i = 0; i < N; i++) {
    const row = i * M;
    if (i < nRing) {
      const rr = R * (0.94 + 0.12 * (i / (nRing - 1))) * breathe;
      for (let j = 0; j < M; j++) {
        const a = (j / (M - 1)) * TAU - Math.PI / 2;
        o.x[row + j] = cx + Math.cos(a) * rr;
        o.y[row + j] = cy + Math.sin(a) * rr;
        o.w[row + j] = 0.62;
      }
      o.a[i] = 1;
    } else if (i < nRing + nLat) {
      const q = i - nRing;
      const per = nLat / 6;
      const b = Math.min(5, (q / per) | 0);
      const k = ((q - b * per) / (per - 1)) * 2 - 1;
      const dir = b < 3 ? 0 : 1;
      const lane = (b % 3) - 1;
      for (let j = 0; j < M; j++) {
        const s = (j / (M - 1)) * 2 - 1;
        const bow = 1 - s * s;
        const off = lane * R * (0.13 + 0.17 * bow) + k * R * 0.026;
        const lim = Math.sqrt(Math.max(0, 1 - (off / (R * 0.95)) ** 2));
        const along = s * R * 0.95 * lim * breathe;
        o.x[row + j] = cx + (dir ? along : off);
        o.y[row + j] = cy + (dir ? off : along);
        o.w[row + j] = 0.55;
      }
      o.a[i] = 1;
    } else {
      const q = i - nRing - nLat;
      const n = N - nRing - nLat;
      const a = (q / n) * TAU + 0.03;
      const turn = 0.1;
      for (let j = 0; j < M; j++) {
        const s = j / (M - 1);
        const rr = R * (1.08 + 0.62 * s) * breathe;
        const aa = a + turn * s * s;
        o.x[row + j] = cx + Math.cos(aa) * rr;
        o.y[row + j] = cy + Math.sin(aa) * rr;
        o.w[row + j] = 1.5 * (1 - 0.82 * s);
      }
      o.a[i] = 0.9;
    }
  }
};

/* ------------------------------------------------------------------------- */

export const FORMATIONS: Record<FigureName, Formation> = {
  portrait,
  contours,
  waves,
  steps,
  globe,
  wire,
  strata,
  shanyrak,
};

const VOICE: RGB[] = [
  [255, 122, 102],
  [245, 194, 75],
  [70, 201, 238],
];

const base: Tint = (_i, _N, p) => p.line;

export const TINTS: Record<FigureName, Tint> = {
  portrait: base,
  contours: base,
  waves: (i, N) => VOICE[Math.min(2, (i / (N / 3)) | 0)],
  steps: base,
  globe: (i, N, p) => (i >= Math.round(N * 0.8) ? p.accent : p.line),
  wire: base,
  strata: base,
  shanyrak: base,
};

export type { Buffers, Env, Rect };
