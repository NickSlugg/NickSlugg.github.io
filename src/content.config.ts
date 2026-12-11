/**
 * Content collections: schemas for everything the site says, kept separate
 * from how it is presented.
 *
 * Astro validates every entry against these schemas whenever content is
 * synced (`astro dev`, `astro check`, `astro build`), so a missing field or a
 * misspelled enum value fails loudly instead of rendering a broken page.
 *
 * Entry IDs come from file names and are used in permanent URLs, so choose
 * them carefully and avoid renaming once published:
 *   src/content/publications/<id>.md
 *   src/content/research/<id>.mdx
 *   src/content/projects/<id>/index.mdx
 */
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse as parseYaml } from 'yaml';

/* -------------------------------------------------------------------------
 * Shared field types
 * ---------------------------------------------------------------------- */

/** An absolute http(s) URL. */
const httpUrl = z.url({ protocol: /^https?$/, error: 'Expected an http(s) URL' });

/** A file served by this site (`/papers/x.pdf`, from `public/`) or an http(s) URL. */
const fileLink = z.union([
  z.string().regex(/^\/[^\s]*$/, 'Expected a site path starting with "/" or an http(s) URL'),
  httpUrl,
]);

/** Hidden from production builds when true; still visible in `astro dev`. */
const draft = z.boolean().default(false);

/* -------------------------------------------------------------------------
 * Publications: one Markdown file per paper; the body is the abstract.
 * Markdown (not MDX) keeps each abstract available as rendered HTML.
 * ---------------------------------------------------------------------- */

const publications = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/publications' }),
  schema: z.object({
    title: z.string().min(1),
    authors: z.array(z.string().min(1)).min(1),
    year: z.number().int().min(1900).max(2100),
    /** Full date, used to order papers within the same year. */
    date: z.coerce.date().optional(),
    /** Journal, conference, repository or institution. */
    venue: z.string().min(1).optional(),
    type: z.enum(['journal', 'conference', 'preprint', 'thesis', 'other']),
    status: z.enum(['published', 'accepted', 'submitted', 'in-preparation']).optional(),
    /** IDs of entries in the `research` collection. */
    topics: z.array(reference('research')).default([]),
    /** Bare DOI, e.g. `10.1234/abcd.5678`, not a doi.org URL. */
    doi: z
      .string()
      .regex(/^10\.\d{4,9}\/\S+$/, 'Expected a bare DOI such as 10.1234/abcd.5678 (no https://doi.org/ prefix)')
      .optional(),
    /**
     * arXiv identifier, e.g. `2401.01234` or `math/0601001`, optionally with a version.
     * Must be quoted in YAML: unquoted, 2401.01230 is read as a number and loses digits.
     */
    arxiv: z
      .string({ error: 'Quote the arXiv identifier in YAML, e.g. arxiv: "2401.01234"' })
      .regex(
        /^(\d{4}\.\d{4,5}|[a-z-]+(\.[A-Z]{2})?\/\d{7})(v\d+)?$/,
        'Expected an arXiv identifier such as 2401.01234 or math/0601001',
      )
      .optional(),
    pdf: fileLink.optional(),
    code: httpUrl.optional(),
    bibtex: z.string().min(1).optional(),
    /** Shown in "Selected publications" on the home page. */
    selected: z.boolean().default(false),
    draft,
  }),
});

/* -------------------------------------------------------------------------
 * Research themes: MDX, so descriptions can grow to include equations,
 * figures and components.
 * ---------------------------------------------------------------------- */

const research = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/research' }),
  schema: z.object({
    title: z.string().min(1),
    /** One or two sentences, used in lists and meta descriptions. */
    summary: z.string().min(1),
    /** Position in lists, lowest first. */
    order: z.number().int(),
    /** Open questions currently being pursued. */
    questions: z.array(z.string().min(1)).default([]),
    /** Free-form keywords (not references). */
    tags: z.array(z.string().min(1)).default([]),
    draft,
  }),
});

/* -------------------------------------------------------------------------
 * Projects: one folder per project with an index.mdx, so figures and other
 * assets can live next to the text that uses them.
 * ---------------------------------------------------------------------- */

