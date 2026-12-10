import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../App';
import { validateTools } from './validate';
import { getToolsByCategory, isBurmese, TOOL_CATEGORY_INFO, toolUrl, tools } from './tools';

const valid = () => ({ id: 'sql-formatter', file: 'SqlFormatter.html', title: 'SQL Formatter', subtitle: null, category: 'developer' });

describe('validateTools', () => {
  it('accepts a valid entry', () => {
    expect(validateTools([valid()]).errors).toEqual([]);
  });

  it.each([
    ['a path outside public/apps', { file: '../secret.html' }, /app file name/],
    ['the private dashboard', { file: 'index.html' }, /app file name/],
    ['a non-HTML file', { file: 'evil.js' }, /app file name/],
    ['an unknown category', { category: 'finance' }, /english \| developer \| study \| dhamma/],
    ['a missing title', { title: '' }, /title/],
    ['an empty subtitle', { subtitle: ' ' }, /subtitle/],
    ['an unknown field', { url: 'x' }, /unknown field/],
  ])('rejects %s', (_label, patch, message) => {
    const { items, errors } = validateTools([{ ...valid(), ...patch }]);
    expect(items).toEqual([]);
    expect(errors.map((e) => `${e.path}: ${e.message}`).join('\n')).toMatch(message);
  });

  it('rejects the same file twice', () => {
    const { errors } = validateTools([valid(), { ...valid(), id: 'other' }]);
    expect(errors[0]!.message).toMatch(/listed twice/);
  });
});

describe('tools data', () => {
  it('publishes the 27 chosen apps, none of the private ones', () => {
    expect(tools).toHaveLength(27);
    const files = tools.map((t) => t.file);
    for (const privateApp of ['PasswordManager.html', 'lowCodeValidator.html', 'MiniERP.html', 'ExpenseTracker.html', 'ToDo.html', 'BackupRestore.html', 'AINoteTaker.html']) {
      expect(files).not.toContain(privateApp);
    }
    expect(TOOL_CATEGORY_INFO.map((c) => getToolsByCategory(c.id).length)).toEqual([6, 7, 6, 8]);
  });

  it('builds static app URLs and detects Burmese text', () => {
    expect(toolUrl({ file: 'SqlFormatter.html' })).toBe('/apps/SqlFormatter.html');
    expect(isBurmese('ဓမ္မပဒ')).toBe(true);
    expect(isBurmese('Batch Resize')).toBe(false);
  });
});

describe('tools page', () => {
  function renderTools() {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/tools']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    return user;
  }

  it('lists every app by category with a link to its static page', async () => {
    renderTools();
    expect(await screen.findByRole('heading', { level: 1, name: 'Tools' })).toBeInTheDocument();
    const dev = screen.getByRole('region', { name: 'Developer tools' });
    expect(within(dev).getByRole('link', { name: /SQL Formatter/ })).toHaveAttribute('href', '/apps/SqlFormatter.html');
    const dhamma = screen.getByRole('region', { name: 'Dhamma' });
    expect(within(dhamma).getByText('ဓမ္မပဒ')).toHaveAttribute('lang', 'my');
    expect(screen.getAllByRole('link', { name: /./ }).filter((a) => a.getAttribute('href')?.startsWith('/apps/'))).toHaveLength(27);
  });

  it('filters by search and clears with Escape', async () => {
    const user = renderTools();
    const box = await screen.findByRole('searchbox', { name: 'Search tools' });
    await user.type(box, 'sql');
    expect(screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/apps/')).map((a) => a.getAttribute('href'))).toEqual([
      '/apps/SqlFormatter.html',
    ]);
    expect(screen.queryByRole('region', { name: 'Dhamma' })).not.toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('region', { name: 'Dhamma' })).toBeInTheDocument();
    await user.type(box, 'zzzz');
    expect(screen.getByText(/No tools match/)).toBeInTheDocument();
  });

  it('is linked from the main navigation', async () => {
    renderTools();
    await screen.findByRole('heading', { level: 1, name: 'Tools' });
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Tools' })).toHaveAttribute('href', '/tools');
  });
});
