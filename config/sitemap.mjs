// @ts-check
/**
 * Writes dist/sitemap.xml after a build, listing every generated page.
 *
 * A small local integration rather than the @astrojs/sitemap dependency: the
 * site is small and static, and Astro's `astro:build:done` hook already
 * provides the exact list of pages it built, so drafts excluded from the build
 * are excluded here too. The 404 page is left out, and URLs are sorted so the
 * output is identical across builds.
 */
// @types/node isn't installed (nothing else needs it), so this one import is
// untyped; the rest of the file is still type-checked.
// @ts-ignore
import { writeFile } from 'node:fs/promises';

/**
 * Escapes the five XML special characters for use in element text. `&` is
 * replaced first, so the entities added for the other characters aren't
 * escaped a second time.
 * @param {string} value
 */
const escapeXml = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

/** @returns {import('astro').AstroIntegration} */
export function sitemap() {
  /** @type {URL | undefined} */
  let site;

  return {
    name: 'local-sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site ? new URL(config.site) : undefined;
      },
      'astro:build:done': async ({ dir, pages, logger }) => {
        if (!site) {
          logger.warn('`site` is not set in astro.config.mjs, so no sitemap was written.');
          return;
        }
        const base = site;
        const urls = pages
          .map(({ pathname }) => pathname)
          // Pages only (directory-style routes); skips endpoints such as robots.txt.
          .filter((pathname) => pathname === '' || pathname.endsWith('/'))
          .filter((pathname) => pathname !== '404/')
          .map((pathname) => new URL(pathname, base).href)
          .sort();

        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          // `new URL().href` leaves `&` and `'` as they are (e.g. from a frontmatter
          // `slug`), so each URL is escaped as it is written into the XML.
          ...urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`),
          '</urlset>',
          '',
        ].join('\n');

        await writeFile(new URL('sitemap.xml', dir), xml);
        logger.info(`Wrote sitemap.xml with ${urls.length} URLs.`);
      },
    },
  };
}
