import React, { useEffect, useRef, useState } from 'react';

interface BrandIntroductionSectionProps {
  onGuessProduct?: () => void;
}

export const BrandIntroductionSection: React.FC<BrandIntroductionSectionProps> = ({
  onGuessProduct,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const base = import.meta.env.BASE_URL;

  return (
    <section
      ref={sectionRef}
      id="brand-introduction"
      aria-label="Aroosa Brand Introduction"
      className="relative w-full bg-white text-[#1E242B] py-16 sm:py-24 lg:py-28 px-6 sm:px-10 overflow-hidden"
    >
      {/* Subtle decorative floating accents in outer margins */}
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute top-24 left-[10%] w-3 h-3 rounded-full bg-sky-200/70 animate-gentle-float"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute top-44 right-[12%] w-2 h-2 rounded-full bg-[#4CA61B]/30 animate-gentle-float"
        style={{ animationDelay: '1.8s' }}
      />
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute bottom-32 left-[14%] w-2.5 h-2.5 rounded-full bg-sky-300/45 animate-gentle-float"
        style={{ animationDelay: '3.1s' }}
      />

      <div className="max-w-3xl mx-auto flex flex-col items-center text-center relative z-10">
        {/* Main Brand Headline (No top logo) */}
        <h1
          className={`font-poppins font-normal text-2xl sm:text-4xl md:text-[42px] leading-[1.28] tracking-tight text-[#1E242B] max-w-2xl transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
          }`}
        >
          Every little beginning deserves a{' '}
          <span className="font-semibold text-[#3E9611]">little more love.</span>
        </h1>

        {/* Central 3D Panda Mascot Visual with soft feathered edges melting into pure white */}
        <div
          className={`mt-8 sm:mt-12 w-full max-w-[340px] sm:max-w-[440px] md:max-w-[500px] transition-all duration-1000 delay-200 ease-out ${
            isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}
        >
          <div className="relative overflow-hidden rounded-[32px] border border-slate-100/90 shadow-[0_18px_50px_rgba(30,41,59,0.06)] bg-white">
            <img
              src={`${base}images/aroosa-panda-brand.jpg`}
              alt="Aroosa panda mascot gently looking at a small water bowl with a floating white daisy"
              loading="lazy"
              className="w-full h-auto object-contain mx-auto select-none [mask-image:radial-gradient(ellipse_at_center,black_72%,transparent_100%)]"
            />
          </div>
        </div>

        {/* Supporting Brand Message */}
        <p
          className={`mt-7 sm:mt-9 font-sans text-sm sm:text-base md:text-[17px] leading-relaxed text-[#334155] max-w-xl transition-all duration-700 delay-400 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          Little moments create the most beautiful memories.{' '}
          <span className="font-semibold text-[#3E9611]">
            Thoughtful care, kindness and love
          </span>{' '}
          are at the heart of everything we believe.
        </p>

        {/* Subtle minimalist grass-green divider */}
        <div
          aria-hidden="true"
          className={`mt-8 sm:mt-10 w-10 h-[2px] rounded-full bg-[#4CA61B]/35 transition-all duration-700 delay-500 ${
            isVisible ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
          }`}
        />

        {/* Bottom Brand Introduction */}
        <div
          className={`mt-7 sm:mt-8 max-w-xl space-y-4 transition-all duration-700 delay-600 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <p className="font-sans text-xs sm:text-sm md:text-[15px] leading-relaxed text-[#475569]">
            AROOSA is inspired by the little moments that make life beautiful. We believe in thoughtful care, meaningful values and creating a happier world for growing families.
          </p>

          <p className="font-poppins font-medium text-xs sm:text-sm tracking-[0.14em] text-[#1E242B]">
            Little Moments.{' '}
            <span className="text-[#3E9611] font-semibold">Lasting Love.</span>
          </p>

          {onGuessProduct && (
            <div className="pt-4">
              <button
                type="button"
                onClick={onGuessProduct}
                className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-gradient-to-b from-[#66CB1B] to-[#348509] hover:from-[#76D828] hover:to-[#3E9A0E] text-white font-poppins font-semibold text-xs sm:text-sm tracking-[0.14em] uppercase shadow-[0_12px_30px_rgba(32,96,9,0.22)] border border-[#B8FA5E]/80 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span>Guess the Product</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
