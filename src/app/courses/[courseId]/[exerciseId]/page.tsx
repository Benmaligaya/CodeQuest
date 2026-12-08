import React from 'react';
import { notFound } from 'next/navigation';
import { getAllCourses, getExercise } from '@/lib/content/loader';
import { LessonWorkspace } from '@/components/workspace/LessonWorkspace';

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

  return (
    <LessonWorkspace
      course={data.course}
      exercise={data.exercise}
      nextExercise={data.nextExercise}
    />
  );
}
