import React from 'react';
import { X, Lock, Sparkles, Mail, Gift, Award } from 'lucide-react';
import { DISCOVERY_STAGES, DiscoveryStage } from './discoveryData';

interface DiscoveryBookModalProps {
  unlockedStages: number[];
  onClose: () => void;
  onPlayNow: () => void;
}

const StageArtwork: React.FC<{ stage: DiscoveryStage; unlocked: boolean }> = ({
  stage,
  unlocked,
}) => {
  if (!unlocked) {
    return (
      <div className="w-14 h-14 rounded-2xl bg-slate-200/80 border border-slate-300/80 flex items-center justify-center text-slate-500 shrink-0">
        <Lock className="w-6 h-6" />
      </div>
    );
  }

  const icon = (() => {
    switch (stage.stage) {
      case 1:
        return <Sparkles className="w-7 h-7 text-white" />;
      case 2:
        return <Mail className="w-7 h-7 text-white" />;
      case 3:
        return <Gift className="w-7 h-7 text-white" />;
      default:
        return <Award className="w-7 h-7 text-white" />;
    }
  })();

  return (
    <div
      className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg border border-white/60 shrink-0"
      style={{
        background: `linear-gradient(135deg, ${stage.accentFrom}, ${stage.accentTo})`,
      }}
    >
      {icon}
    </div>
  );
};

export const DiscoveryBookModal: React.FC<DiscoveryBookModalProps> = ({
  unlockedStages,
  onClose,
  onPlayNow,
}) => {
  const unlockedCount = unlockedStages.length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Mystery Discovery Book"
    >
      <div className="relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-[30px] bg-gradient-to-b from-[#FFFDF8] to-[#F4F9EE] shadow-[0_28px_70px_rgba(10,36,15,0.45)] border-2 border-[#B8FA5E]/80 p-5 sm:p-8 text-slate-900">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Discovery Book"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 w-10 h-10 rounded-full bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 shadow-xs cursor-pointer transition-transform hover:scale-105"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center pr-8 sm:pr-0">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EAF9DC] text-[#2B6E0A] text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{unlockedCount} of 4 Discoveries Unlocked</span>
          </div>
          <h2 className="font-manrope font-extrabold text-2xl sm:text-3xl tracking-tight text-slate-950">
            Mystery Discovery Book
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            Collect glowing mystery tokens during your run to unseal each hidden chapter of the garden adventure.
          </p>
        </div>

        {/* 4 Discovery Cards Grid */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {DISCOVERY_STAGES.map((st) => {
            const isUnlocked = unlockedStages.includes(st.stage);
            return (
              <div
                key={st.stage}
                className={`rounded-2xl p-4 border transition-all ${
                  isUnlocked
                    ? 'bg-white border-emerald-200 shadow-md'
                    : 'bg-slate-100/80 border-slate-200/80 opacity-85'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <StageArtwork stage={st} unlocked={isUnlocked} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-[0.18em] ${
                          isUnlocked ? 'text-[#2F7D0F]' : 'text-slate-500'
                        }`}
                      >
                        Stage {st.code}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isUnlocked
                            ? 'bg-[#EAF9DC] text-[#2B6E0A]'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {isUnlocked ? 'Unlocked' : `${st.tokenGoal} Tokens`}
                      </span>
                    </div>

                    <h3 className="mt-1 font-manrope font-extrabold text-sm sm:text-base text-slate-950 leading-snug">
                      {st.cardTitle}
                    </h3>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100">
                  {isUnlocked ? (
                    <>
                      <p className="text-xs font-bold text-[#2F7D0F]">
                        &ldquo;{st.unlockMessage}&rdquo;
                      </p>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {st.mysteryNote}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-slate-500 italic">
                      Reach {st.tokenGoal} mystery tokens in a run to unseal this discovery card.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer CTA */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-emerald-900/10">
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            Something special is coming soon.
          </p>
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-manrope font-bold text-xs uppercase tracking-[0.12em] cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={onPlayNow}
              className="flex-1 sm:flex-none px-6 py-2.5 rounded-full bg-gradient-to-b from-[#66CB1B] to-[#348509] text-white font-manrope font-extrabold text-xs uppercase tracking-[0.12em] shadow-md cursor-pointer"
            >
              Start Run
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
