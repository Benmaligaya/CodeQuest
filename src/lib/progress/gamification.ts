import { CourseWithExercises, Exercise } from '@/lib/content/schema';
import { CompletedExerciseEntry, StreakState, UserProgress } from './schema';

export const HINT_XP_PENALTY = 10;
export const MIN_EXERCISE_XP = 10;

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  icon: 'sword' | 'sparkles' | 'trophy' | 'flame' | 'coin';
}

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first-quest',
    name: 'First Mission',
    description: 'Complete your very first coding mission.',
    icon: 'sword',
  },
  {
    id: 'clean-sweep',
    name: 'Pure Scholar',
    description: 'Pass a mission without revealing any hints.',
    icon: 'sparkles',
  },
  {
    id: 'level-2',
    name: 'Level 2 Builder',
    description: 'Reach 100 XP and attain Level 2.',
    icon: 'coin',
  },
  {
    id: 'streak-3',
    name: '3-Day Streak',
    description: 'Complete missions on 3 consecutive days.',
    icon: 'flame',
  },
  {
    id: 'python-chapter-1',
    name: 'Core Foundations',
    description: 'Complete Module 1 (Core Foundations) in Python Chronicles.',
    icon: 'trophy',
  },
  {
    id: 'python-master',
    name: 'Python Chronicles Master',
    description: 'Complete all 6 modules in Python Chronicles.',
    icon: 'trophy',
  },
  {
    id: 'web-forger',
    name: 'Web Forger',
    description: 'Complete the Retro Hero Card mission in Web Forge Studio.',
    icon: 'sparkles',
  },
  {
    id: 'ibm-prep-mock',
    name: 'Mock Ready',
    description: 'Complete the 60-minute IBM Timed Mini-Mock Assessment.',
    icon: 'sword',
  },
  {
    id: 'ibm-prep-master',
    name: 'IBM Assessment Ready',
    description: 'Complete all 5 modules in the IBM Coding Assessment Prep track.',
    icon: 'trophy',
  },
];

export interface LevelInfo {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  xpIntoLevel: number;
  xpNeededForNext: number;
  progressPercent: number;
}

/**
 * Cumulative XP required to reach `level`:
 * Lv 1 = 0, Lv 2 = 100, Lv 3 = 250, Lv 4 = 450, Lv 5 = 700...
 * Increment per level = 100 + (level - 2) * 50, wait let's check:
 * 0 -> 100 (+100) -> 250 (+150) -> 450 (+200) -> 700 (+250)
 * Formula: 25 * (level - 1) * (level + 2) for level >= 1:
 * Lv1: 0, Lv2: 25*1*4=100, Lv3: 25*2*5=250, Lv4: 25*3*6=450, Lv5: 25*4*7=700.
 */
export function getXpThresholdForLevel(level: number): number {
  if (level <= 1) return 0;
  return 25 * (level - 1) * (level + 2);
}

export function getLevelInfo(xp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  let level = 1;
  while (safeXp >= getXpThresholdForLevel(level + 1)) {
    level += 1;
  }
  const currentLevelXp = getXpThresholdForLevel(level);
  const nextLevelXp = getXpThresholdForLevel(level + 1);
  const xpIntoLevel = safeXp - currentLevelXp;
  const xpNeededForNext = nextLevelXp - currentLevelXp;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((xpIntoLevel / xpNeededForNext) * 100))
  );

  return {
    level,
    currentLevelXp,
    nextLevelXp,
    xpIntoLevel,
    xpNeededForNext,
    progressPercent,
  };
}

export function calculateEffectiveXp(baseXp: number, hintsRevealed: number): number {
  const penalty = Math.max(0, hintsRevealed) * HINT_XP_PENALTY;
  return Math.max(MIN_EXERCISE_XP, baseXp - penalty);
}

export function getExerciseKey(courseId: string, exerciseId: string): string {
  return `${courseId}/${exerciseId}`;
}

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getPreviousDateString(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateString(dt);
}

export function updateStreak(streak: StreakState, todayDateStr: string): StreakState {
  if (streak.lastActiveDate === todayDateStr) {
    return {
      ...streak,
      current: Math.max(1, streak.current),
      longest: Math.max(streak.longest, Math.max(1, streak.current)),
    };
  }

  const yesterday = getPreviousDateString(todayDateStr);
  const nextCurrent = streak.lastActiveDate === yesterday ? streak.current + 1 : 1;

  return {
    current: nextCurrent,
    longest: Math.max(streak.longest, nextCurrent),
    lastActiveDate: todayDateStr,
  };
}

