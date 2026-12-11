/**
 * Site-wide settings shared by layouts and components.
 *
 * Values in [square brackets] are placeholders to be replaced with real
 * details. They are deliberately visible so they can't ship unnoticed.
 */

export interface NavItem {
  label: string;
  href: string;
}

export const site = {
  /** Display name used in the header, footer and page titles. */
  name: '[Your Name]',
  /** Default meta description for pages that don't provide their own. */
  description: '[One-sentence description of the site and research focus.]',
  /** BCP 47 language tag for the <html> element. */
  lang: 'en',
  /** Source repository for the site itself (public). */
  repository: 'https://github.com/NickSlugg/NickSlugg.github.io',
} as const;

/** Primary navigation. Every href ends in a slash to match `trailingSlash: 'always'`. */
export const nav: readonly NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Research', href: '/research/' },
  { label: 'Publications', href: '/publications/' },
  { label: 'Projects', href: '/projects/' },
  { label: 'CV', href: '/cv/' },
  { label: 'Contact', href: '/contact/' },
];
