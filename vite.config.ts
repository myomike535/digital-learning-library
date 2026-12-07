import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { lessonsPlugin } from './scripts/vite-plugin-lessons.ts';
import { shouldShowDrafts } from './src/lib/drafts.ts';

export default defineConfig(({ mode }) => {
  // Draft reading courses: dev, tests and Vercel preview only (see src/lib/drafts.ts).
  const showDrafts = shouldShowDrafts(process.env, mode === 'production');
  return {
    plugins: [lessonsPlugin({ showDrafts }), react(), tailwindcss()],
    define: {
      __SHOW_DRAFT_COURSES__: JSON.stringify(showDrafts),
    },
    build: {
      target: 'es2022',
      cssMinify: true,
      sourcemap: false,
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
      css: false,
      // Lesson pages compile Markdown + shiki on first import; give cold parallel runs room.
      testTimeout: 15000,
    },
  };
});
