'use client';

import React from 'react';
import Link from 'next/link';
import { useProgress } from '@/context/ProgressContext';
import { getExerciseKey, isExerciseUnlocked } from '@/lib/progress/gamification';
import { Card } from '@/components/ui/Card';
import { CompassIcon, PlayIcon, XpZapIcon } from '@/components/ui/Icons';

const SPRITE_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/sprites/code-mage.png`;

export function CourseHubClient() {
  const { courses, progress, hydrated } = useProgress();
  const heroName = hydrated ? progress.heroName : 'Adventurer';

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      {/* Hero Banner */}
      <Card elevated className="p-6 sm:p-8 mb-10 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-5 max-w-2xl">
            <div className="hidden sm:block shrink-0 rounded-xl border border-emerald-500/40 bg-[#0c0e12] p-1.5">
              <img
                src={SPRITE_SRC}
                alt="Sage Byte"
                width={72}
                height={72}
                className="pixelated h-[72px] w-[72px] rounded-lg object-contain"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-2 rounded-md border border-emerald-500/35 bg-[#0c0e12] px-3 py-1 mb-3">
                <CompassIcon className="w-3.5 h-3.5 text-emerald-400" />
                <span className="mono-font text-[11px] font-semibold text-emerald-300">
                  WELCOME, {heroName.toUpperCase()}
                </span>
              </div>
              <h1 className="display-font text-2xl sm:text-3xl font-extrabold text-slate-100 leading-tight mb-2.5">
                Build real code in your browser.
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Select a track below to practice Python 3 via Pyodide or build live HTML/CSS/JS
                interfaces inside an isolated studio sandbox.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[#252b38] bg-[#0c0e12] p-4 shrink-0 min-w-[215px]">
            <div className="mono-font text-[10px] font-semibold text-slate-400 mb-1.5">
              WORKSPACE STATUS
            </div>
            <div className="mono-font text-xs font-semibold text-emerald-400">
              ● LOCAL SYNC ACTIVE
            </div>
            <div className="mono-font text-xs text-slate-400 mt-1">
              {hydrated ? Object.keys(progress.completedExercises).length : 0} missions cleared
            </div>
          </div>
        </div>
      </Card>

      {/* Tracks Grid */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="display-font text-base font-bold text-slate-100">ACTIVE TRACKS</h2>
        <span className="mono-font text-xs text-slate-400">
          {courses.length} chronicles available
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {courses.map((course) => {
          const completedCount = hydrated
            ? course.exercises.filter((ex) =>
                Boolean(progress.completedExercises[getExerciseKey(course.id, ex.id)])
              ).length
            : 0;
          const totalCount = course.exercises.length;
          const totalXp = course.exercises.reduce((sum, ex) => sum + ex.xp, 0);
          const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

          const nextMission = hydrated
            ? course.exercises.find(
                (ex) =>
                  !progress.completedExercises[getExerciseKey(course.id, ex.id)] &&
                  isExerciseUnlocked(ex, progress.completedExercises)
              ) ?? course.exercises[0]
            : course.exercises[0];

          return (
            <Card key={course.id} className="p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span
                    className="mono-font text-[11px] font-semibold px-2.5 py-1 rounded-md border bg-[#0c0e12]"
                    style={{
                      borderColor: `${course.accentColor}66`,
                      color: course.accentColor,
                    }}
                  >
                    {course.language === 'python'
                      ? 'PYTHON 3 // PYODIDE'
                      : course.language === 'assessment'
                        ? 'PYTHON / JAVA / JS / SQL'
                        : 'HTML / CSS / JS'}
                  </span>
                  <span className="mono-font text-xs font-semibold text-amber-300 flex items-center gap-1">
                    <XpZapIcon className="w-3.5 h-3.5 text-amber-400" />
                    {totalXp} XP
                  </span>
                </div>

                <h3 className="display-font text-lg font-bold text-slate-100 mb-1.5 leading-snug">
                  {course.title}
                </h3>
                <p className="text-xs text-emerald-400 font-medium mb-2">{course.subtitle}</p>
                <p className="text-sm text-slate-400 leading-relaxed">{course.description}</p>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="mono-font text-slate-400">
                    Progress: {completedCount}/{totalCount} missions
                  </span>
                  <span className="mono-font text-xs font-semibold text-emerald-400">{pct}%</span>
                </div>
                <div className="h-2 w-full rounded-full border border-[#252b38] bg-[#090b0f] overflow-hidden mb-4">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/courses/${course.id}`}
                    className="bw-btn mono-font text-xs font-semibold px-4 py-2 bg-emerald-500 text-slate-950 border-emerald-400 inline-flex items-center gap-2"
                  >
                    <PlayIcon className="w-3.5 h-3.5" />
                    {completedCount > 0 ? 'View Roadmap' : 'Open Track'}
                  </Link>

                  {nextMission && (
                    <Link
                      href={`/courses/${course.id}/${nextMission.id}`}
                      className="bw-btn mono-font text-xs font-medium px-3.5 py-2 bg-[#1b202b] text-slate-200 border-[#343d50] hover:border-slate-500"
                    >
                      {completedCount === totalCount && totalCount > 0
                        ? 'Replay'
                        : 'Resume Mission →'}
                    </Link>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
