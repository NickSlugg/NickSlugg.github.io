/**
 * Small formatting helpers shared by content pages. They only reformat data
 * that exists; nothing here adds information.
 */
import type { Publication } from './collections';

type PublicationData = Publication['data'];

/** "February 2026". Content dates are UTC midnight, so format in UTC. */
export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** Machine-readable value for <time datetime>, e.g. "2026-02-01". */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** CV dates: "2024" stays "2024"; "2024-09" becomes "Sep 2024"; "present" becomes "Present". */
export function formatCVDate(value: string): string {
  if (value === 'present') return 'Present';
  const [year, month] = value.split('-');
  return month ? `${MONTHS[Number(month) - 1]} ${year}` : year;
}

/** "Sep 2022 – Present", "2019 – 2021", "2024", or "" when there are no dates. */
export function formatCVRange(start?: string, end?: string): string {
  if (start && end) return start === end ? formatCVDate(start) : `${formatCVDate(start)} – ${formatCVDate(end)}`;
  return start ? formatCVDate(start) : end ? formatCVDate(end) : '';
}

/** "A", "A and B", "A, B, and C". */
export function formatAuthors(authors: readonly string[]): string {
  return new Intl.ListFormat('en', { style: 'long', type: 'conjunction' }).format(authors);
}

export const publicationTypeLabels: Record<PublicationData['type'], string> = {
  journal: 'Journal article',
  conference: 'Conference paper',
  preprint: 'Preprint',
  thesis: 'Thesis',
  other: 'Other',
};

export const publicationStatusLabels: Record<NonNullable<PublicationData['status']>, string> = {
  published: 'Published',
  accepted: 'Accepted',
  submitted: 'Submitted',
  'in-preparation': 'In preparation',
};

export const projectStatusLabels = {
  active: 'Active',
  completed: 'Completed',
  archived: 'Archived',
} as const;

export const doiUrl = (doi: string) => `https://doi.org/${doi}`;
export const arxivUrl = (id: string) => `https://arxiv.org/abs/${id}`;
