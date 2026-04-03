import { motion } from 'framer-motion';
import { Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

export default function PauseMenu({ onResume, onRestart, onToggleMute, isMuted }) {
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ backdropFilter: 'blur(10px)', background: 'rgba(0,0,0,0.65)' }}
    >
      <motion.div
        className="bg-gray-950/90 border border-purple-500/40 rounded-3xl p-8 text-center min-w-[280px]"
        style={{ boxShadow: '0 0 50px rgba(123,45,139,0.45)' }}
        initial={{ scale: 0.75, y: 40, opacity: 0 }}
        animate={{ scale: 1,    y: 0,  opacity: 1 }}
        exit={{ scale: 0.75, y: 40, opacity: 0 }}
        transition={{ type: 'spring', bounce: 0.4 }}
      >
        <h2 className="font-retro text-xl neon-blue mb-8">PAUSED</h2>

        <div className="flex flex-col gap-3">
          {[
            { label: 'RESUME',  icon: <Play className="w-4 h-4 fill-current"/>, onClick: onResume,  cls: 'bg-purple-700 hover:bg-purple-600 text-white' },
            { label: isMuted ? 'UNMUTE' : 'MUTE', icon: isMuted ? <VolumeX className="w-4 h-4"/> : <Volume2 className="w-4 h-4"/>, onClick: onToggleMute, cls: 'bg-gray-700 hover:bg-gray-600 text-white' },
            { label: 'RESTART', icon: <RotateCcw className="w-4 h-4"/>, onClick: onRestart, cls: 'bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700' },
          ].map(({ label, icon, onClick, cls }) => (
            <motion.button
              key={label}
              onClick={onClick}
              className={`flex items-center justify-center gap-2 font-retro text-xs py-3 px-6 rounded-xl transition-colors ${cls}`}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
            >
              {icon} {label}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
