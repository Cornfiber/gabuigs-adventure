import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Heart, Star, RotateCcw } from 'lucide-react';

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

export default function VictoryScreen({ totalScore, onRestart }) {
  const [confetti] = useState(makeConfetti);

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

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-2xl">
        <motion.div
          className="text-7xl mb-5 float"
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', bounce: 0.8, delay: 0.4 }}
        >
          🎂
        </motion.div>

        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <p className="font-retro text-xs neon-pink tracking-widest mb-3">★ ADVENTURE COMPLETE ★</p>
          <h1 className="font-retro text-3xl md:text-4xl neon-yellow mb-1">HAPPY BIRTHDAY</h1>
          <h1 className="font-retro text-4xl md:text-5xl neon-pink mb-8">GUIGZ! 🎉</h1>
        </motion.div>

        <motion.div
          className="bg-gray-900/60 border border-pink-500/30 rounded-2xl p-6 mb-8"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.9 }}
        >
          <p className="text-gray-200 font-game text-sm leading-relaxed mb-3">
            You flew from Paris, survived the turbulence,<br/>
            and sprinted across the beaches of Brazil — just to reach her. ❤️
          </p>
          <p className="text-pink-400 font-game text-sm leading-relaxed">
            Your real adventure is even better. Feliz Aniversário, Gabuig!<br/>
            Made with 💕 especially for you.
          </p>
        </motion.div>

        <motion.div
          className="flex items-center justify-center gap-3 font-retro text-base neon-yellow mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          <Star className="w-5 h-5 fill-yellow-400 text-yellow-400"/>
          SCORE: {totalScore.toLocaleString()}
          <Star className="w-5 h-5 fill-yellow-400 text-yellow-400"/>
        </motion.div>

        {/* Replay button */}
        {onRestart && (
          <motion.button
            onClick={onRestart}
            className="flex items-center gap-2 font-retro text-xs py-3 px-6 rounded-xl mx-auto mb-8
              bg-purple-900/60 hover:bg-purple-800/60 text-purple-300 border border-purple-700/50 transition-colors"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
          >
            <RotateCcw className="w-4 h-4"/> PLAY AGAIN
          </motion.button>
        )}

        {/* Floating hearts */}
        {[0,1,2,3,4].map(i => (
          <motion.div
            key={i}
            className="absolute"
            style={{ left: `${10 + i * 20}%`, bottom: '8%' }}
            animate={{ y: [-10, -70, -10], opacity: [0.4, 1, 0.4], scale: [1, 1.4, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.35 }}
          >
            <Heart className="w-7 h-7 fill-pink-500 text-pink-500"/>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
