import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Pause, Volume2, VolumeX } from 'lucide-react';

const LEVEL_NAMES = { 1: '🗼 PARIS', 2: '✈️  FLIGHT', 3: '🌴 BRAZIL' };

export default function HUD({ score, lives, level, isMuted, onPause, onToggleMute }) {
  return (
    <div className="absolute top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 pointer-events-none select-none">
      {/* Lives */}
      <div className="flex items-center gap-1.5">
        <AnimatePresence>
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              initial={{ scale: 1 }}
              animate={i >= lives
                ? { scale: [1, 1.4, 0], opacity: [1, 1, 0] }
                : { scale: [1.3, 1] }
              }
              transition={{ duration: 0.35 }}
            >
              <Heart
                className={`w-5 h-5 drop-shadow-md ${i < lives
                  ? 'text-pink-500 fill-pink-500'
                  : 'text-gray-700 fill-gray-800'}`}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Center: Level + Score */}
      <div className="text-center">
        <div className="font-retro text-gray-400" style={{ fontSize: '9px' }}>
          {LEVEL_NAMES[level]}
        </div>
        <motion.div
          key={score}
          className="font-retro neon-yellow"
          style={{ fontSize: '11px' }}
          initial={{ scale: 1.35, color: '#fff' }}
          animate={{ scale: 1, color: '#ffd700' }}
          transition={{ duration: 0.15 }}
        >
          {score.toLocaleString()}
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2 pointer-events-auto">
        <button
          onClick={onToggleMute}
          className="text-gray-400 hover:text-white transition-colors p-1 rounded"
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX className="w-5 h-5"/> : <Volume2 className="w-5 h-5"/>}
        </button>
        <button
          onClick={onPause}
          className="text-gray-400 hover:text-white transition-colors p-1 rounded"
          title="Pause (P)"
        >
          <Pause className="w-5 h-5"/>
        </button>
      </div>
    </div>
  );
}
