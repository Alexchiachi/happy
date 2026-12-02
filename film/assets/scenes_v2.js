// src/scenes_v2.js — 6-Act 30.00s Chromatic Choreography 《大道至簡 · 五色流轉》 (Eastern Mineral Pigments)
import {
  clamp,
  lerp,
  invLerp,
  smoothstep,
  easeOutCubic,
  easeInOutCubic,
  easeOutQuart,
  easeInOutQuint,
  easeOutExpo,
  easeApple,
  mulberry32,
  noise2D,
  drawTrackedText,
  drawVerticalText,
  drawClipRevealText,
  drawHairline,
} from './easing.js';
import { drawChromaticSumiStroke } from './brush_v2.js';
import { drawChromaticSealStamp } from './seal_v2.js';

const W = 1920;
const H = 1080;
const CX = W * 0.5;
const CY = H * 0.5;
const PHI = 1.61803398875;

function hexToRgb01(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ];
}

function lerpVec3(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

// Mineral Pigment Palette (hex + normalized RGB)
const PAL = {
  indigo: '#0B1020',
  prussian: '#152238',
  azurite: '#1F5673',
  verdigris: '#3FA39A',
  malachite: '#2D7A63',
  celadon: '#C9DFD6',
  gold: '#E8B96A',
  goldDeep: '#B38038',
  amberSilk: '#F7E3BE',
  cinnabar: '#D94B38',
  cinnabarDeep: '#C4422E',
  silk: '#FAF6EE',
  parchment: '#F2E9DA',
  inkDeep: '#16202C',
  inkWater: '#2B4C59',
  inkSoft: '#3B525A',
  mistLine: '#D6CBB8',
};

const RGB = {
  indigo: hexToRgb01('#0B1020'),
  prussian: hexToRgb01('#152238'),
  ultramarine: hexToRgb01('#0E1829'),
  azurite: hexToRgb01('#1C5470'),
  malachiteDark: hexToRgb01('#1E6E64'),
  amberCoral: hexToRgb01('#C86D44'),
  gold: hexToRgb01('#D9A44E'),
  goldBright: hexToRgb01('#E8B96A'),
  silk: hexToRgb01('#FAF6EE'),
  silkWarm: hexToRgb01('#F6EFE2'),
  celadonSoft: hexToRgb01('#CFE3DA'),
  ochreSun: hexToRgb01('#EBD3A7'),
  parchment: hexToRgb01('#F2E9DA'),
  apricot: hexToRgb01('#F2D8AE'),
  cinnabar: hexToRgb01('#D94B38'),
  obsidian: hexToRgb01('#0E1522'),
  stillSilk: hexToRgb01('#F7F3EA'),
  cobaltWash: hexToRgb01('#D8E2E8'),
};

export function getChromaticEnvAt(t) {
  let baseColor = RGB.indigo;
  let secondaryColor = RGB.prussian;
  let pigmentA = RGB.azurite;
  let pigmentB = RGB.gold;
  let glowColor = RGB.goldBright;
  let glowStrength = 0.22;
  let pigmentStrength = 0.72;
  let rippleTime = 0;
  let rippleStrength = 0;
  let rippleColor = RGB.goldBright;
  let grainStrength = 0.036;
  let vignetteStrength = 0.22;

  if (t < 4.8) {
    // Act I: Celestial Indigo + Azurite + Molten Gold
    baseColor = RGB.indigo;
    secondaryColor = RGB.prussian;
    pigmentA = RGB.azurite;
    pigmentB = RGB.gold;
    glowStrength = lerp(0.10, 0.26, smoothstep(invLerp(0.6, 2.5, t)));
    if (t >= 0.85) {
      rippleTime = t - 0.85;
      rippleStrength = Math.max(0, 1 - (t - 0.85) / 3.4) * 0.9;
      rippleColor = RGB.goldBright;
    }
  } else if (t < 9.8) {
    // Act II: Ultramarine + Malachite + Amber Coral -> Curtain wipe to Silk
    const wipe = t >= 9.2 ? easeInOutQuint(invLerp(9.2, 9.8, t)) : 0;
    baseColor = lerpVec3(RGB.ultramarine, RGB.silkWarm, wipe);
    secondaryColor = lerpVec3(RGB.prussian, RGB.celadonSoft, wipe);
    pigmentA = lerpVec3(RGB.malachiteDark, RGB.celadonSoft, wipe);
    pigmentB = lerpVec3(RGB.amberCoral, RGB.ochreSun, wipe);
    glowColor = RGB.goldBright;
    glowStrength = lerp(0.24, 0.10, wipe);
    pigmentStrength = lerp(0.76, 0.62, wipe);
    vignetteStrength = lerp(0.20, 0.11, wipe);
  } else if (t < 15.0) {
    // Act III: Qianli Jiangshan Warm Silk + Ru-Ware Celadon + Ochre Sunlight
    baseColor = RGB.silkWarm;
    secondaryColor = RGB.celadonSoft;
    pigmentA = RGB.celadonSoft;
    pigmentB = RGB.ochreSun;
    glowColor = RGB.ochreSun;
    glowStrength = 0.14;
    pigmentStrength = 0.65;
    grainStrength = 0.044;
    vignetteStrength = 0.10;
  } else if (t < 20.2) {
    // Act IV: Overload Parchment -> Indigo-Obsidian Slash Snap -> Celadon Silk Stillness
    if (t < 16.9) {
      baseColor = RGB.parchment;
      secondaryColor = RGB.cobaltWash;
      pigmentA = RGB.ochreSun;
      pigmentB = RGB.celadonSoft;
      glowStrength = 0.08;
      pigmentStrength = 0.55;
      vignetteStrength = 0.12;
    } else if (t < 17.48) {
      const snap = invLerp(16.9, 17.48, t);
      const back = snap < 0.34 ? 0 : easeOutCubic((snap - 0.34) / 0.66);
      baseColor = lerpVec3(RGB.obsidian, RGB.stillSilk, back);
      secondaryColor = lerpVec3(RGB.prussian, RGB.celadonSoft, back);
      pigmentA = lerpVec3(RGB.cinnabar, RGB.celadonSoft, back);
      pigmentB = lerpVec3(RGB.gold, RGB.apricot, back);
      glowColor = RGB.goldBright;
      glowStrength = lerp(0.32, 0.10, back);
      rippleTime = t - 16.9;
      rippleStrength = 0.65;
      rippleColor = RGB.cinnabar;
      vignetteStrength = lerp(0.24, 0.10, back);
    } else {
      baseColor = RGB.stillSilk;
      secondaryColor = RGB.silk;
      pigmentA = RGB.celadonSoft;
      pigmentB = RGB.apricot;
      glowColor = RGB.apricot;
      glowStrength = 0.09;
      pigmentStrength = 0.36;
      grainStrength = 0.045;
      vignetteStrength = 0.10;
    }
  } else if (t < 24.6) {
    // Act V: Luminous Xuan Silk + Floating Celadon & Apricot-Gold Watercolor
    baseColor = RGB.silk;
    secondaryColor = RGB.stillSilk;
    pigmentA = RGB.celadonSoft;
    pigmentB = RGB.apricot;
    glowColor = RGB.apricot;
    glowStrength = 0.13;
    pigmentStrength = 0.52;
    grainStrength = 0.045;
    vignetteStrength = 0.11;
  } else {
    // Act VI: Radiant Xuan Silk + Golden Hour -> Smooth fade to Celestial Indigo
    const fadeOut = t > 29.35 ? easeInOutCubic(invLerp(29.35, 30.0, t)) : 0;
    baseColor = lerpVec3(RGB.silk, RGB.indigo, fadeOut);
    secondaryColor = lerpVec3(RGB.stillSilk, RGB.prussian, fadeOut);
    pigmentA = lerpVec3(RGB.celadonSoft, RGB.azurite, fadeOut);
    pigmentB = lerpVec3(RGB.ochreSun, RGB.gold, fadeOut);
    glowColor = RGB.goldBright;
    glowStrength = lerp(0.16, 0.04, fadeOut);
    pigmentStrength = lerp(0.45, 0.30, fadeOut);
    grainStrength = lerp(0.045, 0.03, fadeOut);
    vignetteStrength = lerp(0.10, 0.25, fadeOut);
  }

  // Micro-shake on Act IV Vermilion+Gold Slash (16.90s) & Act VI Seal Impact (27.60s)
  let shakeX = 0;
  let shakeY = 0;
  if (t >= 16.9 && t < 17.34) {
    const st = (t - 16.9) / 0.44;
    const amp = Math.exp(-st * 8.8) * 5.0;
    shakeX = Math.sin(st * 62) * amp;
    shakeY = Math.cos(st * 51) * amp * 0.7;
  } else if (t >= 27.6 && t < 28.0) {
    const st = (t - 27.6) / 0.40;
    const amp = Math.exp(-st * 11.0) * 3.0;
    shakeX = Math.sin(st * 48) * amp * 0.45;
    shakeY = Math.cos(st * 72) * amp;
  }

  return {
    time: t,
    baseColor,
    secondaryColor,
    pigmentA,
    pigmentB,
    glowColor,
    glowStrength,
    rippleCenter: [0.5, 0.5],
    rippleTime,
    rippleStrength,
    rippleColor,
    pigmentStrength,
    grainStrength,
    vignetteStrength,
    shakeX,
    shakeY,
  };
}

// -----------------------------------------------------------------------------
// ACT I (0.00 - 4.80s): 玄金破曉 · 宇宙起念
// -----------------------------------------------------------------------------
const GOLD_DUST = (() => {
  const rng = mulberry32(1008);
  return Array.from({ length: 42 }, () => ({
    x: 160 + rng() * 1600,
    y: 120 + rng() * 880,
    vy: 14 + rng() * 28,
    r: 1.0 + rng() * 2.1,
    phase: rng() * Math.PI * 2,
    isTeal: rng() > 0.72,
  }));
})();

function renderAct1(ctx, t) {
  if (t < 0 || t >= 4.85) return;
  const masterAlpha = 1 - smoothstep(invLerp(4.2, 4.78, t));

  ctx.save();
  ctx.globalAlpha = masterAlpha;

  // Floating gold-leaf & celadon dust motes
  const dustIn = smoothstep(invLerp(0.85, 2.0, t));
  if (dustIn > 0.002) {
    ctx.save();
    for (const d of GOLD_DUST) {
      const py = d.y - (t - 0.85) * d.vy;
      const tw = 0.45 + 0.55 * Math.sin(t * 2.4 + d.phase);
      ctx.fillStyle = d.isTeal ? PAL.verdigris : PAL.gold;
      ctx.globalAlpha = masterAlpha * dustIn * tw * 0.48;
      ctx.beginPath();
      ctx.arc(d.x + Math.sin(t + d.phase) * 8, py, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Monumental indigo-gold '道' watermark
  const wmAlpha = smoothstep(invLerp(0.95, 2.2, t)) * 0.065;
  if (wmAlpha > 0.001) {
    const wmScale = lerp(0.97, 1.06, invLerp(0.85, 4.8, t));
    ctx.save();
    ctx.translate(CX, CY - 10);
    ctx.scale(wmScale, wmScale);
    ctx.font = '400 620px "Kaiti TC", "Noto Serif TC", serif';
    ctx.fillStyle = PAL.gold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = masterAlpha * wmAlpha;
    ctx.fillText('道', 0, 0);
    ctx.restore();
  }

  // Guide hairline & vermilion-gold droplet (0.00 -> 0.85s)
  if (t < 0.92) {
    const dropP = easeInOutCubic(invLerp(0.08, 0.85, t));
    const dropY = lerp(80, CY, dropP);
    const guideA = smoothstep(invLerp(0.02, 0.35, t)) * (1 - smoothstep(invLerp(0.75, 0.92, t)));
    ctx.save();
    ctx.globalAlpha = masterAlpha * guideA * 0.65;
    drawHairline(ctx, CX, 80, CX, dropY - 12, 1, PAL.gold, 1.2, false);
    ctx.restore();

    if (t >= 0.08 && t <= 0.88) {
      const r = lerp(2.5, 6.2, Math.sin(dropP * Math.PI));
      ctx.save();
      ctx.fillStyle = PAL.gold;
      ctx.beginPath();
      ctx.arc(CX, dropY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PAL.cinnabar;
      ctx.beginPath();
      ctx.arc(CX, dropY, r * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 5 Chromatic interference ripples (Gold, Verdigris, Cinnabar)
  if (t >= 0.85) {
    const rt = t - 0.85;
    const ringColors = [PAL.gold, PAL.verdigris, PAL.cinnabar, PAL.gold, PAL.celadon];
    for (let i = 0; i < 5; i++) {
      const delay = i * 0.16;
      if (rt <= delay) continue;
      const u = clamp((rt - delay) / 3.1);
      let rad = easeOutQuart(u) * (145 + i * 118);
      if (i === 0 && t > 4.2) {
        rad = lerp(rad, 14, easeInOutCubic(invLerp(4.2, 4.78, t)));
      }
      ctx.save();
      ctx.strokeStyle = ringColors[i];
      ctx.lineWidth = i === 0 ? 1.8 : 1.1;
      ctx.globalAlpha = masterAlpha * (1 - u) * (i === 0 ? 0.72 : 0.44);
      ctx.beginPath();
      ctx.arc(CX, CY, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Golden meridian hairline
  const axisP = easeApple(invLerp(1.0, 2.1, t));
  if (axisP > 0) {
    ctx.save();
    ctx.globalAlpha = masterAlpha * 0.62;
    drawHairline(ctx, CX, 190, CX, 830, axisP, PAL.gold, 1, true);
    ctx.restore();
  }

  // Eyebrow
  ctx.save();
  ctx.font = 'italic 400 19px "Cormorant Garamond", "Baskerville", serif';
  ctx.fillStyle = PAL.gold;
  drawClipRevealText(ctx, 'TAO TE CHING  ·  CHAPTER I', CX, 128, {
    progress: invLerp(1.15, 2.0, t),
    tracking: 7,
    slidePx: 14,
    clipHeight: 46,
  });

  // Classical vertical columns
  ctx.font = '300 62px "Songti TC", "Noto Serif TC", serif';
  ctx.fillStyle = '#FAF3E4';
  drawVerticalText(ctx, '道可道 非常道', CX + 135, 240, 86, invLerp(1.2, 2.8, t), {
    slidePx: 22,
    stagger: 0.11,
    gapScale: 0.78,
  });
  drawVerticalText(ctx, '名可名 非常名', CX - 135, 240, 86, invLerp(1.65, 3.25, t), {
    slidePx: 22,
    stagger: 0.11,
    gapScale: 0.78,
  });

  // Celadon mist bottom whisper
  ctx.font = '300 28px "Songti TC", "Noto Serif TC", serif';
  ctx.fillStyle = '#A7CDD4';
  drawClipRevealText(ctx, '玄之又玄　眾妙之門', CX, 915, {
    progress: invLerp(2.35, 3.55, t),
    tracking: 14,
    slidePx: 18,
    clipHeight: 60,
  });
  ctx.restore();

  ctx.restore();
}

// -----------------------------------------------------------------------------
// ACT II (4.80 - 9.80s): 一生萬物 · 青綠太極
// -----------------------------------------------------------------------------
function renderAct2(ctx, t) {
  if (t < 4.72 || t >= 9.85) return;
  const enterP = smoothstep(invLerp(4.72, 5.05, t));
  const wipeP = t >= 9.2 ? easeInOutQuint(invLerp(9.2, 9.8, t)) : 0;

  ctx.save();
  if (wipeP > 0) {
    ctx.beginPath();
    ctx.rect(lerp(0, W, wipeP), 0, W, H);
    ctx.clip();
  }

  // Subtle gold coordinate axes
  ctx.save();
  ctx.globalAlpha = enterP * 0.36;
  drawHairline(ctx, 140, CY, W - 140, CY, easeOutCubic(invLerp(4.8, 5.5, t)), 'rgba(232,185,106,0.45)', 1, true);
  drawHairline(ctx, CX, 120, CX, H - 120, easeOutCubic(invLerp(4.8, 5.5, t)), 'rgba(232,185,106,0.45)', 1, true);
  ctx.restore();

  // Eyebrow
  ctx.save();
  ctx.font = '400 17px "Cormorant Garamond", "Baskerville", serif';
  ctx.fillStyle = PAL.gold;
  drawClipRevealText(ctx, 'CHAPTER XLII  ·  COSMOLOGY OF FLOW', 140, 108, {
    progress: invLerp(4.95, 5.75, t),
    tracking: 6,
    align: 'left',
    slidePx: 12,
    clipHeight: 40,
  });
  ctx.restore();

  // Phase 1 (4.80 - 5.95): 道生一
  if (t < 6.05) {
    const p1 = easeApple(invLerp(4.8, 5.45, t));
    const fade1 = 1 - smoothstep(invLerp(5.55, 6.0, t));
    ctx.save();
    ctx.globalAlpha = enterP * fade1;
    ctx.strokeStyle = PAL.gold;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(CX, CY, lerp(12, 210, p1), 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = PAL.cinnabar;
    ctx.beginPath();
    ctx.arc(CX, CY, 6.5 * p1, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '300 74px "Songti TC", "Noto Serif TC", serif';
    ctx.fillStyle = PAL.amberSilk;
    drawClipRevealText(ctx, '道生一', CX, CY - 275, {
      progress: invLerp(4.9, 5.55, t),
      tracking: 24,
      slidePx: 18,
      clipHeight: 110,
    });
    ctx.restore();
  }

  // Phase 2 (5.75 - 7.15): 一生二 — Chromatic Indigo vs Amber-Silk Taiji
  if (t >= 5.75 && t < 7.2) {
    const p2 = easeApple(invLerp(5.8, 6.6, t));
    const fade2 = 1 - smoothstep(invLerp(6.75, 7.15, t));
    const rot = lerp(-0.42, 0.42, invLerp(5.8, 7.15, t));
    const rad = 225;

    ctx.save();
    ctx.globalAlpha = fade2;
    ctx.translate(CX, CY);
    ctx.rotate(rot);

    // Outer orbital ring in Gold
    ctx.strokeStyle = PAL.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, rad + 12, 0, Math.PI * 2);
    ctx.stroke();

    // Indigo Yin half
    ctx.fillStyle = '#0F1B33';
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.fill();

    // Luminous Warm Amber-Silk Yang half
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, rad - 1, -Math.PI * 0.5, Math.PI * 0.5, false);
    ctx.arc(0, rad * 0.5, rad * 0.5, Math.PI * 0.5, -Math.PI * 0.5, true);
    ctx.arc(0, -rad * 0.5, rad * 0.5, Math.PI * 0.5, -Math.PI * 0.5, false);
    ctx.closePath();
    ctx.globalAlpha = fade2 * p2 * 0.96;
    ctx.fillStyle = PAL.amberSilk;
    ctx.fill();
    ctx.restore();

    // Mineral Cinnabar & Verdigris focus eyes
    ctx.fillStyle = PAL.cinnabar;
    ctx.beginPath();
    ctx.arc(0, -rad * 0.5, 13 * p2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PAL.verdigris;
    ctx.beginPath();
    ctx.arc(0, rad * 0.5, 13 * p2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = fade2;
    ctx.font = '300 74px "Songti TC", "Noto Serif TC", serif';
    ctx.fillStyle = PAL.amberSilk;
    drawClipRevealText(ctx, '一生二', CX, CY - 295, {
      progress: invLerp(5.85, 6.5, t),
      tracking: 26,
      slidePx: 18,
      clipHeight: 110,
    });
    ctx.restore();
  }

  // Phase 3 (6.95 - 8.35): 二生三 — Gold, Malachite Jade & Coral Vermilion Harmonic Mandala
  if (t >= 6.95 && t < 8.4) {
    const p3 = easeApple(invLerp(7.0, 7.8, t));
    const fade3 = 1 - smoothstep(invLerp(7.95, 8.35, t));
    const radii = [278, 278 / PHI, 278 / (PHI * PHI)];
    const ringColors = [PAL.gold, '#34A387', '#E05A47'];

    ctx.save();
    ctx.globalAlpha = fade3;
    ctx.translate(CX, CY);

    for (let i = 0; i < 3; i++) {
      const rp = clamp((p3 - i * 0.1) / 0.78);
      const r = radii[i] * easeOutCubic(rp);
      ctx.save();
      ctx.rotate((i % 2 === 0 ? 1 : -1) * (t - 7.0) * (0.35 + i * 0.2));
      ctx.strokeStyle = ringColors[i];
      ctx.lineWidth = i === 0 ? 1.8 : 1.4;
      ctx.globalAlpha = fade3 * 0.88;
      ctx.setLineDash(i === 2 ? [5, 8] : []);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = ringColors[(i + 1) % 3];
      ctx.beginPath();
      ctx.arc(r, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Sacred equilateral Gold triangle
    ctx.save();
    ctx.rotate((t - 7.0) * 0.22);
    const triR = radii[0] * easeOutCubic(p3);
    ctx.strokeStyle = PAL.gold;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 + (k * Math.PI * 2) / 3;
      const tx = Math.cos(a) * triR;
      const ty = Math.sin(a) * triR;
      if (k === 0) ctx.moveTo(tx, ty);
      else ctx.lineTo(tx, ty);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = fade3;
    ctx.font = '300 74px "Songti TC", "Noto Serif TC", serif';
    ctx.fillStyle = PAL.amberSilk;
    drawClipRevealText(ctx, '二生三', CX, CY - 340, {
      progress: invLerp(7.05, 7.65, t),
      tracking: 26,
      slidePx: 18,
      clipHeight: 110,
    });
    ctx.restore();
  }

  // Phase 4 (8.05 - 9.80): 三生萬物 — 280 Multi-Pigment Phyllotaxis Constellation
  if (t >= 8.05) {
    const p4 = easeOutCubic(invLerp(8.05, 9.5, t));
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const count = 280;
    const speckColors = [PAL.gold, PAL.verdigris, '#34A387', PAL.cinnabar, PAL.amberSilk];

    ctx.save();
    for (let i = 1; i <= count; i++) {
      const angle = i * goldenAngle + (t - 8.05) * 0.28;
      const targetR = Math.sqrt(i / count) * 535 * (0.28 + 0.85 * p4);
      const px = CX + Math.cos(angle) * targetR;
      const py = CY + Math.sin(angle) * targetR * 0.84;
      const prevAngle = angle - 0.09;
      const prevR = targetR * 0.93;
      const lx = CX + Math.cos(prevAngle) * prevR;
      const ly = CY + Math.sin(prevAngle) * prevR * 0.84;

      const col = speckColors[i % speckColors.length];
      ctx.strokeStyle = col;
      ctx.lineWidth = i % 3 === 0 ? 1.4 : 0.95;
      ctx.globalAlpha = clamp(p4 * 1.4) * 0.58;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px, py, i % 4 === 0 ? 2.8 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const titleP = invLerp(8.15, 9.0, t);
    ctx.save();
    ctx.fillStyle = '#0D1626';
    ctx.globalAlpha = 0.68 * easeApple(titleP);
    ctx.fillRect(CX - 285, CY - 60, 570, 120);
    ctx.strokeStyle = PAL.gold;
    ctx.lineWidth = 1;
    ctx.strokeRect(CX - 284.5, CY - 59.5, 569, 119);
    ctx.globalAlpha = 1;
    ctx.font = '300 84px "Songti TC", "Noto Serif TC", serif';
    ctx.fillStyle = PAL.amberSilk;
    drawClipRevealText(ctx, '三生萬物', CX, CY, {
      progress: titleP,
      tracking: lerp(42, 26, easeApple(titleP)),
      slidePx: 22,
      clipHeight: 130,
    });
    ctx.restore();
  }

  ctx.restore();

  // Triple staggered Prismatic Curtain Wipe hairlines (Gold, Turquoise, Indigo)
  if (wipeP > 0) {
    const cutX = lerp(0, W, wipeP);
    drawHairline(ctx, cutX, 0, cutX, H, 1, PAL.gold, 2.5, false);
    drawHairline(ctx, cutX - 18, 0, cutX - 18, H, 1, PAL.verdigris, 1.5, false);
    drawHairline(ctx, cutX - 34, 0, cutX - 34, H, 1, PAL.azurite, 1.0, false);
  }
}

// -----------------------------------------------------------------------------
// ACT III (9.80 - 15.00s): 千里江山 · 上善若水
// -----------------------------------------------------------------------------
function renderAct3(ctx, t) {
  if (t < 9.2 || t >= 15.05) return;

  const wipeInP = t < 9.8 ? easeInOutQuint(invLerp(9.2, 9.8, t)) : 1.0;
  const exitShredP = t >= 14.45 ? easeInOutCubic(invLerp(14.45, 15.0, t)) : 0;
  const alphaOut = 1 - smoothstep(invLerp(14.62, 15.0, t));

  ctx.save();
  if (wipeInP < 1.0) {
    ctx.beginPath();
    ctx.rect(0, 0, lerp(0, W, wipeInP), H);
    ctx.clip();
  }
  ctx.globalAlpha = alphaOut;

  // 4 Parallax 《千里江山圖》 Mineral Mountain Layers (Ochre Gold, Azurite, Malachite, Indigo-Emerald)
  const layers = [
    { yBase: 510, amp: 92, freq: 0.0022, speed: 18, fill: 'rgba(217, 155, 67, 0.22)', rim: 'rgba(217, 155, 67, 0.45)', seed: 11 },
    { yBase: 582, amp: 80, freq: 0.0028, speed: 28, fill: 'rgba(31, 86, 115, 0.28)', rim: 'rgba(63, 163, 154, 0.48)', seed: 27 },
    { yBase: 660, amp: 66, freq: 0.0036, speed: 40, fill: 'rgba(45, 122, 99, 0.30)', rim: 'rgba(130, 195, 170, 0.45)', seed: 43 },
    { yBase: 745, amp: 50, freq: 0.0046, speed: 58, fill: 'rgba(22, 54, 68, 0.24)', rim: 'rgba(31, 86, 115, 0.36)', seed: 61 },
  ];

  const mtnP = smoothstep(invLerp(9.55, 10.65, t));
  for (let li = 0; li < layers.length; li++) {
    const L = layers[li];
    const grad = ctx.createLinearGradient(0, L.yBase - L.amp, 0, H);
    grad.addColorStop(0, L.fill);
    grad.addColorStop(0.68, 'rgba(246, 239, 226, 0.04)');
    grad.addColorStop(1, 'rgba(246, 239, 226, 0)');

    ctx.save();
    ctx.globalAlpha = alphaOut * mtnP;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, H);
    const pts = [];
    for (let x = 0; x <= W; x += 22) {
      const nx = (x + (t - 9.8) * L.speed) * L.freq;
      const h =
        Math.sin(nx * 1.3 + L.seed) * L.amp * 0.55 +
        Math.cos(nx * 2.7 - L.seed * 0.4) * L.amp * 0.3 +
        (noise2D(nx * 1.9, L.seed) - 0.5) * L.amp * 0.45;
      const y = lerp(L.yBase + h, L.yBase, exitShredP * 0.72);
      pts.push([x, y]);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Mineral crest rim highlight
    ctx.strokeStyle = L.rim;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
      else ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
    ctx.restore();
  }

  // 10 Flowing Chromatic Water Ribbons
  const waterIn = easeOutCubic(invLerp(9.75, 11.1, t));
  const streamColors = [PAL.azurite, PAL.verdigris, PAL.malachite, PAL.goldDeep];
  for (let s = 0; s < 10; s++) {
    const baseY = 570 + s * 35;
    ctx.save();
    ctx.strokeStyle = streamColors[s % streamColors.length];
    ctx.lineWidth = s % 2 === 0 ? 1.85 : 1.05;
    ctx.globalAlpha = alphaOut * waterIn * (0.22 + (s % 4) * 0.08);
    ctx.beginPath();
    const maxX = lerp(0, W, waterIn);
    for (let x = 0; x <= maxX; x += 16) {
      const wave =
        Math.sin(x * 0.0046 - (t - 9.8) * (1.55 + s * 0.14) + s * 0.9) * (24 - s * 1.1) +
        Math.cos(x * 0.009 + (t - 9.8) * 0.9 + s) * 10;
      const y = lerp(baseY + wave, 540 + (s - 4.5) * 56, exitShredP);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Right architectural margin & vertical verse
  const marginX = 1660;
  drawHairline(ctx, marginX, 130, marginX, 950, invLerp(9.8, 10.75, t), PAL.mistLine, 1, false);
  ctx.save();
  ctx.font = '300 32px "Songti TC", "Noto Serif TC", serif';
  ctx.fillStyle = PAL.inkSoft;
  drawVerticalText(ctx, '處眾人之所惡 故幾於道', 1755, 220, 48, invLerp(11.0, 13.0, t), {
    slidePx: 14,
    stagger: 0.07,
    gapScale: 0.72,
  });
  ctx.restore();

  // Upper-left hero typography
  ctx.save();
  ctx.font = '400 17px "Cormorant Garamond", "Baskerville", serif';
  ctx.fillStyle = '#9E7232';
  drawClipRevealText(ctx, 'CHAPTER VIII  ·  LIKE WATER', 150, 175, {
    progress: invLerp(9.95, 10.75, t),
    tracking: 7,
    align: 'left',
    slidePx: 12,
    clipHeight: 40,
  });

  const heroP = easeApple(invLerp(10.05, 11.3, t));
  const chars = ['上', '善', '若', '水'];
  ctx.font = '300 124px "Songti TC", "Noto Serif TC", serif';
  ctx.fillStyle = PAL.inkDeep;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    const cp = clamp((heroP - i * 0.1) / 0.65);
    const ce = easeApple(cp);
    const cx = 148 + i * 164;
    const floatY = Math.sin(t * 2.0 - i * 0.65) * 5.5 * (1 - exitShredP);
    const cy = 285 + floatY + (1 - ce) * 26;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - 20, 200, 170, 185);
    ctx.clip();
    ctx.globalAlpha = alphaOut * ce;
    ctx.fillText(chars[i], cx, cy);
    ctx.restore();
  }

  // Gold-to-Jade 1px gradient rule
  const ruleP = easeApple(invLerp(10.65, 11.65, t));
  if (ruleP > 0) {
    const xEnd = lerp(150, 790, ruleP);
    const rGrad = ctx.createLinearGradient(150, 392, 790, 392);
    rGrad.addColorStop(0, '#9E7232');
    rGrad.addColorStop(1, PAL.malachite);
    drawHairline(ctx, 150, 392, xEnd, 392, 1, rGrad, 1.5, false);
  }

  ctx.font = '300 34px "Songti TC", "Noto Serif TC", serif';
  ctx.fillStyle = PAL.inkWater;
  drawClipRevealText(ctx, '水善利萬物而不爭', 150, 448, {
    progress: invLerp(11.0, 12.2, t),
    tracking: 12,
    align: 'left',
    slidePx: 18,
    clipHeight: 68,
  });
  ctx.restore();

  ctx.restore();
}

// -----------------------------------------------------------------------------
// ACT IV (15.00 - 20.20s): 丹青破執 · 為道日損 (CHROMATIC CLIMAX)
// -----------------------------------------------------------------------------
const ENTROPY_GLYPHS = ['繁', '思', '雜', '念', '逐', '噪', '急', '盈', '訊', '忙', '執', '累'];
const ENTROPY_COLORS = ['#235D82', '#C94632', '#C98A2E', '#2B7A62'];

const ENTROPY_ITEMS_V2 = (() => {
  const rng = mulberry32(4899);
  const items = [];
  for (let i = 0; i < 145; i++) {
    const col = Math.floor(rng() * 12);
    const row = Math.floor(rng() * 7);
    const bx = 120 + col * 145 + (rng() - 0.5) * 90;
    const by = 95 + row * 135 + (rng() - 0.5) * 70;
    const w = 48 + rng() * 210;
    const h = 36 + rng() * 150;
    const type = i % 4;
    const appearAt = 15.0 + (i / 145) * 1.78;
    const vx = (bx - CX) * (0.95 + rng() * 1.15) + (rng() - 0.5) * 340;
    const vy = (by - CY) * (0.95 + rng() * 1.15) + (rng() - 0.5) * 280;
    items.push({
      bx,
      by,
      w,
      h,
      type,
      appearAt,
      glyph: ENTROPY_GLYPHS[i % ENTROPY_GLYPHS.length],
      color: ENTROPY_COLORS[i % ENTROPY_COLORS.length],
      vx,
      vy,
      rot: (rng() - 0.5) * 0.65,
      tone: rng(),
    });
  }
  return items;
})();

function renderAct4(ctx, t, slashPath) {
  if (t < 15.0 || t >= 20.25) return;
  const masterAlpha = 1 - smoothstep(invLerp(19.75, 20.2, t));

  ctx.save();
  ctx.globalAlpha = masterAlpha;

  // PHASE A (15.00 - 16.90): Vivid Chromatic Overload & Detonation
  if (t < 17.55) {
    const isSlashed = t >= 16.9;
    const explodeP = isSlashed ? easeOutCubic(invLerp(16.9, 17.52, t)) : 0;
    const chaosFade = isSlashed ? 1 - explodeP : 1;

    if (chaosFade > 0.002) {
      for (let i = 0; i < ENTROPY_ITEMS_V2.length; i++) {
        const it = ENTROPY_ITEMS_V2[i];
        if (t < it.appearAt) continue;
        const pop = easeOutCubic(invLerp(it.appearAt, it.appearAt + 0.14, t));
        const px = it.bx + it.vx * explodeP;
        const py = it.by + it.vy * explodeP;

        ctx.save();
        ctx.translate(px, py);
        if (isSlashed) ctx.rotate(it.rot * explodeP * 2.5);
        ctx.globalAlpha = masterAlpha * pop * chaosFade * (0.34 + it.tone * 0.36);

        if (it.type === 0) {
          ctx.strokeStyle = it.color;
          ctx.lineWidth = 1.1;
          ctx.strokeRect(-it.w * 0.5, -it.h * 0.5, it.w, it.h);
        } else if (it.type === 1) {
          ctx.strokeStyle = it.color;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(-it.w * 0.45, 0);
          ctx.lineTo(it.w * 0.45, 0);
          ctx.moveTo(0, -it.h * 0.45);
          ctx.lineTo(0, it.h * 0.45);
          ctx.stroke();
        } else if (it.type === 2) {
          ctx.font = '300 34px "Songti TC", "Noto Serif TC", serif';
          ctx.fillStyle = it.color;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(it.glyph, 0, 0);
        } else {
          ctx.strokeStyle = it.color;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(0, 0, it.h * 0.25, 0, Math.PI * (0.4 + it.tone));
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    const learnIn = easeOutQuart(invLerp(15.1, 15.65, t));
    const learnScale = lerp(0.92, 1.06, invLerp(15.1, 16.9, t));
    const learnAlpha = isSlashed ? Math.max(0, 1 - invLerp(16.9, 17.1, t)) : learnIn;
    if (learnAlpha > 0.002) {
      ctx.save();
      ctx.translate(CX, CY);
      ctx.scale(learnScale, learnScale);
      ctx.globalAlpha = masterAlpha * learnAlpha * 0.94;
      ctx.fillStyle = PAL.silk;
      ctx.fillRect(-310, -82, 620, 164);
      ctx.strokeStyle = PAL.cinnabarDeep;
      ctx.lineWidth = 1.25;
      ctx.strokeRect(-309.5, -81.5, 619, 163);

      ctx.globalAlpha = masterAlpha * learnAlpha;
      ctx.font = '400 84px "Noto Serif TC", "Songti TC", serif';
      ctx.fillStyle = PAL.inkDeep;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, '為學日益', 0, 2, lerp(28, 12, invLerp(15.1, 16.9, t)), 'center');
      ctx.restore();
    }
  }

  // PHASE B (16.90 - 17.48): DUAL-PIGMENT CINNABAR VERMILION + MOLTEN GOLD SLASH
  if (t >= 16.88 && t < 17.52) {
    const slashP = easeOutExpo(invLerp(16.88, 17.15, t));
    const slashFade = 1 - smoothstep(invLerp(17.14, 17.5, t));
    drawChromaticSumiStroke(ctx, slashPath, slashP, {
      colorStops: [
        [0.0, '#D94B38'],
        [0.45, '#E8B96A'],
        [0.82, '#C4422E'],
        [1.0, '#2D7A63'],
      ],
      haloRgb: '217, 75, 56',
      goldEdge: true,
      goldColor: '#F0C064',
      alpha: masterAlpha * slashFade,
      bristleCount: 48,
      feibaiStart: 0.42,
      splatter: true,
      seed: 1690,
    });
  }

  // PHASE C (17.45 - 20.20): 為道日損 — Subtracted Chromatic Stillness
  if (t >= 17.45) {
    const cleanP = easeApple(invLerp(17.48, 18.4, t));
    const retractP = t >= 19.75 ? easeInOutCubic(invLerp(19.75, 20.2, t)) : 0;

    const gx = Math.round(W * (1 - 1 / PHI)); // ~733
    const gy = Math.round(H * (1 / PHI) + 60); // ~727
    const lineSpan = (1 - retractP) * cleanP;
    if (lineSpan > 0.002) {
      drawHairline(ctx, 180, gy, W - 180, gy, lineSpan, '#C9BFA9', 1, true);
      drawHairline(ctx, gx, 120, gx, 260, lineSpan, '#8E744B', 1, false);
      drawHairline(ctx, gx, 648, gx, H - 120, lineSpan, '#8E744B', 1, false);

      // Luminous Cinnabar dot + faint Gold halo at golden intersection
      ctx.save();
      ctx.globalAlpha = masterAlpha * cleanP * (1 - retractP) * 0.35;
      ctx.strokeStyle = PAL.gold;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(gx + 0.5, gy + 0.5, 11 * cleanP, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = masterAlpha * cleanP * (1 - retractP);
      ctx.fillStyle = PAL.cinnabarDeep;
      ctx.beginPath();
      ctx.arc(gx + 0.5, gy + 0.5, 5 * cleanP, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.font = '400 17px "Cormorant Garamond", "Baskerville", serif';
    ctx.fillStyle = '#9E7232';
    drawClipRevealText(ctx, 'CHAPTER XLVIII  ·  DE-ENTROPY', CX, 315, {
      progress: invLerp(17.7, 18.5, t),
      tracking: 8,
      slidePx: 14,
      clipHeight: 40,
    });

    const titleP = invLerp(17.55, 18.7, t);
    ctx.font = '300 108px "Songti TC", "Noto Serif TC", serif';
    ctx.fillStyle = '#18222E';
    drawClipRevealText(ctx, '為道日損', CX, 468, {
      progress: titleP,
      tracking: lerp(44, 30, easeApple(titleP)),
      slidePx: 26,
      clipHeight: 155,
    });

    ctx.font = '300 32px "Songti TC", "Noto Serif TC", serif';
    ctx.fillStyle = '#42545A';
    drawClipRevealText(ctx, '損之又損　以至於無為', CX, 590, {
      progress: invLerp(18.2, 19.2, t),
      tracking: 12,
      slidePx: 16,
      clipHeight: 65,
    });
    ctx.restore();
  }

  ctx.restore();
}

// -----------------------------------------------------------------------------
// ACT V (20.20 - 24.60s): 潑彩圓相 · 致虛守靜 (MULTI-PIGMENT ENSO)
// -----------------------------------------------------------------------------
function renderAct5(ctx, t, ensoPath) {
  if (t < 20.15 || t >= 24.75) return;

  const enterP = smoothstep(invLerp(20.15, 20.48, t));
  const openP = t >= 24.0 ? easeInOutCubic(invLerp(24.0, 24.65, t)) : 0;
  const masterAlpha = enterP * (1 - openP);

  // Celadon-tinted '靜' watermark
  const wmAlpha = enterP * (1 - openP) * 0.065;
  if (wmAlpha > 0.001) {
    ctx.save();
    ctx.globalAlpha = wmAlpha;
    ctx.font = '400 420px "Kaiti TC", "Noto Serif TC", serif';
    ctx.fillStyle = PAL.malachite;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('靜', CX, 520);
    ctx.restore();
  }

  // Hero 48-bristle Multi-Pigment Enso (20.40 -> 22.70)
  const strokeP = easeInOutCubic(invLerp(20.4, 22.7, t));
  drawChromaticSumiStroke(ctx, ensoPath, strokeP, {
    colorStops: [
      [0.0, '#162438'],  // Midnight Indigo
      [0.32, '#1E6F78'], // Azurite Teal
      [0.64, '#2F8A6B'], // Malachite Jade
      [0.86, '#D49A42'], // Burnished Gold
      [1.0, '#A84D38'],  // Dry Cinnabar-Umber feibai
    ],
    haloRgb: '47, 138, 107',
    goldEdge: true,
    goldColor: '#E6B55C',
    alpha: enterP * (1 - openP),
    bristleCount: 48,
    feibaiStart: 0.56,
    splatter: true,
    seed: 5502,
    scale: lerp(1.0, 2.75, openP),
    cx: CX,
    cy: 520,
  });

  ctx.save();
  ctx.globalAlpha = masterAlpha;
  const innerP = invLerp(21.65, 22.85, t);
  if (innerP > 0) {
    ctx.font = '300 54px "Songti TC", "Noto Serif TC", serif';
    ctx.fillStyle = '#18222E';
    drawClipRevealText(ctx, '致虛極　守靜篤', CX, 520, {
      progress: innerP,
      tracking: lerp(14, 20, easeApple(innerP)),
      slidePx: 20,
      clipHeight: 96,
    });
  }

  const subP = invLerp(22.4, 23.5, t);
  if (subP > 0) {
    ctx.font = '300 28px "Songti TC", "Noto Serif TC", serif';
    ctx.fillStyle = PAL.inkSoft;
    drawClipRevealText(ctx, '萬物並作　吾以觀復', CX, 908, {
      progress: subP,
      tracking: 12,
      slidePx: 14,
      clipHeight: 56,
    });

    ctx.font = '400 16px "Cormorant Garamond", "Baskerville", serif';
    ctx.fillStyle = '#9E7232';
    drawClipRevealText(ctx, 'CHAPTER XVI  ·  RETURN TO STILLNESS', CX, 962, {
      progress: invLerp(22.65, 23.7, t),
      tracking: 6,
      slidePx: 10,
      clipHeight: 36,
    });
  }
  ctx.restore();
}

// -----------------------------------------------------------------------------
// ACT VI (24.60 - 30.00s): 大道至簡 · 簡家旗 · 朱印落款
// -----------------------------------------------------------------------------
function renderAct6(ctx, t, sealCanvas) {
  if (t < 24.45) return;

  const enterP = smoothstep(invLerp(24.45, 24.95, t));
  const toSeal = t >= 27.1 ? easeInOutCubic(invLerp(27.1, 27.65, t)) : 0;
  const fadeOld = t >= 27.1 ? 1 - smoothstep(invLerp(27.1, 27.55, t)) : 1;
  const finalFadeOut = t > 29.35 ? 1 - easeInOutCubic(invLerp(29.35, 30.0, t)) : 1;

  ctx.save();
  ctx.globalAlpha = finalFadeOut;

  // Sharp 90-degree gallery mat frame + burnished Gold & Jade corner crosshairs
  const frameP = easeApple(invLerp(24.6, 25.4, t));
  const frameAlpha = enterP * (1 - toSeal * 0.45) * finalFadeOut;
  if (frameP > 0 && frameAlpha > 0.002) {
    const pad = 68;
    const xL = pad, xR = W - pad, yT = pad, yB = H - pad;
    ctx.save();
    ctx.globalAlpha = frameAlpha;
    drawHairline(ctx, xL, yT, xR, yT, frameP, PAL.mistLine, 1, true);
    drawHairline(ctx, xL, yB, xR, yB, frameP, PAL.mistLine, 1, true);
    drawHairline(ctx, xL, yT, xL, yB, frameP, PAL.mistLine, 1, true);
    drawHairline(ctx, xR, yT, xR, yB, frameP, PAL.mistLine, 1, true);

    const corners = [[xL, yT], [xR, yT], [xL, yB], [xR, yB]];
    for (const [cx, cy] of corners) {
      drawHairline(ctx, cx - 10, cy, cx + 10, cy, frameP, PAL.goldDeep, 1.2, true);
      drawHairline(ctx, cx, cy - 10, cx, cy + 10, frameP, PAL.malachite, 1.2, true);
    }
    ctx.restore();
  }

  // Luminous 3-layer Malachite Jade, Azurite Mist & Gold Leaf horizon lines
  const horP = easeOutCubic(invLerp(24.8, 25.9, t));
  const horAlpha = enterP * fadeOld * finalFadeOut;
  if (horP > 0 && horAlpha > 0.002) {
    const maxX = lerp(96, W - 96, horP);
    const curves = [
      { col: PAL.malachite, a: 0.62, lw: 1.5, fn: (u) => 842 - Math.sin(u * Math.PI) * 26 - Math.sin(u * Math.PI * 2.4 + 0.5) * 14 },
      { col: PAL.azurite, a: 0.45, lw: 1.2, fn: (u) => 854 - Math.cos(u * Math.PI * 1.6 - 0.3) * 18 },
      { col: PAL.goldDeep, a: 0.42, lw: 1.0, fn: (u) => 866 - Math.sin(u * Math.PI * 2.1 + 1.0) * 11 },
    ];
    for (const cv of curves) {
      ctx.save();
      ctx.globalAlpha = horAlpha * cv.a;
      ctx.strokeStyle = cv.col;
      ctx.lineWidth = cv.lw;
      ctx.beginPath();
      for (let x = 96; x <= maxX; x += 20) {
        const y = cv.fn((x - 96) / (W - 192));
        if (x === 96) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  // Vertical glide into serene final museum lockup
  const ebY = lerp(248, 260, toSeal);
  const titleY = lerp(376, 368, toSeal);
  const divY = lerp(488, 466, toSeal);
  const nameY = lerp(558, 534, toSeal);
  const enY = lerp(614, 588, toSeal);

  // Eyebrow: DAO IS SIMPLE
  const ebP = t < 27.1 ? invLerp(25.4, 26.1, t) : 1;
  if (ebP > 0) {
    ctx.save();
    ctx.font = '500 20px "Cormorant Garamond", "Baskerville", serif';
    ctx.fillStyle = '#9E7232';
    drawClipRevealText(ctx, 'DAO IS SIMPLE', CX, ebY, {
      progress: ebP,
      tracking: 12,
      slidePx: 14,
      clipHeight: 44,
    });
    ctx.restore();
  }

  // Monumental 大道至簡 with gold+jade emergence bloom
  const brandP = t < 27.1 ? invLerp(24.7, 26.0, t) : 1;
  if (brandP > 0) {
    const brandChars = ['大', '道', '至', '簡'];
    const track = lerp(92, 56, easeApple(brandP));
    ctx.save();
    ctx.font = '300 132px "Songti TC", "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const charW = ctx.measureText('道').width;
    const totalW = charW * 4 + track * 3;
    const startX = CX - totalW * 0.5 + charW * 0.5;
    for (let i = 0; i < 4; i++) {
      const cp = t < 27.1 ? clamp((brandP - i * 0.1) / 0.65) : 1;
      const ce = easeApple(cp);
      if (ce <= 0.002) continue;
      const x = startX + i * (charW + track);
      const y = titleY + (1 - ce) * 26;
      if (ce < 0.98) {
        ctx.save();
        ctx.globalAlpha = finalFadeOut * (1 - ce) * 0.34;
        ctx.fillStyle = i % 2 === 0 ? PAL.gold : PAL.verdigris;
        ctx.beginPath();
        ctx.arc(x, titleY, 62 * ce, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 95, titleY - 88, 190, 176);
      ctx.clip();
      ctx.globalAlpha = finalFadeOut * ce;
      ctx.fillStyle = '#1A1F26';
      ctx.fillText(brandChars[i], x, y);
      ctx.restore();
    }
    ctx.restore();
  }

  // Gold-to-Jade gradient 1px divider
  const divP = t < 27.1 ? easeApple(invLerp(25.5, 26.3, t)) : 1;
  if (divP > 0) {
    const halfSpan = lerp(320, 240, toSeal) * divP;
    const dGrad = ctx.createLinearGradient(CX - halfSpan, divY, CX + halfSpan, divY);
    dGrad.addColorStop(0, PAL.goldDeep);
    dGrad.addColorStop(0.5, PAL.cinnabarDeep);
    dGrad.addColorStop(1, PAL.malachite);
    drawHairline(ctx, CX - halfSpan, divY, CX + halfSpan, divY, 1, dGrad, 1.35, false);
  }

  // 簡家旗 + CHIA CHI CHIEN
  const nameP = t < 27.1 ? invLerp(25.6, 26.45, t) : 1;
  if (nameP > 0) {
    ctx.save();
    ctx.font = '400 52px "Noto Serif TC", "Songti TC", serif';
    ctx.fillStyle = '#1A1F26';
    drawClipRevealText(ctx, '簡家旗', CX, nameY, {
      progress: nameP,
      tracking: 24,
      slidePx: 18,
      clipHeight: 84,
    });

    ctx.font = '400 24px "Cormorant Garamond", "Baskerville", serif';
    ctx.fillStyle = '#6B665D';
    drawClipRevealText(ctx, 'CHIA CHI CHIEN', CX, enY, {
      progress: t < 27.1 ? invLerp(25.8, 26.6, t) : 1,
      tracking: 10,
      slidePx: 12,
      clipHeight: 46,
    });
    ctx.restore();
  }

  // Manifesto & 3 pillars (fade out gracefully for seal finale)
  if (fadeOld > 0.002) {
    const manP = t < 27.1 ? invLerp(26.15, 26.95, t) : 1;
    const pilP = t < 27.1 ? invLerp(26.45, 27.1, t) : 1;
    ctx.save();
    ctx.globalAlpha = finalFadeOut * fadeOld;
    if (manP > 0) {
      ctx.font = '300 32px "Songti TC", "Noto Serif TC", serif';
      ctx.fillStyle = '#3D4648';
      drawClipRevealText(ctx, '做幸福的事　讓幸福變成有價值的事', CX, 708, {
        progress: manP,
        tracking: 8,
        slidePx: 16,
        clipHeight: 62,
      });
    }
    if (pilP > 0) {
      const pe = easeApple(pilP);
      ctx.globalAlpha = finalFadeOut * fadeOld * pe;
      ctx.font = '400 21px "Noto Serif TC", "Songti TC", serif';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = PAL.malachite;
      drawTrackedText(ctx, '雲南 × 台灣', CX - 305, 796, 5, 'center');
      ctx.fillStyle = '#9E7232';
      drawTrackedText(ctx, '幸福行為藝術家', CX, 796, 5, 'center');
      ctx.fillStyle = PAL.azurite;
      drawTrackedText(ctx, '一人公司', CX + 295, 796, 6, 'center');

      drawHairline(ctx, CX - 165, 782, CX - 165, 810, pe, PAL.mistLine, 1, true);
      drawHairline(ctx, CX + 165, 782, CX + 165, 810, pe, PAL.mistLine, 1, true);
    }
    ctx.restore();
  }

  // THE CINNABAR SEAL IMPACT (t = 27.60s)
  if (t >= 27.6) {
    drawChromaticSealStamp(ctx, sealCanvas, CX, 706, 98, invLerp(27.6, 28.4, t), finalFadeOut);
  }

  // Quiet editorial colophon
  const coloP = invLerp(28.0, 29.0, t);
  if (coloP > 0) {
    ctx.save();
    ctx.font = '300 26px "Songti TC", "Noto Serif TC", serif';
    ctx.fillStyle = '#3D4648';
    drawClipRevealText(ctx, '功成而弗居', CX, 868, {
      progress: coloP,
      tracking: 16,
      slidePx: 14,
      clipHeight: 54,
    });

    ctx.font = '400 19px "Cormorant Garamond", "Baskerville", serif';
    ctx.fillStyle = '#9E7232';
    drawClipRevealText(ctx, 'daoissimple.com', CX, 916, {
      progress: invLerp(28.2, 29.15, t),
      tracking: 6,
      slidePx: 10,
      clipHeight: 40,
    });
    ctx.restore();
  }

  ctx.restore();
}

export function renderChromaticActs(ctx, t, assets) {
  renderAct1(ctx, t);
  renderAct2(ctx, t);
  renderAct3(ctx, t);
  renderAct4(ctx, t, assets.slashPath);
  renderAct5(ctx, t, assets.ensoPath);
  renderAct6(ctx, t, assets.sealCanvas);
}
