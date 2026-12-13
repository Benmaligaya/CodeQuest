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

export const AssessmentLanguageSchema = z.enum(['python', 'java', 'javascript']);
export type AssessmentLanguage = z.infer<typeof AssessmentLanguageSchema>;

export const QuizScoreEntrySchema = z.object({
  bestScore: z.number().int().nonnegative(),
  total: z.number().int().positive(),
  lastAttemptAt: z.string(),
});
export type QuizScoreEntry = z.infer<typeof QuizScoreEntrySchema>;

export const UserProgressSchema = z.object({
  version: z.literal(1),
  hasSeenWelcome: z.boolean().default(false),
  heroName: z.string().max(24).default('Adventurer'),
  syncedPythonBaseline: z.boolean().default(false),
  preferredAssessmentLang: AssessmentLanguageSchema.default('python'),
  xp: z.number().int().nonnegative(),
  completedExercises: z.record(z.string(), CompletedExerciseEntrySchema),
  revealedHints: z.record(z.string(), z.number().int().nonnegative()),
  savedCode: z.record(z.string(), z.string()),
  savedWebFiles: z.record(z.string(), WebStarterFilesSchema),
  quizScores: z.record(z.string(), QuizScoreEntrySchema).default({}),
  checklistState: z.record(z.string(), z.array(z.string())).default({}),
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
    preferredAssessmentLang: 'python',
    xp: 0,
    completedExercises: {},
    revealedHints: {},
    savedCode: {},
    savedWebFiles: {},
    quizScores: {},
    checklistState: {},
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
