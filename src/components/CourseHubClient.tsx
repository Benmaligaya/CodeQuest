'use client';

import React from 'react';
import Link from 'next/link';
import { useProgress } from '@/context/ProgressContext';
import { getExerciseKey, isExerciseUnlocked } from '@/lib/progress/gamification';
import { PixelCard } from '@/components/ui/PixelCard';
import { CoinStarIcon, PlayPixelIcon, SwordIcon } from '@/components/ui/PixelIcons';

const SPRITE_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/sprites/code-mage.png`;

export function CourseHubClient() {
  const { courses, progress, hydrated } = useProgress();
  const heroName = hydrated ? progress.heroName : 'Adventurer';

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      {/* Hero Banner */}
      <PixelCard elevated className="p-6 sm:p-8 mb-10 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-5 max-w-2xl">
            <div className="hidden sm:block shrink-0 border-2 border-[#38bdf8] bg-[#0b1020] p-1.5 shadow-[3px_3px_0_#050814]">
              <img
                src={SPRITE_SRC}
                alt="Sage Byte"
                width={72}
                height={72}
                className="pixelated h-[72px] w-[72px] object-contain"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-2 border-2 border-[#38bdf8] bg-[#0b1020] px-3 py-1 mb-3">
                <SwordIcon className="w-4 h-4" />
                <span className="pixel-font text-[10px] text-[#38bdf8]">
                  WELCOME, {heroName.toUpperCase()}!
                </span>
              </div>
              <h1 className="pixel-font text-lg sm:text-2xl text-[#facc15] leading-relaxed mb-3">
                LEVEL UP YOUR CODE.
              </h1>
              <p className="text-sm sm:text-base text-[#cbd5f5] leading-relaxed">
                Choose a realm below, conquer sequential coding quests right in your browser with
                Python 3 (Pyodide) or live HTML/CSS/JS sandboxes, and earn XP, badges, and daily streaks.
              </p>
            </div>
          </div>
          <div className="border-2 border-[#2e3f6e] bg-[#0b1020] p-4 shrink-0 min-w-[210px]">
            <div className="pixel-font text-[10px] text-[#9fb0d9] mb-2">SAVE STATUS</div>
            <div className="mono-font text-xs text-[#34d399]">
              ● LOCALSTORAGE ACTIVE
            </div>
            <div className="mono-font text-xs text-[#9fb0d9] mt-1">
              {hydrated ? Object.keys(progress.completedExercises).length : 0} quests cleared
            </div>
          </div>
        </div>
      </PixelCard>

      {/* Course Grid */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="pixel-font text-xs text-[#eef2ff]">AVAILABLE WORLDS</h2>
        <span className="mono-font text-xs text-[#9fb0d9]">
          {courses.length} worlds ready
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

          const nextQuest = hydrated
            ? course.exercises.find(
                (ex) =>
                  !progress.completedExercises[getExerciseKey(course.id, ex.id)] &&
                  isExerciseUnlocked(ex, progress.completedExercises)
              ) ?? course.exercises[0]
            : course.exercises[0];

          return (
            <PixelCard key={course.id} className="p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span
                    className="pixel-font text-[10px] px-2.5 py-1 border-2 bg-[#0b1020]"
                    style={{
                      borderColor: course.accentColor,
                      color: course.accentColor,
                    }}
                  >
                    {course.language === 'python' ? 'PYTHON 3 // PYODIDE' : 'HTML / CSS / JS'}
                  </span>
                  <span className="pixel-font text-[10px] text-[#facc15] flex items-center gap-1">
                    <CoinStarIcon className="w-3.5 h-3.5" />
                    {totalXp} XP
                  </span>
                </div>

                <h3 className="pixel-font text-sm text-[#eef2ff] mb-2 leading-snug">
                  {course.title}
                </h3>
                <p className="text-xs text-[#38bdf8] font-medium mb-2">{course.subtitle}</p>
                <p className="text-sm text-[#9fb0d9] leading-relaxed">{course.description}</p>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="mono-font text-[#9fb0d9]">
                    Progress: {completedCount}/{totalCount} quests
                  </span>
                  <span className="pixel-font text-[10px] text-[#34d399]">{pct}%</span>
                </div>
                <div className="h-3 w-full border-2 border-[#2e3f6e] bg-[#070b16] p-[1px] mb-4">
                  <div
                    className="h-full bg-[#34d399] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/courses/${course.id}`}
                    className="pixel-btn pixel-font text-[10px] px-4 py-2.5 bg-[#facc15] text-[#0b1020] border-[#fef08a] inline-flex items-center gap-2"
                  >
                    <PlayPixelIcon className="w-3.5 h-3.5" />
                    {completedCount > 0 ? 'VIEW SKILL TREE' : 'ENTER WORLD'}
                  </Link>

                  {nextQuest && (
                    <Link
                      href={`/courses/${course.id}/${nextQuest.id}`}
                      className="pixel-btn pixel-font text-[10px] px-3 py-2.5 bg-[#1b2644] text-[#38bdf8] border-[#4962a6]"
                    >
                      {completedCount === totalCount && totalCount > 0
                        ? 'REPLAY'
                        : 'QUICK RESUME →'}
                    </Link>
                  )}
                </div>
              </div>
            </PixelCard>
          );
        })}
      </div>
    </div>
  );
}
