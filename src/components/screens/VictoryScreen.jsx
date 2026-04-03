import { motion } from 'framer-motion';
import { useState } from 'react';
import { Heart, Star, RotateCcw, Trophy, Send } from 'lucide-react';

const COLORS = ['#ff6eb4','#ffd700','#00d4ff','#ff6b35','#39ff14','#a855f7'];

function makeConfetti() {
  return Array.from({ length: 90 }, (_, i) => ({
    id: i,
    x: Math.sin(i * 5.7) * 50 + 50,
    color: COLORS[i % COLORS.length],
    w: Math.sin(i * 3.1) * 5 + 7,
    h: Math.sin(i * 2.3) * 3 + 5,
    delay: (i % 20) * 0.1,
    dur: Math.sin(i * 1.7) * 1.5 + 2.5,
    rot: i * 23,
    dx: (Math.sin(i * 4.1) - 0.5) * 120,
  }));
}

export default function VictoryScreen({ totalScore, onRestart, onSubmitScore, onViewLeaderboard }) {
  const [confetti] = useState(makeConfetti);
  const [name,      setName]      = useState('');
  const [status,    setStatus]    = useState('idle'); // idle | submitting | done | error
  const [errMsg,    setErrMsg]    = useState('');

  const handleSubmit = async () => {
    if (!name.trim()) { setErrMsg('Entre ton prénom !'); return; }
    setStatus('submitting');
    setErrMsg('');
    const res = await onSubmitScore(name.trim(), totalScore);
    if (res?.error) { setStatus('error'); setErrMsg(res.error); return; }
    setStatus('done');
    setTimeout(() => onViewLeaderboard(), 900);
  };

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center z-50 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ background: 'radial-gradient(ellipse at 50% 60%, #1a0533 0%, #000 80%)' }}
    >
      {/* Confetti */}
      {confetti.map(p => (
        <motion.div
          key={p.id}
          className="absolute top-0 rounded-sm"
          style={{ left: `${p.x}%`, width: p.w, height: p.h, backgroundColor: p.color, rotate: p.rot }}
          animate={{ y: ['0vh','115vh'], x: [0, p.dx], rotate: [p.rot, p.rot + 540], opacity: [1, 1, 0] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeIn' }}
        />
      ))}

      <div className="relative z-10 text-center px-6 max-w-lg w-full">
        <motion.div
          className="text-6xl mb-4 float"
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', bounce: 0.8, delay: 0.3 }}
        >
          🎂
        </motion.div>

        <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
          <p className="font-retro text-xs neon-pink tracking-widest mb-2">★ ADVENTURE COMPLETE ★</p>
          <h1 className="font-retro text-3xl neon-yellow mb-1">HAPPY BIRTHDAY</h1>
          <h1 className="font-retro text-3xl neon-pink mb-5">GUIGZ! 🎉</h1>
        </motion.div>

        {/* Score */}
        <motion.div
          className="flex items-center justify-center gap-2 font-retro text-lg neon-yellow mb-5"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
        >
          <Star className="w-5 h-5 fill-yellow-400 text-yellow-400"/>
          {totalScore.toLocaleString()} pts
          <Star className="w-5 h-5 fill-yellow-400 text-yellow-400"/>
        </motion.div>

        {/* Submit score */}
        <motion.div
          className="bg-gray-900/70 border border-purple-700/40 rounded-2xl p-5 mb-4"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}
        >
          {status !== 'done' ? (
            <>
              <p className="font-retro text-xs text-purple-300 mb-3 tracking-wider">
                ENTRE TON SCORE AU CLASSEMENT
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={20}
                  placeholder="Ton prénom..."
                  value={name}
                  onChange={e => { setName(e.target.value); setErrMsg(''); }}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  disabled={status === 'submitting'}
                  className="flex-1 bg-black/50 border border-purple-700/50 rounded-xl px-4 py-2
                    font-game text-sm text-white placeholder-gray-600 outline-none
                    focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all disabled:opacity-50"
                />
                <motion.button
                  onClick={handleSubmit}
                  disabled={status === 'submitting'}
                  className="flex items-center gap-2 font-retro text-xs px-4 py-2 rounded-xl
                    border border-purple-600 text-purple-200 disabled:opacity-50 transition-all"
                  style={{ background: 'linear-gradient(135deg, #4c1d95, #7c3aed)' }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {status === 'submitting'
                    ? <motion.span animate={{ opacity: [0.4,1,0.4] }} transition={{ repeat: Infinity, duration: 0.8 }}>...</motion.span>
                    : <><Send className="w-3 h-3" /> OK</>
                  }
                </motion.button>
              </div>
              {errMsg && (
                <p className="font-retro text-xs text-red-400 mt-2">{errMsg}</p>
              )}
            </>
          ) : (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-1"
            >
              <span className="text-2xl">🏆</span>
              <p className="font-retro text-xs text-yellow-400 mt-1">SCORE ENREGISTRÉ !</p>
            </motion.div>
          )}
        </motion.div>

        {/* Actions */}
        <motion.div
          className="flex gap-3 justify-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}
        >
          <button
            onClick={onViewLeaderboard}
            className="flex items-center gap-2 font-retro text-xs py-3 px-5 rounded-xl
              border border-yellow-600/50 text-yellow-400 bg-yellow-900/20 hover:bg-yellow-900/40 transition-colors"
          >
            <Trophy className="w-4 h-4" /> CLASSEMENT
          </button>
          <button
            onClick={onRestart}
            className="flex items-center gap-2 font-retro text-xs py-3 px-5 rounded-xl
              bg-gray-900/60 hover:bg-gray-800/60 text-gray-400 border border-gray-700/50 transition-colors"
          >
            <RotateCcw className="w-4 h-4" /> REJOUER
          </button>
        </motion.div>
      </div>

      {/* Floating hearts */}
      {[0,1,2,3,4].map(i => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: `${10 + i * 20}%`, bottom: '5%' }}
          animate={{ y: [-10,-60,-10], opacity: [0.4,1,0.4], scale: [1,1.3,1] }}
          transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.35 }}
        >
          <Heart className="w-6 h-6 fill-pink-500 text-pink-500"/>
        </motion.div>
      ))}
    </motion.div>
  );
}
