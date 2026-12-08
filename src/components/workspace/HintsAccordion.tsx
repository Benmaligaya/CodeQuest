'use client';

import React, { useState } from 'react';
import { HINT_XP_PENALTY } from '@/lib/progress/gamification';
import { Button } from '@/components/ui/Button';

interface HintsAccordionProps {
  hints: string[];
  revealedCount: number;
  alreadyCompleted: boolean;
  onRevealNext: () => void;
}

export function HintsAccordion({
  hints,
  revealedCount,
  alreadyCompleted,
  onRevealNext,
}: HintsAccordionProps) {
  const [expanded, setExpanded] = useState(true);

  if (hints.length === 0) return null;

  const remaining = hints.length - revealedCount;

  return (
    <div className="rounded-lg border border-[#252b38] bg-[#0c0e12] p-3.5">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between text-left cursor-pointer"
      >
        <span className="mono-font text-xs font-semibold text-amber-300">
          HINTS ({revealedCount}/{hints.length})
        </span>
        <span className="mono-font text-xs text-slate-400">{expanded ? '[-]' : '[+]'}</span>
      </button>

      {expanded && (
        <div className="mt-3 space-y-2.5">
          {hints.slice(0, revealedCount).map((hint, i) => (
            <div
              key={i}
              className="border-l-2 border-emerald-400 bg-[#14171f] rounded-r-md px-3 py-2 text-xs text-slate-200 leading-relaxed"
            >
              <span className="mono-font text-[10px] font-semibold text-emerald-400 mr-2">
                HINT {i + 1}:
              </span>
              {hint}
            </div>
          ))}

          {remaining > 0 ? (
            <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
              <Button variant="slate" size="sm" onClick={onRevealNext}>
                {alreadyCompleted
                  ? `Reveal Hint #${revealedCount + 1}`
                  : `Reveal Hint #${revealedCount + 1} (-${HINT_XP_PENALTY} XP)`}
              </Button>
              {!alreadyCompleted && (
                <span className="mono-font text-[11px] text-slate-400">
                  Challenge penalty applies once per hint
                </span>
              )}
            </div>
          ) : (
            <div className="mono-font text-[11px] text-slate-400">
              All hints revealed for this mission.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
