import katex from 'katex';

const escape = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Escapes text and typesets `$...$` segments with KaTeX. For titles, descriptions and TOC labels. */
export function inlineMath(text: string): string {
  return text
    .split(/(\$[^$]+\$)/)
    .map((part) =>
      /^\$[^$]+\$$/.test(part)
        ? katex.renderToString(part.slice(1, -1), { throwOnError: false, strict: 'ignore' })
        : escape(part),
    )
    .join('')
    .trim();
}
