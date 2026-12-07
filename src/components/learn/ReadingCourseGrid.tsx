import type { ReadingCourse } from '../../types/course';
import { ReadingCourseCard } from './ReadingCourseCard';

export function ReadingCourseGrid({ courses }: { courses: readonly ReadingCourse[] }) {
  return (
    <ul role="list" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <li key={course.id} className="reveal">
          <ReadingCourseCard course={course} />
        </li>
      ))}
    </ul>
  );
}
