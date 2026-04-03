import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, RotateCcw, ArrowLeft } from 'lucide-react';

const MEDALS = ['🥇', '🥈', '🥉'];
const RANK_COLORS = ['#ffd700', '#c0c0c0', '#cd7f32'];

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
}

export default function LeaderboardScreen({ scores, loading, error, highlightId, onRestart, onBack }) {
  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center z-50 overflow-hidden px-4"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -40 }}
      style={{ background: 'radial-gradient(ellipse at 50% 30%, #0f0535 0%, #000 80%)' }}
    >
      {/* Header */}
      <motion.div
        className="text-center mb-6"
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <p className="font-retro text-xs tracking-widest mb-2" style={{ color: '#7c3aed' }}>
          ★ HALL OF FAME ★
        </p>
        <div className="flex items-center justify-center gap-3">
          <Trophy className="w-7 h-7 text-yellow-400 fill-yellow-400" />
          <h1 className="font-retro text-3xl neon-yellow">LEADERBOARD</h1>
          <Trophy className="w-7 h-7 text-yellow-400 fill-yellow-400" />
        </div>
      </motion.div>

      {/* Board */}
      <motion.div
        className="w-full max-w-lg"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {loading && (
          <div className="text-center py-12">
            <motion.div
              className="font-retro text-xs text-purple-400 tracking-widest"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              LOADING...
            </motion.div>
          </div>
        )}

        {error && (
          <div className="text-center py-8 font-retro text-xs text-red-400">
            ERREUR: {error}
          </div>
        )}

        {!loading && !error && scores.length === 0 && (
          <div className="text-center py-8 font-retro text-xs text-gray-500">
            Aucun score encore — sois le premier !
          </div>
        )}

        <AnimatePresence>
          {!loading && scores.map((entry, i) => {
            const isHighlight = entry.id === highlightId;
            const isTop3 = i < 3;
            return (
              <motion.div
                key={entry.id}
                initial={{ x: -60, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.1 + i * 0.06, type: 'spring', stiffness: 200 }}
                className="flex items-center gap-3 mb-2 px-4 py-3 rounded-xl border transition-all"
                style={{
                  background: isHighlight
                    ? 'rgba(124,58,237,0.25)'
                    : isTop3
                      ? `rgba(${i === 0 ? '255,215,0' : i === 1 ? '192,192,192' : '205,127,50'},0.06)`
                      : 'rgba(255,255,255,0.03)',
                  borderColor: isHighlight
                    ? '#7c3aed'
                    : isTop3
                      ? RANK_COLORS[i] + '44'
                      : 'rgba(255,255,255,0.06)',
                  boxShadow: isHighlight ? '0 0 18px rgba(124,58,237,0.4)' : 'none',
                }}
              >
                {/* Rank */}
                <div className="w-8 text-center flex-shrink-0">
                  {isTop3
                    ? <span className="text-xl">{MEDALS[i]}</span>
                    : <span className="font-retro text-xs text-gray-500">#{i + 1}</span>
                  }
                </div>

                {/* Name */}
                <div className="flex-1 min-w-0">
                  <span
                    className="font-retro text-sm truncate block"
                    style={{ color: isHighlight ? '#c4b5fd' : isTop3 ? RANK_COLORS[i] : '#e5e7eb' }}
                  >
                    {entry.player_name}
                  </span>
                  {isHighlight && (
                    <span className="font-retro text-xs text-purple-400">← vous</span>
                  )}
                </div>

                {/* Score */}
                <div className="text-right flex-shrink-0">
                  <div
                    className="font-retro text-sm"
                    style={{ color: isTop3 ? RANK_COLORS[i] : '#d1d5db' }}
                  >
                    {entry.score.toLocaleString()}
                  </div>
                  <div className="font-game text-xs text-gray-600">
                    {formatDate(entry.created_at)}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Actions */}
      <motion.div
        className="flex gap-3 mt-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-2 font-retro text-xs py-3 px-5 rounded-xl
              bg-gray-900/60 hover:bg-gray-800/60 text-gray-400 border border-gray-700/50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> MENU
          </button>
        )}
        <motion.button
          onClick={onRestart}
          className="flex items-center gap-2 font-retro text-xs py-3 px-6 rounded-xl
            border border-purple-700/50 text-purple-300 transition-colors"
          style={{ background: 'linear-gradient(135deg,#4c1d9540,#7c3aed40)' }}
          whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(124,58,237,0.5)' }}
          whileTap={{ scale: 0.95 }}
        >
          <RotateCcw className="w-4 h-4" /> PLAY AGAIN
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
