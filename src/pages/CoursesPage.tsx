import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { courses } from '../lib/catalog';
import { CourseList } from '../components/courses/CourseList';
import { Container } from '../components/ui/Container';

export default function CoursesPage() {
  useDocumentMeta('Video courses', 'Short IT video courses from Myo’ Learning Lab.');
  return (
    <Container className="py-10 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-accent-cyan uppercase">Video</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">IT short video courses</h1>
        <p className="mt-2 text-muted">Bite-sized lessons to watch alongside the handbooks.</p>
        <p lang="my" className="mt-1 text-muted">
          လက်စွဲစာအုပ်များနှင့်အတူ ကြည့်ရှုနိုင်သော IT video သင်ခန်းစာတိုများ။
        </p>
      </header>
      <CourseList courses={courses} />
    </Container>
  );
}
