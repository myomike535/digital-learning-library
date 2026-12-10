import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../App';
import { site } from '../config/site';
import { STORAGE_KEYS } from '../lib/storage';

function renderAt(path: string) {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
  return user;
}

describe('favorites page', () => {
  it('explains how to save books when empty', async () => {
    renderAt('/favorites');
    expect(await screen.findByRole('heading', { level: 1, name: 'Your saved books' })).toBeInTheDocument();
    expect(screen.getByText('No saved books yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse the library/i })).toHaveAttribute('href', '/books');
  });

  it('lists saved books in catalog order and updates when one is removed', async () => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(['vibe-coding-handbook', 'sql-complete-handbook', 'gone-book']));
    const user = renderAt('/favorites');
    await screen.findByRole('heading', { level: 1, name: 'Your saved books' });
    const main = screen.getByRole('main');
    const titles = () => within(main).queryAllByRole('article').map((a) => within(a).getByRole('heading').textContent);
    expect(titles()).toEqual(['SQL Handbook', 'Vibe Coding Handbook']);
    expect(screen.getByText(/2 books saved/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove SQL Handbook from saved books' }));
    expect(titles()).toEqual(['Vibe Coding Handbook']);
  });

  it('shows the saved count in the header', async () => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(['sql-complete-handbook']));
    renderAt('/');
    expect(screen.getByRole('link', { name: 'Saved books (1)' })).toHaveAttribute('href', '/favorites');
  });
});

describe('courses page', () => {
  it('lists reading courses and keeps the TikTok panel for video courses', async () => {
    renderAt('/courses');
    expect(await screen.findByRole('heading', { level: 1, name: 'Courses' })).toBeInTheDocument();
    const reading = screen.getByRole('region', { name: 'Free reading courses' });
    expect(within(reading).getByRole('link', { name: 'SQL Fundamentals' })).toHaveAttribute('href', '/courses/sql-fundamentals');
    expect(within(reading).getByRole('link', { name: 'Python OOP Concepts' })).toHaveAttribute('href', '/courses/python-oop');
    expect(within(reading).getByRole('link', { name: 'SQL JOINs Concept Mastery' })).toHaveAttribute('href', '/courses/sql-joins');
    expect(within(reading).getAllByText('Draft')).toHaveLength(3); // tests run with drafts visible
    const video = screen.getByRole('region', { name: 'IT short video courses' });
    expect(within(video).getByText(/course list is coming soon/i)).toBeInTheDocument();
    expect(within(video).getByRole('link', { name: /follow on tiktok/i })).toHaveAttribute('href', site.social.tiktok);
  });
});

describe('about page', () => {
  it('shows the mission in English and Burmese with the social links that exist', async () => {
    renderAt('/about');
    expect(await screen.findByRole('heading', { level: 1, name: `About ${site.name}` })).toBeInTheDocument();
    expect(screen.getByText(site.mission.en)).toBeInTheDocument();
    expect(screen.getByText(site.mission.my)).toHaveAttribute('lang', 'my');
    const follow = screen.getByRole('region', { name: /follow/i });
    expect(within(follow).getByRole('link', { name: /tiktok/i })).toHaveAttribute('rel', 'noopener noreferrer');
    expect(within(follow).queryByRole('link', { name: /facebook/i })).not.toBeInTheDocument();
  });
});

describe('learning paths on the home page', () => {
  it('lists each path in reading order and marks unreleased books', () => {
    renderAt('/');
    const section = screen.getByRole('region', { name: 'Follow a path, book by book' });
    const steps = within(section).getAllByRole('link', { name: /^Step \d/ }).map((a) => a.textContent);
    expect(steps[0]).toContain('Python OOP Concept Handbook');
    expect(steps[1]).toContain('OOP Concept Mastery');
    expect(steps[2]).toContain('OOP Advanced Concepts');
    expect(steps[2]).toContain('Soon');
    expect(within(section).getByRole('link', { name: /start with python oop concept handbook/i })).toHaveAttribute(
      'href',
      '/books/python-oop-concept-handbook',
    );
  });
});
