import { beforeAll, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { AppRoutes } from '../App';
import { loadLesson } from '../lib/courses';
import { STORAGE_KEYS } from '../lib/storage';

function LocationProbe() {
  const { pathname } = useLocation();
  return <output data-testid="location">{pathname}</output>;
}

function renderAt(path: string) {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
      <LocationProbe />
    </MemoryRouter>,
  );
  return user;
}

const location = () => screen.getByTestId('location').textContent;
const LESSON_1 = '/courses/sql-fundamentals/01-think-in-tables';
const LESSON_2 = '/courses/sql-fundamentals/02-build-your-database';
const LESSON_3 = '/courses/sql-fundamentals/03-select-where';
const LESSON_10 = '/courses/sql-fundamentals/10-mini-project-review';
const ALL_IDS = [
  '01-think-in-tables', '02-build-your-database', '03-select-where', '04-sort-filter-smarter', '05-summarize-with-sql',
  '06-join-tables', '07-subqueries-ctes', '08-modify-data-safely', '09-indexes-performance', '10-mini-project-review',
];
const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEYS.courseProgress) ?? '{}')['sql-fundamentals'];

describe('course overview page', () => {
  it('shows the course, its lessons and a start button', async () => {
    renderAt('/courses/sql-fundamentals');
    expect(await screen.findByRole('heading', { level: 1, name: 'SQL Fundamentals' })).toBeInTheDocument();
    expect(screen.getByText(/Draft — visible only in development/)).toBeInTheDocument();
    const lessons = within(screen.getByRole('region', { name: 'Lessons' })).getAllByRole('link');
    expect(lessons.map((a) => a.getAttribute('href'))).toEqual(ALL_IDS.map((id) => `/courses/sql-fundamentals/${id}`));
    expect(screen.getByText('Choose columns with SELECT and filter rows with WHERE.', { exact: false })).toBeInTheDocument();
    expect(screen.getByText('SELECT ဖြင့် လိုအပ်သော Column များကို ရွေးပြီး WHERE ဖြင့် Row များကို စစ်ထုတ်ပါ။')).toHaveAttribute('lang', 'my');
    expect(screen.getByRole('link', { name: /start the course/i })).toHaveAttribute('href', LESSON_1);
    expect(screen.getByRole('link', { name: /based on the handbook/i })).toHaveAttribute('href', '/books/sql-handbook');
    expect(screen.getByRole('progressbar', { name: 'SQL Fundamentals progress' })).toHaveAttribute('aria-valuenow', '0');
  });

  it('continues from saved progress', async () => {
    localStorage.setItem(
      STORAGE_KEYS.courseProgress,
      JSON.stringify({ 'sql-fundamentals': { done: ['01-think-in-tables'], last: '01-think-in-tables', quiz: {} } }),
    );
    renderAt('/courses/sql-fundamentals');
    expect(await screen.findByRole('link', { name: /continue — lesson 2/i })).toHaveAttribute('href', LESSON_2);
    expect(screen.getByText('1 of 10 lessons complete')).toBeInTheDocument();
  });

  it('shows "Course not found" for an unknown course', async () => {
    renderAt('/courses/nope');
    expect(await screen.findByRole('heading', { level: 1, name: 'Course not found' })).toBeInTheDocument();
  });
});

