import { useRef, useEffect, useCallback } from 'react';
import { useGameLoop } from '../../hooks/useGameLoop';
import playerIdleImg  from '../../assets/Player/Poses/player_idle.png';
import playerWalk1Img from '../../assets/Player/Poses/player_walk1.png';
import playerWalk2Img from '../../assets/Player/Poses/player_walk2.png';
import playerJumpImg  from '../../assets/Player/Poses/player_jump.png';
import playerFallImg  from '../../assets/Player/Poses/player_fall.png';
import playerHurtImg  from '../../assets/Player/Poses/player_hurt.png';

/* ─── constants ─────────────────────────────────────────── */
const CW = 800, CH = 450;
const GRAVITY     = 860;
const JUMP_FORCE  = -680;
const BASE_SCROLL = 230;
const LEVEL_LEN   = 9500;
const FINISH_X    = LEVEL_LEN - 200;  // girlfriend world-x
const PX = 120;
const PW = 28, PH = 52;
const GROUND = CH - 65;
const GF_W = 30, GF_H = 54;    // girlfriend sprite size

/* ─── helpers ────────────────────────────────────────────── */
const sr = (n) => { const x = Math.sin(n + 1) * 73141; return x - Math.floor(x); };

function genPalmLayer(seed, count) {
  const trees = []; let x = 0;
  for (let i = 0; i < count; i++) {
    trees.push({ x, h: 80 + sr(seed + i) * 80 });
    x += 90 + sr(seed + i * 3) * 140;
  }
  return trees;
}

function genConfetti(n) {
  const cols = ['#ff6eb4','#ffd700','#00d4ff','#ff6b35','#39ff14','#a855f7','#fff'];
  return Array.from({ length: n }, (_, i) => ({
    x: PX + (Math.random() - 0.5) * 60,
    y: GROUND - 20,
    vx: (Math.random() - 0.5) * 380,
    vy: -200 - Math.random() * 380,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 12,
    w: 6 + Math.random() * 8,
    h: 4 + Math.random() * 6,
    color: cols[i % cols.length],
    life: 1,
  }));
}

