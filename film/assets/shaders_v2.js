// shaders_v2.js — Self-Contained Multi-Pigment Eastern Mineral Watercolor WebGL2 Engine
import { mulberry32, clamp } from './easing.js';

const VERT_SRC = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos[3] = vec2[3](
    vec2(-1.0, -1.0),
    vec2( 3.0, -1.0),
    vec2(-1.0,  3.0)
  );
  gl_Position = vec4(pos[gl_VertexID], 0.0, 1.0);
  vUv = pos[gl_VertexID] * 0.5 + 0.5;
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uBaseColor;
uniform vec3 uSecondaryColor;
uniform vec3 uPigmentA;
uniform vec3 uPigmentB;
uniform vec3 uGlowColor;
uniform float uGlowStrength;
uniform vec2 uRippleCenter;
uniform float uRippleTime;
uniform float uRippleStrength;
uniform vec3 uRippleColor;
uniform float uPigmentStrength;
uniform float uGrainStrength;
uniform float uVignetteStrength;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.04 + vec2(13.1, 7.7);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * aspect;

  float t = uTime * 0.105;
  vec2 q1 = vec2(
    fbm(p * 1.35 + vec2(t, -t * 0.65)),
    fbm(p * 1.35 + vec2(-t * 0.55, t * 0.8) + vec2(5.2, 1.3))
  );
  vec2 q2 = vec2(
    fbm(p * 1.75 - vec2(t * 0.45, t * 0.7) + vec2(2.8, 9.1)),
    fbm(p * 1.75 + vec2(t * 0.75, -t * 0.4) + vec2(8.4, 3.7))
  );

  float washBase = fbm(p * 1.65 + q1 * 1.1 - vec2(t * 0.3, t * 0.2));
  float cloudA = smoothstep(0.36, 0.78, fbm(p * 1.45 + q1 * 1.25));
  float cloudB = smoothstep(0.38, 0.80, fbm(p * 1.55 + q2 * 1.2 + vec2(4.2, -3.1)));

  vec3 col = mix(uBaseColor, uSecondaryColor, smoothstep(0.28, 0.82, washBase));
  col = mix(col, uPigmentA, cloudA * uPigmentStrength * 0.52);
  col = mix(col, uPigmentB, cloudB * uPigmentStrength * 0.46);

  float centerGlow = exp(-dot(p, p) * 2.0);
  col += uGlowColor * centerGlow * uGlowStrength;

  float dRip = length((uv - uRippleCenter) * aspect);
  if (uRippleStrength > 0.001 && uRippleTime > 0.0) {
    float waveFront = uRippleTime * 0.42;
    float env = exp(-abs(dRip - waveFront) * 9.5) * exp(-uRippleTime * 0.5);
    float ripWave = max(0.0, sin((dRip - waveFront) * 44.0)) * env * uRippleStrength;
    col += uRippleColor * ripWave * 0.52;
  }

  float fiberH = noise(uv * vec2(180.0, 620.0));
  float fiberV = noise(uv * vec2(620.0, 180.0));
  float grain = (fiberH * 0.5 + fiberV * 0.5 - 0.5) * uGrainStrength;
  col += grain;

  float vig = smoothstep(1.3, 0.3, length(p));
  col *= mix(1.0 - uVignetteStrength, 1.0, vig);

  float dither = (hash21(uv * uResolution + fract(uTime * 19.0)) - 0.5) / 255.0;
  col += dither;

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`Shader V2 compile error: ${info}`);
  }
  return sh;
}

export function createPaperGrainTile(size = 512) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const rng = mulberry32(90421);

  g.clearRect(0, 0, size, size);
  for (let i = 0; i < 1600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 4 + rng() * 18;
    const ang = rng() * Math.PI * 2;
    const dark = rng() > 0.45;
    g.strokeStyle = dark ? 'rgba(42, 37, 32, 0.14)' : 'rgba(255, 252, 245, 0.22)';
    g.lineWidth = 0.5 + rng() * 0.7;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(
      x + Math.cos(ang + 0.3) * len * 0.5,
      y + Math.sin(ang + 0.3) * len * 0.5,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len
    );
    g.stroke();
  }
  for (let i = 0; i < 500; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.4 + rng() * 0.9;
    g.fillStyle = rng() > 0.35 ? 'rgba(130, 102, 63, 0.13)' : 'rgba(42, 37, 32, 0.11)';
    g.fillRect(x, y, r, r);
  }
  return c;
}

