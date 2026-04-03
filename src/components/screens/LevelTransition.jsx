import { motion } from 'framer-motion';
import { useEffect } from 'react';

const INFO = {
  1: { emoji: '🗼', name: 'PARIS',       sub: 'City of Love',       nextLine: 'BOARDING FLIGHT…',  color: '#7c3aed' },
  2: { emoji: '✈️', name: 'IN THE AIR',  sub: 'Turbulence Ahead',   nextLine: 'LANDING IN BRAZIL…', color: '#0ea5e9' },
  3: { emoji: '🌴', name: 'BRAZIL',      sub: 'The Final Rush',     nextLine: 'VICTORY!',           color: '#f97316' },
};

export default function LevelTransition({ fromLevel, toLevel, onComplete }) {
  const from = INFO[fromLevel];
  const to   = INFO[toLevel] || INFO[3];

  useEffect(() => {
    const t = setTimeout(onComplete, 3200);
    return () => clearTimeout(t);
  }, [onComplete]);

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      style={{ background: `radial-gradient(ellipse at center, ${from.color}22 0%, #000 70%)` }}
    >
      {/* ✓ badge */}
      <motion.div
        className="font-retro text-xs tracking-widest mb-6"
        style={{ color: from.color }}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', bounce: 0.6, delay: 0.1 }}
      >
        ★ LEVEL COMPLETE ★
      </motion.div>

      {/* Big emoji */}
      <motion.div
        className="text-8xl mb-5 float"
        initial={{ scale: 0, rotate: -15 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', bounce: 0.7, delay: 0.2 }}
      >
        {to.emoji}
      </motion.div>

      {/* Next destination */}
      <motion.div
        className="font-retro text-2xl md:text-3xl text-center mb-3"
        style={{ color: to.color, textShadow: `0 0 20px ${to.color}` }}
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        {from.nextLine}
      </motion.div>

      <motion.div
        className="font-game text-gray-400 text-sm mb-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        NEXT: {to.name} — {to.sub}
      </motion.div>

      {/* Progress bar */}
      <motion.div
        className="rounded-full overflow-hidden"
        style={{ width: 220, height: 5, background: '#222' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${from.color}, ${to.color})` }}
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 2.6, ease: 'linear', delay: 0.5 }}
        />
      </motion.div>
    </motion.div>
  );
}
