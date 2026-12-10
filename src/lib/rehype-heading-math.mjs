import { visit } from 'unist-util-visit';
import { toHtml } from 'hast-util-to-html';

/**
 * Runs after rehype-katex. Astro builds table-of-contents text from every text node in a heading,
 * which for a rendered formula means the MathML, the TeX source and the HTML rendering run together.
 * Inside headings, each rendered formula becomes one raw HTML node (Astro skips those) preceded by a
 * `hidden` span holding `$TeX$`, so the TOC receives clean text it can typeset again.
 */
export default function rehypeHeadingMath() {
  return (tree) => {
    visit(tree, 'element', (heading) => {
      if (!/^h[1-6]$/.test(heading.tagName)) return;
      visit(heading, 'element', (node, index, parent) => {
        const cls = node.properties?.className;
        if (!parent || index == null || !Array.isArray(cls) || !cls.includes('katex')) return;
        let tex = '';
        visit(node, 'element', (n) => {
          if (n.tagName === 'annotation') tex = n.children.map((c) => c.value ?? '').join('');
        });
        const html = toHtml(node).replace(/\n/g, ' ');
        parent.children.splice(
          index,
          1,
          { type: 'element', tagName: 'span', properties: { hidden: true }, children: [{ type: 'text', value: `$${tex.trim()}$` }] },
          { type: 'raw', value: html },
        );
        return index + 2;
      });
    });
  };
}
