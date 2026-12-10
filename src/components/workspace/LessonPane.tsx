'use client';

import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Exercise } from '@/lib/content/schema';
import { CheckOutcome } from '@/lib/grader/evaluate';
import { Button } from '@/components/ui/Button';

interface LessonPaneProps {
  exercise: Exercise;
  alreadyCompleted: boolean;
  firstFailure: CheckOutcome | null;
  onStartCoding?: () => void;
}

export function LessonPane({
  exercise,
  alreadyCompleted,
  firstFailure,
  onStartCoding,
}: LessonPaneProps) {
  const steps = exercise.steps.length > 0 ? exercise.steps : [exercise.content];
  const [visibleSteps, setVisibleSteps] = useState(() =>
    alreadyCompleted ? steps.length : 1
  );

  useEffect(() => {
    setVisibleSteps(alreadyCompleted ? steps.length : 1);
  }, [exercise.id, alreadyCompleted, steps.length]);

  const allRevealed = visibleSteps >= steps.length;
  const shownSteps = steps.slice(0, visibleSteps);

  const instructionText =
    exercise.instructions ??
    exercise.checks.map((c) => c.label).join('. ');

  return (
    <div className="h-full overflow-y-auto bg-[#101319] p-6 sm:p-8 flex flex-col justify-between gap-8">
      {/* Section 1: Progressive Concept Explanation */}
      <div className="space-y-6">
        <div className="flex items-center justify-between text-xs mono-font text-slate-400">
          <span>
            Step {Math.min(visibleSteps, steps.length)} of {steps.length}
          </span>
          {!allRevealed && (
            <button
              type="button"
              onClick={() => setVisibleSteps(steps.length)}
              className="text-slate-400 hover:text-slate-200 underline underline-offset-4 cursor-pointer"
            >
              Show all
            </button>
          )}
        </div>

        <div className="space-y-5">
          {shownSteps.map((stepMarkdown, idx) => (
            <div
              key={idx}
              className={
                idx > 0
                  ? 'border-t border-[#252b38]/80 pt-5'
                  : undefined
              }
            >
              <div className="lesson-markdown">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {stepMarkdown}
                </ReactMarkdown>
              </div>
            </div>
          ))}
        </div>

        {!allRevealed && (
          <div className="pt-1">
            <Button
              variant="emerald"
              size="md"
              onClick={() => setVisibleSteps((n) => Math.min(steps.length, n + 1))}
            >
              Continue →
            </Button>
          </div>
        )}
      </div>

      {/* Section 2: Clean Single-Sentence Instructions Callout */}
      {allRevealed && (
        <div className="space-y-3">
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/25 px-5 py-4">
            <div className="mono-font text-[11px] font-semibold uppercase tracking-wider text-emerald-400 mb-1.5">
              Instructions
            </div>
            <p className="text-[15px] leading-relaxed text-slate-100">
              {instructionText}
            </p>
          </div>

          {firstFailure && (
            <p className="mono-font text-xs text-rose-300 px-1">
              ✗ {firstFailure.label}
              {firstFailure.message ? ` — ${firstFailure.message}` : ''}
            </p>
          )}

          {onStartCoding && (
            <div className="lg:hidden pt-1">
              <Button variant="emerald" size="md" className="w-full" onClick={onStartCoding}>
                Write Code →
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