export function isExerciseUnlocked(
  exercise: Pick<Exercise, 'courseId' | 'prerequisites'>,
  completedExercises: Record<string, CompletedExerciseEntry>
): boolean {
  return exercise.prerequisites.every((prereqId) => {
    const key = getExerciseKey(exercise.courseId, prereqId);
    return Boolean(completedExercises[key]);
  });
}

export function computeNewBadges(
  progress: UserProgress,
  courses: CourseWithExercises[],
  justCompleted?: { hintsUsed: number }
): string[] {
  const existing = new Set(progress.unlockedBadges);
  const earned: string[] = [];

  const grant = (badgeId: string) => {
    if (!existing.has(badgeId)) {
      existing.add(badgeId);
      earned.push(badgeId);
    }
  };

  const completedKeys = Object.keys(progress.completedExercises);
  if (completedKeys.length >= 1) {
    grant('first-quest');
  }

  if (justCompleted && justCompleted.hintsUsed === 0) {
    grant('clean-sweep');
  }

  if (getLevelInfo(progress.xp).level >= 2) {
    grant('level-2');
  }

  if (progress.streak.current >= 3 || progress.streak.longest >= 3) {
    grant('streak-3');
  }

  for (const course of courses) {
    if (course.exercises.length === 0) continue;

    for (const ex of course.exercises) {
      if (
        ex.badgeId &&
        progress.completedExercises[getExerciseKey(course.id, ex.id)]
      ) {
        grant(ex.badgeId);
      }
    }

    for (const chapter of course.chapters) {
      if (!chapter.badgeId) continue;
      const chapterExercises = course.exercises.filter((ex) => ex.chapterId === chapter.id);
      if (
        chapterExercises.length > 0 &&
        chapterExercises.every((ex) =>
          Boolean(progress.completedExercises[getExerciseKey(course.id, ex.id)])
        )
      ) {
        grant(chapter.badgeId);
      }
    }

    const allDone = course.exercises.every((ex) =>
      Boolean(progress.completedExercises[getExerciseKey(course.id, ex.id)])
    );
    if (allDone && course.badgeId) {
      grant(course.badgeId);
    }
  }

  return earned;
}

export interface CompletionResult {
  nextProgress: UserProgress;
  alreadyCompleted: boolean;
  xpAwarded: number;
  leveledUp: boolean;
  previousLevel: number;
  newLevel: number;
  newlyUnlockedBadges: string[];
}

export function applyExerciseCompletion(
  progress: UserProgress,
  exercise: Exercise,
  courses: CourseWithExercises[],
  now: Date = new Date()
): CompletionResult {
  const key = getExerciseKey(exercise.courseId, exercise.id);
  const previousLevel = getLevelInfo(progress.xp).level;
  const alreadyCompleted = Boolean(progress.completedExercises[key]);
  const todayStr = getLocalDateString(now);

  if (alreadyCompleted) {
    const nextStreak = updateStreak(progress.streak, todayStr);
    const provisional: UserProgress = {
      ...progress,
      streak: nextStreak,
    };
    const newlyUnlockedBadges = computeNewBadges(provisional, courses);
    return {
      nextProgress: {
        ...provisional,
        unlockedBadges: [...provisional.unlockedBadges, ...newlyUnlockedBadges],
      },
      alreadyCompleted: true,
      xpAwarded: 0,
      leveledUp: false,
      previousLevel,
      newLevel: previousLevel,
      newlyUnlockedBadges,
    };
  }

  const hintsUsed = progress.revealedHints[key] ?? 0;
  const xpAwarded = calculateEffectiveXp(exercise.xp, hintsUsed);
  const nextXp = progress.xp + xpAwarded;
  const newLevel = getLevelInfo(nextXp).level;
  const nextStreak = updateStreak(progress.streak, todayStr);

  const provisional: UserProgress = {
    ...progress,
    xp: nextXp,
    completedExercises: {
      ...progress.completedExercises,
      [key]: {
        completedAt: now.toISOString(),
        xpEarned: xpAwarded,
        hintsUsed,
      },
    },
    streak: nextStreak,
  };

  const newlyUnlockedBadges = computeNewBadges(provisional, courses, { hintsUsed });

  return {
    nextProgress: {
      ...provisional,
      unlockedBadges: [...provisional.unlockedBadges, ...newlyUnlockedBadges],
    },
    alreadyCompleted: false,
    xpAwarded,
    leveledUp: newLevel > previousLevel,
    previousLevel,
    newLevel,
    newlyUnlockedBadges,
  };
}
