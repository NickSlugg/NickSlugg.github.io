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

/**
 * Contact details shown on /contact/. Leave a field undefined until a real
 * value exists: only the channels filled in here appear on the page. If none
 * is filled in, the page shows a visible placeholder instead.
 */
export interface Contact {
  /** Academic email address, e.g. 'name@university.edu'. */
  email?: string;
  /** Google Scholar profile URL. */
  scholar?: string;
  /** ORCID iD URL, e.g. 'https://orcid.org/0000-0000-0000-0000'. */
  orcid?: string;
  /** GitHub profile URL. */
  github?: string;
  /** LinkedIn profile URL. */
  linkedin?: string;
}

export const contact: Contact = {
  // The account that owns this site's repository (see `site.repository`).
  github: 'https://github.com/NickSlugg',
};
