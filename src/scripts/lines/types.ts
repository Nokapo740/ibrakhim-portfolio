/** Общие типы поля линий. */

export type FigureName =
  | 'portrait'
  | 'contours'
  | 'waves'
  | 'steps'
  | 'globe'
  | 'wire'
  | 'strata'
  | 'shanyrak';

export type RGB = [number, number, number];

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Точки всех линий подряд: линия i занимает [i*M, (i+1)*M). `w` — половина толщины в px. */
export interface Buffers {
  x: Float32Array;
  y: Float32Array;
  w: Float32Array;
  /** прозрачность каждой линии */
  a: Float32Array;
}

/** Растровая карта, из которой линии берут толщину и рельеф (значения 0…1). */
export interface LineMap {
  width: number;
  height: number;
  a: Float32Array;
  b?: Float32Array;
  c?: Float32Array;
}

export interface Env {
  N: number;
  M: number;
  /** время в секундах; при reduced motion стоит на месте */
  t: number;
  vw: number;
  vh: number;
  /** светлые линии на тёмном фоне */
  dark: boolean;
  portrait?: LineMap;
  land?: LineMap;
  wire?: LineMap;
}

export type Formation = (env: Env, r: Rect, o: Buffers) => void;

export interface Palette {
  line: RGB;
  accent: RGB;
  alpha: number;
}

export type Tint = (i: number, N: number, p: Palette) => RGB;
