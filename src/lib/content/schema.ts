import { z } from 'zod';

export const CheckSchema = z.discriminatedUnion('type', [
  z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    type: z.literal('stdout_exact'),
    expected: z.string(),
    trim: z.boolean().default(true),
  }),
  z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    type: z.literal('stdout_contains'),
    expected: z.string(),
    caseInsensitive: z.boolean().default(false),
  }),
  z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    type: z.literal('stdout_regex'),
    pattern: z.string().min(1),
    flags: z.string().optional(),
  }),
  z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    type: z.literal('python_assert'),
    assertion: z.string().min(1),
  }),
  z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    type: z.literal('code_pattern'),
    pattern: z.string().min(1),
    flags: z.string().optional(),
    target: z.enum(['python', 'html', 'css', 'js']).optional(),
  }),
]);

export type Check = z.infer<typeof CheckSchema>;

export const WebStarterFilesSchema = z.object({
  html: z.string(),
  css: z.string(),
  js: z.string(),
});

export type WebStarterFiles = z.infer<typeof WebStarterFilesSchema>;

export const ExerciseFrontmatterSchema = z.object({
  id: z.string().min(1),
  courseId: z.string().min(1),
  chapterId: z.string().min(1),
  order: z.number().int().positive(),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  xp: z.number().int().positive(),
  prerequisites: z.array(z.string()).default([]),
  starterCode: z.string().optional(),
  starterFiles: WebStarterFilesSchema.optional(),
  hints: z.array(z.string()).default([]),
  expectedOutput: z.string().optional(),
  instructions: z.string().min(1).optional(),
  testInputs: z.array(z.string()).optional(),
  checks: z.array(CheckSchema).min(1),
});

export type ExerciseFrontmatter = z.infer<typeof ExerciseFrontmatterSchema>;

export interface Exercise extends ExerciseFrontmatter {
  content: string;
  steps: string[];
}

export const ChapterSchema = z.object({
  id: z.string().min(1),
  number: z.number().int().positive(),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  badgeId: z.string().optional(),
});

export type Chapter = z.infer<typeof ChapterSchema>;

export const CourseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  description: z.string().min(1),
  language: z.enum(['python', 'web']),
  accentColor: z.string().default('#38bdf8'),
  badgeId: z.string().min(1),
  chapters: z.array(ChapterSchema).min(1),
});

export type Course = z.infer<typeof CourseSchema>;

export interface CourseWithExercises extends Course {
  exercises: Exercise[];
}
