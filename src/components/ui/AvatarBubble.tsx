import React from 'react';
import { AlertTriangle, PartyPopper, Sparkles, MessageCircle } from 'lucide-react';
import type { AvatarCtaAction, AvatarReaction } from '../../lib/types';

interface AvatarBubbleProps {
  reaction: AvatarReaction;
  onAction: (action: AvatarCtaAction) => void;
}

export const AvatarBubble: React.FC<AvatarBubbleProps> = ({ reaction, onAction }) => {
  const isShock = reaction.mood === 'shock_sweat';
  const isCelebrate = reaction.mood === 'thumbs_up_celebrate';

  const borderClass = isShock
    ? 'border-[#F43F5E]/50 bg-[#FFF1F2]/95'
    : isCelebrate
    ? 'border-[#10B981]/50 bg-[#ECFDF5]/95'
    : 'border-[#E7E1D8] bg-white/95';

  const icon = isShock ? (
    <AlertTriangle className="w-4 h-4 text-[#F43F5E] shrink-0" />
  ) : isCelebrate ? (
    <PartyPopper className="w-4 h-4 text-[#10B981] shrink-0" />
  ) : reaction.mood === 'point_explain' ? (
    <Sparkles className="w-4 h-4 text-[#F59E0B] shrink-0" />
  ) : (
    <MessageCircle className="w-4 h-4 text-[#3B82F6] shrink-0" />
  );

  return (
    <div
      className={`pointer-events-auto max-w-[92%] sm:max-w-md rounded-2xl border shadow-md backdrop-blur-sm px-3.5 py-2.5 transition-all ${borderClass}`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-2">
        <div className="mt-0.5">{icon}</div>
        <div className="flex-1 min-w-0">
          <p className="text-xs sm:text-sm text-[#1F2937] leading-snug font-medium">
            {reaction.message}
          </p>
          {reaction.ctaLabel && reaction.ctaAction && (
            <button
              type="button"
              onClick={() => onAction(reaction.ctaAction!)}
              className={`mt-2 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                isShock
                  ? 'bg-[#F43F5E] hover:bg-[#E11D48] text-white'
                  : 'bg-[#10B981] hover:bg-[#059669] text-white'
              }`}
            >
              {reaction.ctaLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
