import { BrandIntroductionSection } from './components/BrandIntroductionSection';

export function App() {
  const posterSrc = `${import.meta.env.BASE_URL}images/1.png`;

  return (
    <div className="w-full min-h-screen bg-white text-slate-900 font-sans select-none">
      {/* First Screen: Clean responsive 1.png (no Play Game or Campaign buttons) */}
      <section className="relative w-full h-[100dvh] overflow-hidden bg-[#1D86E8] flex items-center justify-center">
        {/* Soft blurred sky fill on wider tablet/desktop screens */}
        <img
          src={posterSrc}
          alt=""
          aria-hidden="true"
          className="hidden md:block absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-80 pointer-events-none"
        />

        {/* Fills every phone edge-to-edge; centered uncropped on wider screens */}
        <img
          src={posterSrc}
          alt="Aroosa"
          className="relative z-10 w-full h-full object-cover object-center md:w-auto md:max-w-full md:object-contain md:drop-shadow-[0_20px_50px_rgba(7,35,68,0.45)]"
        />
      </section>

      {/* Scroll Down: Minimalist Premium Brand Introduction Section */}
      <BrandIntroductionSection />
    </div>
  );
}

export default App;
