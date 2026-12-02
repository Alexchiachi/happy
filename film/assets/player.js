// player.js — True Lazy-Import 30s Chromatic Player for happy/about.html & happy/film/
const V_WIDTH = 1920;
const V_HEIGHT = 1080;
const DURATION = 30.0;
const END_HOLD_T = 28.8; // Hold serenely on the final cinnabar seal colophon

const stage = document.getElementById('film-stage');
const canvas = document.getElementById('film-canvas');
const poster = document.getElementById('film-poster');
const startOverlay = document.getElementById('film-start-overlay');
const startBtn = document.getElementById('film-start-btn');
const endCard = document.getElementById('film-end-card');
const replayBtn = document.getElementById('film-replay-btn');
const bar = document.getElementById('film-bar');
const playBtn = document.getElementById('film-play-btn');
const muteBtn = document.getElementById('film-mute-btn');
const fsBtn = document.getElementById('film-fs-btn');
const scrub = document.getElementById('film-scrub');
const timeEl = document.getElementById('film-time');
const audio = document.getElementById('film-audio');

const isZhHans = (document.documentElement.lang || '').toLowerCase().includes('hans');
const L = isZhHans
  ? { play: '播放', pause: '暂停', soundOn: '声音：开', soundOff: '声音：关', fs: '全屏', exitFs: '退出全屏' }
  : { play: '播放', pause: '暫停', soundOn: '聲音：開', soundOff: '聲音：關', fs: '全螢幕', exitFs: '退出全螢幕' };

let ctx = null;
let inkBg = null;
let paperPattern = null;
let assets = null;
let scenesMod = null;
let easingMod = null;
let booted = false;
let bootPromise = null;
let playing = false;
let muted = false;
let currentTime = 0;
let lastWall = 0;
let rafId = 0;
let renderW = V_WIDTH;
let renderH = V_HEIGHT;

function fmtTime(sec) {
  const s = Math.max(0, Math.min(DURATION, sec));
  const whole = Math.floor(s);
  const tenths = Math.floor((s - whole) * 10);
  return `00:${String(whole).padStart(2, '0')}.${tenths} / 00:30`;
}

function chooseResolution() {
  const isCompact = window.innerWidth < 768 && (window.devicePixelRatio || 1) < 1.5;
  renderW = isCompact ? 1280 : 1920;
  renderH = isCompact ? 720 : 1080;
  if (canvas) {
    canvas.width = renderW;
    canvas.height = renderH;
  }
}

async function bootEngine() {
  if (booted) return;
  if (bootPromise) return bootPromise;

  bootPromise = (async () => {
    const [shadersMod, brushMod, sealMod, scMod, eaMod] = await Promise.all([
      import('./shaders_v2.js'),
      import('./brush_v2.js'),
      import('./seal_v2.js'),
      import('./scenes_v2.js'),
      import('./easing.js'),
    ]);

    scenesMod = scMod;
    easingMod = eaMod;
    chooseResolution();
    ctx = canvas.getContext('2d', { alpha: false });
    const bgW = renderW >= 1920 ? 960 : 640;
    const bgH = renderW >= 1920 ? 540 : 360;
    inkBg = shadersMod.createChromaticBackground(bgW, bgH);
    const grain = shadersMod.createPaperGrainTile(512);
    paperPattern = ctx.createPattern(grain, 'repeat');
    assets = {
      ensoPath: brushMod.precomputeEnsoPath(960, 520, 305, 260),
      slashPath: brushMod.precomputeSlashPath(90),
      sealCanvas: sealMod.createChromaticSealCanvas(240),
    };

    booted = true;
    if (poster) poster.hidden = true;
    if (startOverlay) startOverlay.hidden = true;
    if (bar) bar.hidden = false;
    if (canvas) canvas.hidden = false;
  })();

  return bootPromise;
}

function renderFrameAt(t) {
  if (!booted || !ctx || !scenesMod || !easingMod) return;
  const time = easingMod.clamp(t, 0, DURATION);
  const env = scenesMod.getChromaticEnvAt(time);
  const bgCanvas = inkBg.render(env);

  const sx = renderW / V_WIDTH;
  const sy = renderH / V_HEIGHT;

  ctx.save();
  ctx.setTransform(sx, 0, 0, sy, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bgCanvas, 0, 0, V_WIDTH, V_HEIGHT);

  ctx.translate(env.shakeX, env.shakeY);
  scenesMod.renderChromaticActs(ctx, time, assets);
  ctx.restore();

  if (paperPattern) {
    ctx.save();
    ctx.setTransform(sx, 0, 0, sy, 0, 0);
    ctx.globalAlpha = 0.045;
    ctx.fillStyle = paperPattern;
    ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);
    ctx.restore();
  }
}

