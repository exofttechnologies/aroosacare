import React from 'react';
import { Eye, Lock } from 'lucide-react';

export interface MysteryStageConfig {
  id: number;
  label: string;
  imageUrl: string;
  zoomScale: number;
  rotateDeg: number;
  panX: string;
  panY: string;
}

export const MYSTERY_STAGES: MysteryStageConfig[] = [
  {
    id: 1,
    label: 'Fragment I',
    imageUrl: `${import.meta.env.BASE_URL}mystery/frag-1.jpg`,
    zoomScale: 1.55,
    rotateDeg: -14,
    panX: '0%',
    panY: '0%',
  },
  {
    id: 2,
    label: 'Fragment II',
    imageUrl: `${import.meta.env.BASE_URL}mystery/frag-3.jpg`,
    zoomScale: 1.65,
    rotateDeg: 22,
    panX: '-6%',
    panY: '5%',
  },
  {
    id: 3,
    label: 'Fragment III',
    imageUrl: `${import.meta.env.BASE_URL}mystery/frag-2.jpg`,
    zoomScale: 1.5,
    rotateDeg: -28,
    panX: '6%',
    panY: '-4%',
  },
  {
    id: 4,
    label: 'Fragment IV',
    imageUrl: `${import.meta.env.BASE_URL}mystery/frag-4.jpg`,
    zoomScale: 1.6,
    rotateDeg: 18,
    panX: '-5%',
    panY: '-6%',
  },
  {
    id: 5,
    label: 'Fragment V',
    imageUrl: `${import.meta.env.BASE_URL}mystery/frag-5.jpg`,
    zoomScale: 1.55,
    rotateDeg: -35,
    panX: '4%',
    panY: '6%',
  },
  {
    id: 6,
    label: 'Fragment VI',
    imageUrl: `${import.meta.env.BASE_URL}mystery/frag-6.jpg`,
    zoomScale: 1.65,
    rotateDeg: 14,
    panX: '-4%',
    panY: '4%',
  },
];

interface MacroRevealViewportProps {
  activeStageIndex: number;
  unlockedStageCount: number;
  revealedTilesByStage: Record<number, number[]>;
  onSelectStage: (index: number) => void;
}

export const MacroRevealViewport: React.FC<MacroRevealViewportProps> = ({
  activeStageIndex,
  unlockedStageCount,
  revealedTilesByStage,
  onSelectStage,
}) => {
  const stage = MYSTERY_STAGES[activeStageIndex] || MYSTERY_STAGES[0];
  const revealedSet = new Set(revealedTilesByStage[activeStageIndex] || []);

  return (
    <div className="flex flex-col items-center w-full">
      {/* Stage Selector Pills (no text hints or clues) */}
      <div
        className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-3.5"
        role="tablist"
        aria-label="Magnified mystery fragments"
      >
        {MYSTERY_STAGES.map((st, idx) => {
          const isUnlocked = idx < unlockedStageCount;
          const isActive = idx === activeStageIndex;
          return (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              disabled={!isUnlocked}
              onClick={() => isUnlocked && onSelectStage(idx)}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-wide transition-all duration-200 ${
                isActive
                  ? 'bg-[#2E7D11] text-white shadow-md scale-105 ring-2 ring-[#9CF03A]/70'
                  : isUnlocked
                  ? 'bg-white/90 text-slate-700 hover:bg-white border border-emerald-200/80 cursor-pointer shadow-xs'
                  : 'bg-slate-900/25 text-white/75 border border-white/20 cursor-not-allowed backdrop-blur-xs'
              }`}
            >
              {isUnlocked ? (
                <Eye className="w-3 h-3" />
              ) : (
                <Lock className="w-3 h-3 opacity-80" />
              )}
              <span>0{st.id}</span>
            </button>
          );
        })}
      </div>

      {/* Macro Optical Viewport Frame */}
      <div className="relative w-full max-w-[300px] sm:max-w-[330px] aspect-square rounded-3xl p-2.5 bg-gradient-to-br from-[#FFFDF7] via-[#F2E9D5] to-[#D8C7A5] shadow-[0_22px_50px_rgba(11,38,17,0.34)] border border-white/80">
        {/* Green Ribbon Corner Accent */}
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#3D8E0D] via-[#61C419] to-[#3D8E0D] text-white text-[10px] font-bold uppercase tracking-[0.22em] shadow-md border border-[#B8FA5E]/60 whitespace-nowrap">
          {stage.label} · Macro Lens
        </div>

        <div className="relative w-full h-full rounded-2xl overflow-hidden bg-slate-950 ring-1 ring-black/15">
          {/* Magnified, rotated, non-spoiling macro image */}
          <img
            src={stage.imageUrl}
            alt="Magnified abstract fragment of the hidden mystery object"
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            className="w-full h-full object-cover select-none pointer-events-none transition-all duration-700"
            style={{
              transform: `scale(${stage.zoomScale}) rotate(${stage.rotateDeg}deg) translate(${stage.panX}, ${stage.panY})`,
            }}
          />

          {/* 4x4 Random Fragment Mask — never reveals more than tiny partial windows */}
          <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 z-10 pointer-events-none">
            {Array.from({ length: 16 }).map((_, tileIdx) => {
              const isRevealed = revealedSet.has(tileIdx);
              return (
                <div
                  key={tileIdx}
                  className={`transition-all duration-700 border-[0.5px] border-white/10 ${
                    isRevealed
                      ? 'bg-transparent backdrop-blur-0 opacity-0 scale-105'
                      : 'bg-gradient-to-br from-[#132A17]/95 via-[#1C3B21]/95 to-[#0D1E10]/95 backdrop-blur-md opacity-100'
                  }`}
                >
                  {!isRevealed && (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#7EE02A]/25" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Subtle Optical Lens Vignette & Crosshair */}
          <div
            className="absolute inset-0 z-10 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at center, transparent 48%, rgba(7, 22, 11, 0.55) 100%)',
            }}
          />
          <div className="absolute inset-3 z-10 pointer-events-none rounded-xl border border-white/15" />
        </div>
      </div>

      <p className="mt-2.5 text-[11px] sm:text-xs font-medium text-slate-700/90 text-center tracking-wide">
        Tiny fragments unlock over time · Observe textures closely
      </p>
    </div>
  );
};
