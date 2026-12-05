import { useState } from 'react';
import { Play } from 'lucide-react';
import { PandasMysteryRun } from './components/runner/PandasMysteryRun';

export function App() {
  const [isPlayingGame, setIsPlayingGame] = useState(false);

  if (isPlayingGame) {
    return <PandasMysteryRun />;
  }

  const posterSrc = `${import.meta.env.BASE_URL}images/1.png`;

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden bg-[#1D86E8] flex items-center justify-center select-none">
      {/* Ambient blurred fill for wide screens */}
      <img
        src={posterSrc}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-80 pointer-events-none"
      />

      {/* Poster container hugging 1.png so the Play Game button sits in the open blue sky */}
      <div className="relative z-10 h-full max-w-full flex items-center justify-center">
        <img
          src={posterSrc}
          alt="Aroosa"
          className="h-full w-auto max-w-full object-contain drop-shadow-[0_20px_50px_rgba(7,35,68,0.45)]"
        />

        <div className="absolute top-[33%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
          <button
            type="button"
            onClick={() => setIsPlayingGame(true)}
            className="inline-flex items-center justify-center gap-3 px-7 sm:px-9 py-3 sm:py-3.5 rounded-full bg-gradient-to-b from-[#7EE02A] via-[#56BA15] to-[#348509] hover:from-[#8CE839] hover:via-[#60C61B] hover:to-[#3A920C] text-white font-manrope font-extrabold text-sm sm:text-base tracking-[0.14em] uppercase shadow-[0_14px_34px_rgba(16,64,6,0.45)] border-2 border-[#C7FC84]/90 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
            <span>Play Game</span>
          </button>
        </div>
      </div>
    </main>
  );
}

export default App;
