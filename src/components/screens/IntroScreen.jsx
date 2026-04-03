import { useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameLoop } from '../../hooks/useGameLoop';

const CW = 800, CH = 450;

// Scene durations in seconds
const SCENES = [
  { id: 'pushups',  dur: 3.5, label: 'WARMING UP...'   },
  { id: 'weights',  dur: 3.5, label: 'GETTING PUMPED!' },
  { id: 'flex',     dur: 3.0, label: 'LOOKING GOOD...' },
  { id: 'ready',    dur: 3.5, label: "IT'S TIME."      },
];
const TOTAL = SCENES.reduce((s, sc) => s + sc.dur, 0);

/* ── draw helpers ── */
function drawGround(ctx, time) {
  // Gym floor
  const g = ctx.createLinearGradient(0, CH * 0.72, 0, CH);
  g.addColorStop(0, '#1a1a2e'); g.addColorStop(1, '#0d0d1a');
  ctx.fillStyle = g; ctx.fillRect(0, CH * 0.72, CW, CH);
  // floor line glow
  ctx.shadowBlur = 16; ctx.shadowColor = '#7c3aed';
  ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, CH * 0.72); ctx.lineTo(CW, CH * 0.72); ctx.stroke();
  ctx.shadowBlur = 0;
  // floor tiles
  ctx.strokeStyle = 'rgba(124,58,237,0.15)'; ctx.lineWidth = 1;
  for (let tx = 0; tx < CW; tx += 80) {
    ctx.beginPath(); ctx.moveTo(tx, CH * 0.72); ctx.lineTo(tx, CH); ctx.stroke();
  }
}

function drawBg(ctx, time) {
  // Dark gym background
  const bg = ctx.createRadialGradient(CW/2, CH/2, 80, CW/2, CH/2, CW * 0.8);
  bg.addColorStop(0, '#0f0820'); bg.addColorStop(1, '#050510');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, CW, CH);

  // Spotlight effect
  const sp = ctx.createRadialGradient(CW/2, CH * 0.3, 0, CW/2, CH * 0.3, 280);
  sp.addColorStop(0, 'rgba(255,255,200,0.06)'); sp.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sp; ctx.fillRect(0, 0, CW, CH);

  // Ambient particles
  for (let i = 0; i < 12; i++) {
    const px = (Math.sin(time * 0.4 + i * 2.7) * 0.5 + 0.5) * CW;
    const py = (Math.sin(time * 0.3 + i * 1.9) * 0.5 + 0.5) * CH * 0.65;
    const pa = 0.08 + 0.06 * Math.sin(time * 1.2 + i);
    ctx.fillStyle = `rgba(180,100,255,${pa})`;
    ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2); ctx.fill();
  }

  drawGround(ctx, time);
}