const projects = defineCollection({
  loader: glob({ pattern: '*/index.mdx', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        summary: z.string().min(1),
        date: z.coerce.date().optional(),
        status: z.enum(['active', 'completed', 'archived']).optional(),
        /** IDs of entries in the `research` collection. */
        topics: z.array(reference('research')).default([]),
        /** Path to an image next to index.mdx, e.g. `./figure.svg`. Astro checks it exists and optimizes it. */
        image: image().optional(),
        /** Alternative text for `image`; required when an image is set. */
        imageAlt: z.string().min(1).optional(),
        repository: httpUrl.optional(),
        demo: httpUrl.optional(),
        featured: z.boolean().default(false),
        /** Position in lists, lowest first. Projects without one follow, newest first. */
        order: z.number().int().optional(),
        draft,
      })
      .refine((p) => !p.image || p.imageAlt, {
        message: 'imageAlt is required when image is set',
        path: ['imageAlt'],
      }),
});

/* -------------------------------------------------------------------------
 * CV: structured data in src/data/cv.yaml, loaded as a single entry `cv`.
 * Unknown keys are rejected so a misspelled field name is caught.
 * ---------------------------------------------------------------------- */

/** Unquoted years in YAML are numbers; treat them as strings. */
const yearAsString = (value: unknown) => (typeof value === 'number' ? String(value) : value);

/** `2024` or `2024-09`. */
const cvDate = z.preprocess(
  yearAsString,
  z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, 'Expected a year (2024) or year and month (2024-09)'),
);
/** Like `cvDate`, or `present` for something ongoing. */
const cvEnd = z.preprocess(
  yearAsString,
  z
    .string()
    .regex(
      /^(\d{4}(-(0[1-9]|1[0-2]))?|present)$/,
      'Expected a year (2024), year and month (2024-09), or "present"',
    ),
);

/** A list that may be written as an empty YAML key (`education:`) as well as `[]`. */
const list = <T extends z.ZodType>(item: T) =>
  z.preprocess((value) => value ?? [], z.array(item));

const cvSchema = z.strictObject({
  id: z.literal('cv'),
  /** Downloadable PDF version, e.g. `/cv/cv.pdf` (stored in public/cv/). */
  pdf: fileLink.optional(),
  education: list(
    z.strictObject({
      degree: z.string().min(1),
      field: z.string().min(1).optional(),
      institution: z.string().min(1),
      location: z.string().min(1).optional(),
      start: cvDate.optional(),
      end: cvEnd.optional(),
      thesis: z.string().min(1).optional(),
      advisors: z.array(z.string().min(1)).default([]),
      description: z.string().min(1).optional(),
      url: httpUrl.optional(),
    }),
  ),
  positions: list(
    z.strictObject({
      role: z.string().min(1),
      institution: z.string().min(1),
      department: z.string().min(1).optional(),
      location: z.string().min(1).optional(),
      start: cvDate,
      end: cvEnd.optional(),
      description: z.string().min(1).optional(),
      url: httpUrl.optional(),
    }),
  ),
  research: list(
    z.strictObject({
      title: z.string().min(1),
      institution: z.string().min(1),
      location: z.string().min(1).optional(),
      supervisors: z.array(z.string().min(1)).default([]),
      start: cvDate,
      end: cvEnd.optional(),
      description: z.string().min(1).optional(),
      url: httpUrl.optional(),
    }),
  ),
  /** IDs from the `publications` collection to highlight; leave empty to list all. */
  publications: list(reference('publications')),
  awards: list(
    z.strictObject({
      title: z.string().min(1),
      issuer: z.string().min(1).optional(),
      date: cvDate,
      description: z.string().min(1).optional(),
      url: httpUrl.optional(),
    }),
  ),
  teaching: list(
    z.strictObject({
      role: z.string().min(1),
      course: z.string().min(1),
      institution: z.string().min(1),
      /** Free text such as "Fall 2024" or "2023–2024". */
      term: z.string().min(1).optional(),
      description: z.string().min(1).optional(),
      url: httpUrl.optional(),
    }),
  ),
  service: list(
    z.strictObject({
      role: z.string().min(1),
      organization: z.string().min(1),
      start: cvDate.optional(),
      end: cvEnd.optional(),
      description: z.string().min(1).optional(),
      url: httpUrl.optional(),
    }),
  ),
  skills: list(
    z.strictObject({
      category: z.string().min(1),
      items: z.array(z.string().min(1)).min(1),
    }),
  ),
});

const cv = defineCollection({
  loader: file('src/data/cv.yaml', {
    // The whole file is one CV, so wrap it as a single entry with id `cv`.
    parser: (text) => [{ id: 'cv', ...(parseYaml(text) ?? {}) }],
  }),
  schema: cvSchema,
});

export const collections = { publications, research, projects, cv };
