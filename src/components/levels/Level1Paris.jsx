import { useRef, useEffect, useCallback } from 'react';
import { useGameLoop } from '../../hooks/useGameLoop';
import playerIdleImg from '../../assets/Player/Poses/player_idle.png';
import playerJumpImg from '../../assets/Player/Poses/player_jump.png';
import playerFallImg from '../../assets/Player/Poses/player_fall.png';
import playerHurtImg from '../../assets/Player/Poses/player_hurt.png';

/* ─── constants ─────────────────────────────────────────── */
const CW = 800, CH = 450;
const GRAVITY = 870;
const JP_FORCE = -1200;       // jetpack
const SCROLL_V = 210;         // px / s
const LEVEL_LEN = 8500;       // scroll px to complete level
const PX = 115;               // player fixed screen-x
const PW = 26, PH = 50;
const GROUND = CH - 62;
const CEIL   = 18;

/* ─── seeded helpers ─────────────────────────────────────── */
const sr = (n) => { let x = Math.sin(n + 1) * 73141; return x - Math.floor(x); };

function genBuildings(seed, count) {
  const bs = []; let x = 0;
  for (let i = 0; i < count; i++) {
    const w = 28 + sr(seed + i * 3) * 72;
    const h = 55 + sr(seed + i * 3 + 1) * 160;
    bs.push({ x, w, h, spire: sr(seed + i * 7) > 0.68 });
    x += w + 3 + sr(seed + i * 5) * 14;
  }
  return bs;
}

function genStars(count) {
  return Array.from({ length: count }, (_, i) => ({
    sx: sr(i * 7.3),
    sy: sr(i * 11.7) * 0.72,
    r:  sr(i * 3.1) * 1.2 + 0.5,
    tw: sr(i * 2.1) * Math.PI * 2,
  }));
}

