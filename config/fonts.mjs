// @ts-check
/**
 * Helpers for the `fonts` setting in astro.config.mjs.
 *
 * Inter (body) and Source Serif 4 (headings) come from locally installed
 * Fontsource variable packages and are served from the site itself: no
 * third-party requests, and builds work offline.
 *
 * Astro's `npm` provider only picks up a package's upright styles, so the
 * config uses the `local` provider with the files listed explicitly, which
 * also brings in true italics.
 */

/*
 * Unicode ranges from the packages' `wght.css` files (Fontsource uses Google
 * Fonts' subset definitions). A browser downloads a subset's file only when a
 * page contains a character in its range, so latin-ext costs nothing until a
 * name such as Dvořák or Łukasiewicz appears.
 */
const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT =
  'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF';

/**
 * One @font-face declaration for Astro's `local` font provider.
 * @typedef {{ src: [string], weight: string, style: 'normal' | 'italic', unicodeRange: [string] }} Variant
 */

/**
 * Variants for Astro's `local` font provider: the four files of a Fontsource
 * variable package's weight axis (upright and italic, each in the latin and
 * latin-ext subsets).
 *
 * @param {string} pkg     e.g. '@fontsource-variable/inter'
 * @param {string} slug    file prefix, e.g. 'inter'
 * @param {string} weight  the variable weight range, e.g. '100 900'
 * @returns {[Variant, Variant, Variant, Variant]}
 */
export function fontsourceVariants(pkg, slug, weight) {
  /** @type {(style: Variant['style'], subset: string, range: string) => Variant} */
  const variant = (style, subset, range) => ({
    src: [`${pkg}/files/${slug}-${subset}-wght-${style}.woff2`],
    weight,
    style,
    unicodeRange: [range],
  });

  return [
    variant('normal', 'latin', LATIN),
    variant('normal', 'latin-ext', LATIN_EXT),
    variant('italic', 'latin', LATIN),
    variant('italic', 'latin-ext', LATIN_EXT),
  ];
}
