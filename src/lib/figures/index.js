/**
 * Plays the animated figures of a post: `<figure data-figure="family/name">`, written by src/lib/remark-figures.mjs.
 *
 * Like the Research film, every frame is a pure function of time, so a figure can be paused, scrubbed and
 * looped. A figure plays only while it is on screen. Under prefers-reduced-motion it shows one still
 * frame and plays only if asked.
 */
import { g, THEMES } from './kit.js';

/* One file per family of figures; a page loads only the families it uses. */
const families = import.meta.glob(['./*.js', '!./index.js', '!./kit.js']);
const dark = matchMedia('(prefers-color-scheme: dark)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const theme = () => { const set = document.documentElement.dataset.theme; return THEMES[set === 'dark' || (set !== 'light' && dark.matches) ? 'dark' : 'light']; };
const ICON = { play: 'M3 1l10 6-10 6z', pause: 'M2 1h3.6v12H2zM8.4 1H12v12H8.4z' };

export function mount(fig, scene) {
  const canvas = fig.querySelector('canvas'), stage = canvas.parentElement, ctx = canvas.getContext('2d');
  const ko = fig.closest('[lang]')?.lang === 'ko', L = ko ? { play: '재생', pause: '멈춤', pos: '재생 위치' } : { play: 'Play', pause: 'Pause', pos: 'Position' };
  let t = calm.matches ? scene.still : 0, playing = !calm.matches, visible = false, raf = 0, last = 0, shown = -1, mouse = null;

  const bar = document.createElement('div'); bar.className = 'anim-bar';
  bar.innerHTML = `<button type="button"><svg viewBox="0 0 14 14" aria-hidden="true"><path/></svg></button><input type="range" min="0" max="${scene.dur}" step="0.05" aria-label="${L.pos}">`;
  const [button, range] = bar.children, icon = bar.querySelector('path');
  // All steps share one cell, so the text can change without moving the page.
  const list = document.createElement('div'); list.className = 'anim-steps';
  const steps = scene.steps.map((s) => { const p = document.createElement('p'); p.textContent = s[ko ? 2 : 1]; list.append(p); return p; });
  stage.after(bar, list);

  const draw = () => {
    const narrow = stage.clientWidth < 520, [W, H] = scene.size[narrow ? 1 : 0], dpr = Math.min(2, devicePixelRatio || 1), k = (stage.clientWidth / W) * dpr, w = Math.round(W * k), h = Math.round(H * k);
    if (!w) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    Object.assign(g, { ctx, C: theme(), W, H, M: narrow, ko, mouse: mouse && [(mouse[0] / stage.clientWidth) * W, (mouse[1] / stage.clientWidth) * W] });
    ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, W, H); scene.draw(t);
    const now = scene.steps.findLastIndex((s) => t >= s[0]);
    if (now !== shown) { steps.forEach((p, i) => p.classList.toggle('on', i === now)); shown = now; }
    range.value = t; range.style.setProperty('--at', `${(t / scene.dur) * 100}%`);
  };
  const tick = (ms) => { raf = 0; if (last) t = (t + Math.min(0.1, (ms - last) / 1000)) % scene.dur; last = ms; draw(); run(); };
  const run = () => { if (playing && visible) raf ||= requestAnimationFrame(tick); else { cancelAnimationFrame(raf); raf = 0; last = 0; } };
  const set = (on) => { playing = on; icon.setAttribute('d', ICON[on ? 'pause' : 'play']); button.setAttribute('aria-label', on ? L.pause : L.play); run(); };

  button.addEventListener('click', () => set(!playing));
  range.addEventListener('input', () => { set(false); t = Math.min(+range.value, scene.dur - 0.001); draw(); });
  canvas.addEventListener('pointermove', (e) => { mouse = [e.offsetX, e.offsetY]; draw(); });
  canvas.addEventListener('pointerleave', () => { mouse = null; draw(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: 0.25 }).observe(fig);
  new ResizeObserver(draw).observe(stage);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  dark.addEventListener('change', draw);
  document.fonts?.ready.then(draw);
  set(playing); draw();
  fig.seek = (v) => { set(false); t = v; draw(); };
}

export default () =>
  document.querySelectorAll('figure[data-figure]').forEach(async (fig) => {
    const [family, name] = fig.dataset.figure.split('/');
    mount(fig, (await families[`./${family}.js`]())[name.replace(/-./g, (c) => c[1].toUpperCase())]);
  });
