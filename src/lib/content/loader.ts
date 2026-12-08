import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import {
  CourseSchema,
  CourseWithExercises,
  Exercise,
  ExerciseFrontmatterSchema,
} from './schema';

const CONTENT_ROOT = path.join(process.cwd(), 'content', 'courses');

function getCoursesDir(rootDir = CONTENT_ROOT): string {
  return rootDir;
}

function loadSingleCourse(courseDir: string): CourseWithExercises {
  const courseJsonPath = path.join(courseDir, 'course.json');
  if (!fs.existsSync(courseJsonPath)) {
    throw new Error(`Missing course.json in ${courseDir}`);
  }

  let rawCourseJson: unknown;
  try {
    rawCourseJson = JSON.parse(fs.readFileSync(courseJsonPath, 'utf8'));
  } catch (err) {
    throw new Error(
      `Invalid JSON in ${courseJsonPath}: ${err instanceof Error ? err.message : String(err)}`
    );
  }

  const parsedCourse = CourseSchema.safeParse(rawCourseJson);
  if (!parsedCourse.success) {
    throw new Error(
      `Schema error in ${courseJsonPath}: ${parsedCourse.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join('; ')}`
    );
  }
  const course = parsedCourse.data;

  const exercisesDir = path.join(courseDir, 'exercises');
  if (!fs.existsSync(exercisesDir)) {
    throw new Error(`Missing exercises directory in ${courseDir}`);
  }

  const mdFiles = fs
    .readdirSync(exercisesDir)
    .filter((f) => f.endsWith('.md'))
    .sort();

  const exercises: Exercise[] = mdFiles.map((file) => {
    const fullPath = path.join(exercisesDir, file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(raw);

    const parsedExercise = ExerciseFrontmatterSchema.safeParse(data);
    if (!parsedExercise.success) {
      throw new Error(
        `Schema error in ${fullPath}: ${parsedExercise.error.issues
          .map((i) => `${i.path.join('.')}: ${i.message}`)
          .join('; ')}`
      );
    }

    if (parsedExercise.data.courseId !== course.id) {
      throw new Error(
        `Mismatched courseId in ${fullPath}: expected "${course.id}", got "${parsedExercise.data.courseId}"`
      );
    }

    const chapterExists = course.chapters.some((c) => c.id === parsedExercise.data.chapterId);
    if (!chapterExists) {
      throw new Error(
        `Unknown chapterId "${parsedExercise.data.chapterId}" in ${fullPath}`
      );
    }

    if (course.language === 'python' && parsedExercise.data.starterCode === undefined) {
      throw new Error(`Python exercise ${fullPath} must define starterCode`);
    }

    if (course.language === 'web' && parsedExercise.data.starterFiles === undefined) {
      throw new Error(`Web exercise ${fullPath} must define starterFiles`);
    }

    const trimmedContent = content.trim();
    const parsedSteps = trimmedContent
      .split(/\r?\n<!--\s*step\s*-->\r?\n/i)
      .map((chunk) => chunk.trim())
      .filter((chunk) => chunk.length > 0);

    return {
      ...parsedExercise.data,
      content: trimmedContent,
      steps: parsedSteps.length > 0 ? parsedSteps : [trimmedContent],
    };
  });

  // Sort by chapter number then exercise order
  const chapterOrder = new Map(course.chapters.map((c) => [c.id, c.number]));
  exercises.sort((a, b) => {
    const chA = chapterOrder.get(a.chapterId) ?? 0;
    const chB = chapterOrder.get(b.chapterId) ?? 0;
    if (chA !== chB) return chA - chB;
    return a.order - b.order;
  });

  return {
    ...course,
    exercises,
  };
}

export function getAllCourses(rootDir = CONTENT_ROOT): CourseWithExercises[] {
  const dir = getCoursesDir(rootDir);
  if (!fs.existsSync(dir)) {
    return [];
  }

  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const courses = entries.map((folder) => loadSingleCourse(path.join(dir, folder)));
  // Put python-chronicles first for consistent showcase ordering
  return courses.sort((a, b) => {
    if (a.id === 'python-chronicles') return -1;
    if (b.id === 'python-chronicles') return 1;
    return a.title.localeCompare(b.title);
  });
}

export function getCourseById(
  courseId: string,
  rootDir = CONTENT_ROOT
): CourseWithExercises | null {
  const courses = getAllCourses(rootDir);
  return courses.find((c) => c.id === courseId) ?? null;
}

export function getExercise(
  courseId: string,
  exerciseId: string,
  rootDir = CONTENT_ROOT
): {
  course: CourseWithExercises;
  exercise: Exercise;
  prevExercise: Exercise | null;
  nextExercise: Exercise | null;
} | null {
  const course = getCourseById(courseId, rootDir);
  if (!course) return null;

  const idx = course.exercises.findIndex((ex) => ex.id === exerciseId);
  if (idx === -1) return null;

  return {
    course,
    exercise: course.exercises[idx],
    prevExercise: idx > 0 ? course.exercises[idx - 1] : null,
    nextExercise: idx < course.exercises.length - 1 ? course.exercises[idx + 1] : null,
  };
}
