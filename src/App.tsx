import { useState } from 'react';
import { BrandIntroductionSection } from './components/BrandIntroductionSection';
import { PandasMysteryRun } from './components/runner/PandasMysteryRun';

export function App() {
  const [isPlayingGame, setIsPlayingGame] = useState(false);

  if (isPlayingGame) {
    return <PandasMysteryRun onBackToHome={() => setIsPlayingGame(false)} />;
  }

  const base = import.meta.env.BASE_URL;
  const posterSrc = `${base}images/1.png`;
  const gameIconSrc = `${base}images/panda-game-icon.jpg`;

  return (
    <div className="w-full min-h-screen bg-white text-slate-900 font-sans select-none">
      {/* First Screen: Clean responsive 1.png with polished edges transitioning into Section 2 */}
      <section className="relative w-full h-[100dvh] overflow-hidden bg-gradient-to-b from-[#DDF0FF] via-[#EAF6FF] to-white flex items-center justify-center md:py-5 md:px-6">
        {/* Soft blurred ambient backdrop on wider tablet/desktop screens */}
        <img
          src={posterSrc}
          alt=""
          aria-hidden="true"
          className="hidden md:block absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-55 pointer-events-none"
        />

        {/* Polished frame edges: full-bleed with rounded bottom edge on phones; clean framed card on desktop */}
        <div className="relative z-10 w-full md:w-auto h-full max-w-full flex items-center justify-center overflow-hidden rounded-b-[28px] md:rounded-[32px] md:border-4 md:border-white/95 shadow-[0_18px_50px_rgba(15,45,80,0.18)]">
          <img
            src={posterSrc}
            alt="Aroosa"
            className="w-full h-full object-cover object-center md:w-auto md:max-w-full md:object-contain"
          />
          {/* Subtle bottom edge blend */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-b from-transparent to-black/15 md:hidden"
          />
        </div>
      </section>

      {/* Scroll Down: Minimalist Brand Introduction Section (no logo, grass-green text, feathered panda edge) */}
      <BrandIntroductionSection />

      {/* Floating 3D Panda Game Icon Button on Right Corner */}
      <button
        type="button"
        onClick={() => setIsPlayingGame(true)}
        aria-label="Play Panda's Mystery Run game"
        title="Play Panda's Mystery Run"
        className="fixed bottom-5 right-5 z-40 group flex flex-col items-center cursor-pointer focus:outline-none"
      >
        <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border-[3px] border-white ring-2 ring-[#4CA61B]/80 shadow-[0_12px_30px_rgba(24,72,12,0.38)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95 bg-[#1D86E8]">
          <img
            src={gameIconSrc}
            alt="Panda's Mystery Run Game"
            className="w-full h-full object-cover"
          />
        </div>
        <span className="-mt-2 relative z-10 px-2.5 py-0.5 rounded-full bg-[#3E9611] text-white font-manrope font-extrabold text-[9px] sm:text-[10px] tracking-[0.14em] uppercase shadow-md border border-white/80">
          Play
        </span>
      </button>
    </div>
  );
}

export default App;