/* ─── Draw helpers ───────────────────────────────────────── */
function drawBg(ctx, scrollX, time, farPalms, nearPalms) {
  // Sky: warm sunset
  const sg = ctx.createLinearGradient(0, 0, 0, CH * 0.75);
  sg.addColorStop(0,   '#4c0519');
  sg.addColorStop(0.25,'#b91c1c');
  sg.addColorStop(0.55,'#f97316');
  sg.addColorStop(1,   '#fbbf24');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, CW, CH);

  // Sun
  ctx.shadowBlur = 60; ctx.shadowColor = '#fbbf24';
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath(); ctx.arc(400, 90, 50, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  // Sun shimmer rings
  for (let r = 1; r <= 3; r++) {
    const a = 0.1 - r * 0.025;
    ctx.strokeStyle = `rgba(254,243,199,${a})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(400, 90, 50 + r * 18, 0, Math.PI * 2); ctx.stroke();
  }

  // Ocean
  const og = ctx.createLinearGradient(0, CH * 0.55, 0, CH);
  og.addColorStop(0, '#0c4a6e'); og.addColorStop(1, '#082f49');
  ctx.fillStyle = og; ctx.fillRect(0, CH * 0.55, CW, CH);
  // Wave lines
  ctx.strokeStyle = 'rgba(125,211,252,0.25)'; ctx.lineWidth = 1.5;
  for (let wi = 0; wi < 5; wi++) {
    const wy = CH * 0.56 + wi * 12;
    const wo = (scrollX * 0.3 + wi * 30) % CW;
    ctx.beginPath();
    for (let wx = -wo; wx < CW + 30; wx += 70) {
      ctx.moveTo(wx, wy + Math.sin(time * 1.5 + wx * 0.05) * 3);
      ctx.bezierCurveTo(wx+18, wy-4, wx+42, wy+4, wx+60, wy);
    }
    ctx.stroke();
  }

  // Far palm silhouettes
  ctx.fillStyle = '#1c1917';
  farPalms.forEach(t => {
    const tx = t.x - (scrollX * 0.15) % (CW * 3);
    if (tx < -80 || tx > CW + 80) return;
    drawPalmTree(ctx, tx + 40, GROUND + 10, t.h * 0.7, '#1c1917', '#14532d');
  });

  // Beach/ground gradient
  const gg = ctx.createLinearGradient(0, GROUND - 5, 0, CH);
  gg.addColorStop(0, '#d97706'); gg.addColorStop(0.3, '#c2741a'); gg.addColorStop(1, '#92400e');
  ctx.fillStyle = gg; ctx.fillRect(0, GROUND, CW, CH - GROUND);

  // Sand sparkle
  ctx.fillStyle = 'rgba(255,230,150,0.18)';
  const ss = 28, so = scrollX % ss;
  for (let sx = -so; sx < CW; sx += ss) {
    for (let sy = GROUND + 4; sy < CH; sy += ss) {
      const lit = Math.abs(Math.sin(sx * 0.3 + sy * 0.2));
      if (lit > 0.72) { ctx.beginPath(); ctx.arc(sx + lit*8, sy, 2, 0, Math.PI*2); ctx.fill(); }
    }
  }

  // Near palm trees
  nearPalms.forEach(t => {
    const tx = t.x - (scrollX * 0.55) % (CW * 4);
    if (tx < -100 || tx > CW + 100) return;
    drawPalmTree(ctx, tx + 50, GROUND + 5, t.h, '#166534', '#15803d');
  });

  // Ground edge line
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2;
  ctx.shadowBlur = 10; ctx.shadowColor = '#f59e0b';
  ctx.beginPath(); ctx.moveTo(0, GROUND); ctx.lineTo(CW, GROUND); ctx.stroke();
  ctx.shadowBlur = 0;

  // Carnival bunting
  drawBunting(ctx, scrollX, time);
}

function drawPalmTree(ctx, x, baseY, h, trunkColor, leafColor) {
  // Trunk — slight curve
  ctx.strokeStyle = trunkColor; ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.bezierCurveTo(x + 8, baseY - h*0.4, x - 10, baseY - h*0.7, x + 5, baseY - h);
  ctx.stroke();

  // Fronds
  ctx.fillStyle = leafColor;
  const tx = x + 5, ty = baseY - h;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(8, -30, 28, -20, 42, -8);
    ctx.bezierCurveTo(28, -14, 10, -22, 0, 0);
    ctx.fill(); ctx.restore();
  }
  // Coconuts
  ctx.fillStyle = '#78350f';
  ctx.beginPath(); ctx.arc(tx, ty + 4, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(tx + 10, ty + 8, 5, 0, Math.PI * 2); ctx.fill();
}

function drawBunting(ctx, scrollX, time) {
  const postSpacing = 220;
  const postOffset  = scrollX % postSpacing;
  const cols = ['#ef4444','#f59e0b','#22c55e','#3b82f6','#a855f7','#ec4899'];
  const postY = GROUND - 80;

  for (let px = -postOffset - postSpacing; px < CW + postSpacing; px += postSpacing) {
    // Post
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(px, GROUND); ctx.lineTo(px, postY); ctx.stroke();
    // String to next post
    const nx = px + postSpacing;
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(px, postY); ctx.quadraticCurveTo((px+nx)/2, postY + 20, nx, postY); ctx.stroke();
    // Flags along string
    for (let fi = 0; fi < 6; fi++) {
      const t  = fi / 5;
      const bx = px + (nx - px) * t;
      const by = postY + Math.sin(Math.PI * t) * 20 + Math.sin(time * 2 + px * 0.05 + fi) * 3;
      const col = cols[(Math.abs(Math.floor(px / postSpacing)) + fi) % cols.length];
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(bx - 6, by - 10);
      ctx.lineTo(bx + 6, by - 10);
      ctx.lineTo(bx + 6, by + 4);
      ctx.lineTo(bx, by + 10);
      ctx.lineTo(bx - 6, by + 4);
      ctx.closePath(); ctx.fill();
    }
  }
}

function drawGabriel(ctx, x, y, vy, onGround, inv, time) {
  if (inv > 0 && Math.sin(time * 22) > 0) return;
  const cx = x + PW / 2;
  // Run animation
  const ls = onGround ? Math.sin(time * 10) * 8 : 0;

  ctx.save(); ctx.translate(cx, y + PH/2); ctx.rotate(0); ctx.translate(-cx, -(y + PH/2));

  // Legs (carnival pants — green/yellow stripes)
  ctx.fillStyle = '#065f46';
  ctx.fillRect(cx - 10, y + 32, 10, 20 + ls); ctx.fillRect(cx + 1, y + 32, 10, 20 - ls);
  ctx.fillStyle = '#fbbf24';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(cx - 10, y + 34 + i*6, 10, 3);
    ctx.fillRect(cx + 1,  y + 34 + i*6, 10, 3);
  }
  // Shoes
  ctx.fillStyle = '#fff';
  ctx.fillRect(cx - 11, y + 49 + ls, 12, 7); ctx.fillRect(cx, y + 49 - ls, 12, 7);

  // Body (colorful carnival shirt)
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(cx - 12, y + 12, 24, 22);
  // Shirt stripes
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(cx - 12, y + 16, 24, 4); ctx.fillRect(cx - 12, y + 24, 24, 4);

  // Head
  ctx.fillStyle = '#f5cba7'; ctx.beginPath(); ctx.ellipse(cx, y + 5, 12, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b1b02'; ctx.beginPath(); ctx.ellipse(cx, y - 4, 12, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 11, y - 3, 22, 9);

  // Carnival hat
  ctx.fillStyle = '#7c3aed';
  ctx.beginPath(); ctx.ellipse(cx, y - 12, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 8, y - 24, 16, 14);
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath(); ctx.ellipse(cx, y - 24, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ec4899'; // hat band
  ctx.fillRect(cx - 8, y - 14, 16, 3);

  // Eyes
  ctx.fillStyle = '#1e0f05'; ctx.fillRect(cx - 5, y + 2, 4, 5); ctx.fillRect(cx + 2, y + 2, 4, 5);
  ctx.fillStyle = '#fff';   ctx.fillRect(cx - 4, y + 2, 2, 2); ctx.fillRect(cx + 3, y + 2, 2, 2);
  // Big smile
  ctx.strokeStyle = '#1e0f05'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, y + 9, 6, 0.1, Math.PI - 0.1); ctx.stroke();

  // Arms (running motion)
  ctx.strokeStyle = '#f5cba7'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 12, y + 18); ctx.lineTo(cx - 22, y + 30 - ls); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 12, y + 18); ctx.lineTo(cx + 22, y + 30 + ls); ctx.stroke();

  ctx.restore();
}

function drawGirlfriend(ctx, x, y, time, celebrating) {
  const cx = x + GF_W / 2;
  const wave = celebrating ? Math.sin(time * 8) * 15 : 0;

  // Dress (red, flowing)
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(cx - 14, y + GF_H);
  ctx.lineTo(cx - 10, y + 28);
  ctx.lineTo(cx + 10, y + 28);
  ctx.lineTo(cx + 14, y + GF_H);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ef4444'; // dress highlight
  ctx.beginPath();
  ctx.moveTo(cx - 6, y + 30); ctx.lineTo(cx, y + 28); ctx.lineTo(cx + 2, y + GF_H); ctx.lineTo(cx - 4, y + GF_H); ctx.closePath();
  ctx.fill();

  // Top
  ctx.fillStyle = '#be123c'; ctx.fillRect(cx - 10, y + 14, 20, 16);
  ctx.fillStyle = '#f43f5e'; ctx.fillRect(cx - 3, y + 14, 4, 16); // shirt highlight

  // Head
  ctx.fillStyle = '#f5cba7'; ctx.beginPath(); ctx.ellipse(cx, y + 6, 11, 13, 0, 0, Math.PI * 2); ctx.fill();

  // Long hair (blonde)
  ctx.fillStyle = '#f5c518';
  ctx.beginPath(); ctx.ellipse(cx, y - 2, 11, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 11, y - 1, 11, 20); // left hair
  ctx.fillRect(cx + 1,  y - 1, 11, 20); // right hair
  // Blonde highlights
  ctx.fillStyle = '#ffe066';
  ctx.fillRect(cx - 8, y - 1, 3, 18);
  ctx.fillRect(cx + 4, y - 1, 3, 18);

  // Eyes (happy / closed in celebration)
  ctx.fillStyle = '#1e0f05';
  if (celebrating) {
    ctx.strokeStyle = '#1e0f05'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx - 3, y + 4, 3, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 4, y + 4, 3, Math.PI, 0); ctx.stroke();
  } else {
    ctx.fillRect(cx - 6, y + 2, 4, 5); ctx.fillRect(cx + 2, y + 2, 4, 5);
    ctx.fillStyle = '#fff'; ctx.fillRect(cx - 5, y + 2, 2, 2); ctx.fillRect(cx + 3, y + 2, 2, 2);
  }

  // Smile
  ctx.strokeStyle = '#be123c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, y + 10, 5, 0.1, Math.PI - 0.1); ctx.stroke();

  // Waving arm (celebrating)
  ctx.strokeStyle = '#f5cba7'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  if (celebrating) {
    ctx.beginPath(); ctx.moveTo(cx + 10, y + 20); ctx.lineTo(cx + 22, y + 6 + wave); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 10, y + 20); ctx.lineTo(cx - 22, y + 20); ctx.stroke();
    // Hearts floating from her
    [0, 1, 2].forEach(hi => {
      const ha = 0.5 + 0.5 * Math.sin(time * 2 + hi * 1.2);
      ctx.save(); ctx.globalAlpha = ha;
      ctx.fillStyle = '#ec4899';
      ctx.font = '14px serif';
      ctx.fillText('❤', cx + 14 + hi * 8, y - 10 - hi * 14 - Math.sin(time * 2 + hi) * 5);
      ctx.restore();
    });
  } else {
    ctx.beginPath(); ctx.moveTo(cx + 10, y + 20); ctx.lineTo(cx + 20, y + 32); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 10, y + 20); ctx.lineTo(cx - 20, y + 32); ctx.stroke();
  }
}

function drawObstacle(ctx, obs, time) {
  const { x, y, type } = obs;
  if (type === 'coconut') {
    // Capybara
    const bob = Math.sin(time * 5 + x * 0.05) * 1.5;
    ctx.save(); ctx.translate(x, y + bob);

    // Body (big rounded rectangle)
    ctx.fillStyle = '#8B6914';
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 16, 0, 0, Math.PI * 2); ctx.fill();

    // Legs
    ctx.fillStyle = '#7a5c10';
    ctx.fillRect(-22, 10, 8, 10);
    ctx.fillRect(-8,  10, 8, 10);
    ctx.fillRect(6,   10, 8, 10);
    ctx.fillRect(18,  10, 8, 10);

    // Head
    ctx.fillStyle = '#8B6914';
    ctx.beginPath(); ctx.ellipse(30, -4, 16, 12, 0.15, 0, Math.PI * 2); ctx.fill();

    // Snout (big flat nose)
    ctx.fillStyle = '#7a5c10';
    ctx.beginPath(); ctx.ellipse(42, -2, 8, 7, 0.1, 0, Math.PI * 2); ctx.fill();

    // Nostrils
    ctx.fillStyle = '#4a3608';
    ctx.beginPath(); ctx.ellipse(43, -4, 2, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(43, -0.5, 2, 1.5, 0, 0, Math.PI * 2); ctx.fill();

    // Eye
    ctx.fillStyle = '#1a0f00';
    ctx.beginPath(); ctx.arc(34, -8, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(35, -9, 1, 0, Math.PI * 2); ctx.fill();

    // Ear
    ctx.fillStyle = '#8B6914';
    ctx.beginPath(); ctx.ellipse(26, -14, 5, 4, -0.3, 0, Math.PI * 2); ctx.fill();

    // Tail (tiny)
    ctx.fillStyle = '#7a5c10';
    ctx.beginPath(); ctx.ellipse(-32, -2, 5, 4, 0.2, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  } else { // iguana
    // Iguana body
    ctx.fillStyle = '#166534';
    ctx.beginPath(); ctx.ellipse(x, y, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
    // Head
    ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.ellipse(x + 28, y - 4, 14, 10, 0.3, 0, Math.PI * 2); ctx.fill();
    // Tail
    ctx.fillStyle = '#166534'; ctx.beginPath();
    ctx.moveTo(x - 30, y); ctx.bezierCurveTo(x - 50, y - 5, x - 65, y + 8, x - 75, y + 2);
    ctx.lineWidth = 10; ctx.strokeStyle = '#166534'; ctx.lineCap = 'round'; ctx.stroke();
    // Eye
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(x + 35, y - 6, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x + 36, y - 6, 2, 0, Math.PI * 2); ctx.fill();
    // Crest
    ctx.fillStyle = '#16a34a';
    for (let s = 0; s < 5; s++) {
      ctx.beginPath(); ctx.moveTo(x + 20 - s*10, y - 16 - s*2);
      ctx.lineTo(x + 14 - s*10, y - 6); ctx.lineTo(x + 28 - s*10, y - 8);
      ctx.closePath(); ctx.fill();
    }
  }
}

function addParticles(list, x, y, n, r, g, b, spd, glow = false) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = spd * (0.4 + Math.random() * 0.6);
    list.push({ x, y, vx: Math.cos(a)*s, vy: Math.sin(a)*s - Math.random()*1.5, sz: 2 + Math.random()*5, life: 1, ml: 1, r, g, b, glow });
  }
}

function drawParticles(ctx, ps) {
  ps.forEach(p => {
    const a = Math.max(0, p.life / p.ml);
    if (p.glow) { ctx.shadowBlur = 10; ctx.shadowColor = `rgba(${p.r},${p.g},${p.b},${a})`; }
    ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${a})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.1, p.sz * a), 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  });
}

function drawGabrielSprite(ctx, x, y, vy, onGround, inv, time, imgs) {
  if (inv > 0 && Math.sin(time * 22) > 0) return;
  let img = imgs.idle;
  if (inv > 0) img = imgs.hurt;
  else if (!onGround && vy < 0) img = imgs.jump;
  else if (!onGround && vy >= 0) img = imgs.fall;
  else img = Math.floor(time * 8) % 2 === 0 ? imgs.walk1 : imgs.walk2;

  if (img && img.complete && img.naturalWidth > 0) {
    const dw = 54, dh = 66;
    const cx = x + PW / 2;
    ctx.drawImage(img, cx - dw / 2, y + PH / 2 - dh / 2, dw, dh);
  } else {
    drawGabriel(ctx, x, y, vy, onGround, inv, time);
  }
}

/* ─── Component ──────────────────────────────────────────── */
export default function Level3Brazil({ isActive, onScoreChange, onLivesChange, onLevelComplete }) {
  const canvasRef = useRef(null);
  const st = useRef(null);
  const imgsRef = useRef({});

  const initState = useCallback(() => {
    st.current = {
      time: 0, scrollX: 0, done: false,
      py: GROUND - PH, pvy: 0, onGround: true,
      jumps: 0,                 // track double-jump
      inv: 0,
      obstacles: [], nextObs: 400,
      collectibles: [], nextCol: 300,
      particles: [],
      confetti: [],
      shake: { x: 0, y: 0, i: 0 },
      farPalms:  genPalmLayer(1, 30),
      nearPalms: genPalmLayer(2, 25),
      gfVisible: false,
      gfCelebrating: false,
      meetTimer: 0,
    };
  }, []);

  useEffect(() => { initState(); }, [initState]);

  useEffect(() => {
    const load = (src) => { const img = new Image(); img.src = src; return img; };
    imgsRef.current = {
      idle: load(playerIdleImg), walk1: load(playerWalk1Img), walk2: load(playerWalk2Img),
      jump: load(playerJumpImg), fall: load(playerFallImg),   hurt: load(playerHurtImg),
    };
  }, []);

  const doJump = useCallback(() => {
    const s = st.current; if (!s) return;
    if (s.jumps < 2) {
      s.pvy = JUMP_FORCE;
      s.jumps++;
    }
  }, []);

  useEffect(() => {
    const onKey   = (e) => { if (['Space','ArrowUp'].includes(e.code)) { e.preventDefault(); if (e.type === 'keydown') doJump(); } };
    const onTouch = (e) => { e.preventDefault(); if (e.type === 'touchstart') doJump(); };
    const onClick = () => doJump();

    window.addEventListener('keydown', onKey);
    const cv = canvasRef.current;
    if (cv) {
      cv.addEventListener('touchstart', onTouch, { passive: false });
      cv.addEventListener('mousedown',  onClick);
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      if (cv) { cv.removeEventListener('touchstart', onTouch); cv.removeEventListener('mousedown', onClick); }
    };
  }, [doJump]);

  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return;
    const resize = () => {
      const { width, height } = cv.parentElement.getBoundingClientRect();
      const s = Math.min(width / CW, height / CH);
      cv.style.width = `${CW * s}px`; cv.style.height = `${CH * s}px`;
    };
    resize(); window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const update = useCallback((dt) => {
    const cv = canvasRef.current; if (!cv || !st.current) return;
    const ctx = cv.getContext('2d');
    const s = st.current;

    if (s.done && s.meetTimer <= 0) { render(ctx, s); return; }

    s.time += dt;
    const speedMult = 1 + Math.min(s.scrollX / LEVEL_LEN, 0.55);
    const sv = BASE_SCROLL * speedMult;

    if (!s.gfCelebrating) s.scrollX += sv * dt;

    // Player physics
    s.pvy += GRAVITY * dt;
    s.py  += s.pvy * dt;

    // Ground collision
    if (s.py >= GROUND - PH) {
      s.py = GROUND - PH; s.pvy = 0;
      s.onGround = true; s.jumps = 0;
    } else {
      s.onGround = false;
    }

    // Particles
    s.particles.forEach(p => { p.x += p.vx * dt * 60; p.y += p.vy * dt * 60; p.vy += 0.08; p.life -= dt * 2.2; });
    s.particles = s.particles.filter(p => p.life > 0);

    // Confetti physics
    s.confetti.forEach(c => {
      c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 400 * dt; c.rot += c.vrot * dt; c.life -= dt * 0.35;
    });
    s.confetti = s.confetti.filter(c => c.life > 0);

    // Shake
    if (s.shake.i > 0) {
      s.shake.i -= dt * 9; if (s.shake.i < 0) s.shake.i = 0;
      s.shake.x = (Math.random() - 0.5) * s.shake.i * 12;
      s.shake.y = (Math.random() - 0.5) * s.shake.i * 12;
    } else { s.shake.x = 0; s.shake.y = 0; }

    if (s.inv > 0) s.inv -= dt;

    // Girlfriend visibility
    const gfWorldX = FINISH_X;
    const gfScreenX = gfWorldX - s.scrollX + PX + 100;
    s.gfVisible = gfScreenX < CW + 100;

    // Spawn obstacles (only before finish line)
    if (s.scrollX >= s.nextObs && s.scrollX < FINISH_X - 600) {
      const type = Math.random() < 0.55 ? 'coconut' : 'iguana';
      const w = type === 'coconut' ? 36 : 80;
      const h = type === 'coconut' ? 36 : 44;
      s.obstacles.push({
        x: CW + 60, y: GROUND - h/2,
        w, h, type,
      });
      s.nextObs = s.scrollX + 260 + Math.random() * 380;
    }

    // Spawn collectibles
    if (s.scrollX >= s.nextCol && s.scrollX < FINISH_X - 200) {
      s.collectibles.push({
        x: CW + 50,
        y: GROUND - 60 - Math.random() * 80,
        alive: true,
      });
      s.nextCol = s.scrollX + 200 + Math.random() * 250;
    }

    // Move entities
    s.obstacles.forEach(o => { o.x -= sv * dt; });
    s.obstacles = s.obstacles.filter(o => o.x > -120);
    s.collectibles.forEach(c => { c.x -= sv * dt; });
    s.collectibles = s.collectibles.filter(c => c.x > -40 && c.alive);

    // Collision — obstacles
    const pl = PX - PW/2 + 5, pr = PX + PW/2 - 5;
    const pt = s.py + 6, pb = s.py + PH - 5;
    if (s.inv <= 0) {
      s.obstacles.forEach(o => {
        if (pr > o.x - o.w/2 + 4 && pl < o.x + o.w/2 - 4 &&
            pb > o.y - o.h/2 + 4 && pt < o.y + o.h/2 - 4) {
          s.inv = 2; s.shake.i = 1;
          addParticles(s.particles, PX, s.py + PH/2, 16, 255, 60, 20, 170);
          s.pvy = -400;
          onLivesChange(-1);
        }
      });
    }

    // Collect hearts
    s.collectibles.forEach(c => {
      if (!c.alive) return;
      if (Math.hypot(PX - c.x, s.py + PH/2 - c.y) < PW/2 + 22) {
        c.alive = false;
        onScoreChange(100);
        addParticles(s.particles, c.x, c.y, 14, 255, 105, 180, 120, true);
      }
    });

    // Meet girlfriend!
    if (s.gfVisible && !s.gfCelebrating) {
      const dist = Math.abs(gfScreenX - PX);
      if (dist < 50) {
        s.gfCelebrating = true;
        s.confetti = genConfetti(120);
        s.meetTimer = 2.5;
        onScoreChange(500);
      }
    }

    // Countdown to level complete
    if (s.gfCelebrating && s.meetTimer > 0) {
      s.meetTimer -= dt;
      if (s.meetTimer <= 0 && !s.done) {
        s.done = true;
        setTimeout(() => onLevelComplete(Math.round(s.scrollX / 8)), 600);
      }
    }

    render(ctx, s);
  }, [onScoreChange, onLivesChange, onLevelComplete]);

  function render(ctx, s) {
    ctx.save();
    if (s.shake.i > 0) ctx.translate(s.shake.x, s.shake.y);
    ctx.clearRect(-10, -10, CW + 20, CH + 20);

    drawBg(ctx, s.scrollX, s.time, s.farPalms, s.nearPalms);

    // Collectibles (floating hearts)
    s.collectibles.forEach(c => {
      if (!c.alive) return;
      const p = 1 + 0.12 * Math.sin(s.time * 5 + c.x * 0.02);
      ctx.save(); ctx.translate(c.x, c.y); ctx.scale(p, p);
      ctx.shadowBlur = 14; ctx.shadowColor = '#ec4899';
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.moveTo(0,6); ctx.bezierCurveTo(-10,-6,-20,0,-10,-12); ctx.bezierCurveTo(0,-22,10,-12,0,-6);
      ctx.bezierCurveTo(10,-12,20,0,10,-12); ctx.bezierCurveTo(20,0,10,8,0,6); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0; ctx.restore();
    });

    // Obstacles
    s.obstacles.forEach(o => drawObstacle(ctx, o, s.time));

    // Particles
    drawParticles(ctx, s.particles);

    // Girlfriend (screen-space position)
    if (s.gfVisible) {
      const gfSX = (FINISH_X - s.scrollX) + PX + 100;
      drawGirlfriend(ctx, gfSX - GF_W/2, GROUND - GF_H, s.time, s.gfCelebrating);
    }

    // Confetti
    s.confetti.forEach(c => {
      const a = Math.max(0, c.life);
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.globalAlpha = a;
      ctx.fillStyle = c.color; ctx.fillRect(-c.w/2, -c.h/2, c.w, c.h);
      ctx.restore(); ctx.globalAlpha = 1;
    });

    // Player
    drawGabrielSprite(ctx, PX - PW/2, s.py, s.pvy, s.onGround, s.inv, s.time, imgsRef.current);

    // Progress bar
    const prog = Math.min(s.scrollX / LEVEL_LEN, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, CH - 7, CW, 7);
    const pg = ctx.createLinearGradient(0, 0, CW, 0);
    pg.addColorStop(0, '#f97316'); pg.addColorStop(1, '#fbbf24');
    ctx.fillStyle = pg; ctx.fillRect(0, CH - 7, CW * prog, 7);
    // Finish flag on bar
    const flagX = Math.min(CW * (FINISH_X / LEVEL_LEN), CW - 14);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(flagX, CH - 14, 3, 14);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(flagX + 3, CH - 14, 10, 7);

    ctx.restore();

    // Vignette
    const vg = ctx.createRadialGradient(CW/2, CH/2, CH*0.28, CW/2, CH/2, CH);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, CW, CH);

    // Goal label
    ctx.font = '9px "Press Start 2P"'; ctx.fillStyle = '#fde68a';
    ctx.fillText('❤ SHE IS HERE', CW - 148, CH - 11);

    // Meeting flash
    if (s.gfCelebrating && s.meetTimer > 2.0) {
      const alpha = (s.meetTimer - 2.0) * 2.5;
      ctx.fillStyle = `rgba(255,220,0,${Math.min(alpha, 0.55)})`;
      ctx.fillRect(0, 0, CW, CH);
    }
  }

  useGameLoop(update, isActive);

  return (
    <div className="w-full h-full flex items-center justify-center bg-black">
      <canvas ref={canvasRef} width={CW} height={CH} className="crt-glow" />
    </div>
  );
}
