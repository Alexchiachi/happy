// src/seal_v2.js — Vivid Mineral Cinnabar Carved Seal (#C4422E) with Double Gold+Cinnabar Echo Pulse
import { mulberry32, clamp, springOut, easeOutCubic } from './easing.js';

export function createChromaticSealCanvas(size = 240) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(760226);

  const pad = size * 0.04;
  const box = size - pad * 2;

  ctx.fillStyle = '#C4422E';
  ctx.beginPath();
  const segs = 28;
  const edgePts = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    edgePts.push([pad + t * box, pad + (rng() - 0.5) * size * 0.008]);
  }
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    edgePts.push([pad + box + (rng() - 0.5) * size * 0.008, pad + t * box]);
  }
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    edgePts.push([pad + (1 - t) * box, pad + box + (rng() - 0.5) * size * 0.008]);
  }
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    edgePts.push([pad + (rng() - 0.5) * size * 0.008, pad + (1 - t) * box]);
  }
  ctx.moveTo(edgePts[0][0], edgePts[0][1]);
  for (let i = 1; i < edgePts.length; i++) ctx.lineTo(edgePts[i][0], edgePts[i][1]);
  ctx.closePath();
  ctx.fill();

  const grooveInset = size * 0.068;
  ctx.strokeStyle = '#FAF6EE';
  ctx.lineWidth = Math.max(2, size * 0.013);
  ctx.strokeRect(pad + grooveInset, pad + grooveInset, box - grooveInset * 2, box - grooveInset * 2);

  ctx.fillStyle = '#FAF6EE';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const charSize = Math.round(size * 0.275);
  ctx.font = `700 ${charSize}px "Baoli TC", "Kaiti TC", "Noto Serif TC", "Songti TC", serif`;

  const offset = size * 0.168;
  const cx = size * 0.5;
  const cy = size * 0.5 + size * 0.012;

  // Traditional right-to-left 2x2 carved seal layout: 大道至簡
  ctx.fillText('大', cx + offset, cy - offset);
  ctx.fillText('道', cx + offset, cy + offset);
  ctx.fillText('至', cx - offset, cy - offset);
  ctx.fillText('簡', cx - offset, cy + offset);

  // Stone-carved edge micro-chips & paper tooth
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 60; i++) {
    const edge = Math.floor(rng() * 4);
    const pos = pad + rng() * box;
    let ex = pos, ey = pad;
    if (edge === 1) { ex = pad + box; ey = pos; }
    else if (edge === 2) { ex = pos; ey = pad + box; }
    else if (edge === 3) { ex = pad; ey = pos; }
    ctx.fillStyle = `rgba(0,0,0,${(0.32 + rng() * 0.48).toFixed(2)})`;
    ctx.fillRect(ex - size * 0.012, ey - size * 0.012, size * 0.022 * rng(), size * 0.022 * rng());
  }
  for (let i = 0; i < 380; i++) {
    const sx = pad + rng() * box;
    const sy = pad + rng() * box;
    const r = (0.4 + rng() * 1.05) * (size / 240);
    ctx.fillStyle = `rgba(0,0,0,${(0.11 + rng() * 0.28).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  return canvas;
}

export function drawChromaticSealStamp(ctx, sealCanvas, cx, cy, size, impactProgress, alpha = 1) {
  const p = clamp(impactProgress);
  if (p <= 0.001 || alpha <= 0.001) return;

  const sp = springOut(p, 9.5, 16);
  const scale = 1.18 - 0.18 * sp;
  const fadeIn = Math.min(1, p * 4.5);

  ctx.save();
  ctx.globalAlpha *= alpha * fadeIn;
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.drawImage(sealCanvas, -size * 0.5, -size * 0.5, size, size);
  ctx.restore();

  // Inner Cinnabar square echo pulse
  if (p > 0.04 && p < 0.92) {
    const ep = easeOutCubic((p - 0.04) / 0.88);
    const s1 = size + ep * 40;
    ctx.save();
    ctx.globalAlpha *= alpha * (1 - ep) * 0.48;
    ctx.strokeStyle = '#C4422E';
    ctx.lineWidth = 1.25;
    ctx.strokeRect(Math.round(cx - s1 * 0.5) + 0.5, Math.round(cy - s1 * 0.5) + 0.5, Math.round(s1), Math.round(s1));
    ctx.restore();
  }

  // Outer Burnished Gold staggered square echo pulse
  if (p > 0.12 && p < 0.98) {
    const ep2 = easeOutCubic((p - 0.12) / 0.86);
    const s2 = size + 8 + ep2 * 64;
    ctx.save();
    ctx.globalAlpha *= alpha * (1 - ep2) * 0.42;
    ctx.strokeStyle = '#D9A44E';
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(cx - s2 * 0.5) + 0.5, Math.round(cy - s2 * 0.5) + 0.5, Math.round(s2), Math.round(s2));
    ctx.restore();
  }
}