function updateUI() {
  if (scrub) scrub.value = currentTime.toFixed(2);
  if (timeEl) timeEl.textContent = fmtTime(currentTime);
  if (playBtn) {
    playBtn.textContent = playing ? L.pause : L.play;
    playBtn.setAttribute('aria-pressed', String(playing));
  }
  if (muteBtn) {
    muteBtn.textContent = muted ? L.soundOff : L.soundOn;
    muteBtn.setAttribute('aria-pressed', String(muted));
  }
  if (fsBtn) {
    fsBtn.textContent = document.fullscreenElement === stage ? L.exitFs : L.fs;
  }
}

function finishPlayback() {
  playing = false;
  currentTime = END_HOLD_T;
  if (audio && !audio.paused) audio.pause();
  renderFrameAt(END_HOLD_T);
  if (endCard) endCard.hidden = false;
  updateUI();
}

function tick(now) {
  if (!playing) {
    rafId = 0;
    return;
  }
  const dt = Math.min(0.1, Math.max(0, (now - lastWall) / 1000));
  lastWall = now;

  if (audio && !muted && !audio.paused && !audio.ended && audio.readyState >= 2) {
    currentTime = audio.currentTime;
  } else {
    currentTime += dt;
  }

  if (currentTime >= DURATION - 0.03 || (audio && audio.ended)) {
    finishPlayback();
    return;
  }

  renderFrameAt(currentTime);
  updateUI();
  rafId = requestAnimationFrame(tick);
}

async function startPlay(fromTime = null) {
  await bootEngine();
  await document.fonts.ready.catch(() => {});
  if (endCard) endCard.hidden = true;
  if (fromTime !== null) currentTime = easingMod.clamp(fromTime, 0, DURATION - 0.1);
  else if (currentTime >= DURATION - 0.2 || currentTime === END_HOLD_T) currentTime = 0;

  playing = true;
  lastWall = performance.now();
  if (audio) {
    audio.muted = muted;
    try {
      audio.currentTime = currentTime;
      if (!muted) await audio.play();
    } catch {
      // Continue silently if browser blocks audio
    }
  }
  renderFrameAt(currentTime);
  updateUI();
  if (!rafId) rafId = requestAnimationFrame(tick);
}

function pausePlay() {
  playing = false;
  if (audio && !audio.paused) audio.pause();
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
  updateUI();
}

async function seekTo(sec) {
  await bootEngine();
  if (endCard) endCard.hidden = true;
  currentTime = easingMod.clamp(sec, 0, DURATION);
  if (audio) {
    try { audio.currentTime = currentTime; } catch {}
  }
  renderFrameAt(currentTime);
  updateUI();
}

if (startBtn) startBtn.addEventListener('click', () => startPlay(0));
if (replayBtn) replayBtn.addEventListener('click', () => startPlay(0));
if (playBtn) playBtn.addEventListener('click', () => (playing ? pausePlay() : startPlay(null)));

if (muteBtn) {
  muteBtn.addEventListener('click', async () => {
    muted = !muted;
    if (audio) {
      audio.muted = muted;
      if (!muted && playing && audio.paused) {
        try {
          audio.currentTime = currentTime;
          await audio.play();
        } catch {}
      }
    }
    updateUI();
  });
}

if (scrub) {
  scrub.addEventListener('input', () => {
    seekTo(parseFloat(scrub.value));
  });
}

if (fsBtn && stage) {
  fsBtn.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === stage) await document.exitFullscreen();
      else if (stage.requestFullscreen) await stage.requestFullscreen();
    } catch {}
    updateUI();
  });
}

document.addEventListener('fullscreenchange', updateUI);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) pausePlay();
});

if ('IntersectionObserver' in window && stage) {
  const io = new IntersectionObserver(
    (entries) => {
      if (entries[0] && !entries[0].isIntersecting && playing) pausePlay();
    },
    { threshold: 0.04 }
  );
  io.observe(stage);
}

document.addEventListener('keydown', (e) => {
  if (!booted) return;
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  if (e.code === 'Space') {
    e.preventDefault();
    playing ? pausePlay() : startPlay(null);
  }
});

document.querySelectorAll('[data-seek]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const t = parseFloat(btn.getAttribute('data-seek') || '0');
    stage?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    startPlay(t);
  });
});

window.__daoFilm = {
  seekTo,
  startPlay,
  pausePlay,
  renderFrameAt,
  getState: () => ({ booted, playing, muted, currentTime, renderW, renderH }),
};

updateUI();
