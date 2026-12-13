import React from 'react';
import { notFound } from 'next/navigation';
import { getAllCourses, getExercise } from '@/lib/content/loader';
import { LessonWorkspace } from '@/components/workspace/LessonWorkspace';
import { AssessmentCodeWorkspace } from '@/components/assessment/AssessmentCodeWorkspace';
import { SqlDrillWorkspace } from '@/components/assessment/SqlDrillWorkspace';
import { McqQuizWorkspace } from '@/components/assessment/McqQuizWorkspace';
import { TimedMockWorkspace } from '@/components/assessment/TimedMockWorkspace';
import { CheatSheetWorkspace } from '@/components/assessment/CheatSheetWorkspace';

export function generateStaticParams() {
  return getAllCourses().flatMap((course) =>
    course.exercises.map((exercise) => ({
      courseId: course.id,
      exerciseId: exercise.id,
    }))
  );
}

export default async function ExerciseWorkspacePage({
  params,
}: {
  params: Promise<{ courseId: string; exerciseId: string }>;
}) {
  const { courseId, exerciseId } = await params;
  const data = getExercise(courseId, exerciseId);
  if (!data) {
    notFound();
  }

  const { course, exercise, nextExercise } = data;
  const payload = exercise.payload;

  if (payload?.kind === 'assessment_code') {
    return (
      <AssessmentCodeWorkspace
        course={course}
        exercise={exercise}
        payload={payload}
        nextExercise={nextExercise}
      />
    );
  }

  if (payload?.kind === 'sql') {
    return (
      <SqlDrillWorkspace
        course={course}
        exercise={exercise}
        payload={payload}
        nextExercise={nextExercise}
      />
    );
  }

  if (payload?.kind === 'mcq') {
    return (
      <McqQuizWorkspace
        course={course}
        exercise={exercise}
        payload={payload}
        nextExercise={nextExercise}
      />
    );
  }

  if (payload?.kind === 'mock_exam') {
    return (
      <TimedMockWorkspace
        course={course}
        exercise={exercise}
        payload={payload}
        nextExercise={nextExercise}
      />
    );
  }

  if (payload?.kind === 'cheatsheet') {
    return (
      <CheatSheetWorkspace
        course={course}
        exercise={exercise}
        payload={payload}
        nextExercise={nextExercise}
      />
    );
  }

  return (
    <LessonWorkspace
      course={course}
      exercise={exercise}
      nextExercise={nextExercise}
    />
  );
}
