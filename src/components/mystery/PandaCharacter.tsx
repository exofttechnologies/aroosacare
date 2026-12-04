import React, { useEffect, useState } from 'react';

export type PandaMood =
  | 'intro'
  | 'idle'
  | 'curiousTilt'
  | 'looking'
  | 'thinking'
  | 'jumping'
  | 'waving'
  | 'surprised'
  | 'celebrating'
  | 'disappointed';

interface PandaCharacterProps {
  mood: PandaMood;
  className?: string;
  showTable?: boolean;
}

export const PandaCharacter: React.FC<PandaCharacterProps> = ({
  mood,
  className = '',
  showTable = true,
}) => {
  const [isBlinking, setIsBlinking] = useState(false);
  const [lookPhase, setLookPhase] = useState(0);

  // Natural periodic eye blinking
  useEffect(() => {
    let timeoutId: number;
    const scheduleBlink = () => {
      const delay = 2300 + Math.random() * 2600;
      timeoutId = window.setTimeout(() => {
        setIsBlinking(true);
        window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 145);
      }, delay);
    };
    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  // Smooth gaze oscillation for 'looking' and 'intro'
  useEffect(() => {
    if (mood !== 'looking' && mood !== 'intro') {
      setLookPhase(0);
      return;
    }
    const interval = window.setInterval(() => {
      setLookPhase((p) => (p + 1) % 4);
    }, 850);
    return () => clearInterval(interval);
  }, [mood]);

  const pupilOffset = (() => {
    if (mood === 'looking' || mood === 'intro') {
      if (lookPhase === 1) return { x: -4.5, y: -0.5 };
      if (lookPhase === 3) return { x: 4.5, y: -0.5 };
      return { x: 0, y: 0 };
    }
    if (mood === 'thinking') return { x: 3.5, y: -3.5 };
    if (mood === 'curiousTilt') return { x: -2.2, y: -1 };
    if (mood === 'disappointed') return { x: 0, y: 2.5 };
    return { x: 0, y: 0 };
  })();

  const headTransform = (() => {
    switch (mood) {
      case 'curiousTilt':
        return 'rotate(-11 210 175) translate(0, 2)';
      case 'thinking':
        return 'rotate(8 210 175) translate(2, -2)';
      case 'looking':
        return lookPhase === 1
          ? 'rotate(-6 210 175) translate(-4, 0)'
          : lookPhase === 3
          ? 'rotate(6 210 175) translate(4, 0)'
          : 'rotate(0 210 175)';
      case 'surprised':
        return 'translate(0, -6) scale(1.02)';
      case 'disappointed':
        return 'rotate(-4 210 175) translate(0, 7)';
      case 'celebrating':
        return 'rotate(3 210 175) translate(0, -4)';
      default:
        return 'rotate(0 210 175)';
    }
  })();

  const bodyBounceClass = (() => {
    switch (mood) {
      case 'intro':
        return 'animate-panda-intro';
      case 'jumping':
        return 'animate-panda-jump';
      case 'celebrating':
        return 'animate-panda-celebrate';
      case 'waving':
        return 'animate-panda-excited';
      case 'surprised':
        return 'animate-panda-pop';
      case 'disappointed':
        return 'animate-panda-droop';
      default:
        return 'animate-panda-breathe';
    }
  })();

  const isHappyOpen =
    mood === 'celebrating' || mood === 'jumping' || mood === 'waving';
  const isSurprised = mood === 'surprised';
  const isCurious = mood === 'curiousTilt' || mood === 'looking';
  const isDisappointed = mood === 'disappointed';
  const isThinking = mood === 'thinking';

  return (
    <div className={`relative select-none ${className}`}>
      <svg
        viewBox="0 0 420 390"
        className="w-full h-auto overflow-visible drop-shadow-[0_18px_32px_rgba(12,45,22,0.28)]"
        role="img"
        aria-label="Expressive 3D animated panda guardian beside the covered mystery object"
      >
        <defs>
          {/* Warm 3D Fur Gradients */}
          <radialGradient id="pandaHeadFur" cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FFFDF8" />
            <stop offset="55%" stopColor="#F8EFE0" />
            <stop offset="85%" stopColor="#E6D8C0" />
            <stop offset="100%" stopColor="#CFC0A6" />
          </radialGradient>

          <radialGradient id="pandaDarkFur" cx="35%" cy="25%" r="75%">
            <stop offset="0%" stopColor="#3B4149" />
            <stop offset="55%" stopColor="#1E2226" />
            <stop offset="100%" stopColor="#0E1013" />
          </radialGradient>

          <radialGradient id="pandaPawFur" cx="40%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#3E444D" />
            <stop offset="60%" stopColor="#1B1F23" />
            <stop offset="100%" stopColor="#0C0E10" />
          </radialGradient>

          <radialGradient id="pandaEyeIris" cx="42%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#5C3B1E" />
            <stop offset="45%" stopColor="#2A1708" />
            <stop offset="100%" stopColor="#090604" />
          </radialGradient>

          <radialGradient id="pandaNoseGrad" cx="38%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#4A5058" />
            <stop offset="45%" stopColor="#1B1E22" />
            <stop offset="100%" stopColor="#090A0C" />
          </radialGradient>

          <radialGradient id="pandaCheekBlush" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF9A8B" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#FF9A8B" stopOpacity="0" />
          </radialGradient>

          {/* Satin Emerald-Lime Green Scarf & Bow Gradients */}
          <linearGradient id="satinGreenMain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9CF03A" />
            <stop offset="42%" stopColor="#61C419" />
            <stop offset="82%" stopColor="#3D8E0D" />
            <stop offset="100%" stopColor="#266107" />
          </linearGradient>

          <linearGradient id="satinGreenHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#B8FA5E" />
            <stop offset="50%" stopColor="#66CB1B" />
            <stop offset="100%" stopColor="#2F7509" />
          </linearGradient>

          <linearGradient id="satinGreenDeep" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#215506" />
            <stop offset="50%" stopColor="#479E12" />
            <stop offset="100%" stopColor="#215506" />
          </linearGradient>

          {/* Cream Satin Mystery Table Cloth Gradients */}
          <linearGradient id="clothMain" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF7" />
            <stop offset="38%" stopColor="#F9F1DF" />
            <stop offset="72%" stopColor="#EADBC0" />
            <stop offset="100%" stopColor="#D3C09E" />
          </linearGradient>

          <linearGradient id="clothTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#F9F0DD" />
            <stop offset="100%" stopColor="#E6D7BC" />
          </linearGradient>

          <linearGradient id="clothFoldShadow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#CBB792" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#FFF9ED" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#BFA981" stopOpacity="0.6" />
          </linearGradient>

          <radialGradient id="groundShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0E2E08" stopOpacity="0.45" />
            <stop offset="70%" stopColor="#16420D" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#16420D" stopOpacity="0" />
          </radialGradient>

          <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Ground Shadow on Grass */}
        <ellipse cx="210" cy="364" rx="168" ry="18" fill="url(#groundShadow)" />

        {/* Celebration Sparkles (pure vector starlight, no emojis) */}
        {mood === 'celebrating' && (
          <g className="animate-pulse">
            <path
              d="M66 95 L70 84 L74 95 L85 99 L74 103 L70 114 L66 103 L55 99 Z"
              fill="#FDE047"
              filter="url(#softGlow)"
            />
            <path
              d="M348 82 L351 73 L354 82 L363 85 L354 88 L351 97 L348 88 L339 85 Z"
              fill="#86EFAC"
              filter="url(#softGlow)"
            />
            <path
              d="M320 42 L322.5 34 L325 42 L333 44.5 L325 47 L322.5 55 L320 47 L312 44.5 Z"
              fill="#FFFFFF"
            />
            <circle cx="96" cy="52" r="4" fill="#A3E635" />
            <circle cx="364" cy="138" r="3.5" fill="#FDE047" />
          </g>
        )}

        {/* ==================== PANDA CHARACTER ==================== */}
        <g className={bodyBounceClass}>
          {/* Torso & Shoulders behind table */}
          <g transform="translate(0, 4)">
            {/* Dark furry shoulders & chest */}
            <path
              d="M126 248 C126 206, 158 188, 210 188 C262 188, 294 206, 294 248 L292 270 L128 270 Z"
              fill="url(#pandaDarkFur)"
            />
            {/* Soft cream belly peek */}
            <ellipse cx="210" cy="242" rx="48" ry="30" fill="url(#pandaHeadFur)" />

            {/* Green Satin Neckerchief / Scarf */}
            <g className="animate-scarf-sway">
              <path
                d="M148 197 C175 215, 245 215, 272 197 C266 226, 244 245, 210 247 C176 245, 154 226, 148 197 Z"
                fill="url(#satinGreenMain)"
              />
              {/* Scarf folds */}
              <path
                d="M164 206 C192 222, 232 222, 256 206"
                fill="none"
                stroke="#B8FA5E"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.55"
              />
              {/* Side Ribbon Bow on Panda's Right Shoulder (viewer's right, matching reference) */}
              <g transform="translate(263, 208)">
                {/* Hanging tails */}
                <path
                  d="M0 4 C10 16, 18 28, 24 38 C17 37, 11 33, 5 26 C1 19, -2 12, -3 6 Z"
                  fill="url(#satinGreenDeep)"
                />
                <path
                  d="M4 3 C18 9, 30 17, 38 25 C31 28, 23 26, 14 21 C7 16, 2 10, 0 5 Z"
                  fill="url(#satinGreenMain)"
                />
                {/* Bow loops */}
                <path
                  d="M0 0 C12 -14, 30 -16, 33 -5 C35 5, 18 8, 2 3 Z"
                  fill="url(#satinGreenHighlight)"
                />
                <path
                  d="M-2 2 C-12 -10, -24 -7, -21 4 C-18 12, -8 10, -1 4 Z"
                  fill="url(#satinGreenMain)"
                />
                <ellipse cx="0" cy="2" rx="6" ry="5" fill="#7BE42A" stroke="#2D7009" strokeWidth="1" />
              </g>
            </g>
          </g>

          {/* LEFT ARM (viewer's left) - waves in 'waving' or raises in 'celebrating'/'jumping' */}
          <g
            style={{
              transformOrigin: '146px 218px',
              transition: 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
              transform:
                mood === 'celebrating' || mood === 'jumping'
                  ? 'rotate(-42deg) translate(-6px, -18px)'
                  : mood === 'waving'
                  ? 'rotate(-55deg) translate(-8px, -22px)'
                  : 'rotate(0deg)',
            }}
          >
            <g className={mood === 'waving' ? 'animate-panda-wave' : ''}>
              <path
                d="M148 212 C122 214, 102 228, 108 248 C113 262, 134 264, 152 252 Z"
                fill="url(#pandaPawFur)"
              />
              {/* Left Paw with cute fingers */}
              <g transform="translate(120, 246)">
                <ellipse cx="0" cy="0" rx="22" ry="15" fill="url(#pandaPawFur)" />
                <ellipse cx="-10" cy="3" rx="6" ry="7.5" fill="#2A2E34" />
                <ellipse cx="-1" cy="5" rx="6" ry="8" fill="#2A2E34" />
                <ellipse cx="9" cy="4" rx="6" ry="7.5" fill="#2A2E34" />
                <ellipse cx="17" cy="0" rx="4.5" ry="6" fill="#2A2E34" />
              </g>
            </g>
          </g>

          {/* RIGHT ARM (viewer's right) - chin thinking or celebrating */}
          <g
            style={{
              transformOrigin: '274px 218px',
              transition: 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
              transform:
                mood === 'celebrating' || mood === 'jumping'
                  ? 'rotate(42deg) translate(6px, -18px)'
                  : isThinking
                  ? 'rotate(54deg) translate(-14px, -34px)'
                  : 'rotate(0deg)',
            }}
          >
            <path
              d="M272 212 C298 214, 318 228, 312 248 C307 262, 286 264, 268 252 Z"
              fill="url(#pandaPawFur)"
            />
            <g transform="translate(300, 246)">
              <ellipse cx="0" cy="0" rx="22" ry="15" fill="url(#pandaPawFur)" />
              <ellipse cx="-17" cy="0" rx="4.5" ry="6" fill="#2A2E34" />
              <ellipse cx="-9" cy="4" rx="6" ry="7.5" fill="#2A2E34" />
              <ellipse cx="1" cy="5" rx="6" ry="8" fill="#2A2E34" />
              <ellipse cx="10" cy="3" rx="6" ry="7.5" fill="#2A2E34" />
            </g>
          </g>

          {/* PANDA HEAD (Articulated for tilt/curiosity/surprise) */}
          <g
            transform={headTransform}
            style={{ transition: 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
          >
            {/* Left & Right Rounded Furry Ears */}
            <g className={isHappyOpen ? 'animate-ear-wiggle' : ''}>
              <circle cx="144" cy="84" r="28" fill="url(#pandaDarkFur)" />
              <circle cx="146" cy="86" r="15" fill="#17191C" />
              <circle cx="276" cy="84" r="28" fill="url(#pandaDarkFur)" />
              <circle cx="274" cy="86" r="15" fill="#17191C" />
            </g>

            {/* Main Plump 3D Head */}
            <path
              d="M126 140 C124 94, 162 68, 210 68 C258 68, 296 94, 294 140 C296 178, 262 204, 210 204 C158 204, 124 178, 126 140 Z"
              fill="url(#pandaHeadFur)"
            />

            {/* Soft cheek fluff highlights */}
            <ellipse cx="152" cy="166" rx="22" ry="13" fill="url(#pandaCheekBlush)" />
            <ellipse cx="268" cy="166" rx="22" ry="13" fill="url(#pandaCheekBlush)" />

            {/* Eye Patches */}
            <path
              d="M144 134 C142 115, 160 104, 178 112 C192 118, 194 138, 185 152 C175 166, 152 162, 145 147 Z"
              fill="url(#pandaDarkFur)"
            />
            <path
              d="M276 134 C278 115, 260 104, 242 112 C228 118, 226 138, 235 152 C245 166, 268 162, 275 147 Z"
              fill="url(#pandaDarkFur)"
            />

            {/* Expressive Eyebrows */}
            <path
              d={
                isSurprised
                  ? 'M156 102 Q170 92 184 100'
                  : isDisappointed
                  ? 'M156 106 Q170 107 183 100'
                  : isThinking
                  ? 'M156 104 Q170 98 183 104'
                  : 'M156 105 Q170 97 183 103'
              }
              fill="none"
              stroke="#191C20"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d={
                isSurprised
                  ? 'M236 100 Q250 92 264 102'
                  : isDisappointed
                  ? 'M237 100 Q250 107 264 106'
                  : isThinking
                  ? 'M236 98 Q250 91 264 98'
                  : 'M237 103 Q250 97 264 105'
              }
              fill="none"
              stroke="#191C20"
              strokeWidth="4.2"
              strokeLinecap="round"
            />

            {/* EYES (with blinking + pupil gaze tracking) */}
            <g
              style={{
                transformOrigin: '169px 135px',
                transform: isBlinking ? 'scaleY(0.08)' : 'scaleY(1)',
                transition: 'transform 0.08s ease-out',
              }}
            >
              {/* Left Eye */}
              <ellipse cx="169" cy="135" rx="14.5" ry={isSurprised ? 16 : 15} fill="#FFFDF9" />
              <g transform={`translate(${pupilOffset.x}, ${pupilOffset.y})`}>
                <circle cx="170" cy="135" r={isSurprised ? 9.5 : 11.2} fill="url(#pandaEyeIris)" />
                <circle cx="170" cy="135" r={isSurprised ? 5.5 : 6.8} fill="#08080A" />
                <circle cx="166" cy="130" r="3.6" fill="#FFFFFF" />
                <circle cx="174" cy="139" r="1.5" fill="#FFFFFF" opacity="0.85" />
              </g>
            </g>

            <g
              style={{
                transformOrigin: '251px 135px',
                transform: isBlinking ? 'scaleY(0.08)' : 'scaleY(1)',
                transition: 'transform 0.08s ease-out',
              }}
            >
              {/* Right Eye */}
              <ellipse cx="251" cy="135" rx="14.5" ry={isSurprised ? 16 : 15} fill="#FFFDF9" />
              <g transform={`translate(${pupilOffset.x}, ${pupilOffset.y})`}>
                <circle cx="250" cy="135" r={isSurprised ? 9.5 : 11.2} fill="url(#pandaEyeIris)" />
                <circle cx="250" cy="135" r={isSurprised ? 5.5 : 6.8} fill="#08080A" />
                <circle cx="246" cy="130" r="3.6" fill="#FFFFFF" />
                <circle cx="254" cy="139" r="1.5" fill="#FFFFFF" opacity="0.85" />
              </g>
            </g>

            {/* Snout highlight */}
            <ellipse cx="210" cy="164" rx="28" ry="20" fill="#FFFDF9" opacity="0.82" />

            {/* Glossy 3D Nose */}
            <path
              d="M198 153 C198 147, 222 147, 222 153 C222 159, 214 164, 210 164 C206 164, 198 159, 198 153 Z"
              fill="url(#pandaNoseGrad)"
            />
            <ellipse cx="206" cy="151.5" rx="4.5" ry="2" fill="#FFFFFF" opacity="0.45" />

            {/* Expressive Mouth */}
            <line x1="210" y1="163" x2="210" y2="169" stroke="#221D1A" strokeWidth="2.6" strokeLinecap="round" />

            {isHappyOpen ? (
              <g>
                <path
                  d="M194 170 Q210 175 226 170 C225 186, 195 186, 194 170 Z"
                  fill="#6E1B24"
                  stroke="#221D1A"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <path d="M201 178 Q210 174 219 178 C217 183, 203 183, 201 178 Z" fill="#F47A88" />
              </g>
            ) : isSurprised ? (
              <ellipse
                cx="210"
                cy="176"
                rx="7.5"
                ry="8.5"
                fill="#5A1A22"
                stroke="#221D1A"
                strokeWidth="2.4"
              />
            ) : isCurious ? (
              <path
                d="M199 172 Q206 176 210 171 Q214 176 221 171"
                fill="none"
                stroke="#221D1A"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            ) : isThinking ? (
              <path
                d="M202 173 Q212 171 219 174"
                fill="none"
                stroke="#221D1A"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            ) : isDisappointed ? (
              <path
                d="M199 176 Q210 169 221 176"
                fill="none"
                stroke="#221D1A"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            ) : (
              /* Friendly cheerful warm smile */
              <g>
                <path
                  d="M195 170 Q210 183 225 170"
                  fill="none"
                  stroke="#221D1A"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>
        </g>

        {/* ==================== CREAM SATIN MYSTERY PEDESTAL / CLOTH ==================== */}
        {showTable && (
          <g>
            {/* Top draped cloth surface */}
            <path
              d="M96 254 C96 247, 108 242, 128 242 L292 242 C312 242, 324 247, 324 254 L334 268 L86 268 Z"
              fill="url(#clothTop)"
            />

            {/* Main flowing draped skirt */}
            <path
              d="M86 268 L334 268 C346 300, 356 326, 366 346 C348 355, 324 358, 304 352 C282 360, 248 360, 210 356 C172 360, 138 360, 116 352 C96 358, 72 355, 54 346 C64 326, 74 300, 86 268 Z"
              fill="url(#clothMain)"
            />

            {/* Realistic vertical fabric drapery folds */}
            <path
              d="M118 268 C110 300, 102 328, 94 352 L118 352 C122 325, 128 295, 134 268 Z"
              fill="url(#clothFoldShadow)"
              opacity="0.55"
            />
            <path
              d="M168 268 C164 302, 162 332, 158 356 L176 356 C177 328, 180 296, 184 268 Z"
              fill="url(#clothFoldShadow)"
              opacity="0.45"
            />
            <path
              d="M236 268 C240 298, 243 328, 244 356 L262 356 C258 332, 255 302, 252 268 Z"
              fill="url(#clothFoldShadow)"
              opacity="0.45"
            />
            <path
              d="M286 268 C292 296, 298 325, 302 352 L326 352 C318 328, 310 300, 302 268 Z"
              fill="url(#clothFoldShadow)"
              opacity="0.55"
            />

            {/* Soft top edge highlight */}
            <path
              d="M92 266 Q210 262 328 266"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              opacity="0.8"
            />

            {/* Lush Green Satin Bottom Trim Hem (matching reference image!) */}
            <path
              d="M52 344 C70 353, 95 356, 116 349 C139 357, 173 358, 210 353 C247 358, 281 357, 304 349 C325 356, 350 353, 368 344 L371 353 C351 363, 326 365, 304 358 C281 366, 247 366, 210 361 C173 366, 139 366, 116 358 C94 365, 69 363, 49 353 Z"
              fill="url(#satinGreenMain)"
            />

            {/* Front Center 3D Satin Green Ribbon Bow */}
            <g transform="translate(210, 276)">
              {/* Shadow behind bow */}
              <ellipse cx="0" cy="8" rx="46" ry="20" fill="#9E8B67" opacity="0.24" />
              {/* Left & Right Ribbon Tails */}
              <path
                d="M-6 4 C-20 26, -34 52, -46 72 L-24 68 C-14 48, -6 26, -1 8 Z"
                fill="url(#satinGreenDeep)"
              />
              <path
                d="M6 4 C20 26, 34 52, 46 72 L24 68 C14 48, 6 26, 1 8 Z"
                fill="url(#satinGreenMain)"
              />
              {/* Left Bow Loop */}
              <path
                d="M-4 -2 C-24 -26, -56 -22, -52 2 C-48 22, -18 16, -4 6 Z"
                fill="url(#satinGreenHighlight)"
              />
              <path
                d="M-10 0 C-26 -14, -44 -10, -40 2 C-37 11, -18 9, -8 4 Z"
                fill="#2D6E0A"
                opacity="0.35"
              />
              {/* Right Bow Loop */}
              <path
                d="M4 -2 C24 -26, 56 -22, 52 2 C48 22, 18 16, 4 6 Z"
                fill="url(#satinGreenMain)"
              />
              <path
                d="M10 0 C26 -14, 44 -10, 40 2 C37 11, 18 9, 8 4 Z"
                fill="#2D6E0A"
                opacity="0.35"
              />
              {/* Center Knot */}
              <rect
                x="-11"
                y="-9"
                width="22"
                height="20"
                rx="7"
                fill="url(#satinGreenHighlight)"
                stroke="#296308"
                strokeWidth="1"
              />
            </g>

            {/* Panda Paws Resting on Top Edge of Draped Table (when not raised) */}
            {mood !== 'waving' &&
              mood !== 'celebrating' &&
              mood !== 'jumping' && (
                <g>
                  {/* Left resting paw */}
                  <g transform="translate(132, 244)">
                    <ellipse cx="0" cy="0" rx="22" ry="13" fill="url(#pandaPawFur)" />
                    <ellipse cx="-10" cy="4" rx="5.5" ry="6.5" fill="#2A2E34" />
                    <ellipse cx="0" cy="6" rx="5.5" ry="7" fill="#2A2E34" />
                    <ellipse cx="10" cy="4" rx="5.5" ry="6.5" fill="#2A2E34" />
                  </g>
                  {/* Right resting paw (only when not thinking with chin hand) */}
                  {!isThinking && (
                    <g transform="translate(288, 244)">
                      <ellipse cx="0" cy="0" rx="22" ry="13" fill="url(#pandaPawFur)" />
                      <ellipse cx="-10" cy="4" rx="5.5" ry="6.5" fill="#2A2E34" />
                      <ellipse cx="0" cy="6" rx="5.5" ry="7" fill="#2A2E34" />
                      <ellipse cx="10" cy="4" rx="5.5" ry="6.5" fill="#2A2E34" />
                    </g>
                  )}
                </g>
              )}
          </g>
        )}
      </svg>
    </div>
  );
};
