import { useRef, useEffect, useCallback } from 'react';
import { useGameLoop } from '../../hooks/useGameLoop';
import planeUp   from '../../assets/kenney_tappy-plane/PNG/Planes/planeBlue2.png';
import planeMid  from '../../assets/kenney_tappy-plane/PNG/Planes/planeBlue1.png';
import planeDown from '../../assets/kenney_tappy-plane/PNG/Planes/planeBlue3.png';

/* ─── constants ─────────────────────────────────────────── */
const CW = 800, CH = 450;
const GRAVITY   = 820;
const FLAP      = -525;
const SCROLL_V  = 170;
const GAP       = 210;          // pipe gap height
const PIPE_W    = 82;
const GOAL_PAIRS = 7;           // pairs to pass to complete
const PX = 130;
const PW = 42, PH = 28;        // plane size

/* ─── Background cloud fields ───────────────────────────── */
function genClouds(seed, count) {
  return Array.from({ length: count }, (_, i) => {
    const r = (n) => { const x = Math.sin(seed + n) * 73141; return x - Math.floor(x); };
    return {
      x:  r(i * 3.1) * CW * 2,
      y:  20 + r(i * 7.3) * (CH - 80),
      rx: 35 + r(i * 2.7) * 55,
      ry: 18 + r(i * 5.1) * 28,
      spd: 0.12 + r(i * 4.3) * 0.22,
    };
  });
}

/* ─── Draw helpers ───────────────────────────────────────── */
function drawSky(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, CH);
  g.addColorStop(0, '#0c4a9e'); g.addColorStop(0.5, '#1e90d4'); g.addColorStop(1, '#7ed6f7');
  ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
  // Sun
  ctx.shadowBlur = 40; ctx.shadowColor = '#ffe566';
  ctx.fillStyle = '#fffaaa';
  ctx.beginPath(); ctx.arc(680, 70, 36, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd700';
  const rays = 8;
  for (let r = 0; r < rays; r++) {
    const a = (r / rays) * Math.PI * 2 + time * 0.4;
    ctx.beginPath(); ctx.moveTo(680 + Math.cos(a)*40, 70 + Math.sin(a)*40);
    ctx.lineTo(680 + Math.cos(a)*58, 70 + Math.sin(a)*58); ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffd700'; ctx.stroke();
  }
}

function drawCloud(ctx, x, y, rx, ry, alpha = 1) {
  ctx.fillStyle = `rgba(240,250,255,${alpha})`;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x - rx*0.4, y - ry*0.5, rx*0.65, ry*0.7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + rx*0.4, y - ry*0.45, rx*0.55, ry*0.65, 0, 0, Math.PI * 2); ctx.fill();
}

function drawStormPipe(ctx, x, topH, gapY) {
  // Top pipe (storm cloud column)
  const tColor = '#2d3561', tAccent = '#3d4880';
  ctx.fillStyle = tColor; ctx.fillRect(x, 0, PIPE_W, topH);
  ctx.fillStyle = tAccent; ctx.fillRect(x + PIPE_W*0.7, 0, PIPE_W*0.15, topH);
  // Cloud bumps bottom edge of top pipe
  ctx.fillStyle = '#4a5090';
  const bumps = Math.floor(PIPE_W / 16);
  for (let i = 0; i < bumps; i++) {
    ctx.beginPath(); ctx.arc(x + i * 16 + 8, topH, 11, 0, Math.PI * 2); ctx.fill();
  }
  // Lightning in top
  drawLightning(ctx, x + PIPE_W/2, topH - 35, 26, false);

  // Bottom pipe
  const botY  = topH + GAP;
  const botH  = CH - botY;
  ctx.fillStyle = tColor; ctx.fillRect(x, botY, PIPE_W, botH);
  ctx.fillStyle = tAccent; ctx.fillRect(x + PIPE_W*0.7, botY, PIPE_W*0.15, botH);
  // Cloud bumps top edge
  for (let i = 0; i < bumps; i++) {
    ctx.beginPath(); ctx.arc(x + i * 16 + 8, botY, 11, 0, Math.PI * 2); ctx.fill();
  }
  drawLightning(ctx, x + PIPE_W/2, botY + 35, 26, true);

  // Danger glow on edges
  ctx.shadowBlur = 14; ctx.shadowColor = 'rgba(255,220,0,0.55)';
  ctx.strokeStyle = 'rgba(255,220,0,0.3)'; ctx.lineWidth = 2;
  ctx.strokeRect(x, 0, PIPE_W, topH); ctx.strokeRect(x, botY, PIPE_W, botH);
  ctx.shadowBlur = 0;
}

