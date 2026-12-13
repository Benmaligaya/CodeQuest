'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  AssessmentPayload,
  CourseWithExercises,
  Exercise,
} from '@/lib/content/schema';
import { useProgress } from '@/context/ProgressContext';
import { AssessmentLanguage } from '@/lib/progress/schema';
import { getExerciseKey } from '@/lib/progress/gamification';
import { playLevelUpFanfare, playSuccessChime } from '@/lib/audio/chiptune';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CheckIcon, XpZapIcon } from '@/components/ui/Icons';
import { LevelUpModal } from '@/components/modals/LevelUpModal';

type CheatSheetPayload = Extract<AssessmentPayload, { kind: 'cheatsheet' }>;

interface CheatSheetWorkspaceProps {
  course: CourseWithExercises;
  exercise: Exercise;
  payload: CheatSheetPayload;
  nextExercise: Exercise | null;
}

export function CheatSheetWorkspace({
  course,
  exercise,
  payload,
  nextExercise,
}: CheatSheetWorkspaceProps) {
  const {
    progress,
    hydrated,
    completeExercise,
    toggleChecklistItem,
    setPreferredAssessmentLang,
  } = useProgress();

  const exerciseKey = getExerciseKey(course.id, exercise.id);
  const completedEntry = hydrated ? progress.completedExercises[exerciseKey] : undefined;
  const checkedIds = new Set(
    hydrated ? (progress.checklistState[exerciseKey] ?? []) : []
  );
  const activeMobileLang: AssessmentLanguage = hydrated
    ? progress.preferredAssessmentLang
    : 'python';
  const soundEnabled = progress.settings.soundEnabled;

  const [modalState, setModalState] = useState<{
    open: boolean;
    xpAwarded: number;
    alreadyCompleted: boolean;
    leveledUp: boolean;
    newLevel: number;
    newlyUnlockedBadges: string[];
  } | null>(null);

  const handleMarkComplete = () => {
    const res = completeExercise(exercise);
    if (res.leveledUp) playLevelUpFanfare(soundEnabled);
    else playSuccessChime(soundEnabled);
    setModalState({
      open: true,
      xpAwarded: res.xpAwarded,
      alreadyCompleted: res.alreadyCompleted,
      leveledUp: res.leveledUp,
      newLevel: res.newLevel,
      newlyUnlockedBadges: res.newlyUnlockedBadges,
    });
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/courses/${course.id}`}
          className="bw-btn mono-font text-xs font-medium px-3.5 py-2 bg-[#14171f] text-slate-200 border-[#252b38] hover:border-slate-500"
        >
          ← ROADMAP
        </Link>
        <div className="flex items-center gap-3">
          <span className="mono-font text-xs font-semibold text-amber-300 flex items-center gap-1">
            <XpZapIcon className="w-3.5 h-3.5 text-amber-400" />
            {completedEntry ? `${completedEntry.xpEarned} XP CLEARED` : `${exercise.xp} XP`}
          </span>
          <Button variant="emerald" size="sm" onClick={handleMarkComplete}>
            <CheckIcon className="w-3.5 h-3.5" />
            {completedEntry ? 'Completed' : 'Mark Complete'}
          </Button>
        </div>
      </div>

      {/* Intro */}
      <Card elevated className="p-6 space-y-4">
        <h1 className="display-font text-2xl sm:text-3xl font-extrabold text-slate-100">
          {exercise.title}
        </h1>
        <div className="space-y-3">
          {exercise.steps.map((stepMd, idx) => (
            <div key={idx} className="lesson-markdown">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{stepMd}</ReactMarkdown>
            </div>
          ))}
        </div>
      </Card>

      {/* Sections */}
      {payload.sections.map((section) => (
        <section key={section.id} className="space-y-4">
          <div>
            <h2 className="display-font text-lg font-bold text-slate-100">
              {section.title}
            </h2>
            {section.description && (
              <p className="text-sm text-slate-400 mt-1">{section.description}</p>
            )}
          </div>

          {section.type === 'lang_compare' && section.cards && (
            <div className="space-y-4">
              {/* Mobile Language Selector */}
              <div className="md:hidden flex items-center gap-1.5">
                {(['python', 'java', 'javascript'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setPreferredAssessmentLang(l)}
                    className={`mono-font text-xs px-3 py-1.5 rounded-md border cursor-pointer ${
                      activeMobileLang === l
                        ? 'border-emerald-500/50 bg-[#090b0f] text-emerald-300 font-semibold'
                        : 'border-[#252b38] bg-[#14171f] text-slate-400'
                    }`}
                  >
                    {l === 'python' ? 'Python 3' : l === 'java' ? 'Java' : 'JavaScript'}
                  </button>
                ))}
              </div>

              {section.cards.map((card, i) => (
                <Card key={i} className="p-5 space-y-3">
                  <h3 className="mono-font text-xs font-bold text-emerald-300">
                    {card.title}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {(
                      [
                        { id: 'python', label: 'Python 3', code: card.python },
                        { id: 'java', label: 'Java', code: card.java },
                        { id: 'javascript', label: 'JavaScript', code: card.javascript },
                      ] as const
                    ).map((col) => (
                      <div
                        key={col.id}
                        className={`${
                          activeMobileLang === col.id ? 'block' : 'hidden'
                        } md:block rounded-lg border border-[#252b38] bg-[#090b0f] overflow-hidden`}
                      >
                        <div className="border-b border-[#252b38] bg-[#14171f] px-3 py-1 mono-font text-[10px] font-semibold text-amber-300">
                          {col.label}
                        </div>
                        <pre className="p-3 mono-font text-xs text-slate-200 overflow-x-auto whitespace-pre">
                          {col.code}
                        </pre>
                      </div>
                    ))}
                  </div>
                  {card.note && (
                    <p className="text-xs text-slate-400 leading-relaxed">{card.note}</p>
                  )}
                </Card>
              ))}
            </div>
          )}

          {section.type === 'table' && section.rows && section.headers && (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#252b38] bg-[#0c0e12] mono-font text-xs text-emerald-300">
                      <th className="px-4 py-3">{section.headers[0]}</th>
                      <th className="px-4 py-3">{section.headers[1]}</th>
                      <th className="px-4 py-3">{section.headers[2]}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {section.rows.map((row, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-[#252b38]/60 text-slate-200 last:border-b-0"
                      >
                        <td className="px-4 py-3 mono-font font-semibold text-amber-300">
                          {row.col1}
                        </td>
                        <td className="px-4 py-3">{row.col2}</td>
                        <td className="px-4 py-3 text-slate-400">{row.col3}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {section.type === 'checklist' && section.items && (
            <Card className="p-5 space-y-2.5">
              {section.items.map((item) => {
                const checked = checkedIds.has(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                      checked
                        ? 'border-emerald-500/45 bg-emerald-950/25'
                        : 'border-[#252b38] bg-[#0c0e12] hover:border-slate-500'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleChecklistItem(exerciseKey, item.id)}
                      className="mt-0.5 h-4 w-4 accent-emerald-500 cursor-pointer"
                    />
                    <div>
                      <div className="text-sm font-semibold text-slate-100">{item.text}</div>
                      {item.detail && (
                        <div className="text-xs text-slate-400 mt-0.5">{item.detail}</div>
                      )}
                    </div>
                  </label>
                );
              })}
            </Card>
          )}
        </section>
      ))}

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
