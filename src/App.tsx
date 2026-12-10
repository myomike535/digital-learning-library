import { lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { PageShell } from './components/layout/PageShell';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';

// Secondary routes are split into their own chunks.
const CatalogPage = lazy(() => import('./pages/CatalogPage'));
const BookDetailPage = lazy(() => import('./pages/BookDetailPage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));
const CoursesPage = lazy(() => import('./pages/CoursesPage'));
const CourseOverviewPage = lazy(() => import('./pages/CourseOverviewPage'));
const LessonPage = lazy(() => import('./pages/LessonPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ToolsPage = lazy(() => import('./pages/ToolsPage'));

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PageShell />}>
        <Route index element={<HomePage />} />
        <Route path="books" element={<CatalogPage />} />
        <Route path="books/:slug" element={<BookDetailPage />} />
        <Route path="favorites" element={<FavoritesPage />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="courses/:courseId" element={<CourseOverviewPage />} />
        <Route path="courses/:courseId/:lessonId" element={<LessonPage />} />
        <Route path="tools" element={<ToolsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