function drawLightning(ctx, x, y, size, flip) {
  const dir = flip ? -1 : 1;
  ctx.fillStyle = '#fde047'; ctx.shadowBlur = 12; ctx.shadowColor = '#fde047';
  ctx.beginPath();
  ctx.moveTo(x,           y);
  ctx.lineTo(x - 8*dir,   y + 14*dir);
  ctx.lineTo(x + 3*dir,   y + 14*dir);
  ctx.lineTo(x - 6*dir,   y + 30*dir);
  ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
}

function drawPlane(ctx, x, y, vy, inv, time) {
  if (inv > 0 && Math.sin(time * 22) > 0) return;
  const tilt = Math.max(-0.4, Math.min(0.4, vy * 0.0006));
  const cy   = y + PH / 2;
  ctx.save(); ctx.translate(x + PW/2, cy); ctx.rotate(tilt); ctx.translate(-(x+PW/2), -cy);

  // Engine trail
  const eg = ctx.createLinearGradient(x - 20, cy, x, cy);
  eg.addColorStop(0, 'rgba(255,200,50,0)'); eg.addColorStop(1, 'rgba(255,200,50,0.35)');
  ctx.fillStyle = eg; ctx.fillRect(x - 30, cy - 5, 32, 10);

  // Fuselage
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath(); ctx.ellipse(x + PW/2, cy, PW/2, PH/2, 0, 0, Math.PI * 2); ctx.fill();
  // Nose cone
  ctx.fillStyle = '#bae6fd';
  ctx.beginPath(); ctx.moveTo(x + PW, cy - 8); ctx.lineTo(x + PW + 20, cy); ctx.lineTo(x + PW, cy + 8); ctx.closePath(); ctx.fill();
  // Tail fin
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath(); ctx.moveTo(x, cy - PH/2); ctx.lineTo(x - 14, cy - PH/2 - 16); ctx.lineTo(x, cy - 4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x, cy + PH/2); ctx.lineTo(x - 10, cy + PH/2 + 10); ctx.lineTo(x, cy + 4); ctx.closePath(); ctx.fill();
  // Wing
  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath(); ctx.moveTo(x + 12, cy - 5); ctx.lineTo(x + 36, cy - 28); ctx.lineTo(x + 42, cy - 5); ctx.lineTo(x + 12, cy + 5); ctx.closePath(); ctx.fill();
  // Window
  ctx.fillStyle = 'rgba(125,211,252,0.55)';
  ctx.beginPath(); ctx.ellipse(x + PW/2 + 4, cy - 3, 7, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#0ea5e9'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(x + PW/2 + 4, cy - 3, 7, 6, 0, 0, Math.PI * 2); ctx.stroke();
  // Little waves under wing (blur)
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(x + 16 + i * 6, cy - 12 - i * 2, 3, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
}

function drawHeart(ctx, x, y, time) {
  const p = 1 + 0.12 * Math.sin(time * 4.5 + x * 0.02);
  ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
  ctx.shadowBlur = 18; ctx.shadowColor = '#ec4899';
  ctx.fillStyle = '#ec4899';
  ctx.beginPath();
  ctx.moveTo(0, 6); ctx.bezierCurveTo(-11, -7, -22, -1, -11, -13);
  ctx.bezierCurveTo(0, -23, 11, -13, 0, -6);
  ctx.bezierCurveTo(11, -13, 22, -1, 11, -13); ctx.bezierCurveTo(22, -1, 11, 9, 0, 6);
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0; ctx.restore();
}

function drawStar(ctx, x, y, time) {
  const p = 1 + 0.14 * Math.sin(time * 5 + x * 0.04);
  ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
  ctx.shadowBlur = 16; ctx.shadowColor = '#fde047';
  ctx.fillStyle = '#fde047';
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const b = a + Math.PI / 5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12);
    ctx.lineTo(Math.cos(b) * 5, Math.sin(b) * 5);
    ctx.lineTo(Math.cos(a + (2*Math.PI)/5) * 12, Math.sin(a + (2*Math.PI)/5) * 12);
  }
  ctx.fill(); ctx.shadowBlur = 0; ctx.restore();
}

function addParticles(list, x, y, n, r, g, b, spd) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = spd * (0.5 + Math.random() * 0.5);
    list.push({ x, y, vx: Math.cos(a)*s, vy: Math.sin(a)*s, sz: 2 + Math.random()*5, life: 1, ml: 1, r, g, b });
  }
}

function drawParticles(ctx, ps) {
  ps.forEach(p => {
    const a = Math.max(0, p.life / p.ml);
    ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${a})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.1, p.sz * a), 0, Math.PI * 2); ctx.fill();
  });
}

