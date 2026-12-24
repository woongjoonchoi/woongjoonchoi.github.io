/** Drawing helpers shared by the figures. `g` holds the state of the frame being drawn. */
export const { sin, cos, abs, min, max, floor, hypot, PI, round } = Math;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
/** Progress of t from a to b, eased. */
export const S = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
export const hash = (n) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };

/* The colours of the Research film. `warm` and `cool` are for data series: checked for colour-blind readers. */
export const THEMES = {
  light: { bg: '#fbf8f2', sheet: '#fffdf8', ink: '#1f1b17', muted: '#5c544b', faint: '#776e63', line: '#d7cdbd', soft: '#ebe4d6', rust: '#a2442c', ochre: '#c08a35', teal: '#3f7278', moss: '#75824a', plum: '#7d5468', warm: '#a2442c', cool: '#0a7a9e' },
  dark: { bg: '#1c1a17', sheet: '#23201d', ink: '#ece6dc', muted: '#b3a99b', faint: '#918778', line: '#4a433a', soft: '#302c27', rust: '#ec9a7d', ochre: '#dfb364', teal: '#7fb4b8', moss: '#aab97a', plum: '#c495aa', warm: '#e0805f', cool: '#2f9fb3' },
};
/** ctx, C (colours), W, H, M (narrow layout), ko, mouse ([x, y] while the pointer is over the figure) */
export const g = { ctx: null, C: THEMES.light, W: 720, H: 400, M: false, ko: false, mouse: null };

export const alpha = (hex, a) => { const [r, v, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return `rgba(${r},${v},${b},${clamp(a)})`; };
const SANS = "'Inter Variable', 'Pretendard Variable', Pretendard, system-ui, sans-serif", SERIF = "'Newsreader Variable', 'Noto Serif KR', Georgia, serif";
/** o: al(ign), w(eight), it(alic serif, for symbols), bl (baseline) */
export function text(s, x, y, size, col = g.C.ink, o = {}) {
  const { ctx } = g;
  ctx.font = `${o.it ? 'italic ' : ''}${o.w || 400} ${size}px ${o.it ? SERIF : SANS}`;
  ctx.textAlign = o.al || 'left'; ctx.textBaseline = o.bl || 'alphabetic'; ctx.fillStyle = col; ctx.fillText(s, x, y);
  return ctx.measureText(s).width;
}
/** An italic symbol with a subscript, centred on x. */
export function sym(s, sub, x, y, size, col = g.C.ink) {
  const { ctx } = g, small = size * 0.68;
  ctx.font = `italic 400 ${size}px ${SERIF}`; const a = ctx.measureText(s).width;
  ctx.font = `italic 400 ${small}px ${SERIF}`; const b = ctx.measureText(sub).width;
  text(s, x - (a + b) / 2, y, size, col, { it: 1 }); text(sub, x - (a + b) / 2 + a, y + size * 0.22, small, col, { it: 1 });
}
export const box = (x, y, w, h, fill, stroke, lw = 1, r = 0) => { const { ctx } = g; ctx.beginPath(); r ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };
export const line = (x1, y1, x2, y2, col, w = 1, dash) => { const { ctx } = g; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); };
export const disc = (x, y, r, col) => { const { ctx } = g; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, PI * 2); ctx.fill(); };
export function arrow(x1, y1, x2, y2, col, w = 1.5, k = 1) {
  if (k <= 0) return;
  const { ctx } = g, X = lerp(x1, x2, k), Y = lerp(y1, y2, k), d = hypot(X - x1, Y - y1) || 1, ux = (X - x1) / d, uy = (Y - y1) / d, s = min(4 + w * 2.2, d);
  line(x1, y1, X - ux * s * 0.8, Y - uy * s * 0.8, col, w);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - ux * s - uy * s * 0.5, Y - uy * s + ux * s * 0.5); ctx.lineTo(X - ux * s + uy * s * 0.5, Y - uy * s - ux * s * 0.5); ctx.fill();
}
/** Grid lines inside a rectangle. */
export const grid = (x, y, w, h, cols, rows, col, lw = 0.75) => { for (let i = 1; i < cols; i++) line(x + (w * i) / cols, y, x + (w * i) / cols, y + h, col, lw); for (let j = 1; j < rows; j++) line(x, y + (h * j) / rows, x + w, y + (h * j) / rows, col, lw); };
/** Picks the text for the language of the page. */
export const tr = (en, ko) => (g.ko ? ko : en);