/* ─── draw helpers ───────────────────────────────────────── */
function drawBg(ctx, scrollX, time, layers, stars) {
  // Sky
  const sg = ctx.createLinearGradient(0, 0, 0, CH);
  sg.addColorStop(0, '#040415'); sg.addColorStop(0.55, '#0f0835'); sg.addColorStop(1, '#180a3a');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, CW, CH);

  // Stars
  stars.forEach(s => {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.8 + s.tw));
    ctx.fillStyle = `rgba(255,255,210,${a})`;
    ctx.beginPath(); ctx.arc(s.sx * CW, s.sy * CH, s.r, 0, Math.PI * 2); ctx.fill();
  });

  // Moon
  ctx.shadowBlur = 22; ctx.shadowColor = '#fffde0';
  ctx.fillStyle = '#fffde0'; ctx.beginPath(); ctx.arc(695, 58, 26, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#040415'; ctx.beginPath(); ctx.arc(707, 53, 23, 0, Math.PI * 2); ctx.fill();

  // Parallax building layers
  layers.forEach(({ offset, color, buildings, gh }) => {
    buildings.forEach(b => {
      const sx = b.x - offset;
      if (sx + b.w < -5 || sx > CW + 5) return;
      const by = GROUND - b.h + gh;
      ctx.fillStyle = color;
      ctx.fillRect(sx, by, b.w, b.h + 80);
      // Windows
      if (gh >= 20) {
        const cols = Math.max(1, Math.floor(b.w / 13));
        const rows = Math.max(1, Math.floor(b.h / 17));
        for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
          const ws = Math.abs(Math.sin(b.x * 0.09 + c * 7.3 + r * 11.1));
          if (ws > 0.38) {
            ctx.fillStyle = ws > 0.68
              ? `rgba(255,215,80,${0.55 + ws * 0.35})`
              : `rgba(130,190,255,${0.28 + ws * 0.28})`;
            ctx.fillRect(sx + 4 + c * 13, by + 5 + r * 17, 6, 8);
          }
        }
      }
      if (b.spire && b.h > 90) {
        ctx.fillStyle = color;
        ctx.fillRect(sx + b.w / 2 - 2, by - 18, 4, 18);
      }
    });
  });

  // Eiffel Tower (distant)
  const ex = 3200 - scrollX * 0.18;
  if (ex > -180 && ex < CW + 100) drawEiffel(ctx, ex, GROUND - 18, 0.85);

  // Street lamps
  const lsp = 190, lo = scrollX % lsp;
  for (let lx = -lo; lx < CW + lsp; lx += lsp) {
    ctx.fillStyle = '#1d1030';
    ctx.fillRect(lx + 8, GROUND - 72, 4, 72);
    ctx.fillRect(lx + 12, GROUND - 72, 22, 4);
    const la = 0.32 + 0.12 * Math.sin(time * 0.6 + lx * 0.1);
    ctx.shadowBlur = 22; ctx.shadowColor = `rgba(255,195,50,0.9)`;
    ctx.fillStyle = `rgba(255,195,50,${la + 0.4})`;
    ctx.beginPath(); ctx.arc(lx + 30, GROUND - 70, 9, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Ground
  const gg = ctx.createLinearGradient(0, GROUND, 0, CH);
  gg.addColorStop(0, '#150b20'); gg.addColorStop(1, '#04030a');
  ctx.fillStyle = gg; ctx.fillRect(0, GROUND, CW, CH - GROUND);
  ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2;
  ctx.shadowBlur = 12; ctx.shadowColor = '#7c3aed';
  ctx.beginPath(); ctx.moveTo(0, GROUND); ctx.lineTo(CW, GROUND); ctx.stroke();
  ctx.shadowBlur = 0;

  // Road markings
  const ms = 105, mo = scrollX % ms;
  ctx.fillStyle = 'rgba(255,215,0,0.55)';
  for (let mx = -mo; mx < CW; mx += ms) ctx.fillRect(mx, GROUND + 18, 42, 5);
}

function drawEiffel(ctx, x, by, s) {
  ctx.fillStyle = '#3e1f78'; ctx.shadowBlur = 18; ctx.shadowColor = '#7c3aed';
  // Legs
  ctx.beginPath();
  ctx.moveTo(x - 50*s, by); ctx.lineTo(x - 24*s, by - 82*s);
  ctx.lineTo(x - 10*s, by - 82*s); ctx.lineTo(x - 8*s, by - 142*s);
  ctx.lineTo(x + 8*s,  by - 142*s); ctx.lineTo(x + 10*s, by - 82*s);
  ctx.lineTo(x + 24*s, by - 82*s);  ctx.lineTo(x + 50*s, by);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 12*s, by - 205*s, 24*s, 63*s);
  ctx.beginPath();
  ctx.moveTo(x - 8*s, by - 205*s); ctx.lineTo(x + 8*s, by - 205*s);
  ctx.lineTo(x + 3*s, by - 252*s);  ctx.lineTo(x - 3*s, by - 252*s);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 1.5*s, by - 280*s, 3*s, 28*s);
  // Struts
  ctx.fillStyle = '#2e1558';
  ctx.fillRect(x - 46*s, by - 90*s, 92*s, 8*s);
  ctx.fillRect(x - 14*s, by - 150*s, 28*s, 6*s);
  ctx.fillRect(x - 10*s, by - 208*s, 20*s, 5*s);
  // Blink
  const ba = 0.5 + 0.5 * Math.sin(Date.now() * 0.004);
  ctx.shadowBlur = 8; ctx.shadowColor = 'red';
  ctx.fillStyle = `rgba(255,30,30,${ba})`;
  ctx.beginPath(); ctx.arc(x, by - 280*s, 3*s, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
}

