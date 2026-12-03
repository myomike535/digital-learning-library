import {
  BookOpen,
  Boxes,
  Code,
  Database,
  Palette,
  Plug,
  ServerCog,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { getCategory } from '../../lib/catalog';
import { isCategoryIconName, type CategoryIconName } from '../../lib/categoryIcons';

// Explicit map keeps the bundle small; the Record type forces it to match CATEGORY_ICON_NAMES.
const ICONS: Record<CategoryIconName, LucideIcon> = {
  boxes: Boxes,
  plug: Plug,
  database: Database,
  palette: Palette,
  smartphone: Smartphone,
  'server-cog': ServerCog,
  sparkles: Sparkles,
  code: Code,
  'book-open': BookOpen,
};

export function CategoryIcon({ categoryId, className }: { categoryId: string; className?: string }) {
  const name = getCategory(categoryId)?.icon;
  const Icon = isCategoryIconName(name) ? ICONS[name] : BookOpen;
  return <Icon aria-hidden="true" className={className} />;
}
