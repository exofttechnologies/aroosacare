import { useState, useEffect } from 'react';
import { BrandIntroductionSection } from './components/BrandIntroductionSection';
import { GuessWhatsComingCampaign } from './components/GuessWhatsComingCampaign';
import { PandasMysteryRun } from './components/runner/PandasMysteryRun';

type AppView = 'home' | 'runner' | 'guess';

export function App() {
  const [view, setView] = useState<AppView>('home');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  if (view === 'runner') {
    return <PandasMysteryRun onBackToHome={() => setView('home')} />;
  }

  if (view === 'guess') {
    return <GuessWhatsComingCampaign onBackToAroosa={() => setView('home')} />;
  }

  const base = import.meta.env.BASE_URL;
  const posterSrc = `${base}images/1.png`;
  const gameIconSrc = `${base}images/panda-game-icon.png`;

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
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-b from-transparent to-black/15 md:hidden"
          />
        </div>
      </section>

      {/* Scroll Down: Minimalist Brand Introduction Section + Guess the Product Button */}
      <BrandIntroductionSection onGuessProduct={() => setView('guess')} />

      {/* Floating Background-Free 3D Panda Game Icon on Right Corner */}
      <button
        type="button"
        onClick={() => setView('runner')}
        aria-label="Play Panda's Mystery Run game"
        title="Play Panda's Mystery Run"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 group flex flex-col items-center bg-transparent border-none p-0 cursor-pointer focus:outline-none"
      >
        <img
          src={gameIconSrc}
          alt="Play Panda's Mystery Run"
          className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-[0_10px_22px_rgba(15,48,20,0.38)] transition-transform duration-200 group-hover:scale-110 group-active:scale-95"
        />
        <span className="-mt-1.5 relative z-10 px-2.5 py-0.5 rounded-full bg-[#3E9611] text-white font-poppins font-semibold text-[9px] sm:text-[10px] tracking-[0.14em] uppercase shadow-md border border-white/85">
          Play
        </span>
      </button>
    </div>
  );
}

export default App;