export function createChromaticBackground(width = 960, height = 540) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  let gl = null;
  let program = null;
  let vao = null;
  let uniforms = {};
  let glRenderer = '2D-Fallback';

  try {
    gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
    });
    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program));
      }
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.useProgram(program);

      const names = [
        'uTime', 'uResolution', 'uBaseColor', 'uSecondaryColor',
        'uPigmentA', 'uPigmentB', 'uGlowColor', 'uGlowStrength',
        'uRippleCenter', 'uRippleTime', 'uRippleStrength', 'uRippleColor',
        'uPigmentStrength', 'uGrainStrength', 'uVignetteStrength',
      ];
      for (const n of names) uniforms[n] = gl.getUniformLocation(program, n);
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      glRenderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    }
  } catch {
    gl = null;
  }

  const ctx2d = gl ? null : canvas.getContext('2d');

  function render(params) {
    const {
      time = 0,
      baseColor = [0.043, 0.063, 0.125],
      secondaryColor = [0.082, 0.133, 0.220],
      pigmentA = [0.110, 0.329, 0.439],
      pigmentB = [0.851, 0.643, 0.306],
      glowColor = [0.910, 0.725, 0.416],
      glowStrength = 0.18,
      rippleCenter = [0.5, 0.5],
      rippleTime = 0,
      rippleStrength = 0,
      rippleColor = [0.910, 0.725, 0.416],
      pigmentStrength = 0.68,
      grainStrength = 0.04,
      vignetteStrength = 0.16,
    } = params;

    if (gl && program) {
      gl.viewport(0, 0, width, height);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform1f(uniforms.uTime, time);
      gl.uniform2f(uniforms.uResolution, width, height);
      gl.uniform3fv(uniforms.uBaseColor, baseColor);
      gl.uniform3fv(uniforms.uSecondaryColor, secondaryColor);
      gl.uniform3fv(uniforms.uPigmentA, pigmentA);
      gl.uniform3fv(uniforms.uPigmentB, pigmentB);
      gl.uniform3fv(uniforms.uGlowColor, glowColor);
      gl.uniform1f(uniforms.uGlowStrength, glowStrength);
      gl.uniform2f(uniforms.uRippleCenter, rippleCenter[0], 1.0 - rippleCenter[1]);
      gl.uniform1f(uniforms.uRippleTime, rippleTime);
      gl.uniform1f(uniforms.uRippleStrength, rippleStrength);
      gl.uniform3fv(uniforms.uRippleColor, rippleColor);
      gl.uniform1f(uniforms.uPigmentStrength, pigmentStrength);
      gl.uniform1f(uniforms.uGrainStrength, grainStrength);
      gl.uniform1f(uniforms.uVignetteStrength, vignetteStrength);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return canvas;
    }

    const toCss = (c, a = 1) =>
      `rgba(${Math.round(clamp(c[0]) * 255)},${Math.round(clamp(c[1]) * 255)},${Math.round(clamp(c[2]) * 255)},${a})`;
    ctx2d.fillStyle = toCss(baseColor);
    ctx2d.fillRect(0, 0, width, height);
    const g1 = ctx2d.createRadialGradient(width * 0.35, height * 0.4, 20, width * 0.35, height * 0.4, width * 0.6);
    g1.addColorStop(0, toCss(pigmentA, pigmentStrength * 0.38));
    g1.addColorStop(1, toCss(pigmentA, 0));
    ctx2d.fillStyle = g1;
    ctx2d.fillRect(0, 0, width, height);

    const g2 = ctx2d.createRadialGradient(width * 0.68, height * 0.58, 20, width * 0.68, height * 0.58, width * 0.55);
    g2.addColorStop(0, toCss(pigmentB, pigmentStrength * 0.35));
    g2.addColorStop(1, toCss(pigmentB, 0));
    ctx2d.fillStyle = g2;
    ctx2d.fillRect(0, 0, width, height);
    return canvas;
  }

  return { canvas, render, glRenderer };
}
