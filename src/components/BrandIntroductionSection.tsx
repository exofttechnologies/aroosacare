import React, { useEffect, useRef, useState } from 'react';

export const BrandIntroductionSection: React.FC = () => {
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
      {/* Subtle decorative floating light-blue accents in outer margins */}
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute top-24 left-[10%] w-3 h-3 rounded-full bg-sky-200/70 animate-gentle-float"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute top-44 right-[12%] w-2 h-2 rounded-full bg-[#E11D5A]/25 animate-gentle-float"
        style={{ animationDelay: '1.8s' }}
      />
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute bottom-32 left-[14%] w-2.5 h-2.5 rounded-full bg-sky-300/45 animate-gentle-float"
        style={{ animationDelay: '3.1s' }}
      />

      <div className="max-w-3xl mx-auto flex flex-col items-center text-center relative z-10">
        {/* 1. Original AROOSA Logo at Top Centre */}
        <div
          className={`transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <img
            src={`${base}images/Aroosa_logo_light_blue_transparent.png`}
            alt="Aroosa"
            className="h-10 sm:h-12 md:h-14 w-auto object-contain mx-auto select-none"
          />
        </div>

        {/* 2. Main Brand Headline */}
        <h1
          className={`mt-10 sm:mt-14 font-poppins font-normal text-2xl sm:text-4xl md:text-[42px] leading-[1.28] tracking-tight text-[#1E242B] max-w-2xl transition-all duration-700 delay-150 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
          }`}
        >
          Every little beginning deserves a{' '}
          <span className="font-semibold text-[#E11D5A]">little more love.</span>
        </h1>

        {/* 3. Central 3D Panda Mascot Visual on Seamless White */}
        <div
          className={`mt-8 sm:mt-12 w-full max-w-[340px] sm:max-w-[440px] md:max-w-[500px] transition-all duration-1000 delay-300 ease-out ${
            isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}
        >
          <img
            src={`${base}images/aroosa-panda-brand.jpg`}
            alt="Aroosa panda mascot gently looking at a small water bowl with a floating white daisy"
            loading="lazy"
            className="w-full h-auto object-contain mx-auto select-none"
          />
        </div>

        {/* 4. Supporting Brand Message */}
        <p
          className={`mt-6 sm:mt-8 font-sans text-sm sm:text-base md:text-[17px] leading-relaxed text-[#334155] max-w-xl transition-all duration-700 delay-500 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          Little moments create the most beautiful memories.{' '}
          <span className="font-semibold text-[#E11D5A]">
            Thoughtful care, kindness and love
          </span>{' '}
          are at the heart of everything we believe.
        </p>

        {/* Subtle minimalist divider */}
        <div
          aria-hidden="true"
          className={`mt-8 sm:mt-10 w-10 h-[1.5px] bg-sky-200 transition-all duration-700 delay-500 ${
            isVisible ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
          }`}
        />

        {/* 5. Bottom Brand Introduction */}
        <div
          className={`mt-7 sm:mt-8 max-w-xl space-y-4 transition-all duration-700 delay-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <p className="font-sans text-xs sm:text-sm md:text-[15px] leading-relaxed text-[#475569]">
            AROOSA is inspired by the little moments that make life beautiful. We believe in thoughtful care, meaningful values and creating a happier world for growing families.
          </p>

          <p className="font-poppins font-medium text-xs sm:text-sm tracking-[0.14em] text-[#1E242B]">
            Little Moments.{' '}
            <span className="text-[#E11D5A] font-semibold">Lasting Love.</span>
          </p>
        </div>
      </div>
    </section>
  );
};
