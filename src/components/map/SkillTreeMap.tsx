'use client';

import React from 'react';
import Link from 'next/link';
import { CourseWithExercises } from '@/lib/content/schema';
import { useProgress } from '@/context/ProgressContext';
import { getExerciseKey, isExerciseUnlocked } from '@/lib/progress/gamification';
import { PixelCard } from '@/components/ui/PixelCard';
import { CoinStarIcon, TrophyIcon } from '@/components/ui/PixelIcons';
import { NodeStatus, SkillNode } from './SkillNode';

export function SkillTreeMap({ course }: { course: CourseWithExercises }) {
  const { progress, hydrated } = useProgress();

  const titleById = new Map(course.exercises.map((e) => [e.id, e.title]));
  const completedCount = hydrated
    ? course.exercises.filter((e) =>
        Boolean(progress.completedExercises[getExerciseKey(course.id, e.id)])
      ).length
    : 0;
  const totalXp = course.exercises.reduce((sum, e) => sum + e.xp, 0);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="pixel-btn pixel-font text-[10px] px-3 py-2 bg-[#1b2644] text-[#eef2ff] border-[#4962a6]"
        >
          ← ALL WORLDS
        </Link>
        <div className="mono-font text-xs text-[#9fb0d9]">
          {completedCount} / {course.exercises.length} Quests Completed
        </div>
      </div>

      {/* Course Header */}
      <PixelCard elevated className="p-6 mb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span
              className="pixel-font text-[10px] px-2 py-1 border-2 bg-[#0b1020] inline-block mb-3"
              style={{ borderColor: course.accentColor, color: course.accentColor }}
            >
              {course.language === 'python' ? 'PYTHON OVERWORLD' : 'WEB FORGE'}
            </span>
            <h1 className="pixel-font text-base sm:text-xl text-[#facc15] mb-2">
              {course.title}
            </h1>
            <p className="text-sm text-[#cbd5f5] max-w-xl">{course.description}</p>
          </div>
          <div className="border-2 border-[#2e3f6e] bg-[#0b1020] p-3 text-center shrink-0">
            <div className="pixel-font text-[9px] text-[#9fb0d9] mb-1">WORLD REWARD</div>
            <div className="pixel-font text-xs text-[#facc15] flex items-center justify-center gap-1">
              <CoinStarIcon className="w-4 h-4" />
              {totalXp} XP
            </div>
          </div>
        </div>
      </PixelCard>

      {/* Chapters & Winding Path */}
      <div className="space-y-10">
        {course.chapters.map((chapter) => {
          const chapterExercises = course.exercises.filter(
            (e) => e.chapterId === chapter.id
          );

          return (
            <section key={chapter.id}>
              <div className="flex items-center gap-3 mb-6 border-b-2 border-[#2e3f6e] pb-3">
                <div className="pixel-font text-[10px] px-2.5 py-1 bg-[#facc15] text-[#0b1020]">
                  CH {chapter.number}
                </div>
                <div>
                  <h2 className="pixel-font text-xs sm:text-sm text-[#eef2ff]">
                    {chapter.title}
                  </h2>
                  <p className="text-xs text-[#9fb0d9] mt-0.5">{chapter.subtitle}</p>
                </div>
              </div>

              <div className="relative flex flex-col items-center">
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

                  const prereqTitles = exercise.prerequisites.map(
                    (pid) => titleById.get(pid) ?? pid
                  );

                  const align: 'left' | 'right' | 'center' =
                    chapterExercises.length === 1
                      ? 'center'
                      : idx % 2 === 0
                        ? 'left'
                        : 'right';

                  return (
                    <React.Fragment key={exercise.id}>
                      <SkillNode
                        exercise={exercise}
                        status={status}
                        xpEarned={entry?.xpEarned}
                        prereqTitles={prereqTitles}
                        align={align}
                      />
                      {idx < chapterExercises.length - 1 && (
                        <div className="h-8 w-1 border-l-4 border-dashed border-[#38bdf8]/40 my-1" />
                      )}
                    </React.Fragment>
                  );
                })}

                {/* Chapter Trophy Node */}
                <div className="mt-6 flex items-center gap-2 border-2 border-[#2e3f6e] bg-[#0d1428] px-4 py-2 text-xs text-[#9fb0d9]">
                  <TrophyIcon className="w-4 h-4" />
                  <span className="pixel-font text-[9px]">
                    {completedCount === course.exercises.length && hydrated
                      ? 'CHAPTER COMPLETE!'
                      : 'CLEAR ALL QUESTS TO UNLOCK CHAPTER BADGE'}
                  </span>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
