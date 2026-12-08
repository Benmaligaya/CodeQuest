'use client';

import React, { useState } from 'react';
import { HINT_XP_PENALTY } from '@/lib/progress/gamification';
import { PixelButton } from '@/components/ui/PixelButton';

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
    <div className="border-2 border-[#2e3f6e] bg-[#0b1020] p-3">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between text-left cursor-pointer"
      >
        <span className="pixel-font text-[10px] text-[#facc15]">
          SCROLLS OF WISDOM ({revealedCount}/{hints.length})
        </span>
        <span className="mono-font text-xs text-[#9fb0d9]">{expanded ? '[-]' : '[+]'}</span>
      </button>

      {expanded && (
        <div className="mt-3 space-y-2.5">
          {hints.slice(0, revealedCount).map((hint, i) => (
            <div
              key={i}
              className="border-l-2 border-[#38bdf8] bg-[#131b31] px-3 py-2 text-xs text-[#dce4ff] leading-relaxed"
            >
              <span className="pixel-font text-[9px] text-[#38bdf8] mr-2">
                HINT {i + 1}:
              </span>
              {hint}
            </div>
          ))}

          {remaining > 0 ? (
            <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
              <PixelButton variant="slate" size="sm" onClick={onRevealNext}>
                {alreadyCompleted
                  ? `Reveal Hint #${revealedCount + 1}`
                  : `Reveal Hint #${revealedCount + 1} (-${HINT_XP_PENALTY} XP)`}
              </PixelButton>
              {!alreadyCompleted && (
                <span className="mono-font text-[11px] text-[#9fb0d9]">
                  RPG Challenge penalty applies once per hint
                </span>
              )}
            </div>
          ) : (
            <div className="mono-font text-[11px] text-[#9fb0d9]">
              All hints revealed for this quest.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
