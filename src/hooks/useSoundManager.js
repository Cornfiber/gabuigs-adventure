import { useRef, useCallback, useEffect } from 'react';
import music1 from '../assets/music/level1.mp3';
import music2 from '../assets/music/level2.mp3';
import music3 from '../assets/music/level3.mp3';

const MUSIC_FILES = { 1: music1, 2: music2, 3: music3 };

export function useSoundManager() {
  const ctxRef    = useRef(null);
  const masterRef = useRef(null);
  const bgRef     = useRef(null);
  const mutedRef  = useRef(false);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current  = new (window.AudioContext || window.webkitAudioContext)();
      masterRef.current = ctxRef.current.createGain();
      masterRef.current.gain.value = 0.45;
      masterRef.current.connect(ctxRef.current.destination);
    }
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const tone = useCallback((freq, dur, type = 'sine', gain = 0.28, fromFreq = null, delay = 0) => {
    if (mutedRef.current) return;
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.connect(g); g.connect(masterRef.current);
    osc.type = type;
    const t0 = ctx.currentTime + delay;
    if (fromFreq) {
      osc.frequency.setValueAtTime(fromFreq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq, t0 + dur * 0.5);
    } else {
      osc.frequency.setValueAtTime(freq, t0);
    }
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.start(t0); osc.stop(t0 + dur);
  }, [getCtx]);

  const sounds = {
    jump: useCallback(() => {
      tone(600, 0.13, 'square', 0.18, 180);
    }, [tone]),

    collect: useCallback(() => {
      if (mutedRef.current) return;
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, 'sine', 0.22, null, i * 0.065));
    }, [tone]),

    hit: useCallback(() => {
      if (mutedRef.current) return;
      const ctx = getCtx();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
      const d   = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 600;
      const g   = ctx.createGain();
      src.connect(flt); flt.connect(g); g.connect(masterRef.current);
      g.gain.setValueAtTime(0.55, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      src.start();
    }, [getCtx]),

    levelComplete: useCallback(() => {
      [523, 659, 784, 1047, 1319].forEach((f, i) =>
        tone(f, 0.22, 'square', 0.25, null, i * 0.1)
      );
    }, [tone]),

    gameOver: useCallback(() => {
      [523, 415, 311, 196].forEach((f, i) =>
        tone(f, 0.32, 'sawtooth', 0.28, null, i * 0.18)
      );
    }, [tone]),

    victory: useCallback(() => {
      // Happy Birthday melody (simplified)
      const notes = [
        [523,0],[523,.14],[587,.28],[523,.56],[698,.84],[659,1.12],
        [523,1.68],[523,1.82],[587,1.96],[523,2.24],[784,2.52],[698,2.8],
      ];
      notes.forEach(([f, t]) => tone(f, 0.22, 'square', 0.22, null, t));
    }, [tone]),
  };

  const startBgMusic = useCallback((level) => {
    // Stop any existing music
    if (bgRef.current) {
      bgRef.current.pause();
      bgRef.current = null;
    }
    if (mutedRef.current) return;
    const src = MUSIC_FILES[level];
    if (!src) return;
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.45;
    audio.play().catch(() => {});
    bgRef.current = audio;
  }, []);

  const stopBgMusic = useCallback(() => {
    if (bgRef.current) {
      bgRef.current.pause();
      bgRef.current = null;
    }
  }, []);

  const toggleMute = useCallback(() => {
    mutedRef.current = !mutedRef.current;
    if (masterRef.current) masterRef.current.gain.value = mutedRef.current ? 0 : 0.45;
    if (bgRef.current) bgRef.current.volume = mutedRef.current ? 0 : 0.45;
    return mutedRef.current;
  }, []);

  const isMuted = useCallback(() => mutedRef.current, []);

  useEffect(() => () => {
    stopBgMusic();
    ctxRef.current?.close();
  }, [stopBgMusic]);

  return { sounds, startBgMusic, stopBgMusic, toggleMute, isMuted };
}
