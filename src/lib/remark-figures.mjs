import { visit, SKIP } from 'unist-util-visit';
import { readdirSync } from 'node:fs';

/** Every figure of every family (a file in src/lib/figures/), as `family/name` → scene. */
const scenes = {};
for (const file of readdirSync(new URL('./figures/', import.meta.url))) {
  if (['index.js', 'kit.js'].includes(file) || !file.endsWith('.js')) continue;
  for (const [key, scene] of Object.entries(await import(`./figures/${file}`))) scenes[`${file.slice(0, -3)}/${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`] = scene;
}

/**
 * Two additions to Markdown in posts.
 *
 * 1. An algorithm box, from a fenced block. The first line is the title; `Require:` / `Ensure:` lines
 *    are not numbered; every other line is, and two spaces of indentation make one level. `$…$` is math,
 *    and control words at the start and end of a line are set in bold.
 *
 *    ```algorithm
 *    Algorithm 2: Safe softmax
 *    for $k \leftarrow 1, V$ do
 *      $m_k \leftarrow \max(m_{k-1}, x_k)$
 *    end for
 *    ```
 *
 * 2. An animated figure from src/lib/figures/, as `family/name`: `![description](figure:gpu/block-tiling "Caption")`.
 *    The description is what screen readers get; the caption is shown and may contain [links](https://…).
 */
const el = (tagName, properties, children = []) => ({ type: 'element', tagName, properties, children });
const txt = (value) => ({ type: 'text', value });
const node = (hast) => ({ type: 'custom', data: { hName: hast.tagName, hProperties: hast.properties, hChildren: hast.children } });

const START = /^(end for|end while|end if|for all|for|while|if|else if|else|return)\b/i;
const END = /\b(do|then)$/;

/** Plain text with `$…$` math (rendered by rehype-katex) and bold control words. */
function inline(line) {
  const out = [];
  let rest = line;
  const start = rest.match(START);
  if (start) {
    out.push(el('strong', {}, [txt(start[0])]));
    rest = rest.slice(start[0].length);
  }
  const end = rest.match(END);
  if (end) rest = rest.slice(0, -end[0].length);
  for (const [i, part] of rest.split(/\$([^$]+)\$/).entries()) {
    if (i % 2) out.push(el('code', { className: ['language-math', 'math-inline'] }, [txt(part)]));
    else if (part) out.push(txt(part));
  }
  if (end) out.push(el('strong', {}, [txt(end[0])]));
  return out;
}

function algorithm(source) {
  const [title, ...lines] = source.split('\n').filter((l) => l.trim());
  const [, label, name] = title.match(/^(Algorithm[^:]*):\s*(.*)$/) ?? [, 'Algorithm', title];
  const io = [];
  const steps = [];
  for (const line of lines) {
    const head = line.match(/^(Require|Ensure):\s*(.*)$/);
    if (head) io.push(el('p', { className: ['algo-io'] }, [el('strong', {}, [txt(`${head[1]}: `)]), ...inline(head[2])]));
    else {
      const level = Math.floor(line.match(/^ */)[0].length / 2);
      steps.push(el('li', level ? { style: `--level: ${level}` } : {}, [el('div', {}, inline(line.trim()))]));
    }
  }
  return node(
    el('figure', { className: ['algorithm'], lang: 'en' }, [
      el('figcaption', {}, [el('strong', {}, [txt(label)]), txt(` ${name}`)]),
      ...io,
      el('ol', {}, steps),
    ]),
  );
}

function figure({ url, alt, title }) {
  const name = url.slice('figure:'.length);
  if (!scenes[name]) throw new Error(`Unknown figure "${name}". Known figures: ${Object.keys(scenes).join(', ')}.`);
  const [wide, narrow] = scenes[name].size;
  const caption = (title ?? '').split(/\[([^\]]+)\]\((https?:[^)]+)\)/).flatMap((part, i, all) =>
    i % 3 === 0 ? (part ? [txt(part)] : []) : i % 3 === 1 ? [el('a', { href: all[i + 1] }, [txt(part)])] : [],
  );
  return node(
    el('figure', { className: ['anim'], dataFigure: name, style: `--wide: ${wide.join(' / ')}; --narrow: ${narrow.join(' / ')}` }, [
      el('div', { className: ['anim-stage'] }, [el('canvas', { role: 'img', ariaLabel: alt ?? '' })]),
      el('noscript', {}, [el('p', {}, [txt(alt ?? '')])]),
      ...(caption.length ? [el('figcaption', {}, caption)] : []),
    ]),
  );
}

export default function remarkFigures() {
  return (tree) => {
    visit(tree, 'code', (code, index, parent) => {
      if (code.lang === 'algorithm') parent.children[index] = algorithm(code.value);
    });
    // A figure is a block, so a paragraph that contains one is split around it.
    visit(tree, 'paragraph', (p, index, parent) => {
      const isFigure = (c) => c.type === 'image' && c.url.startsWith('figure:');
      if (!p.children.some(isFigure)) return;
      const blocks = [];
      let run = [];
      const flush = () => {
        const blank = (c) => c.type === 'break' || (c.type === 'text' && !c.value.trim());
        while (run.length && blank(run[0])) run.shift();
        while (run.length && blank(run.at(-1))) run.pop();
        if (run.length) blocks.push({ type: 'paragraph', children: run });
        run = [];
      };
      for (const child of p.children) {
        if (isFigure(child)) {
          flush();
          blocks.push(figure(child));
        } else run.push(child);
      }
      flush();
      parent.children.splice(index, 1, ...blocks);
      return [SKIP, index + blocks.length];
    });
  };
}
