import { useRef, useCallback } from 'react';

// FIX: Added isAccessibilityMode parameter to satisfy the hook's expected signature, resolving a type error at the call site.
export const useGameSounds = (isAccessibilityMode: boolean) => {
  const audioCtxRef = useRef<AudioContext | null>(null);

  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
        try {
            audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        } catch(e) {
            console.error("Web Audio API is not supported in this browser");
        }
    }
    return audioCtxRef.current;
  }, []);

  const playSound = useCallback((type: 'sine' | 'square' | 'sawtooth' | 'triangle', frequency: number, duration: number, volume: number = 0.5) => {
    const audioCtx = getAudioContext();
    if (!audioCtx) return;

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + duration);
  }, [getAudioContext]);

  const playThud = useCallback(() => {
    playSound('sine', 80, 0.1, 0.4);
  }, [playSound]);
  
  const playStrongThud = useCallback(() => {
    playSound('sawtooth', 60, 0.15, 0.5);
  }, [playSound]);

  const playUrgentThud = useCallback(() => {
    playSound('square', 150, 0.1, 0.35);
  }, [playSound]);

  const playSuccess = useCallback(() => {
    playSound('sine', 440, 0.1, 0.3);
    setTimeout(() => playSound('sine', 660, 0.15, 0.3), 100);
  }, [playSound]);

  const playBeep = useCallback(() => {
    playSound('sine', 523.25, 0.1, 0.2); // C5
  }, [playSound]);
  
  const playChime = useCallback(() => {
    playSound('triangle', 880, 0.2, 0.25); // A5
  }, [playSound]);

  const playKeyPickup = useCallback(() => {
    playSound('triangle', 783.99, 0.1, 0.3); // G5
    setTimeout(() => playSound('triangle', 1046.50, 0.15, 0.3), 100); // C6
  }, [playSound]);

  return { playThud, playSuccess, playBeep, playChime, playKeyPickup, playStrongThud, playUrgentThud };
};
