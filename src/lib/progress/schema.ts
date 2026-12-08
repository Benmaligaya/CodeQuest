import { z } from 'zod';
import { WebStarterFilesSchema } from '@/lib/content/schema';

export const CompletedExerciseEntrySchema = z.object({
  completedAt: z.string(),
  xpEarned: z.number().int().nonnegative(),
  hintsUsed: z.number().int().nonnegative(),
});

export type CompletedExerciseEntry = z.infer<typeof CompletedExerciseEntrySchema>;

export const StreakSchema = z.object({
  current: z.number().int().nonnegative(),
  longest: z.number().int().nonnegative(),
  lastActiveDate: z.string().nullable(),
});

export type StreakState = z.infer<typeof StreakSchema>;

export const UserProgressSchema = z.object({
  version: z.literal(1),
  hasSeenWelcome: z.boolean().default(false),
  heroName: z.string().max(24).default('Adventurer'),
  syncedPythonBaseline: z.boolean().default(false),
  xp: z.number().int().nonnegative(),
  completedExercises: z.record(z.string(), CompletedExerciseEntrySchema),
  revealedHints: z.record(z.string(), z.number().int().nonnegative()),
  savedCode: z.record(z.string(), z.string()),
  savedWebFiles: z.record(z.string(), WebStarterFilesSchema),
  streak: StreakSchema,
  unlockedBadges: z.array(z.string()),
  settings: z.object({
    soundEnabled: z.boolean(),
  }),
});

export type UserProgress = z.infer<typeof UserProgressSchema>;

export function createDefaultProgress(): UserProgress {
  return {
    version: 1,
    hasSeenWelcome: false,
    heroName: 'Adventurer',
    syncedPythonBaseline: false,
    xp: 0,
    completedExercises: {},
    revealedHints: {},
    savedCode: {},
    savedWebFiles: {},
    streak: {
      current: 0,
      longest: 0,
      lastActiveDate: null,
    },
    unlockedBadges: [],
    settings: {
      soundEnabled: true,
    },
  };
}
