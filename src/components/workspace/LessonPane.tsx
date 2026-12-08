'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Exercise } from '@/lib/content/schema';
import { CheckOutcome } from '@/lib/grader/evaluate';
import { CheckIcon } from '@/components/ui/Icons';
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
    <div className="h-full overflow-y-auto p-5 space-y-5 bg-[#101319]">
      {/* Markdown Content */}
      <div className="lesson-markdown">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{exercise.content}</ReactMarkdown>
      </div>

      {/* Expected Output Preview */}
      {exercise.expectedOutput && (
        <div className="rounded-lg border border-[#252b38] bg-[#090b0f] p-3.5">
          <div className="mono-font text-[10px] font-semibold text-emerald-400 mb-1.5">
            EXPECTED OUTPUT
          </div>
          <pre className="mono-font text-xs text-slate-200 whitespace-pre-wrap">
            {exercise.expectedOutput.trim()}
          </pre>
        </div>
      )}

      {/* Mission Checklist */}
      <div className="rounded-lg border border-[#252b38] bg-[#0c0e12] p-3.5">
        <div className="mono-font text-xs font-semibold text-teal-400 mb-2.5">
          MISSION CHECKLIST
        </div>
        <ul className="space-y-2">
          {exercise.checks.map((check) => {
            const outcome = outcomeById.get(check.id);
            const passed = outcome?.passed;
            const failed = outcome && !outcome.passed;

            return (
              <li
                key={check.id}
                className={`rounded-md border px-3 py-2 text-xs ${
                  passed
                    ? 'border-emerald-500/45 bg-emerald-950/35 text-emerald-200'
                    : failed
                      ? 'border-rose-500/45 bg-rose-950/35 text-rose-200'
                      : 'border-[#252b38] bg-[#14171f] text-slate-300'
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0 mono-font font-bold">
                    {passed ? (
                      <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                    ) : failed ? (
                      <span className="text-rose-400">[✗]</span>
                    ) : (
                      <span className="text-slate-500">[ ]</span>
                    )}
                  </span>
                  <div className="flex-1">
                    <div>{check.label}</div>
                    {failed && outcome.message && (
                      <div className="mt-1 mono-font text-[11px] text-rose-300">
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