describe('lesson page', () => {
  // React 19 + Testing Library: a component that suspends on use() inside render()'s act scope
  // is not retried. Load the lessons first; use() then reads them synchronously (see loadLesson).
  beforeAll(async () => {
    await Promise.all(ALL_IDS.map((id) => loadLesson('sql-fundamentals', id)));
  });

  it('renders the lesson with reading time, content and navigation', async () => {
    renderAt(LESSON_2);
    expect(await screen.findByRole('heading', { level: 1, name: 'Build Your Database' })).toBeInTheDocument();
    expect(screen.getByText('Lesson 02 / 10')).toBeInTheDocument();
    expect(screen.getByText(/\d+ min read/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Practical 01/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Previous · Lesson 01/ })).toHaveAttribute('href', LESSON_1);
    expect(screen.getByRole('link', { name: /Next · Lesson 03/ })).toHaveAttribute('href', LESSON_3);
    expect(stored().last).toBe('02-build-your-database'); // "Continue" remembers it
  });

  it('copies a code block to the clipboard', async () => {
    const user = renderAt(LESSON_2); // user-event provides a working clipboard stub
    const [copy] = await screen.findAllByRole('button', { name: 'Copy SQL code' });
    await user.click(copy!);
    expect(await navigator.clipboard.readText()).toContain('CREATE TABLE dbo.LabCustomers');
    expect(copy).toHaveTextContent('Copied ✓');
    expect(screen.getByText('Code copied to clipboard')).toHaveAttribute('role', 'status');
  });

  it('selects the code when the clipboard is blocked', async () => {
    const user = renderAt(LESSON_2);
    const [copy] = await screen.findAllByRole('button', { name: 'Copy SQL code' });
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));
    await user.click(copy!);
    expect(copy).toHaveTextContent('Selected');
    expect(window.getSelection()?.toString()).toContain('CREATE TABLE');
  });

  it('checks the quiz, shows explanations and keeps the best score', async () => {
    const user = renderAt(LESSON_1);
    // Scope queries to the quiz: page-wide role queries are slow over the highlighted code spans.
    const quiz = (await screen.findByText('Quick quiz')).closest('section')!;
    expect(quiz).toHaveAccessibleName('Quick quiz');
    const check = within(quiz).getByRole('button', { name: 'Check answers' });
    expect(check).toBeDisabled();
    const groups = within(quiz).getAllByRole('group');
    // Answer every question with its first option (Q1 correct, the rest not all correct).
    for (const group of groups) await user.click(within(group).getAllByRole('radio')[0]!);
    await user.click(check);
    expect(within(quiz).getByRole('status')).toHaveTextContent(/You got \d of 4/);
    expect(within(quiz).getAllByLabelText('Correct answer').length).toBe(4);
    const best = stored().quiz['01-think-in-tables'];
    expect(best).toBeGreaterThanOrEqual(0);

    await user.click(within(quiz).getByRole('button', { name: 'Try again' }));
    expect(within(quiz).getByRole('button', { name: 'Check answers' })).toBeDisabled();
  });

  it('marks a lesson complete and can undo it', async () => {
    const user = renderAt(LESSON_1);
    await user.click(await screen.findByRole('button', { name: 'Mark lesson complete' }));
    expect(screen.getByText('Lesson complete')).toBeInTheDocument();
    expect(stored().done).toEqual(['01-think-in-tables']);
    await user.click(screen.getByRole('button', { name: 'Mark as not complete' }));
    expect(stored().done).toEqual([]);
  });

  it('celebrates when the last lesson is completed', async () => {
    localStorage.setItem(
      STORAGE_KEYS.courseProgress,
      JSON.stringify({ 'sql-fundamentals': { done: ALL_IDS.slice(0, 9), last: null, quiz: {} } }),
    );
    const user = renderAt(LESSON_10);
    await user.click(await screen.findByRole('button', { name: 'Mark lesson complete' }));
    expect(screen.getByText('You finished SQL Fundamentals!')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Last lesson/ })).toHaveAttribute('href', '/courses/sql-fundamentals');
  });

  it('moves between lessons with the arrow keys, but not while answering the quiz', async () => {
    renderAt(LESSON_1);
    await screen.findByRole('heading', { level: 1, name: 'Think in Tables' });
    const radio = screen.getAllByRole('radio')[0]!;
    fireEvent.keyDown(radio, { key: 'ArrowRight' });
    expect(location()).toBe(LESSON_1);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(await screen.findByRole('heading', { level: 1, name: 'Build Your Database' })).toBeInTheDocument();
    expect(location()).toBe(LESSON_2);
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(await screen.findByRole('heading', { level: 1, name: 'Think in Tables' })).toBeInTheDocument();
  });

  it('is bilingual: English by default, Myanmar blocks marked lang="my"', async () => {
    renderAt(LESSON_3);
    await screen.findByRole('heading', { level: 1, name: 'SELECT & WHERE' });
    const prose = document.querySelector('.lesson-prose')!;
    expect(prose).toHaveAttribute('lang', 'en');
    const english = [...prose.querySelectorAll('p')].find((p) => p.textContent!.startsWith('SELECT picks columns'));
    expect(english).not.toHaveAttribute('lang');
    const myanmar = [...prose.querySelectorAll('p')].find((p) => p.textContent!.includes('Database ကိုပဲ စစ်ထုတ်ခိုင်းပါ'));
    expect(myanmar).toHaveAttribute('lang', 'my');
    expect(screen.getByText('SELECT ဖြင့် လိုအပ်သော Column များကို ရွေးပြီး WHERE ဖြင့် Row များကို စစ်ထုတ်ပါ။')).toHaveAttribute('lang', 'my');
  });

  it('shows "Lesson not found" for an unknown lesson', async () => {
    renderAt('/courses/sql-fundamentals/99-nope');
    expect(await screen.findByRole('heading', { level: 1, name: 'Lesson not found' })).toBeInTheDocument();
  });
});

describe('book page link', () => {
  it('offers the free online course on the SQL Handbook page', async () => {
    renderAt('/books/sql-handbook');
    expect(await screen.findByRole('link', { name: /read the free online course/i })).toHaveAttribute('href', '/courses/sql-fundamentals');
  });

  it('does not offer a course for books without one', async () => {
    renderAt('/books/devops-engineering-handbook');
    await screen.findByRole('heading', { level: 1, name: 'DevOps Engineering Handbook' });
    expect(screen.queryByRole('link', { name: /read the free online course/i })).not.toBeInTheDocument();
  });
});
