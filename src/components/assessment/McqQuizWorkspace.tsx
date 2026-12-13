'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AssessmentPayload,
  CourseWithExercises,
  Exercise,
} from '@/lib/content/schema';
import { useProgress } from '@/context/ProgressContext';
import { getExerciseKey } from '@/lib/progress/gamification';
import {
  playErrorBuzz,
  playLevelUpFanfare,
  playSuccessChime,
} from '@/lib/audio/chiptune';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CheckIcon, XpZapIcon } from '@/components/ui/Icons';
import { LevelUpModal } from '@/components/modals/LevelUpModal';

type McqPayload = Extract<AssessmentPayload, { kind: 'mcq' }>;

interface McqQuizWorkspaceProps {
  course: CourseWithExercises;
  exercise: Exercise;
  payload: McqPayload;
  nextExercise: Exercise | null;
}

export function McqQuizWorkspace({
  course,
  exercise,
  payload,
  nextExercise,
}: McqQuizWorkspaceProps) {
  const {
    progress,
    hydrated,
    completeExercise,
    recordQuizScore,
  } = useProgress();

  const exerciseKey = getExerciseKey(course.id, exercise.id);
  const completedEntry = hydrated ? progress.completedExercises[exerciseKey] : undefined;
  const savedBest = hydrated ? progress.quizScores[exerciseKey] : undefined;
  const soundEnabled = progress.settings.soundEnabled;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);
  const [modalState, setModalState] = useState<{
    open: boolean;
    xpAwarded: number;
    alreadyCompleted: boolean;
    leveledUp: boolean;
    newLevel: number;
    newlyUnlockedBadges: string[];
  } | null>(null);

  const questions = payload.questions;
  const q = questions[currentIndex];
  const selected = answers[q.id];
  const answeredCount = Object.keys(answers).length;
  const score = questions.reduce(
    (acc, item) => (answers[item.id] === item.correctIndex ? acc + 1 : acc),
    0
  );

  const handleSelectOption = (optionIdx: number) => {
    if (answers[q.id] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [q.id]: optionIdx }));
    if (optionIdx === q.correctIndex) {
      playSuccessChime(soundEnabled);
    } else {
      playErrorBuzz(soundEnabled);
    }
  };

  const handleFinishQuiz = () => {
    recordQuizScore(exerciseKey, score, questions.length);
    setFinished(true);
    if (score >= payload.passThreshold) {
      const completion = completeExercise(exercise);
      if (completion.leveledUp) {
        playLevelUpFanfare(soundEnabled);
      } else {
        playSuccessChime(soundEnabled);
      }
      setModalState({
        open: true,
        xpAwarded: completion.xpAwarded,
        alreadyCompleted: completion.alreadyCompleted,
        leveledUp: completion.leveledUp,
        newLevel: completion.newLevel,
        newlyUnlockedBadges: completion.newlyUnlockedBadges,
      });
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentIndex(0);
    setFinished(false);
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/courses/${course.id}`}
          className="bw-btn mono-font text-xs font-medium px-3.5 py-2 bg-[#14171f] text-slate-200 border-[#252b38] hover:border-slate-500"
        >
          ← ROADMAP
        </Link>
        <div className="flex items-center gap-3 mono-font text-xs">
          {savedBest && (
            <span className="text-emerald-300">
              Best: {savedBest.bestScore}/{savedBest.total}
            </span>
          )}
          <span className="text-amber-300 flex items-center gap-1 font-semibold">
            <XpZapIcon className="w-3.5 h-3.5 text-amber-400" />
            {completedEntry ? `${completedEntry.xpEarned} XP CLEARED` : `${exercise.xp} XP`}
          </span>
        </div>
      </div>

      {/* Question Progress Dots */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="display-font text-xl font-bold text-slate-100">{exercise.title}</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Pass threshold: {payload.passThreshold}/{questions.length} correct
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {questions.map((item, idx) => {
            const ans = answers[item.id];
            const isCurrent = !finished && idx === currentIndex;
            const style =
              ans === undefined
                ? isCurrent
                  ? 'border-amber-400 text-amber-300 bg-[#1b202b]'
                  : 'border-[#252b38] text-slate-500 bg-[#0c0e12]'
                : ans === item.correctIndex
                  ? 'border-emerald-500/60 text-emerald-300 bg-emerald-950/40'
                  : 'border-rose-500/60 text-rose-300 bg-rose-950/40';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFinished(false);
                  setCurrentIndex(idx);
                }}
                className={`h-7 w-7 rounded-md border mono-font text-xs font-semibold cursor-pointer ${style}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {!finished ? (
        <Card elevated className="p-6 space-y-5">
          <div className="flex items-center justify-between text-xs mono-font">
            <span className="px-2.5 py-0.5 rounded-full border border-teal-500/40 bg-teal-950/40 text-teal-300">
              {q.category}
            </span>
            <span className="text-slate-400">
              Question {currentIndex + 1} of {questions.length}
            </span>
          </div>

          <p className="text-base font-medium text-slate-100 leading-relaxed">{q.prompt}</p>

          {q.codeSnippet && (
            <pre className="rounded-lg border border-[#252b38] bg-[#090b0f] p-4 mono-font text-xs text-slate-200 overflow-x-auto">
              {q.codeSnippet.code}
            </pre>
          )}

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const isSelected = selected === idx;
              const isCorrect = idx === q.correctIndex;
              const revealed = selected !== undefined;

              let classes =
                'border-[#252b38] bg-[#0c0e12] text-slate-200 hover:border-slate-500';
              if (revealed) {
                if (isCorrect) {
                  classes = 'border-emerald-500/60 bg-emerald-950/35 text-emerald-200';
                } else if (isSelected) {
                  classes = 'border-rose-500/60 bg-rose-950/35 text-rose-200';
                } else {
                  classes = 'border-[#252b38] bg-[#0c0e12] text-slate-500';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left rounded-lg border px-4 py-3 text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${classes}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="mono-font text-xs font-bold text-slate-400">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span>{opt}</span>
                  </span>
                  {revealed && isCorrect && (
                    <CheckIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selected !== undefined && (
            <div
              className={`rounded-lg border p-4 text-sm leading-relaxed ${
                selected === q.correctIndex
                  ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-100'
                  : 'border-amber-500/40 bg-amber-950/25 text-amber-100'
              }`}
            >
              <div className="mono-font text-[11px] font-semibold mb-1">
                {selected === q.correctIndex ? 'CORRECT' : 'EXPLANATION'}
              </div>
              <p>{q.explanation}</p>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-[#252b38]">
            <Button
              variant="slate"
              size="sm"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              ← Previous
            </Button>

            {currentIndex < questions.length - 1 ? (
              <Button
                variant="emerald"
                size="sm"
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
              >
                Next Question →
              </Button>
            ) : (
              <Button
                variant="amber"
                size="sm"
                disabled={answeredCount < questions.length}
                onClick={handleFinishQuiz}
              >
                {answeredCount < questions.length
                  ? `Answer all (${answeredCount}/${questions.length})`
                  : 'Finish Quiz'}
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <Card elevated className="p-7 text-center space-y-5">
          <h2 className="display-font text-2xl font-extrabold text-slate-100">
            Score: {score} / {questions.length}
          </h2>
          <p className="text-sm text-slate-300">
            {score >= payload.passThreshold
              ? 'Great job! You passed the fundamentals check and locked in your XP.'
              : `Score ${payload.passThreshold}/${questions.length} or higher to pass this drill. Review explanations and retry!`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="slate" size="sm" onClick={handleRetry}>
              Retry Quiz
            </Button>
            {nextExercise ? (
              <Link
                href={`/courses/${course.id}/${nextExercise.id}`}
                className="bw-btn mono-font text-xs font-semibold px-4 py-2 bg-emerald-500 text-slate-950 border-emerald-400"
              >
                Next Module →
              </Link>
            ) : (
              <Link
                href={`/courses/${course.id}`}
                className="bw-btn mono-font text-xs font-semibold px-4 py-2 bg-emerald-500 text-slate-950 border-emerald-400"
              >
                Back to Roadmap →
              </Link>
            )}
          </div>
        </Card>
      )}

      {modalState && (
        <LevelUpModal
          open={modalState.open}
          questTitle={exercise.title}
          xpAwarded={modalState.xpAwarded}
          alreadyCompleted={modalState.alreadyCompleted}
          leveledUp={modalState.leveledUp}
          newLevel={modalState.newLevel}
          newlyUnlockedBadges={modalState.newlyUnlockedBadges}
          courseId={course.id}
          nextExercise={
            nextExercise ? { id: nextExercise.id, title: nextExercise.title } : null
          }
          onClose={() => setModalState(null)}
        />
      )}
    </div>
  );
}
