import React from 'react';
import { notFound } from 'next/navigation';
import { getAllCourses, getCourseById } from '@/lib/content/loader';
import { SkillTreeMap } from '@/components/map/SkillTreeMap';

export function generateStaticParams() {
  return getAllCourses().map((course) => ({
    courseId: course.id,
  }));
}

export default async function CourseMapPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const course = getCourseById(courseId);
  if (!course) {
    notFound();
  }

  return <SkillTreeMap course={course} />;
}
