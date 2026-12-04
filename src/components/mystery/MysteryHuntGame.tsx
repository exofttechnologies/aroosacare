import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Volume2, VolumeX, Clock, Sparkles, RotateCcw, Send, Award, ShieldAlert } from 'lucide-react';
import { PandaCharacter, PandaMood } from './PandaCharacter';
import { MacroRevealViewport, MYSTERY_STAGES } from './MacroRevealViewport';
import { isCorrectMysteryGuess } from '../../utils/mysteryHash';
import { mysteryAudio } from '../../utils/mysteryAudio';

type GamePhase = 'intro' | 'waving_start' | 'playing' | 'solved' | 'expired';

const TOTAL_DURATION_SEC = 90;
const MAX_TILES_PER_STAGE = 5; // Out of 16 (keeps >68% hidden even per macro patch)

function pickRandomHiddenTile(alreadyRevealed: number[]): number | null {
  const hidden: number[] = [];
  for (let i = 0; i < 16; i++) {
    if (!alreadyRevealed.includes(i)) hidden.push(i);
  }
  if (hidden.length === 0) return null;
  return hidden[Math.floor(Math.random() * hidden.length)];
}

function createInitialReveals(): Record<number, number[]> {
  const result: Record<number, number[]> = {};
  MYSTERY_STAGES.forEach((_, idx) => {
    const first = Math.floor(Math.random() * 16);
    let second = Math.floor(Math.random() * 16);
    while (second === first) {
      second = Math.floor(Math.random() * 16);
    }
    result[idx] = [first, second];
  });
  return result;
}

