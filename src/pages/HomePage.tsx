import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { AboutSection } from '../components/home/AboutSection';
import { CatalogPreview } from '../components/home/CatalogPreview';
import { ComingSoon } from '../components/home/ComingSoon';
import { FeaturedBooks } from '../components/home/FeaturedBooks';
import { Hero } from '../components/home/Hero';
import { LatestReleases } from '../components/home/LatestReleases';
import { LearningPaths } from '../components/home/LearningPaths';
import { ReadingCourses } from '../components/home/ReadingCourses';
import { VideoCourses } from '../components/home/VideoCourses';

export default function HomePage() {
  useDocumentMeta(null);
  return (
    <>
      <Hero />
      <FeaturedBooks />
      <LatestReleases />
      <LearningPaths />
      <CatalogPreview />
      <ReadingCourses />
      <VideoCourses />
      <ComingSoon />
      <AboutSection />
    </>
  );
}
