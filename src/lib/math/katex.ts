/**
 * Mathematical typesetting with KaTeX, rendered at build time.
 *
 * - `renderMath()` turns TeX into HTML. It is the only place KaTeX options
 *   live, and is shared by the Markdown/MDX plugin and the <Math> component.
 * - `katexPlugin` is a Sätteri MDAST plugin (see astro.config.mjs). With
 *   `features.math` on, Sätteri parses `$...$` and `$$...$$` into `inlineMath`
 *   and `math` nodes; the plugin replaces each with rendered HTML.
 *
 * Output is static HTML plus MathML for screen readers: no client-side
 * JavaScript. Pages need the stylesheet in src/styles/math.css.
 */
import katex from 'katex';
import type { SatteriProcessorOptions } from '@astrojs/markdown-satteri';
import { macros } from './macros';

/** Render TeX to HTML. Display math is wrapped in `<div class="math-display">`. Throws on invalid TeX. */
export function renderMath(tex: string, { display = false }: { display?: boolean } = {}): string {
  const html = katex.renderToString(tex, {
    displayMode: display,
    // KaTeX adds \gdef definitions to the macros object; give each render a copy
    // so one equation can't change another's notation.
    macros: { ...macros },
    throwOnError: true,
    output: 'htmlAndMathml',
  });
  return display ? `<div class="math-display">${html}</div>` : html;
}

type MdastPlugin = NonNullable<SatteriProcessorOptions['mdastPlugins']>[number];

/** Render, or fail the build with the file and line of the bad TeX. */
function renderOrExplain(
  tex: string,
  display: boolean,
  node: { position?: { start: { line: number } } | undefined },
  fileURL: URL | undefined,
): string {
  try {
    return renderMath(tex, { display });
  } catch (error) {
    const file = fileURL ? decodeURIComponent(fileURL.pathname) : 'unknown file';
    const line = node.position ? `:${node.position.start.line}` : '';
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid math in ${file}${line}: ${reason}`, { cause: error });
  }
}

/**
 * Sätteri MDAST plugin. Replacing the nodes with `{ raw, mdxExpressions: false }`
 * works in both Markdown and MDX: the HTML is spliced in as-is for `.md`, and
 * parsed into JSX for `.mdx` without treating KaTeX's braces as expressions.
 */
export const katexPlugin: MdastPlugin = {
  name: 'katex',
  options: { position: true },
  inlineMath(node, ctx) {
    ctx.replaceNode(node, {
      raw: renderOrExplain(node.value, false, node, ctx.fileURL),
      mdxExpressions: false,
    });
  },
  math(node, ctx) {
    ctx.replaceNode(node, {
      raw: renderOrExplain(node.value, true, node, ctx.fileURL),
      mdxExpressions: false,
    });
  },
};