function drawSweat(ctx, x, y, time, count = 3) {
  for (let i = 0; i < count; i++) {
    const sx = x + Math.sin(time * 4 + i * 2) * 12;
    const sy = y - Math.abs(Math.sin(time * 3 + i)) * 20 - i * 8;
    const sa = Math.max(0, Math.sin(time * 3 + i));
    ctx.fillStyle = `rgba(100,180,255,${sa * 0.7})`;
    ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCharBase(ctx, cx, groundY) {
  // Shoes
  ctx.fillStyle = '#111';
  ctx.fillRect(cx - 14, groundY - 8, 14, 8);
  ctx.fillRect(cx + 2,  groundY - 8, 14, 8);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(cx - 14, groundY - 10, 14, 4);
  ctx.fillRect(cx + 2,  groundY - 10, 14, 4);
}

/* ── SCENE: push-ups ── */
function drawPushups(ctx, cx, groundY, time) {
  const phase = Math.sin(time * 3);
  const upDown = phase * 18;
  const bodyY  = groundY - 28 + upDown;
  const legY   = groundY - 12 + upDown * 0.3;

  // Feet on ground
  ctx.fillStyle = '#111'; ctx.fillRect(cx + 30, groundY - 10, 16, 10);
  ctx.fillStyle = '#ef4444'; ctx.fillRect(cx + 30, groundY - 13, 16, 5);

  // Body (horizontal plank)
  ctx.fillStyle = '#2563eb';
  ctx.save(); ctx.translate(cx, bodyY);
  ctx.rotate(-0.12 + upDown * 0.005);
  ctx.fillRect(-28, -10, 60, 20);
  ctx.fillStyle = '#1e40af'; ctx.fillRect(-28, 2, 60, 8);
  ctx.restore();

  // Arms
  ctx.strokeStyle = '#f5cba7'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  // Left arm
  ctx.beginPath(); ctx.moveTo(cx - 20, bodyY + 8); ctx.lineTo(cx - 24, groundY - 6); ctx.stroke();
  // Right arm
  ctx.beginPath(); ctx.moveTo(cx + 20, bodyY + 8); ctx.lineTo(cx + 24, groundY - 6); ctx.stroke();

  // Hands on floor
  ctx.fillStyle = '#f5cba7';
  ctx.beginPath(); ctx.arc(cx - 24, groundY - 4, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 24, groundY - 4, 6, 0, Math.PI * 2); ctx.fill();

  // Head (sideways, straining)
  const headX = cx - 36;
  const headY = bodyY - 4;
  ctx.fillStyle = '#f5cba7';
  ctx.beginPath(); ctx.ellipse(headX, headY, 13, 14, -0.3, 0, Math.PI * 2); ctx.fill();
  // Hair
  ctx.fillStyle = '#3b1b02';
  ctx.beginPath(); ctx.ellipse(headX, headY - 8, 13, 8, -0.3, Math.PI, Math.PI * 2); ctx.fill();
  // Straining eye
  ctx.fillStyle = '#1e0f05'; ctx.fillRect(headX - 6, headY - 4, 4, 3);
  // Mouth open (effort)
  ctx.fillStyle = '#8b0000';
  ctx.beginPath(); ctx.ellipse(headX - 2, headY + 5, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(headX - 4, headY + 3, 4, 3);

  // Rep counter
  const reps = Math.floor(time * 1.5) % 20 + 1;
  ctx.font = 'bold 20px Arial'; ctx.fillStyle = '#fbbf24';
  ctx.textAlign = 'center';
  ctx.fillText(`× ${reps}`, cx, groundY - 60);

  drawSweat(ctx, headX, headY - 14, time, 4);
}

/* ── SCENE: weight lifting ── */
function drawWeights(ctx, cx, groundY, time) {
  const lift = Math.abs(Math.sin(time * 2)) * 60;
  const strain = Math.sin(time * 2);
  const charY = groundY - 55;

  drawCharBase(ctx, cx, groundY);

  // Legs
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(cx - 13, charY + 38, 12, 22);
  ctx.fillRect(cx + 1,  charY + 38, 12, 22);

  // Body
  ctx.fillStyle = '#dc2626'; // sleeveless tank
  ctx.fillRect(cx - 13, charY + 14, 26, 26);
  // Muscle lines on tank
  ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(cx, charY + 14); ctx.lineTo(cx, charY + 38); ctx.stroke();

  // Arms — holding bar above
  const armY = charY + 20 - lift * 0.6;
  ctx.strokeStyle = '#f5cba7'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 13, charY + 22); ctx.lineTo(cx - 38, armY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 13, charY + 22); ctx.lineTo(cx + 38, armY); ctx.stroke();

  // Barbell
  const barY = armY - 10;
  ctx.fillStyle = '#374151';
  ctx.fillRect(cx - 60, barY - 5, 120, 10);
  // Weights
  const wColors = ['#1f2937','#374151','#4b5563'];
  [-60, -75, 45, 60].forEach((wx, i) => {
    ctx.fillStyle = wColors[i % 3];
    ctx.beginPath(); ctx.ellipse(cx + wx, barY, 6, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx + wx, barY, 6, 20, 0, 0, Math.PI * 2); ctx.stroke();
  });

  // Head
  ctx.fillStyle = '#f5cba7';
  ctx.beginPath(); ctx.ellipse(cx, charY + 5, 13, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b1b02';
  ctx.beginPath(); ctx.ellipse(cx, charY - 4, 13, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 12, charY - 3, 24, 9);

  // Eyes (straining with effort)
  ctx.fillStyle = '#1e0f05';
  ctx.fillRect(cx - 6, charY + 2, 4, strain > 0 ? 5 : 2);
  ctx.fillRect(cx + 2, charY + 2, 4, strain > 0 ? 5 : 2);

  // Open mouth grunt
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath(); ctx.ellipse(cx, charY + 9, 5, 4, 0, 0, Math.PI * 2); ctx.fill();

  // Weight counter
  ctx.font = 'bold 18px Arial'; ctx.fillStyle = '#fbbf24'; ctx.textAlign = 'center';
  ctx.fillText('200 KG', cx, groundY - 55);

  drawSweat(ctx, cx, charY - 14, time, 5);

  // Glow when at top
  if (lift > 40) {
    ctx.shadowBlur = 30; ctx.shadowColor = '#fbbf24';
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, barY, 65, 25, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
  }
}

/* ── SCENE: flex ── */
function drawFlex(ctx, cx, groundY, time) {
  const charY = groundY - 55;
  const pulse = 1 + 0.05 * Math.sin(time * 4);

  drawCharBase(ctx, cx, groundY);

  // Legs
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(cx - 13, charY + 38, 12, 22);
  ctx.fillRect(cx + 1,  charY + 38, 12, 22);

  // Body (puffed up)
  ctx.save(); ctx.translate(cx, charY + 26); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-14, -14, 28, 26);
  // Abs lines
  ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(14, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(14, 4); ctx.stroke();
  ctx.restore();

  // Arms flexed (double bicep pose)
  ctx.strokeStyle = '#f5cba7'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  // Left arm up
  ctx.beginPath(); ctx.moveTo(cx - 14, charY + 16); ctx.lineTo(cx - 34, charY + 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 34, charY + 4); ctx.lineTo(cx - 28, charY - 14); ctx.stroke();
  // Right arm up
  ctx.beginPath(); ctx.moveTo(cx + 14, charY + 16); ctx.lineTo(cx + 34, charY + 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 34, charY + 4); ctx.lineTo(cx + 28, charY - 14); ctx.stroke();

  // Bicep bulge glow
  ctx.shadowBlur = 14; ctx.shadowColor = '#f97316';
  ctx.fillStyle = '#f5cba7';
  ctx.beginPath(); ctx.ellipse(cx - 36, charY + 2, 8, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 36, charY + 2, 8, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  // Head (big smile)
  ctx.fillStyle = '#f5cba7';
  ctx.beginPath(); ctx.ellipse(cx, charY + 5, 13, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b1b02';
  ctx.beginPath(); ctx.ellipse(cx, charY - 4, 13, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 12, charY - 3, 24, 9);
  // Eyes (happy squint)
  ctx.strokeStyle = '#1e0f05'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx - 3, charY + 2, 3, Math.PI, 0); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + 4, charY + 2, 3, Math.PI, 0); ctx.stroke();
  // Big grin
  ctx.strokeStyle = '#1e0f05'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(cx, charY + 9, 7, 0.1, Math.PI - 0.1); ctx.stroke();

  // Stars around
  [[-55,-20],[55,-20],[0,-50],[-40,-45],[40,-45]].forEach(([ox, oy], i) => {
    const sa = 0.4 + 0.6 * Math.abs(Math.sin(time * 2.5 + i));
    ctx.fillStyle = `rgba(255,215,0,${sa})`;
    ctx.font = '18px serif'; ctx.textAlign = 'center';
    ctx.fillText('⭐', cx + ox, charY + oy);
  });
}

/* ── SCENE: IT'S TIME ── */
function drawReady(ctx, cx, groundY, time) {
  const charY = groundY - 55;
  const run = Math.min(1, time / 2);
  const runX = cx - run * 80;
  const legSwing = Math.sin(time * 10) * 10 * run;

  // Motion blur trail
  for (let t = 1; t <= 4; t++) {
    const tx = runX + t * 18 * run;
    ctx.globalAlpha = 0.08 * (4 - t);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(tx - 12, charY + 14, 24, 24);
    ctx.globalAlpha = 1;
  }

  // Legs running
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(runX - 13, charY + 38, 11, 18 + legSwing);
  ctx.fillRect(runX + 2,  charY + 38, 11, 18 - legSwing);
  // Shoes
  ctx.fillStyle = '#111';
  ctx.fillRect(runX - 14, groundY - 8, 14, 8);
  ctx.fillRect(runX + 2,  groundY - 8, 14, 8);

  // Body leaning forward
  ctx.save(); ctx.translate(runX, charY + 26); ctx.rotate(0.22);
  ctx.fillStyle = '#2563eb'; ctx.fillRect(-12, -13, 24, 25);
  ctx.fillStyle = '#1e40af'; ctx.fillRect(-12, 5, 24, 8);
  ctx.restore();

  // Jetpack
  ctx.fillStyle = '#b91c1c'; ctx.fillRect(runX + 10, charY + 9, 14, 24);
  ctx.fillStyle = '#ef4444'; ctx.fillRect(runX + 12, charY + 11, 5, 20);

  // Jetpack flame
  const fh = 12 + Math.random() * 10;
  const fg = ctx.createLinearGradient(runX + 17, charY + 33, runX + 17, charY + 33 + fh);
  fg.addColorStop(0, '#fff'); fg.addColorStop(0.3, '#ff8c00'); fg.addColorStop(1, 'rgba(255,50,0,0)');
  ctx.fillStyle = fg; ctx.shadowBlur = 18; ctx.shadowColor = '#ff6600';
  ctx.beginPath(); ctx.moveTo(runX + 13, charY + 32); ctx.lineTo(runX + 21, charY + 32);
  ctx.lineTo(runX + 17, charY + 32 + fh); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;

  // Arms pumping
  ctx.strokeStyle = '#f5cba7'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(runX - 12, charY + 18); ctx.lineTo(runX - 26, charY + 28 - legSwing); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(runX + 12, charY + 18); ctx.lineTo(runX + 26, charY + 28 + legSwing); ctx.stroke();

  // Head
  const lean = 0.22;
  ctx.save(); ctx.translate(runX, charY + 26); ctx.rotate(lean);
  ctx.translate(-runX, -(charY + 26));
  ctx.fillStyle = '#f5cba7';
  ctx.beginPath(); ctx.ellipse(runX, charY + 5, 12, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b1b02';
  ctx.beginPath(); ctx.ellipse(runX, charY - 3, 12, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(runX - 11, charY - 2, 22, 8);
  ctx.fillStyle = '#1e0f05'; ctx.fillRect(runX - 5, charY + 2, 4, 5); ctx.fillRect(runX + 2, charY + 2, 4, 5);
  ctx.fillStyle = '#fff'; ctx.fillRect(runX - 4, charY + 2, 2, 2); ctx.fillRect(runX + 3, charY + 2, 2, 2);
  ctx.strokeStyle = '#1e0f05'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(runX, charY + 9, 5, 0.1, Math.PI - 0.1); ctx.stroke();
  ctx.restore();

  // Speed lines
  if (run > 0.3) {
    ctx.strokeStyle = `rgba(124,58,237,${run * 0.6})`; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const ly = charY + 10 + i * 12;
      const lx = runX + 40 + Math.random() * 20;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 60 * run, ly); ctx.stroke();
    }
  }
}

/* ── Main component ── */
export default function IntroScreen({ onDone }) {
  const canvasRef = useRef(null);
  const stateRef  = useRef({ time: 0, scene: 0, sceneTime: 0 });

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
    const cv = canvasRef.current; if (!cv) return;
    const ctx = cv.getContext('2d');
    const s = stateRef.current;
    s.time += dt; s.sceneTime += dt;

    const sc = SCENES[s.scene];
    if (sc && s.sceneTime >= sc.dur) {
      s.scene++;
      s.sceneTime = 0;
      if (s.scene >= SCENES.length) { onDone(); return; }
    }

    const cx = CW / 2, groundY = CH * 0.72;
    ctx.clearRect(0, 0, CW, CH);
    drawBg(ctx, s.time);

    const sceneId = SCENES[Math.min(s.scene, SCENES.length - 1)].id;
    if (sceneId === 'pushups') drawPushups(ctx, cx, groundY, s.sceneTime);
    if (sceneId === 'weights') drawWeights(ctx, cx, groundY, s.sceneTime);
    if (sceneId === 'flex')    drawFlex(ctx, cx, groundY, s.sceneTime);
    if (sceneId === 'ready')   drawReady(ctx, cx, groundY, s.sceneTime);

    // Cinematic bars
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, CW, 42);
    ctx.fillRect(0, CH - 42, CW, 42);

    // Scene label
    const label = SCENES[Math.min(s.scene, SCENES.length - 1)].label;
    const isLast = s.scene === SCENES.length - 1;
    ctx.font = isLast ? 'bold 38px "Courier New"' : '14px "Courier New"';
    ctx.fillStyle = isLast ? '#fff' : '#aaa';
    ctx.textAlign = 'center';
    if (isLast) {
      ctx.shadowBlur = 30; ctx.shadowColor = '#fff';
      ctx.fillText(label, CW / 2, CH - 12);
      ctx.shadowBlur = 0;
    } else {
      ctx.fillText(label, CW / 2, CH - 14);
    }

    // Scene dots
    SCENES.forEach((_, i) => {
      ctx.fillStyle = i === s.scene ? '#fff' : '#444';
      ctx.beginPath(); ctx.arc(CW/2 - (SCENES.length - 1) * 10 + i * 20, 22, 4, 0, Math.PI * 2); ctx.fill();
    });

    // Skip hint
    ctx.font = '10px "Courier New"'; ctx.fillStyle = '#444'; ctx.textAlign = 'right';
    ctx.fillText('CLICK TO SKIP', CW - 16, 26);

  }, [onDone]);

  useGameLoop(update, true);

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center bg-black z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onDone}
    >
      <canvas ref={canvasRef} width={CW} height={CH} />
    </motion.div>
  );
}
