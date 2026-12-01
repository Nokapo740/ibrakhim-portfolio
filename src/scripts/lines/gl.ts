import type { Buffers } from './types';

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 a0;
layout(location=1) in vec3 a1;
layout(location=2) in vec3 a2;
layout(location=3) in vec3 a3;
uniform vec2 uSize;
uniform vec2 uShift;
uniform float uDpr;
uniform int uM;
uniform vec4 uC[128];
out float vD;
out float vH;
flat out vec4 vC;
void main() {
  int line = gl_InstanceID / uM;
  int j = gl_InstanceID - line * uM;
  vec4 c = uC[line];
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  vD = 0.0;
  vH = 0.0;
  vC = c;
  if (j == uM - 1 || c.a < 0.008 || (a1.z < 0.004 && a2.z < 0.004)) return;
  vec2 p0 = j == 0 ? a1.xy : a0.xy;
  vec2 p3 = j == uM - 2 ? a2.xy : a3.xy;
  int far = gl_VertexID >> 1;
  float side = float(gl_VertexID & 1) * 2.0 - 1.0;
  vec3 P = far == 0 ? a1 : a2;
  vec2 d = far == 0 ? a2.xy - p0 : p3 - a1.xy;
  float L = length(d);
  vec2 n = L > 0.0001 ? vec2(-d.y, d.x) / L : vec2(0.0, 1.0);
  float h = P.z * uDpr;
  float H = max(h, 0.5) + 1.0;
  vec2 q = ((P.xy - uShift) * uDpr + n * side * H) / uSize * 2.0 - 1.0;
  gl_Position = vec4(q.x, -q.y, 0.0, 1.0);
  vD = side * H;
  vH = h;
}`;

/* сглаживание считается точно по расстоянию до середины линии, как в обычном canvas */
const FRAG = `#version 300 es
precision highp float;
in float vD;
in float vH;
flat in vec4 vC;
out vec4 o;
void main() {
  float k = clamp(max(vH, 0.5) + 0.5 - abs(vD), 0.0, 1.0) * min(1.0, vH * 2.0);
  o = vC * k;
}`;

/**
 * Рисует все линии одним вызовом на видеокарте. Процессор отдаёт только точки и толщины,
 * края лент и сглаживание считает шейдер.
 */
export class LineGL {
  readonly colors = new Float32Array(128 * 4);
  /** шейдер собран, можно рисовать */
  ready: Promise<boolean>;
  lost = false;
  private prog!: WebGLProgram;
  private data = new Float32Array(0);
  private u: Record<string, WebGLUniformLocation | null> = {};

  static create(canvas: HTMLCanvasElement, phone: boolean): LineGL | null {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: phone ? 'low-power' : 'default',
      failIfMajorPerformanceCaveat: true,
    });
    return gl ? new LineGL(gl, canvas) : null;
  }

  private constructor(
    private gl: WebGL2RenderingContext,
    readonly canvas: HTMLCanvasElement,
  ) {
    this.ready = this.build();
  }

  private async build(): Promise<boolean> {
    const { gl } = this;
    const async = gl.getExtension('KHR_parallel_shader_compile');
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const p = (this.prog = gl.createProgram()!);
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(p);
    // сборка идёт в фоне, страница её не ждёт
    while (async && !gl.isContextLost() && !gl.getProgramParameter(p, async.COMPLETION_STATUS_KHR))
      await new Promise((r) => setTimeout(r, 12));
    if (gl.isContextLost() || !gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
    for (const n of ['uSize', 'uShift', 'uDpr', 'uM', 'uC']) this.u[n] = gl.getUniformLocation(p, n);
    gl.useProgram(p);
    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 12, i * 12);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    return true;
  }

  /** Передаёт точки кадра на видеокарту. */
  load(o: Buffers, N: number, M: number) {
    const { gl } = this;
    const n = N * M;
    const size = (n + 3) * 3;
    if (this.data.length !== size) {
      this.data = new Float32Array(size);
      gl.bufferData(gl.ARRAY_BUFFER, size * 4, gl.DYNAMIC_DRAW);
    }
    const { data } = this;
    const { x, y, w } = o;
    for (let k = 0, q = 3; k < n; k++, q += 3) {
      data[q] = x[k];
      data[q + 1] = y[k];
      data[q + 2] = w[k];
    }
    // новый буфер на каждый кадр, чтобы не ждать, пока видеокарта дочитает старый
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  }

  /** Рисует загруженный кадр в прямоугольник холста W×H (пиксели устройства). */
  draw(N: number, M: number, W: number, H: number, dpr: number, sx = 0, sy = 0) {
    const { gl, u } = this;
    gl.viewport(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.uSize, W, H);
    gl.uniform2f(u.uShift, sx, sy);
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform1i(u.uM, M);
    gl.uniform4fv(u.uC, this.colors);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N * M);
  }

  clear() {
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
  }
}
