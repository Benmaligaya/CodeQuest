'use client';

import React from 'react';
import { HINT_XP_PENALTY } from '@/lib/progress/gamification';
import { Button } from '@/components/ui/Button';
import { CloseIcon, HelpIcon } from '@/components/ui/Icons';

interface HintPopoverProps {
  openIndex: number | null;
  hints: string[];
  revealedCount: number;
  alreadyCompleted: boolean;
  onRevealNext: () => void;
  onClose: () => void;
}

export function HintPopover({
  openIndex,
  hints,
  revealedCount,
  alreadyCompleted,
  onRevealNext,
  onClose,
}: HintPopoverProps) {
  if (openIndex === null || openIndex < 0 || openIndex >= hints.length) {
    return null;
  }

  const isRevealed = alreadyCompleted || openIndex < revealedCount;
  const isNextToReveal = openIndex === revealedCount;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Hint ${openIndex + 1}`}
      onClick={onClose}
    >
      <div
        className="bw-card-elevated w-full max-w-md p-5 text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#252b38] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <HelpIcon className="w-4 h-4 text-amber-400" />
            <h3 className="display-font text-sm font-bold text-slate-100">
              Hint {openIndex + 1} of {hints.length}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white cursor-pointer p-1 rounded-md hover:bg-[#252b38]"
            aria-label="Close hint"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {isRevealed ? (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-200">{hints[openIndex]}</p>
            <div className="flex justify-end">
              <Button variant="slate" size="sm" onClick={onClose}>
                Got it
              </Button>
            </div>
          </div>
        ) : isNextToReveal ? (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-300">
              Reveal Hint #{openIndex + 1}? This reduces this mission&apos;s XP reward by{' '}
              <span className="mono-font font-semibold text-amber-300">
                -{HINT_XP_PENALTY} XP
              </span>
              .
            </p>
            <div className="flex items-center justify-end gap-2">
              <Button variant="slate" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button variant="amber" size="sm" onClick={onRevealNext}>
                Reveal Hint (-{HINT_XP_PENALTY} XP)
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-300">
              Unlock Hint #{revealedCount + 1} first before viewing Hint #{openIndex + 1}.
            </p>
            <div className="flex justify-end">
              <Button variant="slate" size="sm" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
