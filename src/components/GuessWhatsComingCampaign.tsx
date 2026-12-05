import React, { useState, useEffect } from 'react';
import { ArrowLeft, Lock, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { PandaCharacter, PandaMood } from './mystery/PandaCharacter';
import { submitCampaignGuess } from '../utils/guessApi';

interface GuessWhatsComingCampaignProps {
  onBackToAroosa: () => void;
}

type CampaignStep = 'landing' | 'form' | 'confirm' | 'success';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export const GuessWhatsComingCampaign: React.FC<GuessWhatsComingCampaignProps> = ({
  onBackToAroosa,
}) => {
  const [step, setStep] = useState<CampaignStep>('landing');
  const [pandaMood, setPandaMood] = useState<PandaMood>('idle');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [guess, setGuess] = useState('');

  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    guess?: string;
  }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const base = import.meta.env.BASE_URL;

  // Gentle curious Panda animations depending on current campaign step
  useEffect(() => {
    if (step === 'landing') {
      setPandaMood('idle');
      const t = window.setInterval(() => {
        setPandaMood((prev) => (prev === 'idle' ? 'curiousTilt' : 'idle'));
      }, 3600);
      return () => clearInterval(t);
    }

    if (step === 'form' || step === 'confirm') {
      setPandaMood('curiousTilt');
      const moods: PandaMood[] = ['curiousTilt', 'looking', 'thinking', 'idle'];
      let i = 0;
      const t = window.setInterval(() => {
        i = (i + 1) % moods.length;
        setPandaMood(moods[i]);
      }, 3800);
      return () => clearInterval(t);
    }

    if (step === 'success') {
      setPandaMood('celebrating');
      const t = window.setInterval(() => {
        setPandaMood((prev) => (prev === 'celebrating' ? 'jumping' : 'celebrating'));
      }, 1700);
      return () => clearInterval(t);
    }
  }, [step]);

  const validateForm = (): boolean => {
    const errors: { name?: string; email?: string; guess?: string } = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedGuess = guess.trim();

    if (!trimmedName || trimmedName.length < 2) {
      errors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!trimmedGuess || trimmedGuess.length < 2) {
      errors.guess = 'Please enter your guess for what is coming.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    if (!validateForm()) return;
    setStep('confirm');
  };

  const handleFinalConfirm = async () => {
    setServerError(null);
    setIsSubmitting(true);

    const result = await submitCampaignGuess({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      guess: guess.trim(),
    });

    setIsSubmitting(false);

    if (result.status === 'confirmed') {
      setStep('success');
      return;
    }

    // Never fake a DB success if backend is unavailable or rejects entry
    setServerError(result.message);
    setStep('form');
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-gradient-to-b from-[#DDF1FF] via-[#F2F9FF] to-white text-[#1E242B] font-sans flex flex-col justify-between">
      {/* Soft Sky Clouds & Sunlight Atmosphere */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-amber-100/50 blur-3xl" />
        <div className="absolute top-12 right-[8%] w-64 h-28 rounded-full bg-white/75 blur-2xl" />
        <div className="absolute top-36 left-[6%] w-52 h-24 rounded-full bg-white/65 blur-2xl" />
        <div className="absolute bottom-0 inset-x-0 h-56 bg-gradient-to-t from-white via-white/80 to-transparent" />
      </div>

      {/* Top Navigation */}
      <header className="relative z-20 w-full max-w-5xl mx-auto px-5 sm:px-8 pt-5 sm:pt-7 flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToAroosa}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/85 hover:bg-white backdrop-blur-md text-slate-800 font-poppins font-medium text-xs sm:text-sm shadow-sm border border-sky-100 transition-all hover:scale-[1.02] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Aroosa</span>
        </button>

        <span className="hidden sm:inline-block text-xs font-medium tracking-[0.16em] uppercase text-sky-800/75">
          One little mystery. One big surprise.
        </span>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-5 sm:px-8 py-8 sm:py-12 flex flex-col items-center justify-center text-center">
        {/* ==================== 1. CAMPAIGN LANDING SCREEN ==================== */}
        {step === 'landing' && (
          <div className="w-full flex flex-col items-center">
            <img
              src={`${base}images/Aroosa_logo_light_blue_transparent.png`}
              alt="Aroosa"
              className="h-10 sm:h-12 md:h-14 w-auto object-contain mb-6 select-none"
            />

            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#3E9611] mb-3">
              One little mystery. One big surprise. Only at Aroosa.
            </p>

            <h1 className="font-poppins font-bold text-3xl sm:text-5xl text-[#1E242B] tracking-tight leading-[1.14] max-w-2xl">
              CAN YOU GUESS WHAT&apos;S COMING?
            </h1>

            <p className="mt-4 text-sm sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              &ldquo;Something special is on its way. We&apos;ve kept it a secret, but can you figure out what we&apos;re preparing?&rdquo;
            </p>

            {/* Panda + Closed Mystery Gift Box */}
            <div className="mt-4 w-full max-w-[300px] sm:max-w-[360px] animate-gentle-float">
              <PandaCharacter mood={pandaMood} />
            </div>

            <button
              type="button"
              onClick={() => setStep('form')}
              className="mt-4 inline-flex items-center justify-center gap-2.5 px-9 py-4 rounded-full bg-gradient-to-b from-[#66CB1B] to-[#348509] hover:from-[#76D828] hover:to-[#3E9A0E] text-white font-poppins font-semibold text-sm sm:text-base tracking-[0.12em] uppercase shadow-[0_14px_34px_rgba(32,96,9,0.28)] border border-[#B8FA5E]/80 transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <span>START GUESSING</span>
            </button>
          </div>
        )}

        {/* ==================== 2 & 3. MYSTERY VISUAL + GUESS FORM ==================== */}
        {(step === 'form' || step === 'confirm') && (
          <div className="w-full max-w-2xl flex flex-col items-center">
            <img
              src={`${base}images/Aroosa_logo_light_blue_transparent.png`}
              alt="Aroosa"
              className="h-8 sm:h-10 w-auto object-contain mb-4 select-none"
            />

            {/* Curious Panda + Abstract Closed Mystery Box Silhouette */}
            <div className="relative w-full max-w-[260px] sm:max-w-[300px]">
              <PandaCharacter mood={pandaMood} />
              <div className="mx-auto -mt-3 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/90 border border-emerald-200/80 shadow-xs text-[11px] font-medium text-[#3E9611]">
                <Lock className="w-3 h-3" />
                <span>Mystery Sealed</span>
              </div>
            </div>

            {/* Form Card */}
            <div className="mt-6 w-full rounded-[28px] bg-white/90 backdrop-blur-xl shadow-[0_22px_55px_rgba(15,48,80,0.09)] border border-white p-6 sm:p-8 text-left">
              <div className="text-center mb-6">
                <h2 className="font-poppins font-bold text-2xl sm:text-3xl text-[#1E242B] tracking-tight">
                  WHAT DO YOU THINK IS COMING?
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-slate-600">
                  &ldquo;Take your guess! You might be the first to discover our little secret.&rdquo;
                </p>
              </div>

              {serverError && (
                <div
                  role="alert"
                  className="mb-5 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-800 flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{serverError}</span>
                </div>
              )}

              {step === 'form' ? (
                <form onSubmit={handleReviewSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="guess-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                    >
                      Participant Name *
                    </label>
                    <input
                      id="guess-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      maxLength={120}
                      className="w-full rounded-xl bg-slate-50/70 px-4 py-3 text-sm sm:text-base text-slate-900 placeholder-slate-400 border border-slate-200 focus:border-[#3E9611] focus:ring-2 focus:ring-[#7EE02A]/35 focus:outline-none"
                    />
                    {fieldErrors.name && (
                      <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="guess-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="guess-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      maxLength={180}
                      className="w-full rounded-xl bg-slate-50/70 px-4 py-3 text-sm sm:text-base text-slate-900 placeholder-slate-400 border border-slate-200 focus:border-[#3E9611] focus:ring-2 focus:ring-[#7EE02A]/35 focus:outline-none"
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="guess-product"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                    >
                      Your Product Guess *
                    </label>
                    <input
                      id="guess-product"
                      type="text"
                      value={guess}
                      onChange={(e) => setGuess(e.target.value)}
                      placeholder="Type what you think Aroosa is preparing..."
                      maxLength={200}
                      className="w-full rounded-xl bg-slate-50/70 px-4 py-3 text-sm sm:text-base text-slate-900 placeholder-slate-400 border border-slate-200 focus:border-[#3E9611] focus:ring-2 focus:ring-[#7EE02A]/35 focus:outline-none"
                    />
                    {fieldErrors.guess && (
                      <p className="mt-1 text-xs text-rose-600">{fieldErrors.guess}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 py-4 rounded-full bg-gradient-to-b from-[#66CB1B] to-[#348509] hover:from-[#76D828] hover:to-[#3E9A0E] text-white font-poppins font-semibold text-sm tracking-[0.12em] uppercase shadow-lg transition-transform hover:scale-[1.01] active:scale-95 cursor-pointer"
                  >
                    SUBMIT MY GUESS
                  </button>
                </form>
              ) : (
                /* Confirmation Check Before Final Database Submission */
                <div className="space-y-5 text-center">
                  <div className="rounded-2xl bg-[#F6FAF2] border border-emerald-200/80 p-4 text-left space-y-2 text-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#3E9611]">
                      Confirm Your Mystery Entry (One entry per email)
                    </p>
                    <p className="text-slate-700">
                      <span className="font-semibold text-slate-900">Name:</span> {name.trim()}
                    </p>
                    <p className="text-slate-700">
                      <span className="font-semibold text-slate-900">Email:</span>{' '}
                      {email.trim().toLowerCase()}
                    </p>
                    <p className="text-slate-700">
                      <span className="font-semibold text-slate-900">Guess:</span> {guess.trim()}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setStep('form')}
                      className="sm:w-1/3 py-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-poppins font-semibold text-xs uppercase tracking-[0.12em] cursor-pointer disabled:opacity-60"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleFinalConfirm}
                      className="sm:w-2/3 py-3.5 rounded-full bg-gradient-to-b from-[#66CB1B] to-[#348509] hover:from-[#76D828] hover:to-[#3E9A0E] text-white font-poppins font-semibold text-xs sm:text-sm uppercase tracking-[0.12em] shadow-lg cursor-pointer disabled:opacity-60"
                    >
                      {isSubmitting ? 'SAVING GUESS...' : 'CONFIRM & LOCK IN GUESS'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== 4. SUCCESSFUL SUBMISSION SCREEN ==================== */}
        {step === 'success' && (
          <div className="w-full max-w-xl flex flex-col items-center">
            <div className="w-full max-w-[280px] sm:max-w-[320px] -mb-3">
              <PandaCharacter mood={pandaMood} />
            </div>

            <div className="w-full rounded-[30px] bg-white/92 backdrop-blur-xl shadow-[0_24px_60px_rgba(20,60,30,0.12)] border border-emerald-200/80 p-7 sm:p-9 text-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EAF9DC] text-[#2F7D0F] text-xs font-semibold uppercase tracking-[0.18em] mb-3">
                <CheckCircle2 className="w-4 h-4" />
                <span>Entry Confirmed</span>
              </div>

              <h2 className="font-poppins font-bold text-2xl sm:text-4xl text-[#1E242B] tracking-tight">
                YOUR GUESS IS LOCKED IN!
              </h2>

              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-md mx-auto">
                &ldquo;Thanks for joining the mystery. The big surprise is still waiting to be revealed.&rdquo;
              </p>

              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col items-center gap-2">
                <img
                  src={`${base}images/Aroosa_logo_light_blue_transparent.png`}
                  alt="AROOSA"
                  className="h-8 w-auto object-contain"
                />
                <p className="font-poppins font-medium text-xs sm:text-sm tracking-[0.14em] text-[#3E9611] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Little Moments. Lasting Love.</span>
                </p>
              </div>

              <button
                type="button"
                onClick={onBackToAroosa}
                className="mt-6 inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-b from-[#66CB1B] to-[#348509] hover:from-[#76D828] hover:to-[#3E9A0E] text-white font-poppins font-semibold text-xs sm:text-sm uppercase tracking-[0.14em] shadow-md transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span>BACK TO AROOSA</span>
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="relative z-10 w-full text-center py-4 px-4 text-xs text-slate-500">
        One little mystery. One big surprise. Only at Aroosa.
      </footer>
    </div>
  );
};
