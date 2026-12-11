/**
 * Shared KaTeX macros: one place for notation used across the site.
 *
 * Available in Markdown and MDX (`$...$`, `$$...$$`) and in the <Math>
 * component. `#1`, `#2` are arguments, as in LaTeX's \newcommand.
 *
 * Avoid names KaTeX already defines unless replacing them is the intent.
 */
export const macros: Record<string, string> = {
  // Number sets
  '\\N': '\\mathbb{N}',
  '\\Z': '\\mathbb{Z}',
  '\\Q': '\\mathbb{Q}',
  '\\R': '\\mathbb{R}',
  '\\C': '\\mathbb{C}',

  // Norms, moduli and inner products, with delimiters that scale
  '\\norm': '\\left\\lVert #1 \\right\\rVert',
  '\\abs': '\\left\\lvert #1 \\right\\rvert',
  '\\inner': '\\left\\langle #1, #2 \\right\\rangle',

  // Linear algebra
  /** Transpose, written as a superscript: A^\T */
  '\\T': '{\\mathsf{T}}',
  '\\tr': '\\operatorname{tr}',
  '\\rank': '\\operatorname{rank}',

  // Calculus and optimization
  '\\dd': '\\mathop{}\\!\\mathrm{d}',
  '\\argmin': '\\operatorname*{arg\\,min}',
  '\\argmax': '\\operatorname*{arg\\,max}',
};
