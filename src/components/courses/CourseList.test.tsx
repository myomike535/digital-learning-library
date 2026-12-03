import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { Course } from '../../types/book';
import { CourseList } from './CourseList';

const course = (overrides: Partial<Course>): Course => ({
  id: 'sql-basics',
  title: 'SQL in 10 videos',
  description: { en: 'Quick SQL lessons', my: null },
  platform: 'tiktok',
  url: 'https://www.tiktok.com/@myolearninglab/video/123',
  episodeCount: 10,
  relatedBookIds: ['sql-complete-handbook'],
  status: 'published',
  ...overrides,
});

const renderList = (courses: Course[], tiktokUrl: string | null = null) =>
  render(
    <MemoryRouter>
      <CourseList courses={courses} tiktokUrl={tiktokUrl} />
    </MemoryRouter>,
  );

describe('CourseList', () => {
  it('renders a published course with a safe watch link, episode count and companion book', () => {
    renderList([course({})]);
    expect(screen.getByRole('heading', { name: 'SQL in 10 videos' })).toBeInTheDocument();
    const watch = screen.getByRole('link', { name: /watch on tiktok/i });
    expect(watch).toHaveAttribute('href', 'https://www.tiktok.com/@myolearninglab/video/123');
    expect(watch).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByText('10 videos')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'SQL Complete Handbook' })).toHaveAttribute('href', '/books/sql-complete-handbook');
  });

  it('shows coming-soon courses without a link', () => {
    renderList([course({ status: 'coming-soon', url: null, episodeCount: null })]);
    expect(screen.getByText('Coming Soon')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /watch/i })).not.toBeInTheDocument();
  });

  it('drops unsafe URLs', () => {
    renderList([course({ url: 'http://example.com/video' })]);
    expect(screen.queryByRole('link', { name: /watch/i })).not.toBeInTheDocument();
  });

  it('respects the limit', () => {
    render(
      <MemoryRouter>
        <CourseList courses={[course({ id: 'a', title: 'A' }), course({ id: 'b', title: 'B' })]} limit={1} tiktokUrl={null} />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });

  it('falls back to a plain notice with no courses and no TikTok link', () => {
    renderList([]);
    expect(screen.getByText('Video courses are coming soon.')).toBeInTheDocument();
  });
});
