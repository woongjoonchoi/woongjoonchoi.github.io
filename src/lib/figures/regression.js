/**
 * Figures for the posts on curve fitting (PRML chapter 1), polynomial regression and categorical data.
 * Data is `cool`, the fitted model is `warm`, the function behind the data is `moss` and dashed.
 * Every fit is a real least-squares solution, computed once when the module loads.
 */
import { g, PI, S, abs, alpha, arrow, box, clamp, disc, floor, hash, hypot, lerp, line, max, min, round, sin, sym, text, tr } from './kit.js';

const range = (n) => [...Array(n).keys()];
const num = (v, d = 0) => v.toFixed(d).replace('-', '−');
/** A normally distributed number (Box and Muller) that is the same on every load. */
const normal = (i) => Math.sqrt(-2 * Math.log(hash(i) + 1e-9)) * sin(2 * PI * hash(i + 0.5));

/* ---------- least squares ---------- */
/** min |Aw − b|² by Householder QR. The normal equations would lose all digits at order 9. */
function solve(A, b) {
  A = A.map((r) => [...r]); b = [...b];
  const m = A.length, n = A[0].length;
  for (let k = 0; k < n; k++) {
    let s = 0; for (let i = k; i < m; i++) s += A[i][k] ** 2;
    const v = A.map((r) => r[k]), d = A[k][k] > 0 ? -Math.sqrt(s) : Math.sqrt(s); v[k] -= d;
    let vv = 0; for (let i = k; i < m; i++) vv += v[i] ** 2; if (!vv) continue;
    const flip = (get, set) => { let q = 0; for (let i = k; i < m; i++) q += v[i] * get(i); q *= 2 / vv; for (let i = k; i < m; i++) set(i, get(i) - q * v[i]); };
    for (let j = k; j < n; j++) flip((i) => A[i][j], (i, z) => { A[i][j] = z; });
    flip((i) => b[i], (i, z) => { b[i] = z; });
  }
  const w = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * w[j]; w[i] = s / A[i][i]; }
  return w;
}
/** Polynomial of order M; `ridge` is the λ of the regularised error, which adds one row √λ·w = 0 per coefficient. */
function polyfit(pts, M, ridge = 0) {
  const A = pts.map(([x]) => range(M + 1).map((j) => x ** j)), b = pts.map((p) => p[1]);
  if (ridge) range(M + 1).forEach((j) => { A.push(range(M + 1).map((q) => (q === j ? Math.sqrt(ridge) : 0))); b.push(0); });
  return solve(A, b);
}
const poly = (w) => (x) => w.reduceRight((s, c) => s * x + c, 0);
/** From one model to the next, for k from 0 to 1. */
const blend = (f, h, k) => (k <= 0 ? f : k >= 1 ? h : (x) => lerp(f(x), h(x), k));
const wave = (x) => sin(2 * PI * x);

/* ---------- a plot: scales, axes, curves ---------- */
const plane = (x, y, w, h, [a, b], [c, d]) => ({ x, y, w, h, a, b, X: (v) => x + ((v - a) / (b - a)) * w, Y: (v) => y + h - ((v - c) / (d - c)) * h });
function axes(p, xs, ys, xl, yl, fs = g.M ? 12.5 : 13.5) {
  const { C } = g;
  ys.forEach((v) => { line(p.x, p.Y(v), p.x + p.w, p.Y(v), C.soft, 1); text(num(v, v % 1 ? 1 : 0), p.x - 7, p.Y(v), fs, C.muted, { al: 'right', bl: 'middle' }); });
  line(p.x, p.y, p.x, p.y + p.h, C.line, 1.25); line(p.x, p.y + p.h, p.x + p.w, p.y + p.h, C.line, 1.25);
  xs.forEach((v) => { line(p.X(v), p.y + p.h, p.X(v), p.y + p.h + 4, C.line, 1); text(num(v, v % 1 ? 1 : 0), p.X(v), p.y + p.h + 18, fs, C.muted, { al: 'center' }); });
  if (xl) xl.length > 1 ? text(xl, p.x + p.w / 2, p.y + p.h + 36, fs, C.muted, { al: 'center' }) : text(xl, p.x + p.w - 2, p.y + p.h - 8, fs + 4, C.muted, { al: 'right', it: 1 });
  if (yl) yl.length > 1 ? text(yl, p.x - 24, p.y - 10, fs, C.muted) : text(yl, p.x + 8, p.y + 12, fs + 4, C.muted, { it: 1 });
}
function curve(p, f, col, lw = 2.25, to = p.b, dash, from = p.a) {
  const { ctx } = g, n = 160; ctx.save(); ctx.beginPath(); ctx.rect(p.x, p.y, p.w, p.h); ctx.clip();
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); ctx.beginPath();
  // values far outside the plot are clamped: some canvases drop segments with huge coordinates
  for (let i = 0; i <= n; i++) { const x = lerp(from, to, i / n); ctx.lineTo(p.X(x), clamp(p.Y(f(x)), p.y - 4000, p.y + 4000)); } ctx.stroke(); ctx.restore();
}
const dot = (x, y, r = g.M ? 4 : 4.5, k = 1) => { if (k <= 0) return; disc(x, y, (r + 1.5) * k, g.C.bg); disc(x, y, r * k, g.C.cool); };
const points = (p, pts, r, k = 1) => pts.forEach(([x, y]) => dot(p.X(x), p.Y(y), r, k));
/** Legend entries in one row: [label, colour, dashed or 'dot']. */
function legend(x, y, items, fs = g.M ? 12.5 : 13.5) {
  for (const [s, col, kind] of items) { kind === 'dot' ? disc(x + 6, y - 4, 4.5, col) : line(x, y - 4, x + 20, y - 4, col, 2.5, kind ? [5, 4] : []); x += (kind === 'dot' ? 17 : 27); x += text(s, x, y, fs, g.C.muted) + (g.M ? 14 : 22); }
}

/* ---------- PRML chapter 1 ---------- */
/* The ten points of the book. Our fits to them reproduce the coefficients of Table 1.1. */
const TEN = [0.349486, 0.830839, 1.007332, 0.971507, 0.133066, 0.166823, -0.848307, -0.445686, -0.563567, 0.261502].map((t, i) => [i / 9, t]);
const ORDER = range(10).map((M) => poly(polyfit(TEN, M)));
const UNIT = [-0.04, 1.04], TALL = [-1.6, 1.6];

