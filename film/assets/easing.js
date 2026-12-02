// src/easing.js — Deterministic PRNG, noise, easing curves, and optical editorial typography

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(ix, iy) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function noise2D(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function fbm2D(x, y, octaves = 4) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    val += amp * noise2D(x * freq, y * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return val / norm;
}

export const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => (b === a ? 0 : clamp((v - a) / (b - a), 0, 1));
export const remap = (inMin, inMax, outMin, outMax, v) =>
  lerp(outMin, outMax, invLerp(inMin, inMax, v));

export const smoothstep = (t) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t) => Math.pow(clamp(t), 3);
export const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutQuart = (t) => 1 - Math.pow(1 - clamp(t), 4);
export const easeOutQuint = (t) => 1 - Math.pow(1 - clamp(t), 5);
export const easeInOutQuint = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;
};
export const easeOutExpo = (t) => {
  const x = clamp(t);
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
};
export const easeInExpo = (t) => {
  const x = clamp(t);
  return x <= 0 ? 0 : Math.pow(2, 10 * x - 10);
};

// Solve cubic-bezier(0.16, 1, 0.3, 1) cleanly via Newton-Raphson
export function easeApple(t) {
  const x = clamp(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const x1 = 0.16, y1 = 1.0, x2 = 0.3, y2 = 1.0;
  let u = x;
  for (let i = 0; i < 6; i++) {
    const mu = 1 - u;
    const bx = 3 * mu * mu * u * x1 + 3 * mu * u * u * x2 + u * u * u;
    const dbx = 3 * mu * mu * x1 + 6 * mu * u * (x2 - x1) + 3 * u * u * (1 - x2);
    if (Math.abs(dbx) < 1e-6) break;
    u = clamp(u - (bx - x) / dbx);
  }
  const mu = 1 - u;
  return 3 * mu * mu * u * y1 + 3 * mu * u * u * y2 + u * u * u;
}

export function springOut(t, damping = 7.5, freq = 14) {
  const x = clamp(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const env = Math.exp(-damping * x);
  return 1 - env * (Math.cos(freq * x) + (damping / freq) * Math.sin(freq * x));
}

export function measureTrackedText(ctx, text, trackingPx = 0) {
  const chars = Array.from(text);
  if (chars.length === 0) return { chars, widths: [], total: 0 };
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  let total = 0;
  for (let i = 0; i < widths.length; i++) {
    total += widths[i];
    if (i < widths.length - 1) total += trackingPx;
  }
  return { chars, widths, total };
}

/**
 * Optically centered / aligned horizontal tracked text.
 * Never drifts left when trackingPx is wide.
 */
export function drawTrackedText(ctx, text, x, y, trackingPx = 0, align = 'center') {
  const { chars, widths, total } = measureTrackedText(ctx, text, trackingPx);
  if (chars.length === 0) return 0;
  let curX = x;
  if (align === 'center') curX = x - total * 0.5;
  else if (align === 'right') curX = x - total;

  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], curX, y);
    curX += widths[i] + trackingPx;
  }
  ctx.textAlign = prevAlign;
  return total;
}

/**
 * Classical top-to-bottom Traditional Chinese column typography with per-char staggered clip-mask reveal.
 */
export function drawVerticalText(ctx, text, x, y, stepY, progress, opts = {}) {
  const {
    slidePx = 18,
    stagger = 0.08,
    alpha = 1,
    align = 'center',
    baseline = 'middle',
    gapScale = 0.72,
  } = opts;
  const chars = Array.from(text);
  if (chars.length === 0 || progress <= 0 || alpha <= 0) return;

  const prevAlign = ctx.textAlign;
  const prevBase = ctx.textBaseline;
  const prevAlpha = ctx.globalAlpha;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;

  let curY = y;
  const totalWindow = Math.max(0.25, 1 - stagger * Math.max(0, chars.length - 1));

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const isGap = ch === ' ' || ch === '　';
    if (isGap) {
      curY += stepY * gapScale;
      continue;
    }
    const localP = clamp((progress - i * stagger) / totalWindow);
    const eased = easeApple(localP);
    if (eased > 0.002) {
      const boxH = stepY * 1.15;
      const boxW = stepY * 1.35;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - boxW * 0.5, curY - boxH * 0.5, boxW, boxH);
      ctx.clip();
      ctx.globalAlpha = prevAlpha * alpha * eased;
      ctx.fillText(ch, x, curY + (1 - eased) * slidePx);
      ctx.restore();
    }
    curY += stepY;
  }

  ctx.textAlign = prevAlign;
  ctx.textBaseline = prevBase;
  ctx.globalAlpha = prevAlpha;
}

/**
 * Horizontal baseline mask-wipe reveal where text rises seamlessly out of a razor-sharp clip rect.
 */
export function drawClipRevealText(ctx, text, x, y, opts = {}) {
  const {
    progress = 1,
    tracking = 0,
    align = 'center',
    baseline = 'middle',
    slidePx = 28,
    clipHeight = 160,
    alpha = 1,
  } = opts;
  const p = easeApple(clamp(progress));
  if (p <= 0.001 || alpha <= 0) return;

  const { total } = measureTrackedText(ctx, text, tracking);
  const padX = 48;
  const w = Math.max(200, total + padX * 2);
  let rx = x - w * 0.5;
  if (align === 'left') rx = x - padX;
  else if (align === 'right') rx = x - w + padX;
  const ry = baseline === 'middle' ? y - clipHeight * 0.5 : y - clipHeight * 0.82;

  ctx.save();
  ctx.beginPath();
  ctx.rect(rx, ry, w, clipHeight);
  ctx.clip();
  ctx.textBaseline = baseline;
  ctx.globalAlpha *= alpha * Math.min(1, p * 1.25);
  drawTrackedText(ctx, text, x, y + (1 - p) * slidePx, tracking, align);
  ctx.restore();
}

/**
 * Razor-sharp architectural hairline aligned to 0.5px pixel boundary.
 */
export function drawHairline(
  ctx,
  x1,
  y1,
  x2,
  y2,
  progress = 1,
  color = '#82663F',
  width = 1,
  fromCenter = false
) {
  const p = clamp(progress);
  if (p <= 0.001) return;

  let sx = x1, sy = y1, ex = x2, ey = y2;
  if (fromCenter) {
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5;
    sx = lerp(mx, x1, p);
    sy = lerp(my, y1, p);
    ex = lerp(mx, x2, p);
    ey = lerp(my, y2, p);
  } else {
    ex = lerp(x1, x2, p);
    ey = lerp(y1, y2, p);
  }

  // Crisp pixel alignment for orthogonal lines
  if (Math.abs(sx - ex) < 0.01) {
    const px = Math.round(sx) + 0.5;
    sx = ex = px;
  }
  if (Math.abs(sy - ey) < 0.01) {
    const py = Math.round(sy) + 0.5;
    sy = ey = py;
  }

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.restore();
}
