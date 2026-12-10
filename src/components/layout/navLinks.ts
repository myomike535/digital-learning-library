export interface NavItem {
  to: string;
  label: string;
  /** Route links get active styling; in-page anchors don't. */
  end?: boolean;
  anchor?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', end: true },
  { to: '/books', label: 'Library' },
  { to: '/#learning-paths', label: 'Paths', anchor: true },
  { to: '/courses', label: 'Courses' },
  { to: '/tools', label: 'Tools' },
  { to: '/about', label: 'About' },
];

export const FOOTER_ITEMS: NavItem[] = [
  { to: '/books', label: 'All books' },
  { to: '/#latest', label: 'New releases', anchor: true },
  { to: '/#learning-paths', label: 'Learning paths', anchor: true },
  { to: '/#coming-soon', label: 'Coming soon', anchor: true },
  { to: '/courses', label: 'Video courses' },
  { to: '/tools', label: 'Free tools' },
  { to: '/favorites', label: 'Saved books' },
  { to: '/about', label: 'About' },
];