function formatSeconds(sec: number): string {
  const clamped = Math.max(0, sec);
  const mins = Math.floor(clamped / 60);
  const rem = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const MysteryHuntGame: React.FC = () => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [pandaMood, setPandaMood] = useState<PandaMood>('intro');
  const [isMuted, setIsMuted] = useState(false);

  const [timeLeft, setTimeLeft] = useState(TOTAL_DURATION_SEC);
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [unlockedStageCount, setUnlockedStageCount] = useState(1);
  const [revealedTilesByStage, setRevealedTilesByStage] = useState<Record<number, number[]>>(
    createInitialReveals
  );

  const [guess, setGuess] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [solveTimeSec, setSolveTimeSec] = useState(0);
  const [finalScore, setFinalScore] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const moodTimeoutRef = useRef<number | null>(null);

  const clearMoodTimeout = () => {
    if (moodTimeoutRef.current !== null) {
      clearTimeout(moodTimeoutRef.current);
      moodTimeoutRef.current = null;
    }
  };

  // Intro choreographed entrance: enter -> look left/right -> curious tilt -> idle
  useEffect(() => {
    if (phase !== 'intro') return;
    setPandaMood('intro');
    const t1 = window.setTimeout(() => setPandaMood('looking'), 1100);
    const t2 = window.setTimeout(() => setPandaMood('curiousTilt'), 3100);
    const t3 = window.setTimeout(() => setPandaMood('idle'), 4800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [phase]);

  // Subtle autonomous panda curiosity during gameplay
  useEffect(() => {
    if (phase !== 'playing') return;
    const moods: PandaMood[] = ['idle', 'curiousTilt', 'looking', 'thinking', 'idle'];
    let idx = 0;
    const interval = window.setInterval(() => {
      idx = (idx + 1) % moods.length;
      setPandaMood(moods[idx]);
    }, 4500);
    return () => clearInterval(interval);
  }, [phase]);

  // Celebration jump loop when solved
  useEffect(() => {
    if (phase !== 'solved') return;
    setPandaMood('celebrating');
    const t = window.setInterval(() => {
      setPandaMood((prev) => (prev === 'celebrating' ? 'jumping' : 'celebrating'));
    }, 1800);
    return () => clearInterval(t);
  }, [phase]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      mysteryAudio.stopAmbience();
      clearMoodTimeout();
    };
  }, []);

  // Countdown timer during gameplay
  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setPhase('expired');
          setPandaMood('disappointed');
          mysteryAudio.playExpiredSound();
          return 0;
        }
        const next = prev - 1;
        if (next <= 15) {
          mysteryAudio.playTick(next <= 5);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  // Progressive random tiny fragment reveal + stage unlocking over time
  useEffect(() => {
    if (phase !== 'playing') return;
    const elapsed = TOTAL_DURATION_SEC - timeLeft;

    // Unlock a new macro fragment stage every 15 seconds (6 stages across 90s)
    const targetStages = Math.min(MYSTERY_STAGES.length, 1 + Math.floor(elapsed / 15));
    if (targetStages > unlockedStageCount) {
      setUnlockedStageCount(targetStages);
      setActiveStageIndex(targetStages - 1);
      setPandaMood('surprised');
      mysteryAudio.playPandaReaction('curious');
      clearMoodTimeout();
      moodTimeoutRef.current = window.setTimeout(() => setPandaMood('thinking'), 1100);
    }

    // Reveal 1 tiny random micro-tile every 5 seconds on the latest unlocked stage
    if (elapsed > 0 && elapsed % 5 === 0) {
      const stageIdx = targetStages - 1;
      setRevealedTilesByStage((prev) => {
        const current = prev[stageIdx] || [];
        if (current.length >= MAX_TILES_PER_STAGE) return prev;
        const nextTile = pickRandomHiddenTile(current);
        if (nextTile === null) return prev;
        return { ...prev, [stageIdx]: [...current, nextTile] };
      });
    }
  }, [phase, timeLeft, unlockedStageCount]);

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    mysteryAudio.setMuted(nextMuted);
    if (!nextMuted) {
      mysteryAudio.playButtonClick();
    }
  };

  const resetGameState = useCallback(() => {
    clearMoodTimeout();
    setTimeLeft(TOTAL_DURATION_SEC);
    setActiveStageIndex(0);
    setUnlockedStageCount(1);
    setRevealedTilesByStage(createInitialReveals());
    setGuess('');
    setAttempts(0);
    setFeedbackMessage(null);
    setSolveTimeSec(0);
    setFinalScore(0);
  }, []);

  const handleStartHunt = () => {
    mysteryAudio.playButtonClick();
    mysteryAudio.startAmbience();
    mysteryAudio.playPandaReaction('wave');
    resetGameState();
    setPhase('waving_start');
    setPandaMood('waving');

    window.setTimeout(() => {
      setPhase('playing');
      setPandaMood('curiousTilt');
      window.setTimeout(() => inputRef.current?.focus(), 120);
    }, 950);
  };

  const handlePlayAgain = () => {
    mysteryAudio.playButtonClick();
    mysteryAudio.playPandaReaction('wave');
    resetGameState();
    setPhase('playing');
    setPandaMood('jumping');
    clearMoodTimeout();
    moodTimeoutRef.current = window.setTimeout(() => setPandaMood('curiousTilt'), 900);
    window.setTimeout(() => inputRef.current?.focus(), 150);
  };

  const handleSubmitGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'playing') return;
    const trimmed = guess.trim();
    if (!trimmed) return;

    mysteryAudio.playButtonClick();
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (isCorrectMysteryGuess(trimmed)) {
      const taken = TOTAL_DURATION_SEC - timeLeft;
      const timeBonus = timeLeft * 18;
      const stageBonus = (MYSTERY_STAGES.length - unlockedStageCount + 1) * 250;
      const accuracyPenalty = (nextAttempts - 1) * 45;
      const computedScore = Math.max(250, 500 + timeBonus + stageBonus - accuracyPenalty);

      clearMoodTimeout();
      setSolveTimeSec(taken);
      setFinalScore(computedScore);
      setFeedbackMessage(null);
      setPhase('solved');
      setPandaMood('celebrating');
      mysteryAudio.playPandaReaction('celebrate');
      mysteryAudio.playSuccessFanfare();
      return;
    }

    // Incorrect guess: curious / friendly disappointed reaction, allow retry
    setFeedbackMessage('NOT QUITE! THE MYSTERY CONTINUES.');
    setGuess('');
    setPandaMood('surprised');
    mysteryAudio.playPandaReaction('disappointed');
    clearMoodTimeout();
    moodTimeoutRef.current = window.setTimeout(() => {
      setPandaMood('disappointed');
      moodTimeoutRef.current = window.setTimeout(() => {
        setPandaMood('thinking');
      }, 1100);
    }, 650);
  };

  const timerProgress = (timeLeft / TOTAL_DURATION_SEC) * 100;
  const isUrgent = timeLeft <= 15 && phase === 'playing';

  return (
    <main className="relative min-h-[100dvh] w-full overflow-hidden flex flex-col justify-between font-sans text-slate-900">
      {/* 3D Animated Sunlit Meadow Backdrop (Matches Reference Image) */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src={`${import.meta.env.BASE_URL}mystery/meadow-bg.jpg`}
          alt=""
          className="w-full h-full object-cover object-center scale-[1.03]"
        />
        {/* Warm Upper-Left Sunlit Atmospheric Overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 12% 10%, rgba(255,250,220,0.42) 0%, rgba(255,255,255,0) 45%), linear-gradient(180deg, rgba(14,116,214,0.08) 0%, rgba(15,48,18,0.12) 100%)',
          }}
        />
        {/* Floating Sunlit Meadow Motes */}
        <div className="mystery-motes" aria-hidden="true">
          <span className="mote mote-1" />
          <span className="mote mote-2" />
          <span className="mote mote-3" />
          <span className="mote mote-4" />
          <span className="mote mote-5" />
          <span className="mote mote-6" />
        </div>
      </div>

      {/* Top Campaign Header Bar */}
      <header className="relative z-20 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/85 backdrop-blur-md shadow-md border border-white/80">
          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#8CF230] to-[#36890A] ring-2 ring-[#8CF230]/40" />
          <span className="font-manrope font-extrabold text-xs sm:text-sm tracking-[0.18em] text-slate-900 uppercase">
            AROOSA MYSTERY HUNT
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {phase === 'playing' && (
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full backdrop-blur-md shadow-md border font-manrope font-bold text-xs sm:text-sm transition-colors ${
                isUrgent
                  ? 'bg-rose-600/95 text-white border-rose-300 animate-pulse'
                  : 'bg-white/90 text-slate-900 border-white/80'
              }`}
              aria-live="polite"
            >
              <Clock className="w-4 h-4" />
              <span>{formatSeconds(timeLeft)}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Unmute game audio' : 'Mute game audio'}
            title={isMuted ? 'Unmute sound' : 'Mute sound'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/85 hover:bg-white backdrop-blur-md shadow-md border border-white/80 text-slate-800 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Centered Adventure Stage */}
      <section className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex items-center justify-center">
        {/* ==================== INTRO & WAVING TRANSITION ==================== */}
        {(phase === 'intro' || phase === 'waving_start') && (
          <div className="w-full max-w-4xl flex flex-col items-center text-center">
            {/* Core Campaign Ribbon Tag */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#2D760B]/90 via-[#4DA616]/90 to-[#2D760B]/90 text-white text-[10px] sm:text-xs font-bold uppercase tracking-[0.22em] shadow-lg border border-[#A9F656]/50 mb-3 sm:mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#E3F942]" />
              <span>ONE HIDDEN PRODUCT · ONE BIG MYSTERY</span>
            </div>

            <h1 className="font-manrope font-extrabold text-3xl sm:text-5xl lg:text-[56px] text-white tracking-tight leading-[1.05] drop-shadow-[0_4px_20px_rgba(12,50,20,0.45)]">
              AROOSA MYSTERY HUNT
            </h1>

            <p className="mt-2.5 sm:mt-3 text-base sm:text-xl font-medium text-white/95 drop-shadow-[0_2px_10px_rgba(10,36,15,0.45)] max-w-xl">
              &ldquo;Something is hidden. Can you figure it out?&rdquo;
            </p>

            {/* Panda & Satin-Draped Mystery Pedestal */}
            <div className="w-full max-w-[330px] sm:max-w-[390px] lg:max-w-[420px] -my-2 sm:-my-1">
              <PandaCharacter mood={pandaMood} />
            </div>

            {/* Start CTA */}
            <div className="mt-1 sm:mt-2 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={handleStartHunt}
                disabled={phase === 'waving_start'}
                className="relative group inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-4 rounded-full bg-gradient-to-b from-[#7EE02A] via-[#56BA15] to-[#348509] hover:from-[#8CE839] hover:via-[#60C61B] hover:to-[#3A920C] text-white font-manrope font-extrabold text-sm sm:text-base tracking-[0.14em] uppercase shadow-[0_14px_34px_rgba(32,96,9,0.45)] border-2 border-[#C7FC84]/70 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-90"
              >
                <span>{phase === 'waving_start' ? 'GETTING READY...' : 'START THE HUNT'}</span>
              </button>
              <p className="text-[11px] sm:text-xs font-semibold tracking-[0.16em] uppercase text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.4)]">
                No hints · No multiple choice · Pure observation
              </p>
            </div>
          </div>
        )}

        {/* ==================== EXTREME DIFFICULTY GAMEPLAY ==================== */}
        {phase === 'playing' && (
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Column: Panda Guardian + Draped Mystery Pedestal */}
            <div className="lg:col-span-5 flex flex-col items-center order-2 lg:order-1">
              <div className="w-full max-w-[270px] sm:max-w-[320px] lg:max-w-[360px]">
                <PandaCharacter mood={pandaMood} />
              </div>

              {/* Panda Live Reaction Caption */}
              <div className="mt-1 px-4 py-2 rounded-2xl bg-white/85 backdrop-blur-md shadow-md border border-white/80 text-center max-w-xs">
                <p className="text-xs sm:text-sm font-medium text-slate-800">
                  {pandaMood === 'surprised'
                    ? 'Whoa, a closer look just opened!'
                    : pandaMood === 'disappointed'
                    ? 'Hmm... keep studying those textures!'
                    : pandaMood === 'thinking'
                    ? 'Look closely at the surface details...'
                    : 'Only tiny pieces will appear. Can you tell what is under the cloth?'}
                </p>
              </div>
            </div>

            {/* Right Column: Macro Reveal Lens + Countdown + Manual Guess Input */}
            <div className="lg:col-span-7 order-1 lg:order-2">
              <div className="rounded-[28px] bg-white/82 backdrop-blur-xl shadow-[0_24px_60px_rgba(12,42,18,0.28)] border border-white/90 p-5 sm:p-7">
                {/* Core Campaign Header & Timer Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-emerald-900/10">
                  <div>
                    <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#2F7D0F]">
                      Stage 0{unlockedStageCount} of 0{MYSTERY_STAGES.length}
                    </p>
                    <h2 className="font-manrope font-extrabold text-sm sm:text-base text-slate-900 tracking-tight">
                      ONE HIDDEN PRODUCT. ONE BIG MYSTERY. CAN YOU GUESS IT?
                    </h2>
                  </div>
                  <div className="text-xs font-semibold text-slate-500 shrink-0">
                    Attempts: <span className="text-slate-900 font-bold">{attempts}</span>
                  </div>
                </div>

                {/* Smooth Timer Progress Bar */}
                <div className="w-full h-1.5 rounded-full bg-slate-200/90 overflow-hidden mt-3 mb-5">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isUrgent
                        ? 'bg-gradient-to-r from-rose-500 to-amber-500'
                        : 'bg-gradient-to-r from-[#3D8E0D] via-[#66CB1B] to-[#9CF03A]'
                    }`}
                    style={{ width: `${timerProgress}%` }}
                  />
                </div>

                {/* Abstract Macro Fragment Viewport */}
                <MacroRevealViewport
                  activeStageIndex={activeStageIndex}
                  unlockedStageCount={unlockedStageCount}
                  revealedTilesByStage={revealedTilesByStage}
                  onSelectStage={(idx) => {
                    mysteryAudio.playButtonClick();
                    setActiveStageIndex(idx);
                  }}
                />

                {/* Incorrect Guess Banner */}
                {feedbackMessage && (
                  <div
                    role="status"
                    aria-live="assertive"
                    className="mt-4 px-4 py-2.5 rounded-2xl bg-amber-50/95 border border-amber-300/80 text-amber-950 text-xs sm:text-sm font-bold tracking-wide text-center shadow-xs"
                  >
                    {feedbackMessage}
                  </div>
                )}

                {/* Manual Text Guess Form (No Multiple Choice, No Hints) */}
                <form onSubmit={handleSubmitGuess} className="mt-4 flex flex-col sm:flex-row gap-2.5">
                  <label htmlFor="mystery-guess-input" className="sr-only">
                    Type your guess for the hidden product
                  </label>
                  <input
                    ref={inputRef}
                    id="mystery-guess-input"
                    type="text"
                    value={guess}
                    onChange={(e) => setGuess(e.target.value)}
                    placeholder="Type what you think is hidden..."
                    autoComplete="off"
                    className="flex-1 rounded-full bg-white px-5 py-3.5 text-sm sm:text-base text-slate-900 placeholder-slate-400 border border-slate-300 focus:border-[#3D8E0D] focus:ring-2 focus:ring-[#7EE02A]/40 focus:outline-none shadow-xs"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-b from-[#5EC418] to-[#348509] hover:from-[#6BD221] hover:to-[#3E9A0E] text-white font-manrope font-bold text-xs sm:text-sm uppercase tracking-[0.12em] shadow-lg transition-all hover:scale-[1.02] active:scale-95 cursor-pointer shrink-0"
                  >
                    <span>Submit Guess</span>
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ==================== RESULT SCREEN: MYSTERY SOLVED ==================== */}
        {phase === 'solved' && (
          <div className="w-full max-w-3xl flex flex-col items-center text-center">
            <div className="w-full max-w-[300px] sm:max-w-[340px] -mb-4">
              <PandaCharacter mood={pandaMood} />
            </div>

            <div className="w-full rounded-[30px] bg-white/88 backdrop-blur-xl shadow-[0_26px_65px_rgba(12,48,20,0.34)] border-2 border-[#B8FA5E]/80 p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EAF9DC] text-[#2B6E0A] text-xs font-bold uppercase tracking-[0.2em] mb-3">
                <Award className="w-4 h-4" />
                <span>Campaign Champion</span>
              </div>

              <h2 className="font-manrope font-extrabold text-3xl sm:text-4xl text-slate-950 tracking-tight">
                MYSTERY SOLVED!
              </h2>

              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-md mx-auto">
                Incredible observation. You decoded the hidden clues while keeping the mystery vault sealed to the world.
              </p>

              {/* Stats Grid (Never reveals product name or packaging!) */}
              <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
                <div className="rounded-2xl bg-[#F8FAF5] border border-emerald-200/70 p-3.5 sm:p-4">
                  <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
                    Solve Time
                  </p>
                  <p className="mt-1 font-manrope font-extrabold text-xl sm:text-2xl text-slate-950">
                    {formatSeconds(solveTimeSec)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F8FAF5] border border-emerald-200/70 p-3.5 sm:p-4">
                  <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
                    Score
                  </p>
                  <p className="mt-1 font-manrope font-extrabold text-xl sm:text-2xl text-[#2F7D0F]">
                    {finalScore}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F8FAF5] border border-emerald-200/70 p-3.5 sm:p-4">
                  <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
                    Attempts
                  </p>
                  <p className="mt-1 font-manrope font-extrabold text-xl sm:text-2xl text-slate-950">
                    {attempts}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={handlePlayAgain}
                  className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-gradient-to-b from-[#66CB1B] to-[#348509] hover:from-[#76D828] hover:to-[#3E9A0E] text-white font-manrope font-extrabold text-xs sm:text-sm uppercase tracking-[0.14em] shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== RESULT SCREEN: TIMER EXPIRED ==================== */}
        {phase === 'expired' && (
          <div className="w-full max-w-3xl flex flex-col items-center text-center">
            <div className="w-full max-w-[300px] sm:max-w-[340px] -mb-4">
              <PandaCharacter mood="disappointed" />
            </div>

            <div className="w-full rounded-[30px] bg-white/88 backdrop-blur-xl shadow-[0_26px_65px_rgba(12,48,20,0.34)] border border-white/90 p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-[0.2em] mb-3">
                <ShieldAlert className="w-4 h-4" />
                <span>Time Expired</span>
              </div>

              <h2 className="font-manrope font-extrabold text-2xl sm:text-4xl text-slate-950 tracking-tight">
                THE MYSTERY REMAINS UNSOLVED.
              </h2>

              <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-md mx-auto">
                The covered treasure stays secret for now. Study the textures closely and challenge the hunt again.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handlePlayAgain}
                  className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-gradient-to-b from-[#66CB1B] to-[#348509] hover:from-[#76D828] hover:to-[#3E9A0E] text-white font-manrope font-extrabold text-xs sm:text-sm uppercase tracking-[0.14em] shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Try Again</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Subtle Bottom Campaign Footer */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-4 pt-1 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] sm:text-xs font-medium text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
        <span>Pure · Soft · Gentle</span>
        <span className="uppercase tracking-[0.16em]">
          ONE HIDDEN PRODUCT · ONE BIG MYSTERY · CAN YOU GUESS IT?
        </span>
      </footer>
    </main>
  );
};
