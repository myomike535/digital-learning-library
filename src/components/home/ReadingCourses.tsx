import { readingCourses } from '../../lib/courses';
import { ReadingCourseGrid } from '../learn/ReadingCourseGrid';
import { Section } from '../ui/Section';

/** Home-page teaser. Renders nothing until at least one course is visible in this build. */
export function ReadingCourses() {
  if (readingCourses.length === 0) return null;
  return (
    <Section
      id="reading-courses"
      eyebrow="Learn online"
      title="Free reading courses"
      description={
        <>
          Read lesson by lesson, try the code, check yourself with a quick quiz.
          <span lang="my" className="mt-1 block">
            အခမဲ့ — စာအုပ်ကို lesson တစ်ခုချင်း website ပေါ်မှာ တိုက်ရိုက် ဖတ်ပါ။
          </span>
        </>
      }
      action={{ to: '/courses', label: 'All courses' }}
    >
      <ReadingCourseGrid courses={readingCourses.slice(0, 3)} />
    </Section>
  );
}
