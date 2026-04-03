import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';

export default function GameOverScreen({ score, onRestart }) {
  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ background: 'rgba(0,0,0,0.92)' }}
    >
      <motion.div
        className="text-center px-6"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', bounce: 0.5 }}
      >
        <motion.div
          className="text-7xl mb-6"
          animate={{ rotate: [0, -10, 10, -10, 0] }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          💔
        </motion.div>

        <h2
          className="font-retro text-3xl text-red-500 mb-3"
          style={{ textShadow: '0 0 25px rgba(239,68,68,0.6)' }}
        >
          GAME OVER
        </h2>
        <p className="font-game text-gray-400 mb-2">Score: <span className="text-white">{score.toLocaleString()}</span></p>
        <p className="font-game text-gray-500 text-sm mb-10">Don't give up — Brazil is waiting! 💪</p>

        <motion.button
          onClick={onRestart}
          className="flex items-center gap-2 font-retro text-xs py-4 px-8 rounded-2xl mx-auto
            bg-red-950/60 hover:bg-red-900/60 text-red-400 transition-colors border border-red-800/50"
          whileHover={{ scale: 1.06, boxShadow: '0 0 25px rgba(239,68,68,0.3)' }}
          whileTap={{ scale: 0.94 }}
        >
          <RotateCcw className="w-4 h-4"/> TRY AGAIN
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
