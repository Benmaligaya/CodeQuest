'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Exercise } from '@/lib/content/schema';
import { CheckOutcome } from '@/lib/grader/evaluate';
import { CheckPixelIcon } from '@/components/ui/PixelIcons';
import { HintsAccordion } from './HintsAccordion';

interface LessonPaneProps {
  exercise: Exercise;
  checkOutcomes: CheckOutcome[] | null;
  revealedHintsCount: number;
  alreadyCompleted: boolean;
  onRevealNextHint: () => void;
}

export function LessonPane({
  exercise,
  checkOutcomes,
  revealedHintsCount,
  alreadyCompleted,
  onRevealNextHint,
}: LessonPaneProps) {
  const outcomeById = new Map(checkOutcomes?.map((o) => [o.id, o]) ?? []);

  return (
    <div className="h-full overflow-y-auto p-5 space-y-5 bg-[#10172b]">
      {/* Markdown Content */}
      <div className="lesson-markdown">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{exercise.content}</ReactMarkdown>
      </div>

      {/* Expected Output Preview */}
      {exercise.expectedOutput && (
        <div className="border-2 border-[#2e3f6e] bg-[#090e1c] p-3">
          <div className="pixel-font text-[9px] text-[#34d399] mb-1.5">
            EXPECTED OUTPUT
          </div>
          <pre className="mono-font text-xs text-[#e2e8f0] whitespace-pre-wrap">
            {exercise.expectedOutput.trim()}
          </pre>
        </div>
      )}

      {/* Quest Checklist */}
      <div className="border-2 border-[#2e3f6e] bg-[#0b1020] p-3">
        <div className="pixel-font text-[10px] text-[#38bdf8] mb-2.5">
          QUEST CHECKLIST
        </div>
        <ul className="space-y-2">
          {exercise.checks.map((check) => {
            const outcome = outcomeById.get(check.id);
            const passed = outcome?.passed;
            const failed = outcome && !outcome.passed;

            return (
              <li
                key={check.id}
                className={`border px-3 py-2 text-xs ${
                  passed
                    ? 'border-[#34d399] bg-[#052e16]/50 text-[#a7f3d0]'
                    : failed
                      ? 'border-[#fb7185] bg-[#4c0519]/40 text-[#fecdd3]'
                      : 'border-[#253359] bg-[#131b31] text-[#cbd5f5]'
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0 mono-font font-bold">
                    {passed ? (
                      <CheckPixelIcon className="w-3.5 h-3.5" />
                    ) : failed ? (
                      <span className="text-[#fb7185]">[✗]</span>
                    ) : (
                      <span className="text-[#64748b]">[ ]</span>
                    )}
                  </span>
                  <div className="flex-1">
                    <div>{check.label}</div>
                    {failed && outcome.message && (
                      <div className="mt-1 mono-font text-[11px] text-[#fda4af]">
                        {outcome.message}
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Hints Accordion */}
      <HintsAccordion
        hints={exercise.hints}
        revealedCount={revealedHintsCount}
        alreadyCompleted={alreadyCompleted}
        onRevealNext={onRevealNextHint}
      />
    </div>
  );
}