/* Handwriting: one or two pen strokes per digit, in a unit square, turned into 28 × 28 pixels. */
const PEN = [
  [[0.5, 0.15, 0.3, 0.3, 0.27, 0.6, 0.42, 0.85, 0.65, 0.8, 0.74, 0.5, 0.65, 0.22, 0.48, 0.15]], [[0.58, 0.14, 0.5, 0.5, 0.42, 0.86]],
  [[0.3, 0.3, 0.45, 0.15, 0.65, 0.22, 0.62, 0.45, 0.4, 0.68, 0.27, 0.84, 0.5, 0.82, 0.77, 0.83]], [[0.3, 0.2, 0.52, 0.14, 0.68, 0.26, 0.6, 0.42, 0.45, 0.48, 0.64, 0.55, 0.7, 0.72, 0.52, 0.86, 0.28, 0.8]],
  [[0.36, 0.15, 0.3, 0.35, 0.28, 0.52, 0.5, 0.54, 0.76, 0.5], [0.64, 0.16, 0.6, 0.5, 0.56, 0.86]], [[0.7, 0.15, 0.36, 0.17, 0.33, 0.43, 0.54, 0.41, 0.71, 0.58, 0.62, 0.8, 0.42, 0.86, 0.26, 0.78]],
  [[0.62, 0.14, 0.42, 0.3, 0.3, 0.55, 0.34, 0.78, 0.52, 0.86, 0.68, 0.74, 0.62, 0.57, 0.44, 0.56, 0.33, 0.68]], [[0.27, 0.18, 0.5, 0.18, 0.74, 0.17, 0.6, 0.42, 0.48, 0.65, 0.42, 0.87]],
  [[0.64, 0.24, 0.48, 0.14, 0.33, 0.26, 0.45, 0.44, 0.64, 0.6, 0.64, 0.78, 0.46, 0.86, 0.32, 0.74, 0.42, 0.56, 0.6, 0.4, 0.66, 0.26]], [[0.66, 0.3, 0.5, 0.16, 0.34, 0.28, 0.38, 0.46, 0.56, 0.46, 0.67, 0.3, 0.66, 0.55, 0.6, 0.87]],
];
/** For each digit, its pixels that are not blank: [column, row, darkness, when the pen gets there]. */
const DIGITS = PEN.map((strokes) => {
  const way = strokes.flatMap((s) => { const n = s.length / 2, at = (i, d) => s[clamp(i, 0, n - 1) * 2 + d]; return range((n - 1) * 8 + 1).map((q) => { const i = floor(q / 8), u = (q % 8) / 8; return [0, 1].map((d) => { const [a, b, c, e] = [-1, 0, 1, 2].map((o) => at(i + o, d)); return 14 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - e) * u * u + (3 * b - a - 3 * c + e) * u ** 3); }); }); });
  return range(784).flatMap((i) => { const x = i % 28, y = floor(i / 28); let ink = 0, when = 1; way.forEach(([a, b], q) => { const v = clamp(2 - hypot(a - x - 0.5, b - y - 0.5)); if (v > ink) { if (!ink) when = q / way.length; ink = v; } }); return ink ? [[x, y, ink, when]] : []; });
});
const SHOWN = [3, 5, 8];
export const handwrittenDigits = {
  size: [[720, 330], [400, 390]],
  dur: 15, still: 4.2,
  steps: [
    [0, 'A handwritten digit is an image of 28 × 28 pixels.', '손글씨 숫자는 28 × 28 픽셀의 이미지입니다.'],
    [1.8, 'Read row by row, it becomes a vector of 784 numbers. That vector is the input of the classifier.', '한 행씩 읽으면 숫자 784개로 된 벡터가 됩니다. 이 벡터가 classifier의 입력입니다.'],
    [5, 'Another digit gives another vector of the same length. The task is to tell which of the ten digits it is.', '다른 숫자는 길이가 같은 다른 벡터가 됩니다. 이 벡터가 열 개의 숫자 중 무엇인지 맞히는 것이 과제입니다.'],
  ],
  draw(t) {
    const { C, W, H, M, ctx } = g, q = min(2, floor(t / 5)), k = t - q * 5, d = SHOWN[q], c = M ? 7 : 8, s = 28 * c, x = M ? 12 : 24, y = 12, pen = clamp(k / 1.7), row = clamp((k - 1.9) / 2) * 28;
    const ink = (list, X, Y, u, till, col) => { ctx.fillStyle = col; for (const [a, b, v, w] of list) if (w <= till) { ctx.globalAlpha = v; ctx.fillRect(X + a * u, Y + b * u, u, u); } ctx.globalAlpha = 1; };
    box(x, y, s, s, C.sheet, C.line, 1); for (let i = 7; i < 28; i += 7) { line(x + i * c, y, x + i * c, y + s, C.soft, 1); line(x, y + i * c, x + s, y + i * c, C.soft, 1); }
    ink(DIGITS[d], x, y, c, pen, C.cool);
    if (row > 0 && row < 28) box(x - 2, y + floor(row) * c, s + 4, c, alpha(C.warm, 0.25), C.warm, 1.25);
    // all ten classes
    const u = M ? 1.6 : 2.4, tw = 28 * u, gx = M ? 58 : 84, tx = M ? x + s + 18 : 300, ty = M ? 12 : 20, cols = M ? 2 : 5, gy = M ? 38 : 96, rows = M ? 5 : 2;
    const cell = M ? { w: 76, h: s / 5 } : { w: gx - 4, h: 104 };
    for (let i = 0; i < 10; i++) { const X = tx + (i % cols) * (cell.w + (M ? 2 : 0)), Y = ty + floor(i / cols) * cell.h, on = i === d && k > 0.4; if (on) box(X, Y, tw + 8, min(cell.h - 2, tw + 8), alpha(C.warm, 0.12), C.warm, 1.5, 4); ink(DIGITS[i], X + 4, Y + (M ? 0 : 4) - (M ? 1 : 0), M ? 1.35 : u, 1, on ? C.cool : C.faint); }
    // the vector
    const vx = x, vw = W - 2 * x, vy = M ? 262 : H - 60, vh = 28;
    text('x', vx, vy - 9, 19, C.ink, { it: 1 }); text(tr('= 784 numbers, row after row', '= 숫자 784개, 행 순서대로'), vx + 16, vy - 9, 14, C.muted);
    box(vx, vy, vw, vh, C.sheet, C.line, 1); const cw = vw / 784;
    for (const [a, b, v] of DIGITS[d]) if (b < floor(row)) box(vx + (b * 28 + a) * cw, vy + 1, max(cw, 1), vh - 2, alpha(C.cool, v));
    if (row > 0 && row < 28) { line(vx + row * 28 * cw, vy - 4, vx + row * 28 * cw, vy + vh + 4, C.warm, 2); }
    for (const [v, al] of [[1, 'left'], [784, 'right']]) text(`${v}`, v === 1 ? vx : vx + vw, vy + vh + 18, 13, C.muted, { al });
    if (M) { const r = min(27, floor(row)), y2 = vy + 70; text(tr(`Row ${r + 1} of the image:`, `이미지의 ${r + 1}번째 행:`), vx, y2, 14, C.muted); const z = vw / 28; box(vx, y2 + 12, vw, z * 1.6, C.sheet, C.line, 1); for (const [a, b, v] of DIGITS[d]) if (b === r) box(vx + a * z, y2 + 12, z, z * 1.6, alpha(C.cool, v)); for (let i = 1; i < 28; i++) line(vx + i * z, y2 + 12, vx + i * z, y2 + 12 + z * 1.6, C.soft, 1); }
  },
};

