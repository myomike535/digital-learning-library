import { courses } from '../../lib/catalog';
import { CourseList } from '../courses/CourseList';
import { Section } from '../ui/Section';

export function VideoCourses() {
  return (
    <Section
      id="video-courses"
      eyebrow="Video"
      title="IT short video courses"
      description="Bite-sized lessons to watch alongside the handbooks."
      action={courses.length > 0 ? { to: '/courses', label: 'All courses' } : undefined}
    >
      <CourseList courses={courses} limit={3} />
    </Section>
  );
}
