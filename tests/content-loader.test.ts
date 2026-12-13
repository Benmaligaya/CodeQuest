import { describe, expect, it } from 'vitest';
import { getAllCourses, getCourseById, getExercise } from '@/lib/content/loader';

describe('content loader', () => {
  it('loads all seeded courses and validates their schemas', () => {
    const courses = getAllCourses();
    expect(courses.length).toBe(3);

    const ids = courses.map((c) => c.id);
    expect(ids).toContain('python-chronicles');
    expect(ids).toContain('ibm-assessment-prep');
    expect(ids).toContain('web-playground');
  });

  it('loads Python Chronicles with 20 ordered exercises across 6 modules and valid prerequisites', () => {
    const course = getCourseById('python-chronicles');
    expect(course).not.toBeNull();
    expect(course!.title).toBe('Python Chronicles');
    expect(course!.language).toBe('python');
    expect(course!.chapters.length).toBe(6);
    expect(course!.exercises.length).toBe(20);
    expect(course!.exercises.map((e) => e.order)).toEqual(
      Array.from({ length: 20 }, (_, i) => i + 1)
    );
    expect(course!.exercises[0].id).toBe('hello-adventurer');
    expect(course!.exercises[4].id).toBe('fstring-number-formatting');
    expect(course!.exercises[19].id).toBe('dp-fibonacci-memoization');

    const exerciseIds = new Set(course!.exercises.map((e) => e.id));
    for (const ex of course!.exercises) {
      expect(ex.starterCode).toBeTypeOf('string');
      expect(ex.checks.length).toBeGreaterThan(0);
      expect(ex.steps.length).toBeGreaterThanOrEqual(2);
      expect(ex.instructions).toBeTypeOf('string');
      expect(ex.instructions!.length).toBeGreaterThan(0);
      for (const prereq of ex.prerequisites) {
        expect(exerciseIds.has(prereq)).toBe(true);
      }
    }
  });

  it('loads Web Forge Studio web course with starterFiles and prev/next navigation', () => {
    const result = getExercise('web-playground', 'retro-hero-card');
    expect(result).not.toBeNull();
    expect(result!.course.language).toBe('web');
    expect(result!.exercise.starterFiles).toBeDefined();
    expect(result!.exercise.starterFiles!.html).toContain('hero-card');
    expect(result!.exercise.steps.length).toBeGreaterThanOrEqual(2);
    expect(result!.exercise.instructions).toBeTypeOf('string');
    expect(result!.exercise.instructions!.length).toBeGreaterThan(0);
    expect(result!.prevExercise).toBeNull();
    expect(result!.nextExercise).toBeNull();
  });

  it('returns prev and next exercises accurately for Python Chronicles', () => {
    const res = getExercise('python-chronicles', 'potion-inventory');
    expect(res).not.toBeNull();
    expect(res!.prevExercise?.id).toBe('hello-adventurer');
    expect(res!.nextExercise?.id).toBe('gatekeeper-riddle');
  });

  it('loads IBM Coding Assessment Prep across 5 modules with valid payloads', () => {
    const course = getCourseById('ibm-assessment-prep');
    expect(course).not.toBeNull();
    expect(course!.title).toBe('IBM Coding Assessment Prep');
    expect(course!.language).toBe('assessment');
    expect(course!.chapters.length).toBe(5);
    expect(course!.exercises.length).toBe(17);

    const kinds = new Set(course!.exercises.map((e) => e.kind));
    expect(kinds).toEqual(new Set(['cheatsheet', 'assessment_code', 'sql', 'mcq', 'mock_exam']));

    for (const ex of course!.exercises) {
      expect(ex.payload).toBeDefined();
      expect(ex.payload!.kind).toBe(ex.kind);
      if (ex.payload?.kind === 'mcq') {
        expect(ex.payload.questions.length).toBe(10);
      }
      if (ex.payload?.kind === 'mock_exam') {
        expect(ex.payload.durationMinutes).toBe(60);
        expect(ex.payload.problems.length).toBe(2);
        expect(ex.payload.mcqs.length).toBe(5);
      }
    }
  });
});
