// brush_v2.js — Self-Contained Multi-Pigment 48-Bristle Brush Engine
import { mulberry32, noise2D, clamp, lerp } from './easing.js';

export function precomputeEnsoPath(cx = 960, cy = 520, radius = 305, steps = 260) {
  const pts = [];
  const startAngle = -Math.PI * 0.72;
  const sweepAngle = Math.PI * 1.76;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const ang = startAngle + u * sweepAngle;
    const wobble = (noise2D(Math.cos(ang) * 2.2 + 4.1, Math.sin(ang) * 2.2 + 9.3) - 0.5) * 14;
    const r = radius + wobble + Math.sin(u * Math.PI * 2.0) * 5;
    let width;
    if (u < 0.08) {
      width = lerp(24, 58, u / 0.08);
    } else if (u < 0.68) {
      width = 58 - (u - 0.08) * 18 + Math.sin(u * 14) * 3.5;
    } else {
      const tail = (u - 0.68) / 0.32;
      width = lerp(47, 10, Math.pow(tail, 1.35));
    }
    pts.push({
      x: cx + Math.cos(ang) * r,
      y: cy + Math.sin(ang) * r,
      u,
      width,
    });
  }
  return pts;
}

export function precomputeSlashPath(steps = 90) {
  const pts = [];
  const x0 = 1780, y0 = 110;
  const x1 = 140, y1 = 970;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const arc = Math.sin(u * Math.PI) * 36;
    const x = lerp(x0, x1, u) - arc * 0.45;
    const y = lerp(y0, y1, u) + arc * 0.85;
    let width;
    if (u < 0.12) width = lerp(18, 44, u / 0.12);
    else if (u < 0.75) width = 44 - (u - 0.12) * 12;
    else width = lerp(36, 4, (u - 0.75) / 0.25);
    pts.push({ x, y, u, width });
  }
  return pts;
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function sampleStops(parsedStops, u) {
  const x = clamp(u);
  if (x <= parsedStops[0].u) return parsedStops[0].css;
  const last = parsedStops[parsedStops.length - 1];
  if (x >= last.u) return last.css;
  for (let i = 0; i < parsedStops.length - 1; i++) {
    const a = parsedStops[i];
    const b = parsedStops[i + 1];
    if (x >= a.u && x <= b.u) {
      const t = (x - a.u) / Math.max(1e-6, b.u - a.u);
      const r = Math.round(lerp(a.rgb[0], b.rgb[0], t));
      const g = Math.round(lerp(a.rgb[1], b.rgb[1], t));
      const bl = Math.round(lerp(a.rgb[2], b.rgb[2], t));
      return `rgb(${r},${g},${bl})`;
    }
  }
  return last.css;
}