function drawPlayer(ctx, x, y, vy, jetting, inv, time) {
  if (inv > 0 && Math.sin(time * 22) > 0) return;
  const lean = Math.max(-0.28, Math.min(0.28, -vy * 0.0008));
  const cx = x + PW / 2;
  ctx.save(); ctx.translate(cx, y + PH / 2); ctx.rotate(lean); ctx.translate(-cx, -(y + PH / 2));

  // Jetpack flame
  if (jetting) {
    const fh = 9 + Math.random() * 11;
    const fg = ctx.createLinearGradient(cx + 18, y + PH - 10, cx + 18, y + PH + fh);
    fg.addColorStop(0, '#fff'); fg.addColorStop(0.3, '#ff8c00'); fg.addColorStop(1, 'rgba(255,50,0,0)');
    ctx.fillStyle = fg; ctx.shadowBlur = 18; ctx.shadowColor = '#ff6600';
    ctx.beginPath(); ctx.moveTo(cx + 14, y + PH - 8); ctx.lineTo(cx + 22, y + PH - 8);
    ctx.lineTo(cx + 18, y + PH + fh); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
  }

  // Jetpack
  ctx.fillStyle = '#b91c1c'; ctx.fillRect(cx + 10, y + 9, 14, 24);
  ctx.fillStyle = '#ef4444'; ctx.fillRect(cx + 12, y + 11, 5, 20);

  // Body
  ctx.fillStyle = '#2563eb'; ctx.fillRect(cx - 11, y + 14, 22, 23);
  ctx.fillStyle = '#1e40af'; ctx.fillRect(cx - 11, y + 27, 22, 10); // belt area

  // Legs
  const ls = jetting ? 0 : Math.sin(time * 9) * 6;
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(cx - 10, y + 36, 9,  17 + ls); ctx.fillRect(cx + 1, y + 36, 9, 17 - ls);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(cx - 11, y + 50 + ls, 11, 7); ctx.fillRect(cx, y + 50 - ls, 11, 7);

  // Head
  ctx.fillStyle = '#f5cba7'; ctx.beginPath(); ctx.ellipse(cx, y + 6, 12, 14, 0, 0, Math.PI * 2); ctx.fill();
  // Hair
  ctx.fillStyle = '#3b1b02'; ctx.beginPath(); ctx.ellipse(cx, y - 3, 12, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 11, y - 2, 22, 9);
  // Eyes
  ctx.fillStyle = '#1e0f05'; ctx.fillRect(cx - 5, y + 3, 4, 5); ctx.fillRect(cx + 2, y + 3, 4, 5);
  ctx.fillStyle = '#fff';   ctx.fillRect(cx - 4, y + 3, 2, 2); ctx.fillRect(cx + 3, y + 3, 2, 2);
  // Smile
  ctx.strokeStyle = '#1e0f05'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx, y + 10, 5, 0.2, Math.PI - 0.2); ctx.stroke();
  // Goggles
  ctx.fillStyle = 'rgba(56,189,248,0.4)';
  ctx.fillRect(cx - 6, y + 2, 5, 5); ctx.fillRect(cx + 1, y + 2, 5, 5);
  ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1;
  ctx.strokeRect(cx - 6, y + 2, 5, 5); ctx.strokeRect(cx + 1, y + 2, 5, 5);

  ctx.restore();
}

