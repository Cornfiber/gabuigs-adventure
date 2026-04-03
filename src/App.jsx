import { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import StartScreen       from './components/screens/StartScreen';
import PauseMenu         from './components/screens/PauseMenu';
import LevelTransition   from './components/screens/LevelTransition';
import VictoryScreen     from './components/screens/VictoryScreen';
import GameOverScreen    from './components/screens/GameOverScreen';
import LeaderboardScreen from './components/screens/LeaderboardScreen';
import HUD               from './components/HUD';
import Level1Paris       from './components/levels/Level1Paris';
import Level2Flight      from './components/levels/Level2Flight';
import Level3Brazil      from './components/levels/Level3Brazil';
import { useSoundManager }  from './hooks/useSoundManager';
import { useLeaderboard }   from './hooks/useLeaderboard';
import { GAME_STATES, INITIAL_LIVES } from './game/constants';

export default function App() {
  const [gameState,    setGameState]    = useState(GAME_STATES.START);
  const [level,        setLevel]        = useState(1);
  const [score,        setScore]        = useState(0);
  const [lives,        setLives]        = useState(INITIAL_LIVES);
  const [totalScore,   setTotalScore]   = useState(0);
  const [isMuted,      setIsMuted]      = useState(false);
  const [highlightId,  setHighlightId]  = useState(null);

  const sound = useSoundManager();
  const { scores, loading, error, fetchScores, submitScore } = useLeaderboard();

  // ── Keyboard shortcut: P = pause ──────────────────────────
  useEffect(() => {
    const h = (e) => {
      if (e.code === 'KeyP') {
        setGameState(gs =>
          gs === GAME_STATES.PLAYING ? GAME_STATES.PAUSED :
          gs === GAME_STATES.PAUSED  ? GAME_STATES.PLAYING : gs
        );
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  // ── Handlers ──────────────────────────────────────────────
  const handleStart = useCallback(() => {
    setScore(0); setLives(INITIAL_LIVES); setTotalScore(0); setLevel(1);
    sound.startBgMusic(1);
    setGameState(GAME_STATES.PLAYING);
  }, [sound]);

  const handlePause = useCallback(() =>
    setGameState(gs => gs === GAME_STATES.PLAYING ? GAME_STATES.PAUSED : gs), []);

  const handleResume = useCallback(() =>
    setGameState(GAME_STATES.PLAYING), []);

  const handleToggleMute = useCallback(() => {
    const m = sound.toggleMute();
    setIsMuted(m);
    if (!m) sound.startBgMusic(level);
  }, [sound, level]);

  const handleScoreChange = useCallback((delta) => {
    setScore(p => p + delta);
    if (delta > 0) sound.sounds.collect();
  }, [sound]);

  const handleLivesChange = useCallback((delta) => {
    setLives(prev => {
      const next = Math.max(0, prev + delta);
      if (delta < 0) {
        sound.sounds.hit();
        if (next <= 0) setTimeout(() => {
          sound.sounds.gameOver(); sound.stopBgMusic();
          setGameState(GAME_STATES.GAME_OVER);
        }, 150);
      }
      return next;
    });
  }, [sound]);

  const handleLevelComplete = useCallback((lvScore) => {
    sound.sounds.levelComplete();
    setTotalScore(p => p + lvScore);
    setLevel(l => {
      if (l >= 3) {
        sound.startBgMusic(3);
        setGameState(GAME_STATES.VICTORY);
        return l;
      }
      sound.stopBgMusic();
      setGameState(GAME_STATES.TRANSITION);
      return l;
    });
  }, [sound]);

  const handleTransitionDone = useCallback(() => {
    setLevel(l => {
      const next = l + 1;
      setScore(0);
      sound.startBgMusic(next);
      setGameState(GAME_STATES.PLAYING);
      return next;
    });
  }, [sound]);

  const handleRestart = useCallback(() => {
    setScore(0); setLives(INITIAL_LIVES); setTotalScore(0); setLevel(1);
    sound.startBgMusic(1);
    setGameState(GAME_STATES.PLAYING);
  }, [sound]);

  const handleViewLeaderboard = useCallback(async (submittedId = null) => {
    setHighlightId(submittedId);
    await fetchScores();
    setGameState(GAME_STATES.LEADERBOARD);
  }, [fetchScores]);

  const handleSubmitThenLeaderboard = useCallback(async (name, sc) => {
    const res = await submitScore(name, sc);
    if (res?.error) return res;
    // Fetch updated scores and find the submitted entry
    await fetchScores();
    setGameState(GAME_STATES.LEADERBOARD);
    return res;
  }, [submitScore, fetchScores]);

  const isPlaying = gameState === GAME_STATES.PLAYING;
  const isPaused  = gameState === GAME_STATES.PAUSED;

  return (
    <div className="game-container animated-bg scanlines">
      <div className="relative w-full h-full flex items-center justify-center">
        <AnimatePresence mode="wait">

          {/* ── START ── */}
          {gameState === GAME_STATES.START && (
            <StartScreen
              key="start"
              onStart={handleStart}
              onLeaderboard={() => handleViewLeaderboard()}
            />
          )}

          {/* ── GAME (PLAYING / PAUSED) ── */}
          {(isPlaying || isPaused) && (
            <motion.div
              key="game"
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {level === 1 && <Level1Paris isActive={isPlaying} onScoreChange={handleScoreChange} onLivesChange={handleLivesChange} onLevelComplete={handleLevelComplete} />}
              {level === 2 && <Level2Flight isActive={isPlaying} onScoreChange={handleScoreChange} onLivesChange={handleLivesChange} onLevelComplete={handleLevelComplete} />}
              {level === 3 && <Level3Brazil isActive={isPlaying} onScoreChange={handleScoreChange} onLivesChange={handleLivesChange} onLevelComplete={handleLevelComplete} />}

              <HUD score={score} lives={lives} level={level} isMuted={isMuted} onPause={handlePause} onToggleMute={handleToggleMute} />

              <AnimatePresence>
                {isPaused && (
                  <PauseMenu key="pause" onResume={handleResume} onRestart={handleRestart} onToggleMute={handleToggleMute} isMuted={isMuted} />
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* ── TRANSITION ── */}
          {gameState === GAME_STATES.TRANSITION && (
            <LevelTransition key={`t-${level}`} fromLevel={level} toLevel={level + 1} onComplete={handleTransitionDone} />
          )}

          {/* ── GAME OVER ── */}
          {gameState === GAME_STATES.GAME_OVER && (
            <GameOverScreen key="over" score={totalScore + score} onRestart={handleRestart} />
          )}

          {/* ── VICTORY ── */}
          {gameState === GAME_STATES.VICTORY && (
            <VictoryScreen
              key="victory"
              totalScore={totalScore + score}
              onRestart={handleRestart}
              onSubmitScore={handleSubmitThenLeaderboard}
              onViewLeaderboard={() => handleViewLeaderboard()}
            />
          )}

          {/* ── LEADERBOARD ── */}
          {gameState === GAME_STATES.LEADERBOARD && (
            <LeaderboardScreen
              key="leaderboard"
              scores={scores}
              loading={loading}
              error={error}
              highlightId={highlightId}
              onRestart={handleRestart}
              onBack={() => setGameState(GAME_STATES.START)}
            />
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