export function drawChromaticSumiStroke(ctx, points, progress, opts = {}) {
  const {
    colorStops = [
      [0.0, '#162438'],
      [0.35, '#1E6F78'],
      [0.68, '#2F8A6B'],
      [0.88, '#D49A42'],
      [1.0, '#A84D38'],
    ],
    haloRgb = '45, 122, 99',
    goldEdge = true,
    goldColor = '#E6B55C',
    alpha = 1,
    bristleCount = 48,
    feibaiStart = 0.56,
    splatter = true,
    seed = 5501,
    scale = 1,
    cx = 960,
    cy = 520,
  } = opts;

  const p = clamp(progress);
  if (p <= 0.002 || alpha <= 0.002 || points.length < 2) return;

  const maxIdx = Math.min(points.length - 1, Math.floor(p * (points.length - 1)));
  if (maxIdx < 1) return;

  const parsedStops = colorStops.map(([u, hex]) => ({
    u,
    rgb: hexToRgb(hex),
    css: hex,
  }));

  const rng = mulberry32(seed);
  const bristles = [];
  for (let b = 0; b < bristleCount; b++) {
    const norm = bristleCount === 1 ? 0 : (b / (bristleCount - 1)) * 2 - 1;
    bristles.push({
      offset: norm + (rng() - 0.5) * 0.08,
      dryThreshold: feibaiStart + rng() * (1.0 - feibaiStart + 0.08),
      thickness: 0.75 + rng() * 1.45,
      phase: rng() * 100,
      isGoldRim: goldEdge && b >= bristleCount - 6 && rng() > 0.25,
    });
  }

  ctx.save();
  if (scale !== 1) {
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -cy);
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = `rgba(${haloRgb}, ${pass === 0 ? 0.065 : 0.038})`;
    for (let i = 0; i < maxIdx; i++) {
      const pt = points[i];
      const next = points[i + 1];
      const wetFade = pt.u < feibaiStart ? 1.0 : Math.max(0, 1 - (pt.u - feibaiStart) / 0.26);
      if (wetFade <= 0.02) break;
      ctx.globalAlpha = alpha * wetFade;
      ctx.lineWidth = pt.width + (14 + pass * 11) * wetFade;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(next.x, next.y);
      ctx.stroke();
    }
  }

  for (let i = 0; i < maxIdx; i++) {
    const a = points[i];
    const b = points[i + 1];
    const u = a.u;
    if (u > feibaiStart + 0.2) break;
    const bodyFade = u < feibaiStart ? 0.92 : lerp(0.92, 0.0, (u - feibaiStart) / 0.2);
    if (bodyFade <= 0.02) continue;
    ctx.globalAlpha = alpha * bodyFade;
    ctx.strokeStyle = sampleStops(parsedStops, u);
    ctx.lineWidth = a.width * 0.78;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  const bandChunks = 24;
  for (let bi = 0; bi < bristles.length; bi++) {
    const br = bristles[bi];
    const bAlpha = br.isGoldRim
      ? alpha * 0.72
      : alpha * (0.68 - Math.abs(br.offset) * 0.22);
    ctx.lineWidth = br.thickness * (1.25 - Math.abs(br.offset) * 0.35);

    for (let seg = 0; seg < bandChunks; seg++) {
      const segStartU = seg / bandChunks;
      const segEndU = (seg + 1) / bandChunks;
      const startI = Math.floor(segStartU * (points.length - 1));
      const endI = Math.min(maxIdx, Math.ceil(segEndU * (points.length - 1)));
      if (startI >= endI) continue;

      ctx.strokeStyle = br.isGoldRim ? goldColor : sampleStops(parsedStops, (segStartU + segEndU) * 0.5);
      ctx.globalAlpha = bAlpha;

      let penDown = false;
      ctx.beginPath();
      const loopEnd = Math.min(maxIdx - 1, endI);
      for (let i = startI; i <= loopEnd; i++) {
        const pt = points[i];
        const next = points[i + 1];
        const dx = next.x - pt.x;
        const dy = next.y - pt.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        const dryMargin = br.dryThreshold - pt.u;
        const jitterNoise = noise2D(pt.u * 16 + br.phase, bi * 0.7);
        const isInk =
          dryMargin > 0.05 ||
          (dryMargin > -0.18 && jitterNoise > 0.42 + (pt.u - feibaiStart) * 0.7);

        const radialSpread = br.offset * pt.width * 0.49 + (jitterNoise - 0.5) * 2.2;
        const px = pt.x + nx * radialSpread;
        const py = pt.y + ny * radialSpread;

        if (isInk) {
          if (!penDown) {
            ctx.moveTo(px, py);
            penDown = true;
          } else {
            ctx.lineTo(px, py);
          }
        } else if (penDown) {
          penDown = false;
        }
      }
      ctx.stroke();
    }
  }

  if (splatter) {
    for (let s = 0; s < 30; s++) {
      const su = 0.06 + rng() * 0.78;
      if (su > p) {
        rng(); rng(); rng(); rng();
        continue;
      }
      const idx = Math.min(points.length - 2, Math.floor(su * (points.length - 1)));
      const pt = points[idx];
      const nx = points[idx + 1].x - pt.x;
      const ny = points[idx + 1].y - pt.y;
      const len = Math.hypot(nx, ny) || 1;
      const tx = nx / len;
      const ty = ny / len;
      const px = -ty;
      const py = tx;
      const dist = (rng() > 0.5 ? 1 : -1) * (pt.width * 0.55 + 6 + rng() * 28);
      const forward = (rng() - 0.2) * 18;
      const r = 1.0 + rng() * 2.5;
      const isGoldDrop = s % 4 === 0 && goldEdge;
      ctx.fillStyle = isGoldDrop ? goldColor : sampleStops(parsedStops, su);
      ctx.globalAlpha = alpha * (0.34 + rng() * 0.48);
      ctx.beginPath();
      ctx.arc(pt.x + px * dist + tx * forward, pt.y + py * dist + ty * forward, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}
