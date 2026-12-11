/**
 * Typed helpers for reading content collections.
 *
 * Pages should use these instead of calling `getCollection` directly, so that
 * sorting, draft handling and reference checks stay consistent everywhere.
 *
 * Drafts (`draft: true`) are included in `astro dev` and excluded from
 * production builds.
 */
import { getCollection, getEntry, type CollectionEntry, type ReferenceDataEntry } from 'astro:content';

export type Publication = CollectionEntry<'publications'>;
export type ResearchTheme = CollectionEntry<'research'>;
export type Project = CollectionEntry<'projects'>;
export type CV = CollectionEntry<'cv'>['data'];

const isPublished = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;

/** Sort helper: newer dates first, entries without a date last. */
const byDateDesc = (a?: Date, b?: Date) => (b?.getTime() ?? -Infinity) - (a?.getTime() ?? -Infinity);

/* -------------------------------------------------------------------------
 * Publications
 * ---------------------------------------------------------------------- */

/** All publications, newest first: by year, then date, then title. */
export async function getPublications(): Promise<Publication[]> {
  const entries = await getCollection('publications', isPublished);
  return entries.sort(
    (a, b) =>
      b.data.year - a.data.year ||
      byDateDesc(a.data.date, b.data.date) ||
      a.data.title.localeCompare(b.data.title),
  );
}

/** Publications marked `selected: true`, newest first. */
export async function getSelectedPublications(): Promise<Publication[]> {
  return (await getPublications()).filter((p) => p.data.selected);
}

/* -------------------------------------------------------------------------
 * Research themes
 * ---------------------------------------------------------------------- */

/** All research themes by `order`, then title. */
export async function getResearchThemes(): Promise<ResearchTheme[]> {
  const entries = await getCollection('research', isPublished);
  return entries.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

/* -------------------------------------------------------------------------
 * Projects
 * ---------------------------------------------------------------------- */

/** All projects: those with an `order` first (lowest first), then the rest newest first. */
export async function getProjects(): Promise<Project[]> {
  const entries = await getCollection('projects', isPublished);
  return entries.sort(
    (a, b) =>
      (a.data.order ?? Infinity) - (b.data.order ?? Infinity) ||
      byDateDesc(a.data.date, b.data.date) ||
      a.data.title.localeCompare(b.data.title),
  );
}

/* -------------------------------------------------------------------------
 * Topic references
 *
 * Astro checks that a topic is shaped like a reference, but not that the
 * research theme exists. These helpers skip missing (or draft) themes and
 * warn in the build output, naming the file to fix, instead of failing.
 * ---------------------------------------------------------------------- */

async function resolveTopics(
  topics: ReferenceDataEntry<'research'>[],
  source: string,
): Promise<ResearchTheme[]> {
  const themes = await Promise.all(
    topics.map(async (ref) => {
      const theme = await getEntry(ref);
      if (!theme) {
        console.warn(
          `[content] ${source} lists topic "${ref.id}", but there is no src/content/research/${ref.id}.mdx. The topic was skipped.`,
        );
        return undefined;
      }
      return isPublished(theme) ? theme : undefined;
    }),
  );
  return themes.filter((theme): theme is ResearchTheme => theme !== undefined);
}

/** Publications grouped by year, newest year first; order within a year is kept. */
export function groupPublicationsByYear(publications: Publication[]): { year: number; publications: Publication[] }[] {
  const groups = new Map<number, Publication[]>();
  for (const publication of publications) {
    const group = groups.get(publication.data.year) ?? [];
    group.push(publication);
    groups.set(publication.data.year, group);
  }
  return [...groups].sort(([a], [b]) => b - a).map(([year, publications]) => ({ year, publications }));
}

const listsTopic = (topics: ReferenceDataEntry<'research'>[], themeId: string) =>
  topics.some((topic) => topic.id === themeId);

/** Publications that list the given research theme in `topics`, newest first. */
export async function getPublicationsForTheme(themeId: string): Promise<Publication[]> {
  return (await getPublications()).filter((p) => listsTopic(p.data.topics, themeId));
}

/** Projects that list the given research theme in `topics`, in project order. */
export async function getProjectsForTheme(themeId: string): Promise<Project[]> {
  return (await getProjects()).filter((p) => listsTopic(p.data.topics, themeId));
}

/** Research themes a publication belongs to, in the order listed in its frontmatter. */
export function getPublicationTopics(publication: Publication): Promise<ResearchTheme[]> {
  return resolveTopics(publication.data.topics, `Publication "${publication.id}"`);
}

/** Research themes a project belongs to, in the order listed in its frontmatter. */
export function getProjectTopics(project: Project): Promise<ResearchTheme[]> {
  return resolveTopics(project.data.topics, `Project "${project.id}"`);
}

/* -------------------------------------------------------------------------
 * CV
 * ---------------------------------------------------------------------- */

/** The validated CV data from src/data/cv.yaml. */
export async function getCV(): Promise<CV> {
  const entry = await getEntry('cv', 'cv');
  if (!entry) throw new Error('[content] src/data/cv.yaml did not load. Check the file exists.');
  return entry.data;
}

export interface CVPublicationCheck {
  /** Publications the CV lists that exist, in the CV's order (drafts excluded in production). */
  publications: Publication[];
  /** IDs listed in the CV with no matching file in src/content/publications/. */
  missing: string[];
}

/**
 * Check the publication IDs listed under `publications` in cv.yaml against the
 * publications collection. Each missing ID is logged as a warning naming it;
 * a page that should fail instead can throw when `missing` is not empty.
 */
export async function checkCVPublications(cv: CV): Promise<CVPublicationCheck> {
  const results = await Promise.all(cv.publications.map(async (ref) => ({ ref, entry: await getEntry(ref) })));

  const missing = results.filter(({ entry }) => !entry).map(({ ref }) => ref.id);
  for (const id of missing) {
    console.warn(
      `[content] src/data/cv.yaml lists publication "${id}", but there is no src/content/publications/${id}.md.`,
    );
  }

  const publications = results
    .map(({ entry }) => entry)
    .filter((entry): entry is Publication => entry !== undefined && isPublished(entry));

  return { publications, missing };
}
