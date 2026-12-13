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

export const ExerciseKindSchema = z
  .enum(['code', 'assessment_code', 'sql', 'mcq', 'mock_exam', 'cheatsheet'])
  .default('code');

export type ExerciseKind = z.infer<typeof ExerciseKindSchema>;

export const DifficultySchema = z.enum([
  'Easy',
  'Medium',
  'Concept',
  'SQL',
  'Quiz',
  'Mock',
  'Guide',
]);

export type Difficulty = z.infer<typeof DifficultySchema>;

export const AssessmentTestCaseSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  hidden: z.boolean().default(false),
  pythonCall: z.string().min(1),
  jsCall: z.string().min(1),
  expectedJson: z.string(),
});

export type AssessmentTestCase = z.infer<typeof AssessmentTestCaseSchema>;

export const LanguageBundleSchema = z.object({
  python: z.string(),
  java: z.string(),
  javascript: z.string(),
});

export type LanguageBundle = z.infer<typeof LanguageBundleSchema>;

export const McqQuestionSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(1),
  prompt: z.string().min(1),
  codeSnippet: z
    .object({
      language: z.string().min(1),
      code: z.string(),
    })
    .optional(),
  options: z.array(z.string().min(1)).min(2),
  correctIndex: z.number().int().nonnegative(),
  explanation: z.string().min(1),
});

export type McqQuestion = z.infer<typeof McqQuestionSchema>;

export const MockProblemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  difficulty: z.enum(['Easy', 'Medium']),
  description: z.string().min(1),
  constraints: z.array(z.string().min(1)).min(1),
  examples: z
    .array(
      z.object({
        input: z.string(),
        output: z.string(),
        explanation: z.string().optional(),
      })
    )
    .min(1),
  starters: LanguageBundleSchema,
  solutions: LanguageBundleSchema,
  javaRequiredPatterns: z.array(z.string()).optional(),
  testCases: z.array(AssessmentTestCaseSchema).min(2),
});

export type MockProblem = z.infer<typeof MockProblemSchema>;

export const CheatSheetSectionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  type: z.enum(['lang_compare', 'table', 'checklist']),
  cards: z
    .array(
      z.object({
        title: z.string().min(1),
        python: z.string(),
        java: z.string(),
        javascript: z.string(),
        note: z.string().optional(),
      })
    )
    .optional(),
  headers: z.tuple([z.string(), z.string(), z.string()]).optional(),
  rows: z
    .array(
      z.object({
        col1: z.string(),
        col2: z.string(),
        col3: z.string(),
      })
    )
    .optional(),
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        text: z.string().min(1),
        detail: z.string().optional(),
      })
    )
    .optional(),
});

export type CheatSheetSection = z.infer<typeof CheatSheetSectionSchema>;

export const AssessmentPayloadSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('assessment_code'),
    patternTag: z.string().optional(),
    complexityTarget: z.string().min(1),
    constraints: z.array(z.string().min(1)).min(1),
    examples: z
      .array(
        z.object({
          input: z.string(),
          output: z.string(),
          explanation: z.string().optional(),
        })
      )
      .min(1),
    starters: LanguageBundleSchema,
    solutions: LanguageBundleSchema,
    codeExamples: LanguageBundleSchema.optional(),
    javaRequiredPatterns: z.array(z.string()).optional(),
    testCases: z.array(AssessmentTestCaseSchema).min(2),
  }),
  z.object({
    kind: z.literal('sql'),
    schemaTables: z
      .array(
        z.object({
          name: z.string().min(1),
          columns: z.array(z.string().min(1)).min(1),
          sampleRows: z.array(z.array(z.union([z.string(), z.number(), z.null()]))),
        })
      )
      .min(1),
    setupSql: z.string().min(1),
    starterSql: z.string(),
    solutionSql: z.string().min(1),
    expectedColumns: z.array(z.string().min(1)).optional(),
    expectedRows: z.array(z.array(z.union([z.string(), z.number(), z.null()]))),
    orderSensitive: z.boolean().default(true),
  }),
  z.object({
    kind: z.literal('mcq'),
    passThreshold: z.number().int().positive(),
    questions: z.array(McqQuestionSchema).min(1),
  }),
  z.object({
    kind: z.literal('mock_exam'),
    durationMinutes: z.number().int().positive(),
    problems: z.array(MockProblemSchema).min(1),
    mcqs: z.array(McqQuestionSchema).min(1),
  }),
  z.object({
    kind: z.literal('cheatsheet'),
    sections: z.array(CheatSheetSectionSchema).min(1),
  }),
]);

export type AssessmentPayload = z.infer<typeof AssessmentPayloadSchema>;

export const ExerciseFrontmatterSchema = z.object({
  id: z.string().min(1),
  courseId: z.string().min(1),
  chapterId: z.string().min(1),
  order: z.number().int().positive(),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  kind: ExerciseKindSchema,
  difficulty: DifficultySchema.optional(),
  badgeId: z.string().optional(),
  xp: z.number().int().positive(),
  prerequisites: z.array(z.string()).default([]),
  starterCode: z.string().optional(),
  starterFiles: WebStarterFilesSchema.optional(),
  hints: z.array(z.string()).default([]),
  expectedOutput: z.string().optional(),
  instructions: z.string().min(1).optional(),
  testInputs: z.array(z.string()).optional(),
  checks: z.array(CheckSchema).default([]),
});

export type ExerciseFrontmatter = z.infer<typeof ExerciseFrontmatterSchema>;

export interface Exercise extends ExerciseFrontmatter {
  content: string;
  steps: string[];
  payload?: AssessmentPayload;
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
  language: z.enum(['python', 'web', 'assessment']),
  accentColor: z.string().default('#38bdf8'),
  badgeId: z.string().min(1),
  chapters: z.array(ChapterSchema).min(1),
});

export type Course = z.infer<typeof CourseSchema>;

export interface CourseWithExercises extends Course {
  exercises: Exercise[];
}