function drawObstacle(ctx, obs, time) {
  const { x, y, w, h, type } = obs;
  if (type === 'gollum') {
    // Body — hunched, pale, creepy
    const bob = Math.sin(time * 6) * 3;
    ctx.save(); ctx.translate(x, y + bob);

    // Legs (crouched)
    ctx.fillStyle = '#b5b5a0';
    ctx.fillRect(-6, h/2 - 14, 5, 14); ctx.fillRect(2, h/2 - 14, 5, 14);
    // Feet
    ctx.fillStyle = '#8a8a70';
    ctx.beginPath(); ctx.ellipse(-4, h/2, 7, 4, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, h/2, 7, 4, 0.3, 0, Math.PI * 2); ctx.fill();

    // Loin cloth
    ctx.fillStyle = '#6b5a3e';
    ctx.fillRect(-7, h/2 - 18, 14, 8);

    // Torso (hunched forward)
    ctx.fillStyle = '#c8c8aa';
    ctx.beginPath(); ctx.ellipse(0, h/2 - 28, 9, 13, 0.2, 0, Math.PI * 2); ctx.fill();

    // Arms reaching forward (precious pose)
    ctx.strokeStyle = '#b5b5a0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, h/2 - 32); ctx.lineTo(-18, h/2 - 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, h/2 - 32); ctx.lineTo(18, h/2 - 20); ctx.stroke();
    // Clawed hands
    ctx.fillStyle = '#b5b5a0';
    ctx.beginPath(); ctx.arc(-18, h/2 - 20, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(18, h/2 - 20, 4, 0, Math.PI * 2); ctx.fill();

    // Neck
    ctx.fillStyle = '#c8c8aa';
    ctx.fillRect(-4, h/2 - 46, 8, 10);

    // Head (big, bald, elongated)
    ctx.fillStyle = '#d4d4b8';
    ctx.beginPath(); ctx.ellipse(0, h/2 - 56, 12, 14, 0, 0, Math.PI * 2); ctx.fill();

    // Huge eyes (glowing)
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(-5, h/2 - 58, 5, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, h/2 - 58, 5, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 8; ctx.shadowColor = '#aaff00';
    ctx.fillStyle = '#88cc00';
    ctx.beginPath(); ctx.ellipse(-5, h/2 - 58, 3, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, h/2 - 58, 3, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(-5, h/2 - 58, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(5, h/2 - 58, 1.5, 0, Math.PI * 2); ctx.fill();

    // Nostrils (barely any nose)
    ctx.fillStyle = '#a0a086';
    ctx.beginPath(); ctx.ellipse(-2, h/2 - 50, 2, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(2, h/2 - 50, 2, 1.5, 0, 0, Math.PI * 2); ctx.fill();

    // Mouth (creepy grin)
    ctx.strokeStyle = '#555'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, h/2 - 46, 6, 0.1, Math.PI - 0.1); ctx.stroke();

    // Ears (big)
    ctx.fillStyle = '#c8c8aa';
    ctx.beginPath(); ctx.ellipse(-13, h/2 - 57, 5, 7, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(13, h/2 - 57, 5, 7, 0.3, 0, Math.PI * 2); ctx.fill();

    // "My precious" ring glow
    const ringPulse = 0.4 + 0.6 * Math.abs(Math.sin(time * 3));
    ctx.shadowBlur = 14; ctx.shadowColor = `rgba(255,215,0,${ringPulse})`;
    ctx.strokeStyle = `rgba(255,215,0,${ringPulse})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(18, h/2 - 20, 5, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.restore();

  } else if (type === 'beercan') {
    ctx.save(); ctx.translate(x, y);
    const bob = Math.sin(time * 3 + x) * 2;
    ctx.translate(0, bob);

    // Can body (blue)
    const grad = ctx.createLinearGradient(-w/2, 0, w/2, 0);
    grad.addColorStop(0,   '#1a4a8a');
    grad.addColorStop(0.3, '#2563eb');
    grad.addColorStop(0.6, '#3b82f6');
    grad.addColorStop(1,   '#1a4a8a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(-w/2, -h/2, w, h, 4);
    ctx.fill();

    // Can top & bottom (silver)
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.ellipse(0, -h/2 + 4, w/2 - 1, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0,  h/2 - 4, w/2 - 1, 5, 0, 0, Math.PI * 2); ctx.fill();

    // Pull tab
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-4, -h/2 - 2, 8, 5);
    ctx.beginPath(); ctx.arc(0, -h/2 - 2, 4, 0, Math.PI * 2); ctx.fill();

    // "8.6" text in gold
    ctx.shadowBlur = 6; ctx.shadowColor = '#ffd700';
    ctx.fillStyle = '#ffd700';
    ctx.font = `bold ${Math.floor(h * 0.38)}px Arial`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('8.6', 0, 0);
    ctx.shadowBlur = 0;

    // Shine
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(-w/2 + 3, -h/2 + 6, 5, h - 14);

    ctx.restore();
  } else { // scooter
    ctx.fillStyle = '#dc2626'; ctx.beginPath();
    ctx.roundRect(x - w/2, y - h/2, w, h, 6); ctx.fill();
    ctx.fillStyle = '#1e1b4b';
    [x - w/2 + 10, x + w/2 - 10].forEach(wx => {
      ctx.beginPath(); ctx.arc(wx, y + h/2 - 6, 9, 0, Math.PI * 2); ctx.fill();
    });
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w/2 - 6, y - h/2); ctx.lineTo(x + w/2 - 6, y - h/2 - 18);
    ctx.moveTo(x + w/2 - 18, y - h/2 - 18); ctx.lineTo(x + w/2 + 5, y - h/2 - 18);
    ctx.stroke();
  }
}

function drawCollectible(ctx, { x, y }, time) {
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

function drawParticles(ctx, ps) {
  ps.forEach(p => {
    if (p.life <= 0) return;
    const a = Math.max(0, p.life / p.ml);
    ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${a})`;
    if (p.glow) { ctx.shadowBlur = 10; ctx.shadowColor = `rgba(${p.r},${p.g},${p.b},${a})`; }
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.1, p.sz * a), 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  });
}

function addParticles(list, x, y, n, r, g, b, spd, glow = false) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = spd * (0.4 + Math.random() * 0.6);
    list.push({ x, y, vx: Math.cos(a)*s, vy: Math.sin(a)*s - Math.random()*2,
      sz: 2 + Math.random()*4, life: 1, ml: 1, r, g, b, glow });
  }
}

function drawPlayerSprite(ctx, x, y, vy, jetting, inv, time, imgs) {
  if (inv > 0 && Math.sin(time * 22) > 0) return;
  let img = imgs.idle;
  if (inv > 0) img = imgs.hurt;
  else if (jetting || vy < -100) img = imgs.jump;
  else if (vy > 150) img = imgs.fall;

  const lean = Math.max(-0.28, Math.min(0.28, -vy * 0.0008));
  const cx = x + PW / 2;
  ctx.save();
  ctx.translate(cx, y + PH / 2); ctx.rotate(lean); ctx.translate(-cx, -(y + PH / 2));

  if (jetting) {
    const fh = 9 + Math.random() * 11;
    const fg = ctx.createLinearGradient(cx + 18, y + PH - 10, cx + 18, y + PH + fh);
    fg.addColorStop(0, '#fff'); fg.addColorStop(0.3, '#ff8c00'); fg.addColorStop(1, 'rgba(255,50,0,0)');
    ctx.fillStyle = fg; ctx.shadowBlur = 18; ctx.shadowColor = '#ff6600';
    ctx.beginPath(); ctx.moveTo(cx + 14, y + PH - 8); ctx.lineTo(cx + 22, y + PH - 8);
    ctx.lineTo(cx + 18, y + PH + fh); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
  }

  if (img && img.complete && img.naturalWidth > 0) {
    const dw = 52, dh = 64;
    ctx.drawImage(img, cx - dw / 2, y + PH / 2 - dh / 2, dw, dh);
  } else {
    drawPlayer(ctx, x, y, vy, jetting, inv, time);
  }
  ctx.restore();
}

/* ─── Component ──────────────────────────────────────────── */
export default function Level1Paris({ isActive, onScoreChange, onLivesChange, onLevelComplete }) {
  const canvasRef = useRef(null);
  const st = useRef(null);
  const imgsRef = useRef({});

  const initState = useCallback(() => {
    st.current = {
      time: 0, scrollX: 0, alive: true, done: false,
      py: GROUND - PH, pvy: 0, input: false, inv: 0,
      obstacles: [], nextObs: 420,
      collectibles: [], nextCol: 300,
      particles: [],
      shake: { x: 0, y: 0, i: 0 },
      layers: [
        { offset: 0, speed: 0.05, gh: 0,  color: '#080818', buildings: genBuildings(1, 60) },
        { offset: 0, speed: 0.14, gh: 8,  color: '#0d0d28', buildings: genBuildings(2, 55) },
        { offset: 0, speed: 0.33, gh: 20, color: '#131338', buildings: genBuildings(3, 50) },
        { offset: 0, speed: 0.62, gh: 30, color: '#181848', buildings: genBuildings(4, 45) },
      ],
      stars: genStars(95),
    };
  }, []);

  useEffect(() => { initState(); }, [initState]);

  useEffect(() => {
    const load = (src) => { const img = new Image(); img.src = src; return img; };
    imgsRef.current = {
      idle: load(playerIdleImg), jump: load(playerJumpImg),
      fall: load(playerFallImg), hurt: load(playerHurtImg),
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (['Space','ArrowUp'].includes(e.code)) { e.preventDefault(); st.current.input = e.type === 'keydown'; }
    };
    const onTouch = (e) => { e.preventDefault(); st.current.input = e.type === 'touchstart'; };
    const onMouse = (e) => { if (e.button === 0) st.current.input = e.type === 'mousedown'; };

    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
    const cv = canvasRef.current;
    if (cv) {
      cv.addEventListener('touchstart', onTouch, { passive: false });
      cv.addEventListener('touchend',   onTouch);
      cv.addEventListener('mousedown',  onMouse);
      cv.addEventListener('mouseup',    onMouse);
    }
    return () => {
      window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey);
      if (cv) {
        cv.removeEventListener('touchstart', onTouch);
        cv.removeEventListener('touchend',   onTouch);
        cv.removeEventListener('mousedown',  onMouse);
        cv.removeEventListener('mouseup',    onMouse);
      }
    };
  }, []);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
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

    s.time += dt;
    s.scrollX += SCROLL_V * dt;

    // Parallax
    s.layers.forEach(l => {
      l.offset += SCROLL_V * l.speed * dt;
      const maxX = l.buildings.reduce((m, b) => Math.max(m, b.x + b.w), 0);
      if (l.offset > maxX * 0.5) l.offset = 0;
    });

    // Player physics
    if (s.input) {
      s.pvy += JP_FORCE * dt;
      if (Math.random() < 0.35)
        addParticles(s.particles, PX + PW - 2, s.py + PH - 6, 2, 255, 140, 0, 55, true);
    }
    s.pvy += GRAVITY * dt;
    s.py  += s.pvy * dt;
    if (s.py < CEIL)          { s.py = CEIL;        s.pvy = 0; }
    if (s.py > GROUND - PH)   { s.py = GROUND - PH; s.pvy = 0; }

    // Particles
    s.particles.forEach(p => {
      p.x += p.vx * dt * 60; p.y += p.vy * dt * 60; p.vy += 0.06; p.life -= dt * 2.2;
    });
    s.particles = s.particles.filter(p => p.life > 0);

    // Shake decay
    if (s.shake.i > 0) {
      s.shake.i -= dt * 9; if (s.shake.i < 0) s.shake.i = 0;
      s.shake.x = (Math.random() - 0.5) * s.shake.i * 12;
      s.shake.y = (Math.random() - 0.5) * s.shake.i * 12;
    } else { s.shake.x = 0; s.shake.y = 0; }

    if (s.inv > 0) s.inv -= dt;

    // Spawn obstacles
    if (s.scrollX >= s.nextObs) {
      const types = ['gollum','beercan','scooter'];
      const type  = types[Math.floor(Math.random() * 3)];
      let y, w, h;
      if (type === 'scooter')  { w = 62; h = 30; y = GROUND - h/2; }
      else if (type === 'beercan') { w = 36; h = 58; y = CEIL + 55 + Math.random() * (GROUND - CEIL - 110); }
      else                     { w = 28; h = 72; y = GROUND - h/2; }
      s.obstacles.push({ x: CW + 80, y, w, h, type });
      s.nextObs = s.scrollX + 280 + Math.random() * 420;
    }

    // Spawn collectibles
    if (s.scrollX >= s.nextCol) {
      s.collectibles.push({
        x: CW + 60,
        y: CEIL + 45 + Math.random() * (GROUND - CEIL - 95),
        alive: true,
      });
      s.nextCol = s.scrollX + 190 + Math.random() * 320;
    }

    // Move entities
    s.obstacles.forEach(o => { o.x -= SCROLL_V * dt; });
    s.obstacles = s.obstacles.filter(o => o.x > -120);
    s.collectibles.forEach(c => { c.x -= SCROLL_V * dt; });
    s.collectibles = s.collectibles.filter(c => c.x > -40 && c.alive);

    // Collision — obstacles
    const pl = PX - PW/2 + 4, pr = PX + PW/2 - 4;
    const pt = s.py + 4,       pb = s.py + PH - 4;
    if (s.inv <= 0) {
      s.obstacles.forEach(o => {
        if (pr > o.x - o.w/2 + 3 && pl < o.x + o.w/2 - 3 &&
            pb > o.y - o.h/2 + 3 && pt < o.y + o.h/2 - 3) {
          s.inv = 2; s.shake.i = 1;
          addParticles(s.particles, PX, s.py + PH/2, 16, 255, 50, 50, 160);
          s.pvy = -280;
          onLivesChange(-1);
        }
      });
    }

    // Collision — collectibles
    s.collectibles.forEach(c => {
      if (!c.alive) return;
      if (Math.hypot(PX - c.x, s.py + PH/2 - c.y) < PW/2 + 20) {
        c.alive = false;
        onScoreChange(100);
        addParticles(s.particles, c.x, c.y, 12, 255, 105, 180, 110, true);
      }
    });

    // Level complete
    if (s.scrollX >= LEVEL_LEN && !s.done) {
      s.done = true;
      setTimeout(() => onLevelComplete(Math.round(s.scrollX / 10)), 500);
    }

    render(ctx, s);
  }, [onScoreChange, onLivesChange, onLevelComplete]);

  function render(ctx, s) {
    ctx.save();
    if (s.shake.i > 0) ctx.translate(s.shake.x, s.shake.y);
    ctx.clearRect(-10, -10, CW + 20, CH + 20);
    drawBg(ctx, s.scrollX, s.time, s.layers, s.stars);
    drawParticles(ctx, s.particles.filter(p => p.vy > 0));
    s.collectibles.forEach(c => { if (c.alive) drawCollectible(ctx, c, s.time); });
    s.obstacles.forEach(o => drawObstacle(ctx, o, s.time));
    drawPlayerSprite(ctx, PX - PW/2, s.py, s.pvy, s.input, s.inv, s.time, imgsRef.current);
    drawParticles(ctx, s.particles.filter(p => p.vy <= 0));

    // Progress bar
    const prog = Math.min(s.scrollX / LEVEL_LEN, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, CH - 7, CW, 7);
    const pg = ctx.createLinearGradient(0, 0, CW, 0);
    pg.addColorStop(0, '#7c3aed'); pg.addColorStop(1, '#ec4899');
    ctx.fillStyle = pg; ctx.fillRect(0, CH - 7, CW * prog, 7);

    ctx.restore();

    // Vignette
    const vg = ctx.createRadialGradient(CW/2, CH/2, CH*0.28, CW/2, CH/2, CH);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.65)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, CW, CH);

    // Goal label
    ctx.font = '9px "Press Start 2P"'; ctx.fillStyle = '#ffd700';
    ctx.fillText('✈ AIRPORT', CW - 105, CH - 11);
  }

  useGameLoop(update, isActive);

  return (
    <div className="w-full h-full flex items-center justify-center bg-black">
      <canvas ref={canvasRef} width={CW} height={CH} className="crt-glow" />
    </div>
  );
}
