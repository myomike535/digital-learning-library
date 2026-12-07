import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { courses } from '../lib/catalog';
import { readingCourses } from '../lib/courses';
import { CourseList } from '../components/courses/CourseList';
import { ReadingCourseGrid } from '../components/learn/ReadingCourseGrid';
import { Container } from '../components/ui/Container';

export default function CoursesPage() {
  useDocumentMeta('Courses', 'Free online reading courses and short IT video courses from Myo’ Learning Lab.');
  return (
    <Container className="py-10 sm:py-14">
      <header className="mb-10 max-w-2xl">
        <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-accent-cyan uppercase">Learn</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Courses</h1>
        <p className="mt-2 text-muted">Free reading courses built from the handbooks — plus short videos to watch alongside them.</p>
        <p lang="my" className="mt-1 text-muted">
          လက်စွဲစာအုပ်များမှ ပြုစုထားသော အခမဲ့ online သင်ခန်းစာများနှင့် IT video သင်ခန်းစာတိုများ။
        </p>
      </header>

      <section aria-labelledby="reading-courses-title" className="mb-14">
        <h2 id="reading-courses-title" className="mb-2 text-2xl font-bold tracking-tight text-ink">
          Free reading courses
        </h2>
        <p className="mb-6 text-muted">Read lesson by lesson, try the code, check yourself with a quick quiz.</p>
        {readingCourses.length > 0 ? (
          <ReadingCourseGrid courses={readingCourses} />
        ) : (
          <p className="rounded-2xl border border-dashed border-line p-6 text-muted">Reading courses are coming soon.</p>
        )}
      </section>

      <section aria-labelledby="video-courses-title">
        <h2 id="video-courses-title" className="mb-2 text-2xl font-bold tracking-tight text-ink">
          IT short video courses
        </h2>
        <p className="mb-6 text-muted">Bite-sized lessons to watch alongside the handbooks.</p>
        <CourseList courses={courses} />
      </section>
    </Container>
  );
}
