import { motion } from 'framer-motion';
import { Play } from 'lucide-react';

const STARS = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  x: `${(Math.sin(i * 7.3) * 0.5 + 0.5) * 100}%`,
  y: `${(Math.sin(i * 11.7) * 0.5 + 0.5) * 70}%`,
  r: Math.sin(i * 3.1) * 1 + 1.5,
  dur: 2 + (i % 5) * 0.7,
  delay: (i % 7) * 0.4,
}));

export default function StartScreen({ onStart }) {
  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center z-50 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.4 } }}
    >
      {/* Stars */}
      {STARS.map(s => (
        <motion.div
          key={s.id}
          className="absolute rounded-full bg-white"
          style={{ width: s.r * 2, height: s.r * 2, left: s.x, top: s.y }}
          animate={{ opacity: [0.25, 1, 0.25], scale: [1, 1.3, 1] }}
          transition={{ duration: s.dur, repeat: Infinity, delay: s.delay }}
        />
      ))}

      {/* Paris skyline silhouette */}
      <div className="absolute bottom-0 left-0 right-0 h-52 opacity-25 pointer-events-none">
        <svg viewBox="0 0 800 210" className="w-full h-full" preserveAspectRatio="none">
          <rect x="0"   y="110" width="65"  height="100" fill="#2d1b69"/>
          <rect x="10"  y="75"  width="12"  height="35"  fill="#2d1b69"/>
          <rect x="75"  y="85"  width="85"  height="125" fill="#1a0a3e"/>
          <rect x="85"  y="55"  width="16"  height="30"  fill="#1a0a3e"/>
          <rect x="168" y="95"  width="55"  height="115" fill="#2d1b69"/>
          {/* Eiffel Tower */}
          <polygon points="355,5 342,125 368,125" fill="#4a2d8b"/>
          <polygon points="355,5 328,125 382,125" fill="#3d2070"/>
          <rect x="333" y="125" width="44"  height="85"  fill="#3d2070"/>
          <rect x="318" y="114" width="74"  height="16"  fill="#3d2070"/>
          <rect x="340" y="57"  width="30"  height="12"  fill="#3d2070"/>
          <rect x="353" y="5"   width="4"   height="18"  fill="#6a4dab"/>
          {/* More buildings */}
          <rect x="435" y="75"  width="75"  height="135" fill="#1a0a3e"/>
          <rect x="515" y="90"  width="55"  height="120" fill="#2d1b69"/>
          <rect x="575" y="65"  width="95"  height="145" fill="#1a0a3e"/>
          <rect x="675" y="95"  width="65"  height="115" fill="#2d1b69"/>
          <rect x="745" y="80"  width="60"  height="130" fill="#1a0a3e"/>
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-xl mx-auto">
        <motion.p
          className="font-retro text-xs text-pink-400 mb-4 tracking-widest neon-pink"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          ✈ A BIRTHDAY ADVENTURE ✈
        </motion.p>

        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', bounce: 0.55, delay: 0.3 }}
        >
          <h1 className="font-retro text-4xl md:text-5xl leading-tight mb-1 neon-blue">GABUIG'S</h1>
          <h1 className="font-retro text-4xl md:text-5xl leading-tight mb-8 neon-pink">ADVENTURE</h1>
        </motion.div>

        <motion.p
          className="text-gray-300 text-sm font-game mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          Paris → The Skies → Brazil<br/>
          <span className="text-pink-400">3 levels of pure love & chaos!</span>
        </motion.p>

        {/* Control hints */}
        <motion.div
          className="flex gap-4 justify-center mb-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          {[['💻 DESKTOP','SPACE / CLICK'], ['📱 MOBILE','TAP SCREEN']].map(([label, hint]) => (
            <div key={label} className="bg-gray-900/60 border border-purple-700/50 rounded-xl px-4 py-3 text-center">
              <div className="font-retro text-yellow-400 text-xs mb-1">{label}</div>
              <div className="font-retro text-gray-300 text-xs">{hint}</div>
            </div>
          ))}
        </motion.div>

        {/* CTA Button */}
        <motion.button
          onClick={onStart}
          className="relative font-retro text-base px-10 py-5 rounded-2xl overflow-hidden cursor-pointer pulse-ring"
          style={{
            background: 'linear-gradient(135deg, #c026d3, #7c3aed)',
            boxShadow: '0 0 30px rgba(192,38,211,0.55)',
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', bounce: 0.7, delay: 0.5 }}
          whileHover={{ scale: 1.06, boxShadow: '0 0 50px rgba(192,38,211,0.8)' }}
          whileTap={{ scale: 0.94 }}
        >
          <span className="relative z-10 flex items-center gap-3 text-white">
            <Play className="w-5 h-5 fill-current" />
            START ADVENTURE
          </span>
          <motion.div
            className="absolute inset-0 bg-white/20"
            initial={{ x: '-100%' }}
            whileHover={{ x: '100%' }}
            transition={{ duration: 0.45 }}
          />
        </motion.button>

        <motion.p
          className="mt-6 font-retro text-xs text-gray-600 blink"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
        >
          🎂 HAPPY BIRTHDAY GUIGZ! 🎂
        </motion.p>
      </div>
    </motion.div>
  );
}
