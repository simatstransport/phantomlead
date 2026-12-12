import React from 'react';
import { Star, MessageSquare, ThumbsUp } from 'lucide-react';

interface FeedbackSummaryCardProps {
  onOpenFeedback: () => void;
  hasRated?: boolean;
}

export const FeedbackSummaryCard: React.FC<FeedbackSummaryCardProps> = ({
  onOpenFeedback,
  hasRated = false,
}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#16241E] light:bg-white border border-[#D4AF5A]/30 light:border-stone-200 p-5 sm:p-6 shadow-xl backdrop-blur-xl transition-all hover:border-[#D4AF5A]/55">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/40 flex items-center justify-center text-[#D4AF5A] light:text-[#9A7422] shrink-0 shadow-sm">
            <Star className="w-6 h-6 fill-[#D4AF5A] text-[#D4AF5A] light:fill-[#C49A3E] light:text-[#9A7422]" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#D4AF5A]/12 text-[#D4AF5A] light:text-[#8E6514] border border-[#D4AF5A]/30 font-bold">
                Student Satisfaction
              </span>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-3.5 h-3.5 text-[#D4AF5A] fill-[#D4AF5A] light:text-[#C49A3E] light:fill-[#C49A3E]" />
                ))}
                <span className="text-xs font-mono font-bold text-[#EAE6D8] light:text-[#12211B] ml-1.5">4.9 / 5.0</span>
              </div>
            </div>

            <h3 className="text-sm sm:text-base font-bold text-[#EAE6D8] light:text-[#12211B]">
              {hasRated ? 'Thank You for Rating PhantomLead!' : 'How was your experience with your license?'}
            </h3>
            <p className="text-xs text-[#B5BCAD] light:text-slate-600 max-w-xl">
              {hasRated
                ? 'Your feedback helps optimize the examination assistant suite and system integrity.'
                : 'Help us improve! Rate your installation experience, AI assistant speed, and exam performance.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          <button
            type="button"
            onClick={onOpenFeedback}
            className="px-4 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#E2C275] text-[#111111] text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm active:scale-95"
          >
            {hasRated ? (
              <>
                <ThumbsUp className="w-3.5 h-3.5 text-[#111111]" />
                <span>Update Rating</span>
              </>
            ) : (
              <>
                <MessageSquare className="w-3.5 h-3.5 text-[#111111]" />
                <span>Rate &amp; Review</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
