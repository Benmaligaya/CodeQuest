'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CourseWithExercises } from '@/lib/content/schema';
import { useProgress } from '@/context/ProgressContext';
import { getExerciseKey, isExerciseUnlocked } from '@/lib/progress/gamification';
import { Card } from '@/components/ui/Card';
import { AwardIcon, CheckIcon, LayersIcon, LockIcon, XpZapIcon } from '@/components/ui/Icons';
import { NodeStatus, SkillNode } from './SkillNode';

export function SkillTreeMap({ course }: { course: CourseWithExercises }) {
  const { progress, hydrated } = useProgress();
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});

  const titleById = new Map(course.exercises.map((e) => [e.id, e.title]));
  const completedCount = hydrated
    ? course.exercises.filter((e) =>
        Boolean(progress.completedExercises[getExerciseKey(course.id, e.id)])
      ).length
    : 0;
  const totalXp = course.exercises.reduce((sum, e) => sum + e.xp, 0);

  const toggleModule = (chapterId: string, currentlyOpen: boolean) => {
    setExpandedModules((prev) => ({
      ...prev,
      [chapterId]: !currentlyOpen,
    }));
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="bw-btn mono-font text-xs font-medium px-3.5 py-2 bg-[#14171f] text-slate-200 border-[#252b38] hover:border-slate-500"
        >
          ← ALL TRACKS
        </Link>
        <div className="mono-font text-xs text-slate-400">
          {completedCount} / {course.exercises.length} Missions Completed
        </div>
      </div>

      {/* Track Overview Header */}
      <Card elevated className="p-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span
              className="mono-font text-[11px] font-semibold px-2.5 py-1 rounded-md border bg-[#0c0e12] inline-block mb-3"
              style={{ borderColor: `${course.accentColor}66`, color: course.accentColor }}
            >
              {course.language === 'python'
                ? 'PYTHON CHRONICLE'
                : course.language === 'assessment'
                  ? 'ASSESSMENT PREP TRACK'
                  : 'WEB SANDBOX TRACK'}
            </span>
            <h1 className="display-font text-2xl sm:text-3xl font-extrabold text-slate-100 mb-2">
              {course.title}
            </h1>
            <p className="text-sm text-slate-300 max-w-xl leading-relaxed">{course.description}</p>
          </div>
          <div className="rounded-lg border border-[#252b38] bg-[#0c0e12] px-4 py-3 text-center shrink-0">
            <div className="mono-font text-[10px] text-slate-400 mb-1">TRACK REWARD</div>
            <div className="mono-font text-sm font-bold text-amber-300 flex items-center justify-center gap-1.5">
              <XpZapIcon className="w-4 h-4 text-amber-400" />
              {totalXp} XP
            </div>
          </div>
        </div>
      </Card>

      {/* Structured Chapter Roadmap + Horizontal Milestone Stepper */}
      <div className="space-y-6">
        {course.chapters.map((chapter) => {
          const chapterExercises = course.exercises.filter(
            (e) => e.chapterId === chapter.id
          );
          const chapterCompletedCount = hydrated
            ? chapterExercises.filter((e) =>
                Boolean(progress.completedExercises[getExerciseKey(course.id, e.id)])
              ).length
            : 0;
          const chapterCleared =
            hydrated &&
            chapterExercises.length > 0 &&
            chapterCompletedCount === chapterExercises.length;

          const isExpanded =
            expandedModules[chapter.id] !== undefined
              ? expandedModules[chapter.id]
              : !chapterCleared;

          return (
            <section key={chapter.id} className="bw-card p-5 sm:p-6">
              <div
                className={`flex flex-wrap items-center justify-between gap-3 ${
                  isExpanded ? 'border-b border-[#252b38] pb-4 mb-5' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`mono-font text-xs font-semibold px-2.5 py-1 rounded-md border ${
                      chapterCleared
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    }`}
                  >
                    MODULE {String(chapter.number).padStart(2, '0')}
                  </div>
                  <div>
                    <h2 className="display-font text-lg font-bold text-slate-100">
                      {chapter.title}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">{chapter.subtitle}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {chapterCleared ? (
                    <span className="mono-font text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
                      {chapterCompletedCount}/{chapterExercises.length} Cleared
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5 mono-font text-xs text-slate-400">
                      <LayersIcon className="w-4 h-4 text-teal-400" />
                      <span>
                        {chapterCompletedCount}/{chapterExercises.length} Missions
                      </span>
                    </div>
                  )}

                  {chapterCleared && (
                    <button
                      type="button"
                      onClick={() => toggleModule(chapter.id, isExpanded)}
                      className="mono-font text-xs text-slate-300 hover:text-white border border-[#252b38] bg-[#0c0e12] px-2.5 py-1 rounded-md cursor-pointer"
                    >
                      {isExpanded
                        ? 'Hide'
                        : `Show ${chapterExercises.length} cleared missions`}
                    </button>
                  )}
                </div>
              </div>

              {isExpanded && (
                <>
                  {/* Horizontal Milestone Track */}
                  <div className="mb-6 overflow-x-auto pb-2">
                    <div className="flex items-center min-w-max gap-1.5">
                      {chapterExercises.map((exercise, idx) => {
                        const key = getExerciseKey(course.id, exercise.id);
                        const entry = hydrated ? progress.completedExercises[key] : undefined;
                        const unlocked = hydrated
                          ? isExerciseUnlocked(exercise, progress.completedExercises)
                          : exercise.prerequisites.length === 0;
                        const status: NodeStatus = entry
                          ? 'completed'
                          : unlocked
                            ? 'unlocked'
                            : 'locked';

                        const badge = (
                          <div
                            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs mono-font transition-colors ${
                              status === 'completed'
                                ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-300'
                                : status === 'unlocked'
                                  ? 'bg-amber-950/40 border-amber-400/60 text-amber-300'
                                  : 'bg-[#0c0e12] border-[#252b38] text-slate-500'
                            }`}
                          >
                            {status === 'completed' ? (
                              <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                            ) : status === 'locked' ? (
                              <LockIcon className="w-3.5 h-3.5 text-slate-500" />
                            ) : (
                              <span className="h-2 w-2 rounded-full bg-amber-400" />
                            )}
                            <span>{String(exercise.order).padStart(2, '0')}</span>
                          </div>
                        );

                        return (
                          <React.Fragment key={exercise.id}>
                            {status === 'locked' ? (
                              badge
                            ) : (
                              <Link href={`/courses/${course.id}/${exercise.id}`}>{badge}</Link>
                            )}
                            {idx < chapterExercises.length - 1 && (
                              <div
                                className={`h-0.5 w-8 ${
                                  status === 'completed' ? 'bg-emerald-500/60' : 'bg-[#252b38]'
                                }`}
                              />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2-Column Mission Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {chapterExercises.map((exercise) => {
                      const key = getExerciseKey(course.id, exercise.id);
                      const entry = hydrated ? progress.completedExercises[key] : undefined;
                      const unlocked = hydrated
                        ? isExerciseUnlocked(exercise, progress.completedExercises)
                        : exercise.prerequisites.length === 0;

                      const status: NodeStatus = entry
                        ? 'completed'
                        : unlocked
                          ? 'unlocked'
                          : 'locked';

                      const prereqTitles = exercise.prerequisites.map(
                        (pid) => titleById.get(pid) ?? pid
                      );
                      const quizEntry = hydrated ? progress.quizScores[key] : undefined;
                      const quizScoreText = quizEntry
                        ? `${quizEntry.bestScore}/${quizEntry.total}`
                        : undefined;

                      return (
                        <SkillNode
                          key={exercise.id}
                          exercise={exercise}
                          status={status}
                          xpEarned={entry?.xpEarned}
                          quizScoreText={quizScoreText}
                          prereqTitles={prereqTitles}
                        />
                      );
                    })}
                  </div>

                  {/* Chapter Completion Footer */}
                  <div className="mt-6 flex items-center justify-center gap-2 rounded-lg border border-[#252b38] bg-[#0c0e12] px-4 py-2.5 text-xs text-slate-400">
                    <AwardIcon className="w-4 h-4 text-amber-400" />
                    <span className="mono-font text-xs">
                      {chapterCleared
                        ? 'MODULE COMPLETE'
                        : 'CLEAR MODULE MISSIONS TO ADVANCE'}
                    </span>
                  </div>
                </>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