export const sineData = {
  size: [[720, 350], [400, 330]],
  dur: 13, still: 8,
  steps: [
    [0, 'The data comes from a known function, sin(2πx).', '데이터는 이미 알고 있는 함수 sin(2πx)에서 만듭니다.'],
    [2.2, 'At ten values of x, a random error is added to the function. This gives the targets t.', 'x 값 열 개에서 함수에 임의의 오차를 더합니다. 이 값이 target t입니다.'],
    [8.6, 'The model sees only the ten points. For a new x it has to predict t without the curve.', '모델은 점 열 개만 봅니다. 곡선을 모르는 채로 새로운 x의 t를 예측해야 합니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, p = plane(M ? 34 : 50, 34, W - (M ? 46 : 70), H - 66, UNIT, TALL), hide = S(t, 8.6, 9.6) * (1 - S(t, 12.4, 13));
    axes(p, [0, 1], [-1, 0, 1], 'x', 't'); legend(p.x, 18, [['sin(2πx)', C.moss, true], ['training data', C.cool, 'dot']]);
    curve(p, wave, alpha(C.moss, 1 - 0.85 * hide), 2.25, max(0.001, S(t, 0.2, 2)), [7, 5], 0);
    TEN.forEach(([x, v], i) => { const k = t - 2.4 - i * 0.55, y0 = p.Y(wave(x)), y = lerp(y0, p.Y(v), S(k, 0.1, 0.55)); if (k < 0) return; line(p.X(x), y0, p.X(x), y, alpha(C.ochre, 1 - hide), 2); dot(p.X(x), y, undefined, clamp(k / 0.15)); });
    if (hide > 0) { const x = 0.61, X = p.X(x); line(X, p.y, X, p.y + p.h, alpha(C.warm, hide), 1.5, [3, 4]); text('?', X, p.Y(-0.3) + 24 * (abs(((t * 0.35) % 2) - 1) - 0.5), 30, alpha(C.warm, hide), { al: 'center', w: 600 }); text('x', X + 8, p.y + p.h - 8, 18, alpha(C.warm, hide), { it: 1 }); text('^', X + 9, p.y + p.h - 13, 15, alpha(C.warm, hide)); }
  },
};

/* From an arbitrary cubic to the best one, in a straight line: the error is convex, so it only falls. */
const W0 = [-0.75, 1.5, 0, 0], W1 = polyfit(TEN, 3);
export const sumOfSquares = {
  size: [[720, 380], [400, 420]],
  dur: 13, still: 3,
  steps: [
    [0, 'For each point, take the vertical distance between the target and the model, and square it.', '점마다 target과 모델 사이의 수직 거리를 재고 제곱합니다.'],
    [3.6, 'E(w) is half the sum of these squares. Changing w moves the curve, and the squares change with it.', 'E(w)는 이 제곱을 모두 더한 값의 절반입니다. w를 바꾸면 곡선이 움직이고 정사각형의 크기도 바뀝니다.'],
    [9.4, 'At w* the total is as small as it can be for this model, here a cubic.', 'w*에서 합이 가장 작아집니다. 여기서 모델은 3차식입니다.'],
  ],
  draw(t) {
    const { C, W, H, M, ctx } = g, bar = 40, p = plane(M ? 34 : 50, 14, M ? W - 46 : W - 180, M ? H - 122 : H - 46, [-0.06, 1.06], [-1.55, 1.55]), k = S(t, 3.8, 9.2), w = W0.map((v, i) => lerp(v, W1[i], k)), f = poly(w), r = TEN.map(([x, v]) => v - f(x)), E = r.reduce((s, v) => s + v * v, 0) / 2;
    axes(p, [0, 1], [-1, 0, 1], 'x', 't'); ctx.save(); ctx.beginPath(); ctx.rect(p.x, p.y, p.w, p.h); ctx.clip();
    TEN.forEach(([x, v], i) => { const on = S(t, 0.4 + i * 0.22, 1 + i * 0.22), y1 = p.Y(f(x)), y2 = p.Y(v), s = abs(y1 - y2) * S(t, 1 + i * 0.22, 1.6 + i * 0.22); box(x > 0.7 ? p.X(x) - s : p.X(x), min(y1, y2), s, abs(y1 - y2), alpha(C.ochre, 0.2), alpha(C.ochre, 0.7), 1); line(p.X(x), y1, p.X(x), lerp(y1, y2, on), C.ochre, 2.5); });
    ctx.restore(); curve(p, f, C.warm, 2.5); points(p, TEN);
    // the same squares, stacked: the length of the bar is E(w)
    const full = 5.3, on = (i) => S(t, 1.2 + i * 0.22, 1.9 + i * 0.22), L = M ? p.w : p.h; let at = 0;
    const bx = M ? p.x : W - 86, by = M ? H - 62 : p.y; box(bx, by, M ? L : bar, M ? 26 : L, alpha(C.ochre, 0.06), C.line, 1, 3);
    r.forEach((v, i) => { const l = ((v * v) / 2 / full) * L * on(i); if (l > 0.3) M ? box(bx + at, by, l, 26, alpha(C.ochre, 0.55), C.bg, 1) : box(bx, by + L - at - l, bar, l, alpha(C.ochre, 0.55), C.bg, 1); at += l; });
    M ? text(`E(w) = ${E.toFixed(2)}`, bx, by + 46, 16, C.ink, { w: 600 }) : text(`E(w) = ${E.toFixed(2)}`, bx + bar / 2, H - 10, 16, C.ink, { al: 'center', w: 600 });
  },
};

/** The order shown at time t: each lasts `d` seconds, and the curve changes in the first half second. */
const climb = (t, d, last) => { const o = max(0, (t - 0.6) / d), i = min(last, floor(o)); return [i, i ? S(o - i, 0, 0.5 / d) : 1]; };
export const polynomialOrders = {
  size: [[720, 500], [400, 446]],
  dur: 14, still: 12,
  steps: [
    [0, 'Four polynomials are fitted to the same ten points. The order M rises by one at a time and stops at 0, 1, 3 and 9.', '같은 점 열 개에 다항식 네 개를 맞춥니다. 차수 M을 하나씩 올리며 0, 1, 3, 9에서 멈춥니다.'],
    [4.4, 'M = 0 and M = 1 are too simple. M = 3 is already close to sin(2πx).', 'M = 0과 M = 1은 너무 단순합니다. M = 3은 이미 sin(2πx)에 가깝습니다.'],
    [10.6, 'M = 9 passes through every point, so its error is 0, but it swings widely between them. This is overfitting.', 'M = 9는 모든 점을 지나므로 오차가 0이지만, 점과 점 사이에서 크게 흔들립니다. 이것이 overfitting입니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, l = M ? 26 : 40, gx = M ? 34 : 56, w = (W - l - gx - 10) / 2, h = (H - (M ? 92 : 98)) / 2;
    legend(l, 18, [['sin(2πx)', C.moss, true], ['fit', C.warm]]);
    [0, 1, 3, 9].forEach((goal, i) => {
      const p = plane(l + (i % 2) * (w + gx), 32 + floor(i / 2) * (h + 32), w, h, UNIT, TALL), [o, k] = climb(t, 1.1, goal);
      axes(p, [0, 1], [-1, 0, 1]); curve(p, wave, C.moss, 1.75, 1, [6, 5], 0); curve(p, blend(ORDER[max(0, o - 1)], ORDER[o], k), C.warm, 2.5, 1, null, 0); points(p, TEN, M ? 3 : 4);
      text(`M = ${o}`, p.x + p.w - 6, p.y + 18, M ? 14 : 16, o === goal ? C.ink : C.muted, { al: 'right', w: 600 });
    });
  },
};

/* RMS error as the post defines it, √(E/N). The test points are our own: 100 new values of x with noise of the same kind. */
const TEST = range(100).map((i) => { const x = (i + 0.5) / 100; return [x, wave(x) + 0.3 * normal(i + 40)]; });
const rms = (f, pts) => Math.sqrt(pts.reduce((s, [x, v]) => s + (f(x) - v) ** 2, 0) / 2 / pts.length);
const RMS = ORDER.map((f) => [rms(f, TEN), rms(f, TEST)]);
export const rmsByOrder = {
  size: [[720, 330], [400, 470]],
  dur: 14, still: 12.4,
  steps: [
    [0, 'For each order M, the model is fitted to the ten training points, and the error is measured on training and test data.', '차수 M마다 training 점 열 개에 모델을 맞추고, training data와 test data에서 오차를 잽니다.'],
    [4.6, 'From M = 3 on, both errors stay almost the same.', 'M = 3부터는 두 오차가 거의 그대로입니다.'],
    [10.6, 'At M = 9 the training error is 0 and the test error jumps: the model has fitted the noise.', 'M = 9에서 training error는 0이 되고 test error는 급격히 커집니다. 모델이 noise까지 맞춘 것입니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, [o, k] = climb(t, 1.1, 9), fit = plane(M ? 34 : 40, 34, M ? W - 46 : 250, M ? 150 : H - 66, UNIT, TALL), p = plane(M ? 38 : 356, M ? 238 : 34, M ? W - 52 : W - 376, M ? H - 284 : H - 80, [-0.4, 9.4], [0, 1]);
    axes(fit, [0, 1], [-1, 0, 1]); TEST.forEach(([x, v], i) => { if (i % 2) disc(fit.X(x), fit.Y(v), 2, alpha(C.warm, 0.35)); }); curve(fit, blend(ORDER[max(0, o - 1)], ORDER[o], k), C.ink, 2, 1, null, 0); points(fit, TEN, 3.5); text(`M = ${o}`, fit.x + fit.w - 4, 24, 15, C.ink, { al: 'right', w: 600 });
    axes(p, range(4).map((i) => i * 3), [0, 0.5, 1], tr('order M', '차수 M')); text('RMS', p.x - 4, p.y - 12, 13, C.muted);
    [['Training', C.cool, 0], ['Test', C.warm, 1]].forEach(([name, col, q]) => {
      const at = (i) => [p.X(i), p.Y(min(1.04, RMS[i][q]))];
      for (let i = 1; i <= o; i++) { const [a, b] = at(i - 1), [c, d] = at(i), f = i === o ? k : 1; line(a, b, lerp(a, c, f), lerp(b, d, f), col, 2.25, q ? [] : [6, 4]); }
      for (let i = 0; i <= o; i++) if (i < o || k > 0.9) { const [x, y] = at(i); disc(x, y, 5.5, C.bg); disc(x, y, 4, col); }
      const x = p.x + (M ? 42 : 60) + q * (M ? 150 : 140); line(x, p.y - 16, x + 18, p.y - 16, col, 2.5, q ? [] : [6, 4]); const z = text(name, x + 24, p.y - 12, 13.5, C.muted); text(RMS[o][q].toFixed(2), x + 30 + z, p.y - 12, 13.5, C.ink, { w: 700 });
    });
  },
};

/* Order 9 with more and more data: the ten points of the book, then our own, at evenly spread x. */
const MORE = [...TEN, ...range(90).map((i) => { const x = ((i + 1) * 0.6180339887) % 1; return [x, wave(x) + 0.3 * normal(i + 7)]; })];
const GROWN = range(91).map((i) => poly(polyfit(MORE.slice(0, i + 10), 9)));
export const dataSize = {
  size: [[720, 380], [400, 340]],
  dur: 14, still: 12.8,
  steps: [
    [0, 'A polynomial of order 9 with ten coefficients, fitted to ten points, swings from point to point.', '계수가 열 개인 9차 다항식을 점 열 개에 맞추면 점 사이에서 크게 흔들립니다.'],
    [2, 'Points are added one by one, and the same model is fitted again each time.', '점을 하나씩 더하고, 그때마다 같은 모델을 다시 맞춥니다.'],
    [8.6, 'With 100 points the curve lies close to sin(2πx), although the model is as complex as before.', '점이 100개가 되면 모델의 복잡도는 그대로인데도 곡선이 sin(2πx)에 가까워집니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, p = plane(M ? 34 : 50, 34, W - (M ? 46 : 70), H - 66, UNIT, [-1.9, 1.9]), q = clamp((t - 2) / 10) ** 1.8 * 90, i = floor(q);
    axes(p, [0, 1], [-1, 0, 1], 'x', 't'); legend(p.x, 18, [['sin(2πx)', C.moss, true], ['fit, M = 9', C.warm]]); text(`N = ${10 + i}`, W - (M ? 12 : 20), 20, 18, C.ink, { al: 'right', w: 600 });
    MORE.slice(0, 10 + i).forEach(([x, v], j) => dot(p.X(x), p.Y(v), M ? 3 : 4, j < 9 + i || i === 0 || i === 90 ? 1 : 1.3 - 0.3 * clamp((q - i) * 2)));
    curve(p, wave, C.moss, 2, 1, [6, 5], 0); curve(p, blend(GROWN[i], GROWN[min(90, i + 1)], S(q - i, 0.4, 1)), C.warm, 2.75, 1, null, 0);
  },
};

/* The same order-9 model with the penalty λ/2·|w|², at 81 values of ln λ from −40 to 0. */
const RIDGE = range(81).map((i) => polyfit(TEN, 9, Math.exp(-40 + i / 2))), FREE = polyfit(TEN, 9);
export const regularization = {
  size: [[720, 360], [400, 500]],
  dur: 15, still: 7.6,
  steps: [
    [0, 'Without a penalty, the model of order 9 overfits, and its coefficients reach a million.', 'Penalty가 없으면 9차 모델은 overfitting하고, 계수의 크기는 백만에 이릅니다.'],
    [2, 'As λ grows, large coefficients cost more. They shrink, and the curve becomes smooth.', 'λ가 커지면 큰 계수의 비용도 커집니다. 계수가 줄어들고 곡선이 매끄러워집니다.'],
    [6.6, 'At ln λ = −18 the fit follows the data without swinging.', 'ln λ = −18에서는 흔들리지 않으면서 데이터를 따라갑니다.'],
    [9.4, 'At ln λ = 0 the penalty is too strong, and the model can no longer follow the data.', 'ln λ = 0에서는 penalty가 너무 강해서 모델이 데이터를 따라가지 못합니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, q = t < 9.4 ? lerp(0, 44, S(t, 2, 6.6)) : lerp(44, 80, S(t, 9.4, 12.6)), i = floor(q), free = 1 - S(t, 2, 2.4), w = RIDGE[i].map((v, j) => lerp(lerp(v, RIDGE[min(80, i + 1)][j], q - i), FREE[j], free));
    const p = plane(M ? 34 : 50, 34, M ? W - 46 : 380, M ? 230 : H - 66, UNIT, TALL), b = { x: M ? 46 : 500, y: M ? 330 : 50, w: M ? W - 58 : W - 516, h: M ? 118 : H - 96 };
    axes(p, [0, 1], [-1, 0, 1], 'x', 't'); curve(p, wave, C.moss, 2, 1, [6, 5], 0); curve(p, poly(w), C.warm, 2.75, 1, null, 0); points(p, TEN);
    legend(p.x, 18, [['sin(2πx)', C.moss, true], ['M = 9', C.warm]]); text(free > 0.5 ? 'λ = 0' : `ln λ = ${num(-40 + q / 2)}`, p.x + p.w, 20, 18, C.ink, { al: 'right', w: 600 });
    // sizes of the ten coefficients on a logarithmic scale
    text(tr('size of each coefficient', '계수의 크기'), b.x - (M ? 34 : 40), b.y - 16, 14, C.muted); const lg = (v) => clamp((Math.log10(abs(v) + 1e-9) + 2) / 8.4);
    [[0, '1'], [3, '10³'], [6, '10⁶']].forEach(([e, s]) => { const y = b.y + b.h * (1 - (e + 2) / 8.4); line(b.x, y, b.x + b.w, y, C.soft, 1); text(s, b.x - 7, y, 12.5, C.muted, { al: 'right', bl: 'middle' }); });
    w.forEach((v, j) => { const c = b.w / 10, h = lg(v) * b.h; box(b.x + j * c + 2, b.y + b.h - h, c - 4, h, alpha(C.warm, 0.8), null, 0, 2); sym('w', `${j}`, b.x + (j + 0.5) * c, b.y + b.h + 18, M ? 15 : 14.5, C.muted); }); line(b.x, b.y + b.h, b.x + b.w, b.y + b.h, C.line, 1.25);
  },
};

/* ---------- choosing features (points placed as in the author's sketches) ---------- */
const STRAIGHT = [[0.5, 0.35], [1.7, 1.2], [2.7, 1.95], [3.6, 1.8], [4.4, 2.9], [5.5, 3.6], [6.5, 4.1], [7.7, 4.65], [8.4, 4.8]];
const BENT = [[0.3, 0.5], [1, 1], [1.7, 1.7], [2.4, 2.25], [2.9, 3.2], [3.3, 3.9], [4, 4.3], [5, 4.6], [5.9, 4.5], [6.7, 4.9], [6.7, 4.4], [7.3, 5], [7.6, 4.4], [8.2, 5.3], [8.4, 4.3], [9, 5.5], [9.5, 5.6]];
const TERM = { x: (x) => x, 'x²': (x) => x * x, 'x³': (x) => x ** 3, '√x': (x) => Math.sqrt(max(0, x)) };
/** Fits `pts` with one feature more at a time, then follows the last curve to the right of the data. */
const features = (pts, names, steps) => {
  const fits = range(names.length + 1).map((n) => { const fs = [() => 1, ...names.slice(0, n).map((s) => TERM[s])], w = solve(pts.map(([x]) => fs.map((f) => f(x))), pts.map((p) => p[1])); return { w, f: (x) => fs.reduce((s, f, i) => s + w[i] * f(x), 0) }; });
  const last = 0.8 + names.length * 2.4, end = pts.at(-1)[0];
  return {
    size: [[720, 360], [400, 340]],
    dur: last + 7, still: last + 5, steps: steps(last),
    draw(t) {
      const { C, W, M, H } = g, p = plane(M ? 28 : 40, 40, W - (M ? 38 : 60), H - 66, [0, 16], [0, 8]), n = clamp(floor((t - 0.8) / 2.4) + 1, 0, names.length), k = n ? S(t, 0.8 + (n - 1) * 2.4, 1.7 + (n - 1) * 2.4) : 1, far = S(t, last + 0.4, last + 3.4), f = blend(fits[max(0, n - 1)].f, fits[n].f, k);
      box(p.X(end), p.y, p.x + p.w - p.X(end), p.h, alpha(C.faint, 0.09)); axes(p, [0, 4, 8, 12, 16], [0, 2, 4, 6, 8], 'x', 'y'); text(tr('no data here', '데이터 없음'), p.X((end + 16) / 2), p.y + p.h - 14, 13, C.muted, { al: 'center' });
      curve(p, f, C.warm, 2.75, lerp(end, 16, far)); if (far > 0 && far < 1) { const x = lerp(end, 16, far), y = p.Y(f(x)); if (y > p.y) disc(p.X(x), y, 5, C.warm); } points(p, pts);
      const eq = fits[n].w.reduce((s, v, i) => s + (i ? (v < 0 ? ' − ' : ' + ') : v < 0 ? '−' : '') + abs(v).toFixed(2) + (i ? ` ${names[i - 1]}` : ''), 'y = '); text(eq, p.x, 22, M ? 15 : 18, C.warm, { w: 600 });
    },
  };
};
export const oneFeature = features(STRAIGHT, ['x'], (e) => [
  [0, 'With no feature, the model is a constant: the mean of y.', 'Feature가 없으면 모델은 상수, 즉 y의 평균입니다.'],
  [0.8, 'One feature x turns it into a line, and the line already follows these points.', 'Feature x 하나를 쓰면 직선이 되고, 이 직선만으로 데이터를 잘 따라갑니다.'],
  [e + 0.4, 'More features are not needed here.', '여기서는 feature가 더 필요하지 않습니다.'],
]);
export const quadraticFeature = features(BENT, ['x', 'x²'], (e) => [
  [0, 'These points rise fast and then level off, so a line is not enough.', '빠르게 오르다가 완만해지는 데이터이므로 직선으로는 부족합니다.'],
  [3.2, 'With x² as a second feature, the least-squares fit is a parabola.', 'x²을 두 번째 feature로 더하면 least squares로 맞춘 모델은 포물선이 됩니다.'],
  [e + 0.4, 'A parabola has to turn. After its top it falls, although the data keeps rising.', '포물선은 방향이 바뀝니다. 데이터는 계속 증가하는데 모델은 꼭대기를 지나 떨어집니다.'],
]);
export const cubicFeature = features(BENT, ['x', 'x²', 'x³'], (e) => [
  [0, 'The same points, now with three features.', '같은 데이터에 feature를 세 개 씁니다.'],
  [5.6, 'With x³ the model no longer falls, and it is closer to the points than the parabola.', 'x³을 더하면 모델이 다시 떨어지지 않고, 포물선보다 데이터에 가까워집니다.'],
  [e + 0.4, 'But the cubic term soon wins, and the curve shoots up to the right of the data.', '하지만 곧 3차항이 커져서 데이터의 오른쪽에서 곡선이 급격히 올라갑니다.'],
]);
export const rootFeature = features(BENT, ['x', '√x'], (e) => [
  [0, 'The same points once more. This time the second feature is the square root of x.', '같은 데이터입니다. 이번에는 두 번째 feature로 x의 제곱근을 씁니다.'],
  [3.2, 'The square root rises fast at first and then slowly, like the data.', '제곱근은 데이터처럼 처음에는 빠르게, 나중에는 천천히 증가합니다.'],
  [e + 0.4, 'The curve goes on rising gently over the whole range shown, without a turn or a jump.', '곡선은 그림의 범위 안에서 꺾이거나 치솟지 않고 완만하게 계속 증가합니다.'],
]);

/* ---------- gradient descent for these models ---------- */
/** Gradient descent on ½(a·x² + b·y²). */
const descend = (a, b, x, y, lr, n) => { const out = [[x, y]]; for (let i = 0; i < n; i++) { x -= lr * a * x; y -= lr * b * y; out.push([x, y]); } return out; };
/** The part of a path that is walked after s steps (s may be fractional). */
function trail(P, s, col, lw = 2, r = 3) {
  const n = min(P.length - 1, floor(s)), f = min(1, s - n), { ctx } = g; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 0; i <= n; i++) ctx.lineTo(...P[i]);
  const tip = n < P.length - 1 ? [lerp(P[n][0], P[n + 1][0], f), lerp(P[n][1], P[n + 1][1], f)] : P[n]; ctx.lineTo(...tip); ctx.stroke(); for (let i = 0; i <= n; i++) disc(...P[i], r, col); disc(...tip, r + 2, col); return n;
}
const CURV = [1, 14]; // curvature along θ₁ and θ₂: the second feature is √14 ≈ 3.7 times as large
const START = [-2.6, 0.9], RAW = descend(CURV[0], CURV[1], ...START, 0.13, 24), EVEN = descend(1, 1, ...START, 0.6, 12);
const cost = (P, a, b) => P.map(([x, y]) => (a * x * x + b * y * y) / 2), JRAW = cost(RAW, ...CURV), JEVEN = cost(EVEN, 1, 1);
export const featureScaling = {
  size: [[720, 320], [400, 510]],
  dur: 14, still: 12.4,
  steps: [
    [0, 'Contours of the loss for two features of very different scale. A small change of θ₂ changes the loss far more than the same change of θ₁.', 'Scale이 크게 다른 두 feature의 loss 등고선입니다. 같은 크기로 바꿔도 θ₂가 θ₁보다 loss를 훨씬 크게 바꿉니다.'],
    [2.6, 'Gradient descent jumps across the narrow valley and moves slowly along it.', 'Gradient descent는 좁은 골짜기를 가로질러 튀고, 골짜기를 따라서는 느리게 움직입니다.'],
    [8, 'After scaling, the contours are round. The gradient points at the minimum, and a few steps are enough.', 'Scaling을 하면 등고선이 둥글어집니다. Gradient가 최솟값을 향하므로 몇 번의 step이면 충분합니다.'],
  ],
  draw(t) {
    const { C, W, H, M, ctx } = g, s = [clamp((t - 2.6) / 5) * 24, clamp((t - 8.2) / 3.6) * 12];
    [[tr('different scales', 'scale이 다를 때'), RAW, JRAW, CURV, C.warm], [tr('after scaling', 'scaling한 뒤'), EVEN, JEVEN, [1, 1], C.cool]].forEach(([name, P, J, [a, b], col], q) => {
      const w = M ? W - 24 : (W - 60) / 2, h = M ? 206 : H - 46, x = M ? 12 : 20 + q * (w + 20), y = (M ? 34 + q * 262 : 34), u = min(w / 6.4, h / 4.4), cx = x + w * 0.54, cy = y + h / 2;
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); for (const c of [0.12, 0.6, 1.6, 3.2, 5.6, 9]) { ctx.beginPath(); ctx.ellipse(cx, cy, Math.sqrt((2 * c) / a) * u, Math.sqrt((2 * c) / b) * u, 0, 0, 2 * PI); ctx.strokeStyle = C.line; ctx.lineWidth = 1.25; ctx.stroke(); } ctx.restore();
      box(x, y, w, h, null, C.line, 1, 4); line(cx - 6, cy, cx + 6, cy, C.ink, 1.5); line(cx, cy - 6, cx, cy + 6, C.ink, 1.5); sym('θ', '1', x + w - 14, y + h - 12, 17, C.muted); sym('θ', '2', x + 16, y + 20, 17, C.muted);
      const n = trail(P.map(([p, r]) => [cx + p * u, cy - r * u]), s[q], col, 1.75, 2.2); text(name, x, y - 11, 15, C.ink, { w: 600 }); text(`step ${n}, J = ${J[n].toFixed(3)}`, x + w, y - 11, 14, C.muted, { al: 'right' });
    });
  },
};

/** One parameter, J(θ) = θ²/2, so each step multiplies θ by 1 − α. */
const rate = (a, n, steps) => {
  const P = range(n + 1).map((i) => 1.9 * (1 - a) ** i), J = (v) => (v * v) / 2;
  return {
    size: [[720, 300], [400, 430]],
    dur: 13, still: 6, steps,
    draw(t) {
      const { C, W, H, M } = g, s = clamp((t - 0.8) / 10) * n, i = min(n, floor(s)), f = s - i, p = plane(M ? 30 : 40, 30, M ? W - 44 : 330, M ? 190 : H - 66, [-2.2, 2.2], [0, 2.4]), q = plane(M ? 34 : 430, M ? 266 : 30, M ? W - 48 : W - 450, M ? 116 : H - 76, [0, n], [0, 2]);
      curve(p, J, C.muted, 2); line(p.x, p.y + p.h, p.x + p.w, p.y + p.h, C.line, 1.25); text('θ', p.x + p.w - 4, p.y + p.h + 18, 17, C.muted, { it: 1, al: 'right' }); text('J(θ)', p.x, 20, 17, C.muted, { it: 1 }); text(`α = ${a}`, p.x + p.w, 20, 16, C.ink, { al: 'right', w: 600 });
      const at = (v) => [p.X(v), p.Y(J(v))], [mx, my] = at(0); line(mx, my - 6, mx, my + 6, C.ink, 1.5);
      for (let j = 0; j < i; j++) line(...at(P[j]), ...at(P[j + 1]), alpha(C.warm, 0.35 + 0.65 * clamp(1 - (i - j) / 8)), 1.75); if (i < n) arrow(...at(P[i]), ...at(P[i + 1]), C.warm, 2.25, S(f, 0, 0.8)); for (let j = 0; j <= i; j++) disc(...at(P[j]), M ? 3.2 : 3.6, C.warm); disc(...at(P[i]), 6, C.warm);
      axes(q, [0, n], [0, 1, 2], tr('updates', 'update 횟수')); text('J', q.x + 6, q.y - 8, 17, C.muted, { it: 1 }); text(J(P[i]).toFixed(3), q.x + q.w, q.y - 8, 15, C.ink, { al: 'right', w: 600 }); for (let j = 0; j <= i; j++) { if (j) line(q.X(j - 1), q.Y(J(P[j - 1])), q.X(j), q.Y(J(P[j])), C.warm, 2); disc(q.X(j), q.Y(J(P[j])), 3, C.warm); }
    },
  };
};
export const learningRateLarge = rate(1.93, 24, [
  [0, 'With a large learning rate, every step jumps over the minimum to the other side.', 'Learning rate가 크면 step마다 최솟값을 넘어 반대편으로 건너뜁니다.'],
  [4, 'The steps are long, but the loss falls little, because each landing point is almost as high as the last.', 'Step은 크지만 도착한 곳의 높이가 직전과 비슷해서 loss는 조금만 줄어듭니다.'],
  [8, 'On this curve, a rate above 2 would make the loss grow.', '이 곡선에서는 learning rate가 2보다 크면 loss가 오히려 커집니다.'],
]);
export const learningRateSmall = rate(0.03, 24, [
  [0, 'With a small learning rate, every step goes the right way.', 'Learning rate가 작으면 모든 step이 올바른 방향으로 갑니다.'],
  [4, 'But the steps are tiny. After 24 updates the minimum is still far away.', '하지만 step이 아주 작습니다. 24번 update해도 최솟값은 아직 멉니다.'],
]);
export const learningRateGood = rate(0.45, 8, [
  [0, 'With a suitable learning rate, every update lowers the loss by a good amount.', 'Learning rate가 적절하면 update마다 loss가 충분히 줄어듭니다.'],
  [6, 'The steps get shorter near the minimum by themselves, because the slope gets smaller.', '최솟값에 가까워지면 기울기가 작아지므로 step도 저절로 짧아집니다.'],
]);

/* ---------- categorical data ---------- */
const DANCE = [['Tap', 3], ['Ballet', 4], ['Jazz', 6], ['Hip hop', 5]];
/** An acorn stands for five squirrels. */
const acorn = (x, y, s) => { const { ctx, C } = g; ctx.fillStyle = C.ochre; ctx.beginPath(); ctx.moveTo(x - s * 0.36, y - s * 0.08); ctx.quadraticCurveTo(x - s * 0.34, y + s * 0.34, x, y + s * 0.5); ctx.quadraticCurveTo(x + s * 0.34, y + s * 0.34, x + s * 0.36, y - s * 0.08); ctx.fill(); ctx.fillStyle = C.rust; ctx.beginPath(); ctx.ellipse(x, y - s * 0.1, s * 0.44, s * 0.24, 0, PI, 0); ctx.closePath(); ctx.fill(); line(x, y - s * 0.32, x, y - s * 0.48, C.rust, s * 0.08); };
export const pictograph = {
  size: [[720, 380], [400, 380]],
  dur: 14, still: 11.6,
  steps: [
    [0, 'One symbol stands for 5 squirrels, so squirrels are counted in fives.', '심볼 하나는 다람쥐 5마리를 뜻합니다. 다섯 마리마다 심볼 하나를 놓습니다.'],
    [7, 'To read the chart, multiply the number of symbols by 5.', '읽을 때는 심볼의 수에 5를 곱합니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, l = M ? 14 : 60, w = (W - 2 * l) / 4, y0 = H - 62, rh = M ? 38 : 40, s = M ? 27 : 30, fs = M ? 14 : 16; let n = 0;
    acorn(l + 14, 24, 26); text(tr('= 5 squirrels', '= 다람쥐 5마리'), l + 34, 29, 15, C.ink); line(l, y0, W - l, y0, C.line, 1.5);
    DANCE.forEach(([name, c], i) => {
      const x = l + (i + 0.5) * w, k = S(t, 7 + i * 1.1, 7.6 + i * 1.1); let have = 0;
      for (let j = 0; j < c; j++, n++) { const q = t - 0.6 - n * 0.33; if (q <= 0) continue; have++; const y = y0 - 22 - j * rh; for (let d = 0; d < 5; d++) if (q < 0.45) disc(x + (d - 2) * 11 * (1 - S(q, 0.15, 0.45)), y, 3.5, C.cool); if (q >= 0.35) acorn(x, y, s * S(q, 0.35, 0.6)); }
      text(name, x, y0 + 21, fs, C.ink, { al: 'center', w: 600 }); if (k > 0) { box(x - (M ? 40 : 58), y0 - c * rh - 4, M ? 80 : 116, c * rh, alpha(C.cool, 0.1 * k * (1 - S(t, 8.4 + i * 1.1, 8.8 + i * 1.1))), null, 0, 6); text(`${c} × 5 = ${c * 5}`, x, y0 + 43, M ? 14 : 16, alpha(C.cool, k), { al: 'center', w: 600 }); }
    });
  },
};

const BAND = [['Stegosaurus', 42], ['Raptor', 63], ['Triceratops', 35], ['T-Rex', 49]];
const LIMITS = [40, 10000, 70];
export const barScale = {
  size: [[720, 390], [400, 370]],
  dur: 15, still: 12,
  steps: [
    [0, 'Each number of the table becomes the height of a bar. If the axis ends at 40, three of the four bars are cut off.', '표의 숫자가 막대의 높이가 됩니다. 축이 40에서 끝나면 막대 네 개 중 세 개가 잘립니다.'],
    [4.6, 'If the axis goes up to 10,000, all bars look the same.', '축이 10,000까지 가면 모든 막대가 똑같아 보입니다.'],
    [9.2, 'From 0 to 70, every value fits and the differences are easy to see.', '0부터 70까지로 잡으면 모든 값이 들어가고 차이도 쉽게 보입니다.'],
  ],
  draw(t) {
    const { C, W, H, M, ctx } = g, i = t < 4.6 ? 0 : t < 9.2 ? 1 : 2, k = i ? S(t, [0, 4.6, 9.2][i], [0, 6.4, 11][i]) : 1, top = Math.exp(lerp(Math.log(LIMITS[max(0, i - 1)]), Math.log(LIMITS[i]), k)), p = plane(M ? 50 : 70, 40, W - (M ? 60 : 90), H - 78, [0, 4], [0, top]), rise = S(t, 0.3, 1.5);
    const ticks = k >= 0.98 ? [[0, 10, 20, 30, 40], [0, 2500, 5000, 7500, 10000], range(11).map((v) => v * 7)][i] : [0]; ticks.forEach((v) => { line(p.x, p.Y(v), p.x + p.w, p.Y(v), C.soft, 1); text(v.toLocaleString('en-US'), p.x - 7, p.Y(v), 12.5, C.muted, { al: 'right', bl: 'middle' }); });
    text(tr('number in the orchestra', '오케스트라 인원'), 8, 20, 14, C.muted); text(tr(`axis up to ${round(top).toLocaleString('en-US')}`, `축의 최댓값 ${round(top).toLocaleString('en-US')}`), W - 14, 20, 15, C.ink, { al: 'right', w: 600 });
    BAND.forEach(([name, v], j) => {
      const c = p.w / 4, bw = c * 0.62, x = p.x + (j + 0.5) * c, h = min(p.h, (p.h * v * rise) / top), cut = v > top && rise > 0.9; box(x - bw / 2, p.y + p.h - h, bw, h, alpha(C.cool, 0.75)); if (h < 4 && k > 0.5) box(x - bw / 2, p.y + p.h - max(h, 1.5), bw, max(h, 1.5), C.cool);
      if (cut) { ctx.strokeStyle = C.warm; ctx.lineWidth = 2.5; ctx.beginPath(); for (let q = 0; q <= 8; q++) ctx.lineTo(x - bw / 2 + (bw * q) / 8, p.y + (q % 2 ? 6 : 0)); ctx.stroke(); } text(`${v}`, x, cut ? p.y + 26 : p.y + p.h - h - 8, 15, cut ? C.bg : C.ink, { al: 'center', w: 700 }); text(name, x, p.y + p.h + 20, M ? 12.5 : 14.5, C.ink, { al: 'center' });
    }); line(p.x, p.y + p.h, p.x + p.w, p.y + p.h, C.line, 1.5);
  },
};

const EXAMS = [[70, 95], [100, 95], [75, 85], [60, 75], [75, 60]];
export const examScores = {
  size: [[720, 380], [400, 380]],
  dur: 14, still: 12.6,
  steps: [
    [0, 'Two sets share one axis: the midterm and the final score of each student.', '두 개의 set을 한 축에 놓습니다. 학생마다 중간 점수와 기말 점수가 있습니다.'],
    [4, 'Bars side by side can be compared student by student.', '나란히 놓인 막대로 학생별 변화를 바로 비교할 수 있습니다.'],
    [10.4, 'Three students did better in the final, two did worse.', '세 명은 기말 점수가 더 높고, 두 명은 더 낮습니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, p = plane(M ? 36 : 50, 48, W - (M ? 44 : 64), H - 104, [0, 5], [0, 100]);
    axes(p, [], [0, 20, 40, 60, 80, 100]); [[tr('midterm', '중간'), C.cool], [tr('final', '기말'), C.ochre]].forEach(([s, col], q) => { const x = p.x + q * (M ? 86 : 110); box(x, 10, 15, 15, col, null, 0, 3); text(s, x + 22, 22, 14.5, C.muted); }); text(tr('score', '점수'), W - 12, 22, 14, C.muted, { al: 'right' });
    EXAMS.forEach(([a, b], i) => {
      const c = p.w / 5, bw = c * 0.34, x = p.x + (i + 0.5) * c, now = S(t, 4 + i * 1.2, 4.5 + i * 1.2), up = b > a;
      [a, b].forEach((v, q) => { const y = p.Y(v * S(t, 0.3 + q * 1.6 + i * 0.12, 1.3 + q * 1.6 + i * 0.12)), X = x + (q - 1) * bw + (q ? 1 : -1); box(X, y, bw, p.y + p.h - y, q ? C.ochre : C.cool, null, 0, 2); if (t > 1.3 + q * 1.6 + i * 0.12) text(`${v}`, X + bw / 2, y - 6, M ? 12.5 : 14, C.ink, { al: 'center', w: 600 }); });
      if (now > 0 && b !== a) text(`${up ? '▲ +' : '▼ −'}${abs(b - a)}`, x, p.y + p.h + 42, M ? 13.5 : 15.5, alpha(up ? C.moss : C.warm, now), { al: 'center', w: 700 }); text(M ? 'ABCDE'[i] : tr(`Student ${'ABCDE'[i]}`, `학생 ${'ABCDE'[i]}`), x, p.y + p.h + 21, 14, C.ink, { al: 'center' });
    }); line(p.x, p.y + p.h, p.x + p.w, p.y + p.h, C.line, 1.5);
  },
};

/* 219 people of the table, each a dot: 78 young users, 4 young non-users, 70 older users, 67 older non-users. */
const CELLS = [[78, 1, 1], [4, 1, 0], [70, 0, 1], [67, 0, 0]];
const PEOPLE = CELLS.flatMap(([n, a, b], q) => range(n).map((i) => ({ a, b, q, i, n }))).map((p, i) => ({ ...p, r: hash(i + 3) })).sort((x, y) => x.r - y.r);
/** Points inside region q of the two circles (centres ±d, radius r), by rejection from a spiral, spread as widely as they fit. */
const REGION = CELLS.map(([n, a, b]) => { const d = 0.62; let out = []; for (let s = 0.17; out.length < n; s *= 0.96) { out = []; for (let j = -12; j <= 12; j++) for (let i = -22; i <= 22; i++) { const x = (i + (j % 2) / 2) * s, y = j * s * 0.87, A = hypot(x + d, y), B = hypot(x - d, y); if (abs(x) < 1.86 && abs(y) < 1.24 && (a ? A < 0.93 : A > 1.07) && (b ? B < 0.93 : B > 1.07) && (a || b || abs(y) > 0.82) && !(abs(x) > 0.3 && (a !== b) && abs(y) < 0.16) && !(a && b && abs(y) < 0.14) && !(!a && !b && y > 0.82 && abs(x) < 0.25)) out.push([x, y]); } } const step = out.length / n; return range(n).map((i) => out[floor(i * step)]); });
export const vennDiagram = {
  size: [[720, 490], [400, 366]],
  dur: 15, still: 13,
  steps: [
    [0, 'The 219 people of the table, one dot each.', '표에 있는 219명을 점으로 나타냈습니다.'],
    [2, 'Each person is asked two yes or no questions: aged 18 to 22, and uses Facebook?', '한 사람마다 예 또는 아니요로 답하는 질문 두 개를 합니다. 18~22세인지, Facebook을 쓰는지입니다.'],
    [9.6, 'Both yes lands in the overlap, both no outside the circles. The four regions are the four cells of the table.', '둘 다 예이면 겹친 부분에, 둘 다 아니면 원 밖에 놓입니다. 네 영역이 표의 네 칸과 같습니다.'],
  ],
  draw(t) {
    const { C, W, H, M, ctx } = g, queue = M ? 38 : 56, u = min(W / 3.95, (H - 34 - queue) / 2.62), cx = W / 2, cy = 34 + (H - 34 - queue) / 2, r = M ? 2.1 : 3.4, seen = CELLS.map(() => 0);
    box(cx - 1.93 * u, cy - 1.3 * u, 3.86 * u, 2.6 * u, null, C.line, 1.25, 6);
    [[-0.62, C.plum], [0.62, C.cool]].forEach(([d, col]) => { ctx.beginPath(); ctx.arc(cx + d * u, cy, u, 0, 2 * PI); ctx.fillStyle = alpha(col, 0.07); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); });
    text(tr('18 to 22', '18~22세'), cx - 1.93 * u, 20, M ? 14 : 16, C.plum, { w: 600 }); text(tr('uses Facebook', 'Facebook 사용'), cx + 1.93 * u, 20, M ? 14 : 16, C.cool, { al: 'right', w: 600 });
    PEOPLE.forEach((p, i) => { const k = S(t, 2 + (i / 219) * 7, 2.9 + (i / 219) * 7), [x, y] = REGION[p.q][p.i], wx = cx + (((i % 55) - 27) / 27) * 1.88 * u, wy = H - queue + (floor(i / 55) + 0.9) * (M ? 8.5 : 12.5); if (k >= 1) seen[p.q]++; disc(lerp(wx, cx + x * u, k), lerp(wy, cy + y * u, k), r, alpha(k < 0.2 ? C.muted : p.a && p.b ? C.ink : p.a ? C.plum : p.b ? C.cool : C.faint, k < 1 ? 0.9 : 0.75)); });
    [[0, 0, 0], [1, -1.05, 0], [2, 1.05, 0], [3, 0, 1.06]].forEach(([q, x, y]) => { if (t > 2.6) text(`${seen[q]}`, cx + x * u, cy + y * u, M ? 19 : 26, C.ink, { al: 'center', bl: 'middle', w: 700 }); });
  },
};
