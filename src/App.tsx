import { useState } from 'react';
import { Play, ChevronDown, ArrowUp, Sparkles } from 'lucide-react';
import { PandasMysteryRun } from './components/runner/PandasMysteryRun';

export function App() {
  const [isPlayingGame, setIsPlayingGame] = useState(false);

  if (isPlayingGame) {
    return <PandasMysteryRun onBackToHome={() => setIsPlayingGame(false)} />;
  }

  const base = import.meta.env.BASE_URL;
  const posterSrc = `${base}images/1.png`;
  const campaignVisualSrc = `${base}images/little-world-of-love.jpg`;
  const logoWhiteSrc = `${base}images/aroosa_white_logo.png`;

  const scrollToCampaign = () => {
    const el = document.getElementById('little-world-of-love');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#FAF8F5] text-slate-900 font-sans select-none">
      {/* ==================== SECTION 1: FULL-SCREEN 1.PNG + PLAY GAME ==================== */}
      <section
        id="home-poster"
        className="relative w-full h-[100dvh] overflow-hidden bg-[#1D86E8] flex items-center justify-center"
      >
        {/* Ambient blurred sky/meadow fill on wider desktop/tablet screens */}
        <img
          src={posterSrc}
          alt=""
          aria-hidden="true"
          className="hidden md:block absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-80 pointer-events-none"
        />

        {/* Fills 100% edge-to-edge on every phone; centered uncropped on tablet/desktop */}
        <div className="relative z-10 w-full md:w-auto h-full max-w-full flex items-center justify-center">
          <img
            src={posterSrc}
            alt="Aroosa"
            className="w-full h-full object-cover object-center md:w-auto md:max-w-full md:object-contain md:drop-shadow-[0_20px_50px_rgba(7,35,68,0.45)]"
          />

          {/* Play Game Button in open sky space */}
          <div className="absolute top-[33%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <button
              type="button"
              onClick={() => setIsPlayingGame(true)}
              className="inline-flex items-center justify-center gap-2.5 sm:gap-3 px-7 sm:px-9 py-3 sm:py-3.5 rounded-full bg-gradient-to-b from-[#7EE02A] via-[#56BA15] to-[#348509] hover:from-[#8CE839] hover:via-[#60C61B] hover:to-[#3A920C] text-white font-manrope font-extrabold text-sm sm:text-base tracking-[0.14em] uppercase shadow-[0_14px_34px_rgba(16,64,6,0.45)] border-2 border-[#C7FC84]/90 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
              <span>Play Game</span>
            </button>
          </div>

          {/* Scroll Down Cue */}
          <button
            type="button"
            onClick={scrollToCampaign}
            aria-label="Scroll down to A Little World of Love campaign"
            className="absolute bottom-3 sm:bottom-5 right-3 sm:right-5 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/85 hover:bg-white backdrop-blur-md text-slate-900 font-manrope font-bold text-[11px] sm:text-xs uppercase tracking-[0.12em] shadow-lg border border-white transition-all hover:scale-105 cursor-pointer"
          >
            <span>Campaign</span>
            <ChevronDown className="w-4 h-4 animate-bounce text-[#348509]" />
          </button>
        </div>
      </section>

      {/* ==================== SECTION 2: A LITTLE WORLD OF LOVE CAMPAIGN ==================== */}
      <section
        id="little-world-of-love"
        className="relative w-full min-h-[100dvh] bg-gradient-to-b from-[#EFF8FF] via-[#FAF8F5] to-[#F2F9EC] py-12 sm:py-20 px-4 sm:px-8 flex items-center justify-center"
      >
        <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* 9:16 3D Campaign Visual with Real Aroosa Logo in Upper-Right */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-[400px] aspect-[9/16] rounded-[32px] overflow-hidden shadow-[0_28px_65px_rgba(15,52,24,0.22)] border-4 border-white bg-[#1D86E8]">
              <img
                src={campaignVisualSrc}
                alt="A Little World of Love — Aroosa 3D Campaign"
                loading="lazy"
                className="w-full h-full object-cover object-center"
              />

              {/* Real AROOSA Logo placed cleanly in upper-right open sky */}
              <img
                src={logoWhiteSrc}
                alt="Aroosa"
                className="absolute top-5 right-5 w-24 sm:w-28 h-auto object-contain drop-shadow-[0_4px_14px_rgba(10,35,70,0.35)] pointer-events-none"
              />

              {/* Subtle Top Campaign Title Overlay */}
              <div className="absolute top-16 sm:top-20 inset-x-5 text-center pointer-events-none">
                <p className="font-manrope font-extrabold text-xl sm:text-2xl tracking-tight text-white drop-shadow-[0_3px_14px_rgba(8,36,72,0.45)]">
                  A LITTLE WORLD OF LOVE
                </p>
              </div>
            </div>
          </div>

          {/* Editorial Campaign Story */}
          <div className="lg:col-span-6 text-center lg:text-left space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EAF9DC] text-[#2B6E0A] text-xs font-extrabold uppercase tracking-[0.2em] border border-[#B8FA5E]/70">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Aroosa Brand Campaign</span>
            </div>

            <h2 className="font-manrope font-extrabold text-3xl sm:text-5xl text-slate-950 tracking-tight leading-[1.06]">
              A Little World of Love
            </h2>

            <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-xl mx-auto lg:mx-0">
              Every quiet hug, sunlit afternoon, and gentle beginning shapes a world built on warmth and trust. At Aroosa, we celebrate the simple, tender moments that bring families closer together.
            </p>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
              Something special is on the horizon—step into our sunlit meadow adventure, collect hidden mystery tokens, and stay tuned for what comes next.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={() => setIsPlayingGame(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-gradient-to-b from-[#7EE02A] via-[#56BA15] to-[#348509] hover:from-[#8CE839] hover:via-[#60C61B] hover:to-[#3A920C] text-white font-manrope font-extrabold text-sm tracking-[0.14em] uppercase shadow-[0_12px_30px_rgba(24,80,8,0.35)] border-2 border-[#C7FC84]/80 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Play Panda&apos;s Mystery Run</span>
              </button>

              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-slate-100 text-slate-800 font-manrope font-bold text-xs uppercase tracking-[0.14em] border border-slate-200 shadow-sm transition-colors cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
                <span>Back to Top</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default App;