/* ─── Component ──────────────────────────────────────────── */
export default function Level2Flight({ isActive, onScoreChange, onLivesChange, onLevelComplete }) {
  const canvasRef = useRef(null);
  const st = useRef(null);
  const imgsRef = useRef({});

  const initState = useCallback(() => {
    st.current = {
      time: 0, done: false,
      py: CH / 2 - PH / 2, pvy: 0, input: false, inv: 0,
      pipes: [], nextPipe: 380,
      scrollX: 0, pairsPassed: 0,
      stars: [], nextStar: 250,
      hearts: [], nextHeart: 900,
      particles: [],
      shake: { x: 0, y: 0, i: 0 },
      bgClouds: genClouds(5, 22),
      bgCloudOff: 0,
      midClouds: genClouds(9, 18),
      midCloudOff: 0,
    };
  }, []);

  useEffect(() => { initState(); }, [initState]);

  useEffect(() => {
    const load = (src) => { const img = new Image(); img.src = src; return img; };
    imgsRef.current = { up: load(planeUp), mid: load(planeMid), down: load(planeDown) };
  }, []);

  useEffect(() => {
    const onKey   = (e) => { if (['Space','ArrowUp'].includes(e.code)) { e.preventDefault(); if (e.type === 'keydown') doFlap(); } };
    const onTouch = (e) => { e.preventDefault(); if (e.type === 'touchstart') doFlap(); };
    const onClick = () => doFlap();

    const doFlap = () => {
      if (!st.current) return;
      st.current.pvy = FLAP;
    };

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
  }, []);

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

    if (s.done) { render(ctx, s); return; }

    s.time    += dt;
    s.scrollX += SCROLL_V * dt;

    // BG cloud scroll
    s.bgCloudOff  += SCROLL_V * 0.08 * dt;
    s.midCloudOff += SCROLL_V * 0.22 * dt;

    // Player physics
    s.pvy += GRAVITY * dt;
    s.py  += s.pvy * dt;
    if (s.py < 0) { s.py = 0; s.pvy = 0; }
    if (s.py > CH - PH) { s.py = CH - PH; s.pvy = 0; }

    // Particles
    s.particles.forEach(p => { p.x += p.vx * dt * 60; p.y += p.vy * dt * 60; p.life -= dt * 2; });
    s.particles = s.particles.filter(p => p.life > 0);

    // Shake
    if (s.shake.i > 0) {
      s.shake.i -= dt * 10; if (s.shake.i < 0) s.shake.i = 0;
      s.shake.x = (Math.random() - 0.5) * s.shake.i * 14;
      s.shake.y = (Math.random() - 0.5) * s.shake.i * 14;
    } else { s.shake.x = 0; s.shake.y = 0; }

    if (s.inv > 0) s.inv -= dt;

    // Spawn pipes
    if (s.scrollX >= s.nextPipe) {
      const topH = 60 + Math.random() * (CH - GAP - 110);
      s.pipes.push({ x: CW + 10, topH, passed: false });
      s.nextPipe = s.scrollX + 400 + Math.random() * 120;
    }

    // Spawn stars
    if (s.scrollX >= s.nextStar) {
      const pipe = s.pipes[s.pipes.length - 1];
      const sy = pipe ? pipe.topH + GAP / 2 : CH / 2;
      s.stars.push({ x: CW + 40, y: sy + (Math.random() - 0.5) * 50, alive: true });
      s.nextStar = s.scrollX + 260 + Math.random() * 200;
    }

    // Spawn hearts (every ~900px)
    if (s.scrollX >= s.nextHeart) {
      const pipe = s.pipes[s.pipes.length - 1];
      const hy = pipe ? pipe.topH + GAP / 2 : CH / 2;
      s.hearts.push({ x: CW + 40, y: hy + (Math.random() - 0.5) * 40, alive: true });
      s.nextHeart = s.scrollX + 850 + Math.random() * 300;
    }

    // Move pipes
    s.pipes.forEach(p => { p.x -= SCROLL_V * dt; });
    s.pipes = s.pipes.filter(p => p.x > -PIPE_W - 10);

    // Move stars
    s.stars.forEach(s2 => { s2.x -= SCROLL_V * dt; });
    s.stars = s.stars.filter(s2 => s2.x > -30 && s2.alive);

    // Move hearts
    s.hearts.forEach(h => { h.x -= SCROLL_V * dt; });
    s.hearts = s.hearts.filter(h => h.x > -30 && h.alive);

    // Collision — pipes
    const pl = PX + 6, pr = PX + PW - 6;
    const pt = s.py + 5,  pb = s.py + PH - 5;
    if (s.inv <= 0) {
      s.pipes.forEach(p => {
        if (pr > p.x + 4 && pl < p.x + PIPE_W - 4) {
          if (pt < p.topH - 4 || pb > p.topH + GAP + 4) {
            s.inv = 2; s.shake.i = 1;
            addParticles(s.particles, PX + PW/2, s.py + PH/2, 18, 255, 80, 0, 180);
            s.pvy = -200;
            onLivesChange(-1);
          }
        }
        // Count pair passed
        if (!p.passed && p.x + PIPE_W < PX) {
          p.passed = true;
          s.pairsPassed++;
          onScoreChange(50);
        }
      });
    }

    // Wall collision
    if ((pt < 4 || pb > CH - 4) && s.inv <= 0) {
      s.inv = 2; s.shake.i = 0.8;
      addParticles(s.particles, PX + PW/2, s.py + PH/2, 12, 255, 80, 0, 150);
      onLivesChange(-1);
    }

    // Collect stars
    s.stars.forEach(st2 => {
      if (!st2.alive) return;
      if (Math.hypot(PX + PW/2 - st2.x, s.py + PH/2 - st2.y) < PW/2 + 16) {
        st2.alive = false;
        onScoreChange(75);
        addParticles(s.particles, st2.x, st2.y, 12, 253, 224, 71, 120);
      }
    });

    // Collect hearts
    s.hearts.forEach(h => {
      if (!h.alive) return;
      if (Math.hypot(PX + PW/2 - h.x, s.py + PH/2 - h.y) < PW/2 + 18) {
        h.alive = false;
        onLivesChange(1);
        addParticles(s.particles, h.x, h.y, 14, 236, 72, 153, 130);
      }
    });

    // Level complete
    if (s.pairsPassed >= GOAL_PAIRS && !s.done) {
      s.done = true;
      setTimeout(() => onLevelComplete(s.pairsPassed * 50), 500);
    }

    render(ctx, s);
  }, [onScoreChange, onLivesChange, onLevelComplete]);

  function render(ctx, s) {
    ctx.save();
    if (s.shake.i > 0) ctx.translate(s.shake.x, s.shake.y);
    ctx.clearRect(-10, -10, CW + 20, CH + 20);

    drawSky(ctx, s.time);

    // Background clouds
    s.bgClouds.forEach(c => {
      const cx = ((c.x - s.bgCloudOff * c.spd * 5) % (CW * 2.5) + CW * 2.5) % (CW * 2.5) - 100;
      drawCloud(ctx, cx, c.y, c.rx, c.ry, 0.55);
    });
    s.midClouds.forEach(c => {
      const cx = ((c.x - s.midCloudOff * c.spd * 5) % (CW * 2) + CW * 2) % (CW * 2) - 100;
      drawCloud(ctx, cx, c.y, c.rx * 0.8, c.ry * 0.8, 0.82);
    });

    // Pipes
    s.pipes.forEach(p => drawStormPipe(ctx, p.x, p.topH, p.topH));

    // Stars
    s.stars.forEach(st2 => { if (st2.alive) drawStar(ctx, st2.x, st2.y, s.time); });

    // Hearts
    s.hearts.forEach(h => { if (h.alive) drawHeart(ctx, h.x, h.y, s.time); });

    // Particles
    drawParticles(ctx, s.particles);

    // Plane
    const imgs = imgsRef.current;
    const planeImg = s.pvy < -80 ? imgs.up : s.pvy > 80 ? imgs.down : imgs.mid;
    if (s.inv > 0 && Math.sin(s.time * 22) > 0) {
      // blink on hurt — skip draw
    } else if (planeImg && planeImg.complete && planeImg.naturalWidth > 0) {
      const dw = 88, dh = 72;
      const tilt = Math.max(-0.35, Math.min(0.35, s.pvy * 0.0006));
      ctx.save();
      ctx.translate(PX + PW / 2, s.py + PH / 2);
      ctx.rotate(tilt);
      ctx.drawImage(planeImg, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    } else {
      drawPlane(ctx, PX, s.py, s.pvy, s.inv, s.time);
    }

    // Progress bar
    const prog = Math.min(s.pairsPassed / GOAL_PAIRS, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(0, CH - 7, CW, 7);
    const pg = ctx.createLinearGradient(0, 0, CW, 0);
    pg.addColorStop(0, '#0ea5e9'); pg.addColorStop(1, '#22d3ee');
    ctx.fillStyle = pg; ctx.fillRect(0, CH - 7, CW * prog, 7);

    // Pair counter
    ctx.font = '9px "Press Start 2P"'; ctx.fillStyle = '#e0f2fe';
    ctx.fillText(`${s.pairsPassed}/${GOAL_PAIRS} GATES`, CW - 130, CH - 11);

    ctx.restore();

    // Vignette
    const vg = ctx.createRadialGradient(CW/2, CH/2, CH*0.3, CW/2, CH/2, CH);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, CW, CH);
  }

  useGameLoop(update, isActive);

  return (
    <div className="w-full h-full flex items-center justify-center bg-black">
      <canvas ref={canvasRef} width={CW} height={CH} className="crt-glow" />
    </div>
  );
}
