import { describe, expect, it } from 'vitest';
import { getAllCourses } from '@/lib/content/loader';
import {
  applyExerciseCompletion,
  calculateEffectiveXp,
  getLevelInfo,
  getXpThresholdForLevel,
  isExerciseUnlocked,
  updateStreak,
} from '@/lib/progress/gamification';
import { createDefaultProgress } from '@/lib/progress/schema';

describe('gamification engine', () => {
  it('computes level thresholds and progress percentages accurately', () => {
    expect(getXpThresholdForLevel(1)).toBe(0);
    expect(getXpThresholdForLevel(2)).toBe(100);
    expect(getXpThresholdForLevel(3)).toBe(250);
    expect(getXpThresholdForLevel(4)).toBe(450);

    expect(getLevelInfo(0)).toMatchObject({ level: 1, xpIntoLevel: 0, xpNeededForNext: 100 });
    expect(getLevelInfo(99)).toMatchObject({ level: 1, xpIntoLevel: 99, xpNeededForNext: 100 });
    expect(getLevelInfo(100)).toMatchObject({ level: 2, xpIntoLevel: 0, xpNeededForNext: 150 });
    expect(getLevelInfo(249)).toMatchObject({ level: 2, xpIntoLevel: 149, xpNeededForNext: 150 });
    expect(getLevelInfo(250)).toMatchObject({ level: 3, xpIntoLevel: 0, xpNeededForNext: 200 });
  });

  it('applies RPG hint XP penalty with a minimum floor of 10 XP', () => {
    expect(calculateEffectiveXp(50, 0)).toBe(50);
    expect(calculateEffectiveXp(50, 1)).toBe(40);
    expect(calculateEffectiveXp(50, 2)).toBe(30);
    expect(calculateEffectiveXp(50, 10)).toBe(10);
    expect(calculateEffectiveXp(15, 2)).toBe(10);
  });

  it('handles streak increments, same-day idempotency, and broken streaks', () => {
    const day1 = updateStreak({ current: 0, longest: 0, lastActiveDate: null }, '2026-12-01');
    expect(day1).toEqual({ current: 1, longest: 1, lastActiveDate: '2026-12-01' });

    const sameDay = updateStreak(day1, '2026-12-01');
    expect(sameDay).toEqual({ current: 1, longest: 1, lastActiveDate: '2026-12-01' });

    const day2 = updateStreak(sameDay, '2026-12-02');
    expect(day2).toEqual({ current: 2, longest: 2, lastActiveDate: '2026-12-02' });

    const broken = updateStreak(day2, '2026-12-05');
    expect(broken).toEqual({ current: 1, longest: 2, lastActiveDate: '2026-12-05' });
  });

  it('enforces strictly sequential unlocking and prevents duplicate XP awards', () => {
    const courses = getAllCourses();
    const pythonCourse = courses.find((c) => c.id === 'python-chronicles')!;
    const [ex1, ex2, ex3] = pythonCourse.exercises;

    let progress = createDefaultProgress();
    expect(isExerciseUnlocked(ex1, progress.completedExercises)).toBe(true);
    expect(isExerciseUnlocked(ex2, progress.completedExercises)).toBe(false);
    expect(isExerciseUnlocked(ex3, progress.completedExercises)).toBe(false);

    // Complete ex1 (50 XP)
    const res1 = applyExerciseCompletion(progress, ex1, courses, new Date('2026-12-08T10:00:00'));
    expect(res1.alreadyCompleted).toBe(false);
    expect(res1.xpAwarded).toBe(50);
    expect(res1.leveledUp).toBe(false);
    expect(res1.newlyUnlockedBadges).toContain('first-quest');
    expect(res1.newlyUnlockedBadges).toContain('clean-sweep');
    progress = res1.nextProgress;

    expect(isExerciseUnlocked(ex2, progress.completedExercises)).toBe(true);
    expect(isExerciseUnlocked(ex3, progress.completedExercises)).toBe(false);

    // Re-submit ex1 -> no double XP
    const dup = applyExerciseCompletion(progress, ex1, courses, new Date('2026-12-08T10:05:00'));
    expect(dup.alreadyCompleted).toBe(true);
    expect(dup.xpAwarded).toBe(0);
    expect(dup.nextProgress.xp).toBe(50);

    // Complete ex2 (60 XP) -> 110 XP triggers Level 2!
    const res2 = applyExerciseCompletion(progress, ex2, courses, new Date('2026-12-08T10:10:00'));
    expect(res2.xpAwarded).toBe(60);
    expect(res2.leveledUp).toBe(true);
    expect(res2.previousLevel).toBe(1);
    expect(res2.newLevel).toBe(2);
    expect(res2.newlyUnlockedBadges).toContain('level-2');
  });
});
