/**
 * Figures for the posts on convolution, its variations, ResNet and the feed-forward layer.
 * Every number on screen is computed from the matrices below. In filters and feature maps,
 * `warm` is positive and `cool` is negative; `ochre` tints bright pixels.
 */
import { g, PI, S, abs, alpha, arrow, box, clamp, cos, disc, floor, grid, hash, lerp, line, max, min, round, sin, text, tr } from './kit.js';

/* ---------- shared: numbers, matrices, volumes ---------- */
const range = (n) => [...Array(n).keys()], sum = (a) => a.reduce((x, y) => x + y, 0);
const num = (v, d = 0) => (v.toFixed(d) * 1 === 0 ? (0).toFixed(d) : v.toFixed(d)).replace('-', '−');
const signed = (v, top) => alpha(v < 0 ? g.C.cool : g.C.warm, v ? 0.12 + (0.5 * abs(v)) / top : 0);
/** A matrix: `fill(v, i, j)` and `show(v, i, j)` decide the colour and the text of a cell. */
const mat = (x, y, c, rows, fill, show = num, fs = max(g.M ? 12 : 13, c * 0.42)) => {
  const { C } = g, w = rows[0].length * c, h = rows.length * c; box(x, y, w, h, C.sheet);
  rows.forEach((r, i) => r.forEach((v, j) => { const f = fill?.(v, i, j), s = show === num ? num(v) : show?.(v, i, j); if (f) box(x + j * c, y + i * c, c, c, f); if (s) text(s, x + (j + 0.5) * c, y + (i + 0.5) * c + 1, fs, C.ink, { al: 'center', bl: 'middle' }); }));
  grid(x, y, w, h, rows[0].length, rows.length, C.line); box(x, y, w, h, null, C.ink, 1.25);
};
/** Text in several colours on one line: [[string, colour, weight], …]. */
const run = (parts, x, y, size, center) => {
  const { ctx } = g; if (center) x -= sum(parts.map((p) => { text('', 0, 0, size, '#000', { w: p[2] }); return ctx.measureText(p[0]).width; })) / 2;
  for (const [s, col = g.C.ink, w] of parts) x += text(s, x, y, size, col, { w });
};
const poly = (pts, fill, stroke, lw = 1) => { const { ctx } = g; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };
/** A volume: the front face is `w` wide (the channels), the side face that recedes is height × width of the feature map. */
const slab = (x, y, w, h, col, o = {}) => {
  const s = o.s ?? h * 0.42, q = s * 0.6, { C } = g, P = (u, v) => [x + w + u * s, y - u * q + v * h], k = o.k ?? 1, ink = o.dash ? alpha(col, 0.6) : col;
  poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], alpha(col, 0.2 * k), ink, 1.25); poly([[x, y], [x + s, y - q], P(1, 0), P(0, 0)], alpha(col, 0.08 * k), ink, 1.25); box(x, y, w, h, alpha(col, 0.34 * k), ink, 1.25);
  if (o.hatch) for (let i = 1; i < 12; i++) { const a = i / 6; line(...P(max(0, a - 1), min(1, a)), ...P(min(1, a), max(0, a - 1)), alpha(C.ink, 0.35), 1); }
  return { P, x, y, w, h, s, patch: (u, v, a, b = a, c = C.rust, f = 0.55) => poly([P(u, v), P(u + a, v), P(u + a, v + b), P(u, v + b)], alpha(c, f), c, 1.25), front: (c0, c1, v, b, c = C.rust, f = 0.55) => box(x + c0 * w, y + v * h, (c1 - c0) * w, b * h, alpha(c, f)) };
};
/** Row by row over an n × n face: the position of a window of size `a` after a share k of the way. */
const raster = (k, a, n = 6) => { const p = min(n - 1e-4, clamp(k) * n), r = floor(p); return [(1 - a) * clamp((p - r) * 1.04), (1 - a) * (r / (n - 1)), r, p - r]; };

/* ---------- what a cell in the visual cortex answers to ---------- */
/* A model cell: its firing rate falls off as a Gaussian around the orientation it prefers. */
const PREF = 60, off = (a, b, full) => { const d = (((a - b) % full) + full) % full; return min(d, full - d); };
const rate = (d, w) => 1 + 34 * Math.exp(-(d * d) / (2 * w * w));
const spikes = (r, dur) => { const out = []; let acc = 0.5; for (let t = 0; t < dur; t += 0.004) { acc += r(t) * 0.004; if (acc >= 1) { acc -= 1; out.push(t); } } return out; };
const barAngle = (t) => 150 - clamp((t - 0.6) / 10) * 180;
const TRACE = spikes((t) => 0.45 * (t < 0.6 || t > 10.6 ? 1 : rate(off(barAngle(t), PREF, 180), 16)), 12);
const bar = (x, y, r, deg, col, w) => { const a = (deg * PI) / 180; line(x - r * cos(a), y + r * sin(a), x + r * cos(a), y - r * sin(a), col, w); };
export const stimulusExperiment = {
  size: [[720, 290], [400, 370]],
  dur: 12.5, still: 7,
  steps: [
    [0, 'A bar of light turns slowly on a screen, while an electrode records one cell in the visual cortex.', '화면에서 빛 막대가 천천히 회전하고, 전극은 시각 피질의 세포 하나를 기록합니다.'],
    [3.8, 'The cell stays almost silent until the bar reaches the one orientation it answers to.', '막대가 이 세포가 반응하는 방향에 가까워지기 전까지는 신호가 거의 없습니다.'],
    [7.6, 'Then the signal fades again. A simple cell detects an edge in one direction.', '그 방향을 지나면 신호가 다시 줄어듭니다. Simple cell은 특정 방향의 edge를 감지합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, s = M ? 150 : 200, x = M ? 14 : 24, y = M ? 34 : 46, a = barAngle(t), tt = min(t, 12), cx = M ? 280 : 316, cy = y + s / 2, fs = M ? 13 : 14.5, live = TRACE.some((q) => q <= t && t - q < 0.09);
    text(tr('Stimulus', '자극'), x, y - 10, fs, C.ink, { w: 600 }); box(x, y, s, s, C.sheet, C.ink, 1.5, 8); bar(x + s / 2, y + s / 2, s * 0.36, a, C.ochre, M ? 10 : 13);
    arrow(x + s + 8, cy, cx - (M ? 30 : 32), cy, C.line, 2); for (let i = 0; i < 7; i++) bar(cx, cy, M ? 25 : 29, i * 51 + 12, alpha(C.teal, 0.7), 1.5); disc(cx, cy, M ? 14 : 16, live ? C.rust : C.teal);
    text(tr('Cell', '세포'), cx, cy + (M ? 48 : 54), fs, C.ink, { al: 'center', w: 600 });
    const rx = M ? 14 : 400, rw = W - rx - (M ? 14 : 20), ry = M ? 296 : 176, X = (q) => rx + (q / 12) * rw, top = M ? 60 : 90;
    M ? (line(cx + 14, cy, 372, cy, C.faint, 1.5), line(372, cy, 372, ry - top - 16, C.faint, 1.5)) : line(cx + 16, cy, rx - 6, cy, C.faint, 1.5);
    text(tr('Signal from the electrode', '전극이 기록한 신호'), rx, M ? 222 : y - 10, fs, C.ink, { w: 600 });
    line(rx, ry, rx + rw, ry, C.line, 1.5); for (const q of TRACE) if (q <= tt) line(X(q), ry, X(q), ry - top * 0.8, C.rust, M ? 1 : 1.5); line(X(tt), ry + 5, X(tt), ry - top, C.ink, 1);
    for (let i = 0; i < 7; i++) { const q = 0.6 + (i * 10) / 6; bar(X(q), ry + (M ? 32 : 36), M ? 13 : 16, barAngle(q), abs(tt - q) < 0.8 ? C.ochre : alpha(C.ochre, 0.45), 4); }
    if (!M) text(tr('orientation of the bar', '막대의 방향'), rx + rw / 2, ry + 78, 13.5, C.muted, { al: 'center' });
  },
};
const TUNING = [
  { title: ['Orientation selectivity', '방향(orientation) 선택성'], at: (i) => PREF + (2 - i) * 22.5, width: 17, drift: false },
  { title: ['Direction selectivity', '운동 방향(direction) 선택성'], at: (i) => PREF - 90 + (2 - i) * 45, width: 36, drift: true },
].map((p) => ({ ...p, rows: range(5).map((i) => { const r = rate(abs(2 - i) * (p.drift ? 45 : 22.5), p.width); return { r, s: spikes(() => r, 1) }; }) }));
export const orientationTuning = {
  size: [[720, 300], [400, 554]],
  dur: 13, still: 12.5,
  steps: [
    [0, 'Five stimuli are shown one after another. Each row records the spikes of the same cell.', '자극 다섯 개를 차례로 보여 줍니다. 각 행은 같은 세포의 spike를 기록한 것입니다.'],
    [5, 'The middle stimulus gets the strongest answer, and the response falls off smoothly on both sides.', '가운데 자극에 가장 강하게 반응하고, 양쪽으로 갈수록 반응이 매끄럽게 줄어듭니다.'],
    [9.5, 'In the second panel the bar also moves. That cell prefers one direction of movement.', '두 번째 그림에서는 막대가 움직입니다. 이 세포는 한쪽 운동 방향에 더 강하게 반응합니다.'],
  ],
  draw(t) {
    const { C, M } = g, pw = M ? 372 : 340, rh = M ? 42 : 46;
    TUNING.forEach((p, k) => {
      const x = M ? 14 : 14 + k * 360, y = M ? 12 + k * 268 : 12, sx = x + 66, sw = pw * 0.44, cx = sx + sw + 22, cw = x + pw - cx, R = (r) => cx + (cw * r) / 36, Y = (i) => y + 34 + (i + 0.5) * rh;
      text(tr(...p.title), x, y + 14, M ? 14 : 15, C.ink, { w: 600 });
      p.rows.forEach((row, i) => {
        const f = clamp((t - 0.5 - i * 2) / 1.7), now = f > 0 && f < 1, on = f > 0, a = (p.at(i) * PI) / 180;
        box(x, Y(i) - rh / 2 + 3, 46, rh - 6, now ? alpha(C.ochre, 0.14) : C.sheet, now ? C.ochre : C.line, 1.25, 5);
        if (p.drift) { const d = now ? ((f * 3) % 1) - 0.5 : 0; bar(x + 23 + cos(a) * d * 22, Y(i) - sin(a) * d * 22, 10, p.at(i) + 90, on ? C.ochre : alpha(C.ochre, 0.4), 5); const l = 13; arrow(x + 23 - cos(a) * l * 0.4, Y(i) + sin(a) * l * 0.4, x + 23 + cos(a) * l * 1.3, Y(i) - sin(a) * l * 1.3, C.ink, 1.2); } else bar(x + 23, Y(i), 14, p.at(i), on ? C.ochre : alpha(C.ochre, 0.4), 6);
        line(sx, Y(i) + 11, sx + sw, Y(i) + 11, C.line, 1.25); for (const q of row.s) if (q < f) line(sx + q * sw, Y(i) + 11, sx + q * sw, Y(i) - 11, C.rust, 1.4);
      });
      line(cx, Y(-0.5), cx, Y(4.5), C.line, 1.25); const upto = clamp((t - 0.5) / 2, 0, 5) - 0.5; let last = null;
      for (let i = -0.5; i <= min(4.5, upto); i += 0.05) { const q = [R(rate((i - 2) * (p.drift ? 45 : 22.5), p.width)), Y(i)]; if (last) line(...last, ...q, C.teal, 2); last = q; }
      p.rows.forEach((row, i) => { if (upto >= i) disc(R(row.r), Y(i), 4, C.teal); }); text(tr('spikes per second →', '초당 spike 수 →'), x + pw, Y(4.5) + 14, M ? 12 : 13, C.muted, { al: 'right' });
    });
  },
};

/* ---------- a filter slides over a matrix ---------- */
const conv = (im, k) => range(im.length - k.length + 1).map((r) => range(im[0].length - k.length + 1).map((c) => sum(k.map((row, i) => sum(row.map((w, j) => w * im[r + i][c + j]))))));
const VERT = [[1, 0, -1], [1, 0, -1], [1, 0, -1]], HORI = [[1, 1, 1], [0, 0, 0], [-1, -1, -1]], half = (a, b) => range(6).map(() => [a, a, a, b, b, b]);
const scan = (items, o, steps) => {
  const outs = items.map(({ im, k }) => conv(im, k)), q = outs[0].length, n = items[0].im.length, N = q * q, dt = o.dt, t0 = 0.6, top = max(...outs.flat(2).map(abs));
  return {
    size: [[720, items.length * o.H], [400, items.length * o.h]],
    dur: round(t0 + N * dt + 2.2), still: t0 + (o.still + 0.8) * dt, steps: steps.map(([p, ...s]) => [p ? t0 + p * dt : 0, ...s]),
    draw(t) {
      const { C, W, M } = g, ci = M ? 26 : o.c, ck = M ? 24 : o.c * 0.88, co = M ? 27 : o.c, i = clamp(floor((t - t0) / dt), 0, N - 1), f = clamp((t - t0 - i * dt) / dt), end = t > t0 + N * dt, mv = S(f, 0, 0.3), prev = max(0, i - 1), at = (p) => [p % q, floor(p / q)], [r, c] = [at(i)[1], at(i)[0]], wc = lerp(at(prev)[0], c, mv), wr = lerp(at(prev)[1], r, mv);
      const wi = n * ci, wk = 3 * ck, wo = q * co, m = M ? 8 : 20, gap = (W - 2 * m - wi - wk - wo) / 2, xi = m, xk = m + wi + gap, xo = W - m - wo, fs = M ? 12 : 14, hy = 26;
      items.forEach(({ im, k }, z) => {
        const y = z * (M ? o.h : o.H) + hy + 8, mid = y + wi / 2, yk = mid - wk / 2, yo = mid - wo / 2, v = outs[z][r][c];
        text(tr(`Image ${n} × ${n}`, `이미지 ${n} × ${n}`), xi, y - 9, fs, C.muted); text(tr('Filter', '필터'), xk, yk - 9, fs, C.muted); text(tr(`Output ${q} × ${q}`, `출력 ${q} × ${q}`), xo + (M ? wo : 0), yo - 9, fs, C.muted, { al: M ? 'right' : 'left' });
        text('∗', xk - gap / 2, mid, M ? 18 : 24, C.muted, { al: 'center', bl: 'middle' }); text('=', xo - gap / 2, mid, M ? 18 : 24, C.muted, { al: 'center', bl: 'middle' });
        const inside = (a, b) => !end && a >= r && a < r + 3 && b >= c && b < c + 3 && f > 0.3 && t > t0;
        mat(xi, y, ci, im, (p, a, b) => (inside(a, b) && k[a - r][b - c] ? alpha(k[a - r][b - c] > 0 ? C.warm : C.cool, 0.3) : p ? alpha(C.ochre, 0.3) : null)); mat(xk, yk, ck, k, (p) => signed(p, 2));
        mat(xo, yo, co, outs[z], (p, a, b) => (a * q + b < i || (a * q + b === i && f > 0.6) || end ? signed(p, top) : null), (p, a, b) => (a * q + b < i || (a * q + b === i && f > 0.6) || end ? num(p) : ''));
        if (!end) { box(xi + wc * ci, y + wr * ci, 3 * ci, 3 * ci, null, C.ink, 2.5); box(xo + c * co, yo + r * co, co, co, null, C.ink, 2.5); }
        // the arithmetic of this position
        const terms = range(9).map((p) => [im[r + floor(p / 3)][c + (p % 3)], k[floor(p / 3)][p % 3]]), ly = y + wi + (M ? 26 : 30), sz = M ? 13.5 : 15;
        if (o.groups) { const P = terms.filter((p) => p[1] > 0).map((p) => p[0]), Q = terms.filter((p) => p[1] < 0).map((p) => p[0]); run([[`(${P.join(' + ')})`, C.warm, 600], ['  −  '], [`(${Q.join(' + ')})`, C.cool, 600], [`  =  ${num(v)}`, C.ink, 600]], W / 2, ly, sz, true); } else if (M) range(3).forEach((a) => run([[(a ? '+ ' : '') + terms.slice(a * 3, a * 3 + 3).map((p) => `${p[0]}·${p[1]}`).join(' + ') + (a === 2 ? `  =  ${v}` : ''), C.ink, a === 2 ? 600 : 400]], W / 2, ly + a * 19, sz, true)); else run([[terms.map((p) => `${p[0]}·${p[1]}`).join(' + ')], [`  =  ${v}`, C.ink, 700]], W / 2, ly, sz, true);
      });
    },
  };
};
export const slidingFilter = scan([{ im: [[1, 1, 1, 0, 0], [0, 1, 1, 1, 0], [0, 0, 1, 1, 1], [0, 0, 1, 1, 0], [0, 1, 1, 0, 0]], k: [[1, 0, 1], [0, 1, 0], [1, 0, 1]] }], { dt: 1.2, H: 290, h: 250, c: 42, still: 4 }, [
  [0, 'The 3 × 3 filter covers nine pixels. Each pixel is multiplied by the weight on top of it, and the products are added.', '3 × 3 필터가 픽셀 9개를 덮습니다. 각 픽셀에 겹친 weight를 곱하고, 그 곱을 모두 더합니다.'],
  [3, 'The sum is one pixel of the output. Then the filter moves one step.', '그 합이 output의 픽셀 하나가 됩니다. 그리고 필터가 한 칸 이동합니다.'],
  [6, 'The same nine weights are used at every position, so the layer needs only nine parameters.', '모든 위치에서 같은 weight 9개를 쓰므로, 필요한 parameter는 9개뿐입니다.'],
]);
export const verticalEdge = scan([{ im: half(10, 0), k: VERT }], { dt: 0.75, H: 310, h: 240, c: 38, still: 5, groups: true }, [
  [0, 'The filter adds the left column and subtracts the right one. Inside the bright area both are equal, and the output is 0.', '필터는 왼쪽 열을 더하고 오른쪽 열을 뺍니다. 밝은 영역 안에서는 둘이 같아서 output이 0입니다.'],
  [5, 'Over the boundary the left column is bright and the right one is dark: 30 − 0 = 30.', '경계에서는 왼쪽 열이 밝고 오른쪽 열이 어두워 30 − 0 = 30이 됩니다.'],
  [12, 'The two columns of 30 mark the vertical edge. The band looks thick only because the image is 6 × 6.', '값이 30인 두 열이 vertical edge입니다. 두꺼워 보이는 것은 이미지가 6 × 6으로 작기 때문입니다.'],
]);
export const edgeDirection = scan([{ im: half(10, 0), k: VERT }, { im: half(0, 10), k: VERT }], { dt: 0.75, H: 236, h: 226, c: 27, still: 6, groups: true }, [
  [0, 'The same filter slides over two images: bright to dark above, dark to bright below.', '같은 필터를 두 이미지에 적용합니다. 위는 밝은 쪽에서 어두운 쪽으로, 아래는 반대로 바뀝니다.'],
  [5, 'At the edge the first gives 30 and the second −30. The sign tells the direction of the change.', '경계에서 위는 30, 아래는 −30이 나옵니다. 부호가 변화의 방향을 알려 줍니다.'],
  [12, 'If the direction does not matter, take the absolute value.', '방향이 중요하지 않다면 절대값을 쓰면 됩니다.'],
]);
export const horizontalEdge = scan([{ im: range(6).map((r) => (r < 3 ? [10, 10, 10, 0, 0, 0] : [0, 0, 0, 10, 10, 10])), k: HORI }], { dt: 0.75, H: 310, h: 240, c: 38, still: 5, groups: true }, [
  [0, 'Turned by 90 degrees, the filter adds the top row and subtracts the bottom row.', '90도 돌린 필터는 위쪽 행을 더하고 아래쪽 행을 뺍니다.'],
  [4, 'On the left the change is bright to dark (30), on the right dark to bright (−30).', '왼쪽은 밝은 쪽에서 어두운 쪽으로 바뀌어 30, 오른쪽은 반대라서 −30입니다.'],
  [9, 'In the middle the window covers both parts, so the values mix to 10 and −10.', '가운데에서는 window가 양쪽을 함께 덮어, 값이 섞인 10과 −10이 나옵니다.'],
]);

/* ---------- learning a filter by gradient descent ---------- */
const SOBEL = [[1, 0, -1], [2, 0, -2], [1, 0, -1]], SCHARR = [[3, 0, -3], [10, 0, -10], [3, 0, -3]], GOALS = [[VERT, 'Vertical'], [SOBEL, 'Sobel'], [SCHARR, 'Scharr']], STEPS = 60;
const NOISE = range(12).map((i) => range(12).map((j) => hash(i * 31 + j * 7) - 0.5)); // the training image
const LEARNED = GOALS.map(([goal], z) => {
  const want = conv(NOISE, goal), log = []; let w = range(3).map((i) => range(3).map((j) => (hash(z * 50 + i * 3 + j) - 0.5) * 6));
  for (let s = 0; s <= STEPS; s++) { const got = conv(NOISE, w), e = got.map((r, i) => r.map((v, j) => v - want[i][j])); log.push({ w, loss: sum(e.flat().map((v) => v * v)) / 100 }); w = w.map((r, a) => r.map((v, b) => v - 1.1 * (sum(e.flatMap((q, i) => q.map((x, j) => x * NOISE[i + a][j + b]))) / 100) * 2)); }
  return log;
});
export const learnedFilter = {
  size: [[720, 352], [400, 350]],
  dur: 16.5, still: 9.4,
  steps: [
    [0, 'Three edge filters designed by hand. They differ only in their nine numbers.', '사람이 설계한 edge filter 세 가지입니다. 다른 점은 숫자 9개뿐입니다.'],
    [1.5, 'Now the nine numbers start at random, and gradient descent reduces the error of the output.', '이번에는 숫자 9개를 무작위로 시작하고, gradient descent로 output의 오차를 줄입니다.'],
    [6.5, 'A different target output leads to a different filter, without anyone choosing the numbers.', '목표 output이 바뀌면 다른 필터를 찾습니다. 숫자를 사람이 고르지 않아도 됩니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, c = M ? 33 : 36, z = clamp(floor((t - 1.5) / 5), 0, 2), k = clamp((t - 1.5 - z * 5) / 3.9), s = min(STEPS, floor(k * k * STEPS)), log = LEARNED[z], y = 34, fs = M ? 13 : 14.5, gx = (W - 9 * c) / (M ? 3.4 : 4), x0 = (W - 9 * c - 2 * gx) / 2;
    GOALS.forEach(([m, name], i) => { const x = x0 + i * (3 * c + gx), on = t > 1.5 && i === z; text(name, x + 1.5 * c, y - 12, fs, on ? C.ink : C.muted, { al: 'center', w: on ? 700 : 400 }); mat(x, y, c, m, (v) => signed(v, max(...m.flat())), num, M ? 13 : 14.5); if (on) box(x - 5, y - 5, 3 * c + 10, 3 * c + 10, null, C.teal, 2, 5); });
    const cl = M ? 42 : 48, yl = y + 3 * c + (M ? 58 : 52), xl = M ? 14 : 96, top = max(...GOALS[z][0].flat()), xc = xl + 3 * cl + (M ? 44 : 90), wc = W - xc - (M ? 14 : 96), hc = 3 * cl, first = log[0].loss, Y = (v) => yl + hc - hc * (v / first);
    text(tr('Learned filter', '학습 중인 필터'), xl, yl - 11, fs, C.ink, { w: 600 }); mat(xl, yl, cl, log[s].w, (v) => signed(clamp(v / top, -1, 1), 1), (v) => num(v, 1), M ? 13 : 15);
    text(tr('Error of the output', 'Output의 오차'), xc, yl - 11, fs, C.ink, { w: 600 }); line(xc, yl, xc, yl + hc, C.line, 1.25); line(xc, yl + hc, xc + wc, yl + hc, C.line, 1.25);
    for (let i = 0; i < s; i++) line(xc + (wc * i) / STEPS, Y(log[i].loss), xc + (wc * (i + 1)) / STEPS, Y(log[i + 1].loss), C.rust, 2.25); disc(xc + (wc * s) / STEPS, Y(log[s].loss), 4.5, C.rust);
    text(`step ${s}`, xc + wc, yl + 14, fs, C.muted, { al: 'right' });
  },
};

/* ---------- padding: how often each pixel is seen ---------- */
const seen = (pad, done) => { const c = range(9).map(() => Array(9).fill(0)), q = pad ? 7 : 5, a = pad ? 0 : 1; for (let p = 0; p < done; p++) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c[a + floor(p / q) + i][a + (p % q) + j]++; return c; };
export const padding = {
  size: [[720, 330], [400, 270]],
  dur: 17, still: 15.8,
  steps: [
    [0, 'A 3 × 3 filter over a 7 × 7 image gives a 5 × 5 output. The numbers count how often each pixel was used.', '7 × 7 이미지에 3 × 3 필터를 쓰면 output은 5 × 5입니다. 숫자는 각 픽셀이 쓰인 횟수입니다.'],
    [5.2, 'A corner pixel was used once, a pixel in the middle nine times.', '모서리 픽셀은 한 번만 쓰이고, 가운데 픽셀은 아홉 번 쓰입니다.'],
    [7, 'With a border of zeros (p = 1) the filter can go past the edge.', '가장자리에 0을 한 줄 붙이면(p = 1) 필터가 이미지 밖까지 걸칠 수 있습니다.'],
    [14.5, 'The output keeps the size 7 × 7, and a corner pixel is now used four times.', 'Output이 7 × 7로 유지되고, 모서리 픽셀도 네 번 쓰입니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, pad = t >= 7, c = M ? 23 : 31, q = pad ? 7 : 5, N = q * q, p = pad ? (t - 8) / 0.13 : (t - 0.5) / 0.18, i = clamp(floor(p), 0, N - 1), end = p >= N, done = clamp(floor(p) + 1, 0, N), cnt = seen(pad, p < 0 ? 0 : done), x = M ? 8 : 40, y = M ? 34 : 38, xo = W - (M ? 8 : 60) - 7 * c, yo = y + c, ring = pad ? S(t, 7, 7.8) : 0, off = pad ? 0 : 1, fs = M ? 13 : 14.5;
    text(tr('Image 7 × 7', '이미지 7 × 7') + (pad ? tr(' + zeros', ' + 0') : ''), x + (pad ? 0 : c), y + (pad ? 0 : c) - 10, fs, C.ink, { w: 600 });
    if (pad) { for (let a = 0; a < 9; a++) for (let b = 0; b < 9; b++) if (a % 8 === 0 || b % 8 === 0) { box(x + b * c, y + a * c, c, c, alpha(C.faint, 0.16 * ring), alpha(C.faint, 0.6 * ring), 0.75); text('0', x + (b + 0.5) * c, y + (a + 0.5) * c + 1, M ? 12 : 13.5, alpha(C.faint, ring), { al: 'center', bl: 'middle' }); } }
    mat(x + c, y + c, c, cnt.slice(1, 8).map((r) => r.slice(1, 8)), (v) => (v ? alpha(C.teal, 0.05 + v * 0.055) : null), (v) => (v ? `${v}` : ''), M ? 12 : 13.5);
    const cx = i % q, cy = floor(i / q); if (!end && p >= 0) box(x + (off + cx) * c, y + (off + cy) * c, 3 * c, 3 * c, alpha(C.rust, 0.16), C.rust, 2.5);
    text(tr(`Output ${q} × ${q}`, `출력 ${q} × ${q}`), xo + (pad ? 0 : c), yo + (pad ? 0 : c) - 10, fs, C.ink, { w: 600 });
    const oo = pad ? 0 : c; box(xo + oo, yo + oo, q * c, q * c, C.sheet); for (let n = 0; n < (p < 0 ? 0 : done); n++) box(xo + oo + (n % q) * c, yo + oo + floor(n / q) * c, c, c, alpha(C.rust, n === i && !end ? 0.75 : 0.25)); grid(xo + oo, yo + oo, q * c, q * c, q, q, C.line); box(xo + oo, yo + oo, q * c, q * c, null, C.ink, 1.25);
    text(pad ? 'N − F + 1 + 2p = 7 − 3 + 1 + 2 = 7' : 'N − F + 1 = 7 − 3 + 1 = 5', M ? W - 8 : xo + 3.5 * c, y + 9 * c + (M ? 20 : 8) - (M ? 0 : 8) + (M ? 0 : 2), M ? 13.5 : 15, C.rust, { al: M ? 'right' : 'center', w: 600 });
  },
};

/* ---------- a convolution layer on volumes ---------- */
/** layers: [size, channels, colour]; every layer after the first is made by 5 × 5 filters. */
const volumes = (layers, o) => ({
  ...o,
  draw(t) {
    const { C, W, H, M } = g, n = layers.length, one = n === 2, u = (M ? (one ? 5 : 3.9) : 5.2), px = one ? (M ? 5 : 6) : M ? 2.6 : 4, dim = layers.map(([z, ch]) => [z * u, max(ch * px, one ? 8 : 6)]), ws = dim.map(([h, w]) => w + h * 0.42), base = M ? (one ? 236 : 210) : 236, gap = (W - 2 * (M ? 10 : 34) - sum(ws)) / (n - 1), fs = M ? 13 : 15;
    let x = M ? 10 : 34; const xs = ws.map((w) => { const v = x; x += w + gap; return v; }), T = (o.dur - 2.4) / (n - 1), stage = min(n - 2, floor(t / T)), kk = clamp((t - stage * T) / (T * 0.96));
    const all = layers.map(([z, ch, col], i) => { const [h, w] = dim[i], s = slab(xs[i], base - h, w, h, C[col], { k: i <= stage || (i === stage + 1 && kk >= 1) ? 1 : 0.25 }); text(`${z} × ${z} × ${ch}`, xs[i] + ws[i] / 2, base + 26, fs, C.ink, { al: 'center', w: 600 }); return s; });
    const a = all[stage], b = all[stage + 1], nf = layers[stage + 1][1], F = min(nf - 1, floor(kk * nf)), ff = kk >= 1 ? 1 : kk * nf - F, a5 = 5 / layers[stage][0], [pu, pv, r, q] = raster(ff, a5, 6);
    for (let i = 1; i < nf; i++) if (px > 3) line(b.x + (i * b.w) / nf, b.y, b.x + (i * b.w) / nf, b.y + b.h, alpha(C.ink, 0.35), 0.75);
    // finished feature maps, then the one being painted
    if (nf > 1) b.front(0, kk >= 1 ? 1 : F / nf, 0, 1, C.rust, 0.35);
    if (kk < 1) {
      for (let i = 0; i <= r; i++) b.patch(0, i / 6, i < r ? 1 : max(0.01, q), 1 / 6, C.rust, 0.4); b.front(F / nf, (F + 1) / nf, 0, ff, C.rust, 0.7);
      a.patch(pu, pv, a5); const nx = lerp(a.x + a.w + a.s, b.x, M && !one ? 0.62 : 0.55), ny = base - dim[0][0] * 0.62, to = b.P(clamp(q), (r + 0.5) / 6);
      for (const [i, j] of [[0, 0], [a5, 0], [0, a5], [a5, a5]]) line(...a.P(pu + i, pv + j), nx, ny, alpha(C.rust, 0.7), 1); arrow(nx, ny, ...to, alpha(C.rust, 0.8), 1.5); disc(nx, ny, M ? 5 : 7, C.rust);
    }
    const [z, ch] = layers[stage], out = layers[stage + 1][0], cx = W / 2;
    text(tr(`${nf > 1 ? `filter ${min(nf, F + 1)} of ${nf}: ` : 'filter: '}5 × 5 × ${ch}`, `${nf > 1 ? `필터 ${min(nf, F + 1)} / ${nf}: ` : '필터: '}5 × 5 × ${ch}`), cx, 22, fs + 0.5, C.rust, { al: 'center', w: 600 });
    text(one ? `N − F + 1 = ${z} − 5 + 1 = ${out}` : tr(`parameters: (5 · 5 · ${ch} + 1) · ${nf} = ${(25 * ch + 1) * nf}`, `parameter 수: (5 · 5 · ${ch} + 1) · ${nf} = ${(25 * ch + 1) * nf}`), cx, H - 14, fs + 0.5, C.ink, { al: 'center' });
  },
});
export const convLayer = volumes([[32, 3, 'ochre'], [28, 1, 'teal']], {
  size: [[720, 306], [400, 306]], dur: 13, still: 6,
  steps: [
    [0, 'The filter is as deep as the image: 5 × 5 × 3. At each position it gives one number, a dot product of 75 values plus a bias.', '필터의 깊이는 이미지와 같습니다(5 × 5 × 3). 한 위치에서 75개 값의 dot product에 bias를 더한 숫자 하나가 나옵니다.'],
    [5, 'Sliding over all positions fills the activation map.', '모든 위치를 지나가면서 activation map을 채웁니다.'],
    [10.6, 'The filter fits in 28 positions per side, so the map is 28 × 28.', '한 변에 필터를 놓을 수 있는 위치가 28개이므로 activation map은 28 × 28입니다.'],
  ],
});
export const shrinkingStack = volumes([[32, 3, 'ochre'], [28, 6, 'teal'], [24, 10, 'moss']], {
  size: [[720, 306], [400, 290]], dur: 16, still: 10,
  steps: [
    [0, 'Each 5 × 5 × 3 filter makes one feature map. Six filters give a volume with six channels.', '5 × 5 × 3 필터 하나가 feature map 하나를 만듭니다. 필터 6개면 채널이 6개인 volume이 됩니다.'],
    [6.8, 'The next filters are 5 × 5 × 6, because their input has six channels. Ten of them give ten channels.', '다음 필터는 입력 채널이 6개라서 5 × 5 × 6입니다. 10개를 쓰면 채널이 10개가 됩니다.'],
    [13.6, 'Without padding every layer cuts 4 pixels per side length: 32, 28, 24.', 'Padding이 없으면 layer마다 한 변이 4픽셀씩 줄어듭니다: 32, 28, 24.'],
  ],
});

/* ---------- three channels, one filter ---------- */
const RGB = [half(10, 0), range(6).map((r) => Array(6).fill(r < 3 ? 10 : 0)), range(6).map(() => Array(6).fill(10))], ZERO = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], PARTS = [conv(RGB[0], VERT), conv(RGB[1], ZERO), conv(RGB[2], ZERO)];
export const rgbConvolution = {
  size: [[720, 306], [400, 400]],
  dur: 15, still: 6,
  steps: [
    [0, 'The filter has one 3 × 3 slice for each channel, 27 numbers in total. All three slices move together.', '필터에는 채널마다 3 × 3 조각이 있어 숫자가 모두 27개입니다. 세 조각은 함께 움직입니다.'],
    [4.5, 'Each slice is multiplied with its own channel, and the three sums are added into one output pixel.', '각 조각을 자기 채널과 곱하고, 세 합을 더해 output 픽셀 하나를 만듭니다.'],
    [9, 'Only the red slice has weights here, so the filter finds vertical edges in red and ignores green and blue.', '여기서는 Red 조각에만 weight가 있으므로 Red의 vertical edge만 찾고 Green과 Blue는 무시합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, cols = [C.warm, C.moss, C.cool], names = ['R', 'G', 'B'], c = M ? 19 : 23, ck = M ? 24 : 25, gap = M ? 17 : 22, x0 = M ? 12 : 20, y = 30, yk = y + 6 * c + (M ? 18 : 22), dt = 0.8, i = clamp(floor((t - 0.4) / dt), 0, 15), f = clamp((t - 0.4 - i * dt) / dt), end = t > 0.4 + 16 * dt, r = floor(i / 4), cc = i % 4, wx = lerp(max(0, i - 1) % 4, cc, S(f, 0, 0.3)), wy = lerp(floor(max(0, i - 1) / 4), r, S(f, 0, 0.3)), ys = yk + 3 * ck + (M ? 24 : 28);
    RGB.forEach((im, k) => {
      const x = x0 + k * (6 * c + gap), mid = x + 3 * c; text(names[k], x, y - 9, M ? 14 : 15, cols[k], { w: 700 });
      mat(x, y, c, im, (v) => (v ? alpha(cols[k], 0.38) : null), M ? null : num, 12.5); if (!end) box(x + wx * c, y + wy * c, 3 * c, 3 * c, null, C.ink, 2.25);
      mat(mid - 1.5 * ck, yk, ck, k ? ZERO : VERT, (v) => signed(v, 2), num, 13); if (!end) line(x + (wx + 1.5) * c, y + (wy + 3) * c + 2, mid, yk - 2, C.faint, 1);
      text(num(PARTS[k][r][cc]), mid, ys, M ? 14 : 16, cols[k], { al: 'center', w: 700 }); if (k < 2) text('+', x + 6 * c + gap / 2, ys, 15, C.muted, { al: 'center' });
    });
    const co = M ? 27 : 36, xo = M ? 200 : W - 20 - 4 * co, yo = M ? ys + 30 : 76, v = sum(PARTS.map((p) => p[r][cc])), out = conv(RGB[0], VERT);
    text(tr('Output 4 × 4', '출력 4 × 4'), xo, yo - 9, M ? 13 : 14.5, C.ink, { w: 600 }); const on = (a, b) => a * 4 + b < i || (a * 4 + b === i && f > 0.6) || end;
    mat(xo, yo, co, out, (p, a, b) => (on(a, b) ? signed(p, 30) : null), (p, a, b) => (on(a, b) ? num(p) : ''), M ? 12.5 : 15); if (!end) box(xo + cc * co, yo + r * co, co, co, null, C.ink, 2.25);
    const fx = x0 + 18 * c + 2 * gap; M ? (text(`=  ${num(v)}`, 60, yo + 2 * co, 18, C.ink, { w: 700 }), arrow(110, yo + 2 * co - 6, xo - 10, yo + 2 * co - 6, C.faint, 1.5)) : (text(`=  ${num(v)}`, fx + 4, ys, 16, C.ink, { w: 700 }), arrow(fx + 56, ys - 5, xo + (cc + 0.5) * co, yo + 4 * co + 6, C.faint, 1.5));
  },
};

/* ---------- several filters make several channels ---------- */
const SQUARE = range(6).map((r) => range(6).map((c) => (r > 0 && r < 5 && c > 0 && c < 5 ? 1 : 0))), MAPS = [VERT, HORI].map((k) => conv(SQUARE, k).map((r) => r.map((v) => 3 * v))); // three equal channels
export const multipleFilters = {
  size: [[720, 330], [400, 432]],
  dur: 16, still: 14.5,
  steps: [
    [0, 'Two filters of the same shape, 3 × 3 × 3, read the same 6 × 6 × 3 image: a bright square.', '모양이 같은 3 × 3 × 3 필터 두 개가 같은 6 × 6 × 3 이미지(밝은 사각형)를 읽습니다.'],
    [4, 'The first answers at the left and right sides of the square, the second at the top and bottom.', '첫 번째 필터는 사각형의 좌우 변에, 두 번째 필터는 위아래 변에 반응합니다.'],
    [12, 'Stacked, the two 4 × 4 maps form a 4 × 4 × 2 output: one channel per filter.', '4 × 4 map 두 장을 쌓으면 4 × 4 × 2 output이 됩니다. 필터 하나가 채널 하나를 만듭니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, c = M ? 18 : 26, ck = M ? 18 : 21, co = M ? 23 : 27, d = M ? 6 : 9, i = clamp(floor((t - 0.5) / 0.68), 0, 15), f = clamp((t - 0.5 - i * 0.68) / 0.68), end = t > 11.4, r = floor(i / 4), cc = i % 4, x = M ? 8 : 20, yi = M ? 92 : 98, xk = M ? 162 : 280, xo = M ? 292 : 432, fs = M ? 12.5 : 14, st = S(t, 11.8, 13.4);
    for (let k = 2; k >= 0; k--) mat(x + k * d, yi - k * d, c, SQUARE, (v) => (v ? alpha([C.warm, C.moss, C.cool][k], 0.4) : null), null); if (!end) box(x + cc * c, yi + r * c, 3 * c, 3 * c, alpha(C.ink, 0.12), C.ink, 2.25);
    text('6 × 6 × 3', x, yi + 6 * c + 20, fs, C.muted);
    [VERT, HORI].forEach((k, z) => {
      const y = (M ? 44 : 46) + z * (M ? 132 : 158), my = y + 2 * co, ky = my - 1.5 * ck, on = (a, b) => a * 4 + b < i || (a * 4 + b === i && f > 0.5) || end, tint = z ? C.plum : C.teal;
      arrow(x + 6 * c + 2 * d + 4, yi + 3 * c, xk - 8, my, C.faint, 1.5); for (let q = 2; q >= 0; q--) mat(xk + q * d * 0.8, ky - q * d * 0.8, ck, k, (v) => signed(v, 2), q ? null : num, M ? 12 : 13); box(xk - 5, ky - d * 1.6 - 5, 3 * ck + d * 1.6 + 10, 3 * ck + d * 1.6 + 10, null, tint, 1.75, 5);
      text(z ? 'horizontal edge' : 'vertical edge', xk - 5, ky - d * 1.6 - 12, fs, tint, { w: 600 }); arrow(xk + 3 * ck + d * 1.6 + 8, my, xo - 6, my, C.faint, 1.5);
      const tx = M ? 150 : W - 4 * co - 40, ty = M ? 306 : 128, put = (X, Y) => { mat(X, Y, co, MAPS[z], (v, a, b) => (on(a, b) ? signed(v, 9) : null), (v, a, b) => (on(a, b) ? num(v) : ''), M ? 12 : 13); box(X, Y, 4 * co, 4 * co, null, tint, 2); }; put(xo, y);
      if (!end) box(xo + cc * co, y + r * co, co, co, null, C.ink, 2.25);
      if (z === 0 && st > 0) { const o = 18; range(2).reverse().forEach((q) => { const y1 = (M ? 44 : 46) + q * (M ? 132 : 158), X = lerp(xo, tx + q * o, st), Y = lerp(y1, ty - q * o, st); mat(X, Y, co, MAPS[q], (v) => signed(v, 9), q ? null : num, M ? 12 : 13); box(X, Y, 4 * co, 4 * co, null, q ? C.plum : C.teal, 2); }); if (st > 0.95) text('4 × 4 × 2', tx, ty + 4 * co + 20, fs + 0.5, C.ink, { w: 600 }); }
    });
  },
};

/* ---------- max pooling ---------- */
const POOL = [[1, 3, 2, 1], [2, 9, 1, 1], [1, 3, 2, 3], [5, 6, 1, 2]];
export const maxPooling = {
  size: [[720, 270], [400, 230]],
  dur: 11.5, still: 4.6,
  steps: [
    [0, 'The window is 2 × 2 and moves by 2, so the four regions do not overlap.', '2 × 2 window가 두 칸씩 움직이므로 네 영역은 겹치지 않습니다.'],
    [2.6, 'From each region only the largest value is kept. A strong feature survives, wherever it was in the region.', '각 영역에서 가장 큰 값만 남깁니다. 강한 feature는 영역 안 어디에 있든 보존됩니다.'],
    [9.4, 'The size halves to 2 × 2. Taking a maximum needs no parameters.', '크기는 2 × 2로 절반이 됩니다. 최대값을 고르는 데에는 parameter가 필요 없습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, c = M ? 42 : 50, col = [C.teal, C.ochre, C.moss, C.plum], x = M ? 14 : 110, y = 36, co = c * 1.15, xo = W - x - 2 * co, yo = y + 2 * c - co, i = clamp(floor((t - 0.4) / 2.2), 0, 3), f = clamp((t - 0.4 - i * 2.2) / 2.2), end = t > 9.2, fs = M ? 13 : 14.5;
    text('Feature map 4 × 4', x, y - 11, fs, C.muted); text(tr('Output 2 × 2', '출력 2 × 2'), xo, yo - 11, fs, C.muted);
    mat(x, y, c, POOL, (v, a, b) => alpha(col[floor(a / 2) * 2 + floor(b / 2)], 0.22), num, M ? 17 : 20); box(xo, yo, 2 * co, 2 * co, C.sheet, C.ink, 1.25); grid(xo, yo, 2 * co, 2 * co, 2, 2, C.line);
    for (let q = 0; q <= i; q++) {
      const a = floor(q / 2) * 2, b = (q % 2) * 2, cand = range(4).map((p) => [POOL[a + floor(p / 2)][b + (p % 2)], a + floor(p / 2), b + (p % 2)]), k = q < i || end ? 1 : S(f, 0.55, 0.85), step = q < i || end ? 4 : min(4, floor(f / 0.12)), best = cand.slice(0, max(1, step)).reduce((m, p) => (p[0] > m[0] ? p : m));
      const X = xo + (q % 2) * co, Y = yo + floor(q / 2) * co, sx = x + best[2] * c, sy = y + best[1] * c;
      if (q === i && !end) { box(x + b * c, y + a * c, 2 * c, 2 * c, null, C.ink, 3); if (step < 4) { const p = cand[step]; box(x + p[2] * c + 4, y + p[1] * c + 4, c - 8, c - 8, null, C.faint, 1.5, 4); } }
      box(sx + 3, sy + 3, c - 6, c - 6, null, col[q], 3, 4);
      if (k > 0) { const w = lerp(c, co, k); box(lerp(sx, X, k), lerp(sy, Y, k), w, w, k < 1 ? C.sheet : null); box(lerp(sx, X, k), lerp(sy, Y, k), w, w, alpha(col[q], 0.5), k < 1 ? col[q] : C.bg, 1.5); text(`${best[0]}`, lerp(sx, X, k) + w / 2, lerp(sy, Y, k) + w / 2 + 1, M ? 20 : 24, C.ink, { al: 'center', bl: 'middle', w: 600 }); }
    }
    arrow(x + 4 * c + 14, y + 2 * c, xo - 14, y + 2 * c, C.line, 2); if (!M) text('max', (x + 4 * c + xo) / 2, y + 2 * c - 12, 16, C.muted, { al: 'center' });
  },
};

/* ---------- linear convolution and mlpconv ---------- */
export const mlpconv = {
  size: [[720, 270], [400, 430]],
  dur: 13, still: 5.2,
  steps: [
    [0, 'A linear convolution multiplies the patch by one filter and applies ReLU. That is all it can say about the patch.', 'Linear convolution은 patch에 필터 하나를 곱하고 ReLU를 적용합니다. Patch를 표현하는 방법은 이것이 전부입니다.'],
    [4.5, 'Mlpconv sends the same patch, with all its channels, through a small multilayer perceptron.', 'Mlpconv는 같은 patch의 모든 채널을 작은 multilayer perceptron에 통과시킵니다.'],
    [9, 'The same MLP slides over the whole feature map, just like a filter.', '같은 MLP가 필터처럼 feature map 전체를 지나갑니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, k = clamp(t / 11.4), [u, v, r, q] = raster(k, 0.34, 4), tok = (t * 1.1) % 1;
    range(2).forEach((z) => {
      const y0 = M ? z * 214 : 0, x0 = M ? 14 : z ? 312 : 16, pw = M ? 372 : z ? 392 : 236, h = M ? 118 : 146, y = y0 + 58 + h * 0.18, a = slab(x0 + 4, y + 8, M ? 14 : 16, h, C.ochre, { s: h * 0.42 }), b = slab(x0 + pw - h * 0.42 - 12, y + 8, 6, h, C.teal, { k: 0.35 });
      text(z ? 'Mlpconv layer' : 'Linear convolution layer', x0, y0 + 20, 15, C.ink, { w: 600 });
      for (let i = 0; i <= r; i++) b.patch(0, i / 4, k >= 1 || i < r ? 1 : max(0.02, q), 0.25, C.teal, 0.3); a.patch(u, v, 0.34, 0.34);
      const from = [[0, 0], [0.34, 0.34], [0, 0.34], [0.34, 0]].map(([i, j]) => a.P(u + i, v + j)), to = b.P(k >= 1 ? 1 : q, (r + 0.5) / 4), my = y + h * 0.42, xl = a.P(1, 0)[0] + (M ? 34 : 38), xr = b.x - (M ? 26 : 30), layers = z ? [0, 1].map((i) => range(3).map((j) => [lerp(xl, xr, i), my + (j - 1) * (M ? 30 : 38)])) : [];
      const wire = (p, s, on) => { line(...p, ...s, alpha(C.rust, 0.45), 1); if (on >= 0 && on <= 1) disc(lerp(p[0], s[0], on), lerp(p[1], s[1], on), 2.6, C.rust); };
      if (!z) from.forEach((p) => wire(p, to, tok)); else { for (const p of from.slice(0, 2)) for (const s of layers[0]) wire(p, s, tok * 3); for (const p of layers[0]) for (const s of layers[1]) wire(p, s, tok * 3 - 1); for (const p of layers[1]) wire(p, to, tok * 3 - 2); layers.flat().forEach((p) => { disc(...p, M ? 8 : 10, C.rust); disc(...p, M ? 6.5 : 8.5, C.sheet); }); }
      disc(...to, 4, C.rust); if (z) text('MLP', (xl + xr) / 2, my - (M ? 46 : 58), M ? 13 : 14, C.rust, { al: 'center', w: 600 }); else text(tr('filter + ReLU', '필터 + ReLU'), (a.P(1, 0)[0] + b.x) / 2 + (M ? 0 : 6), y - 2, M ? 13 : 14, C.rust, { al: 'center', w: 600 });
    });
  },
};

/* ---------- Inception modules, with the channel counts of module 3a in GoogLeNet ---------- */
const AREA = 28 * 28, IN = 192, mega = (v) => `${round(v / 1e6)} M`;
const BRANCH = [['1 × 1', 'teal', 0, 1, 64], ['3 × 3', 'ochre', 96, 3, 128], ['5 × 5', 'plum', 16, 5, 32], ['pool', 'moss', 32, 0, 0]];
const cost = (reduced) => BRANCH.map(([, , r, f, out]) => (f === 0 ? [0, reduced ? AREA * IN * r : 0] : reduced && r ? [AREA * IN * r, AREA * r * f * f * out] : [AREA * IN * f * f * out]));
const TOTAL = [false, true].map((v) => sum(cost(v).flat()));
const inception = (reduced, steps) => ({
  size: [[720, 330], [400, 350]], dur: 13, still: 9, steps,
  draw(t) {
    const { C, W, H, M } = g, m = M ? 8 : 20, y0 = 20, rh = M ? 62 : 58, pw = M ? 78 : 118, bh = 42, sw = M ? 31 : 38, u = 0.5, mid = y0 + 2 * rh, fs = M ? 12.5 : 14, xin = m, xc = W - m - sw, X = reduced ? (M ? [74, 180] : [180, 380]) : M ? [122] : [280], mult = cost(reduced), outs = BRANCH.map(([, , r, , o], i) => (i < 3 ? o : reduced ? r : IN)), tot = sum(outs);
    // how far the data has come: input → first box → second box → concatenation
    const n = X.length + 1, stage = (i) => S(t, 0.6 + i * 2.2, 2.6 + i * 2.2), hIn = IN * u, hOut = tot * u;
    box(xin, mid - hIn / 2, sw, hIn, alpha(C.rust, 0.3), C.rust, 1.25, 2); text('192', xin + sw / 2, mid + 5, fs, C.ink, { al: 'center', w: 600 });
    let yc = mid - hOut / 2; box(xc, yc, sw, hOut, C.sheet, C.line, 1.25, 2);
    BRANCH.forEach(([name, col, r, f, out], i) => {
      const y = y0 + (i + 0.5) * rh, h = outs[i] * u, c = C[col], pool = f === 0, single = reduced && i === 0, boxes = !reduced || single ? [name] : pool ? [name, '1 × 1'] : ['1 × 1', name], at = single ? [X[0]] : X, chans = single || !reduced ? [IN, outs[i]] : [IN, pool ? IN : r, outs[i]];
      const pts = [[xin + sw, mid], ...at.map((x) => [x, y]), [xc, yc + h / 2]];
      for (let e = 0; e < pts.length - 1; e++) {
        const a = [pts[e][0] + (e ? pw : 0), pts[e][1]], b = pts[e + 1], w = max(1, (chans[e] * u) / (M ? 9 : 7)), k = stage(single ? e * 1.5 : e); line(...a, ...b, alpha(c, 0.16), w); if (k > 0) line(a[0], a[1], lerp(a[0], b[0], k), lerp(a[1], b[1], k), alpha(c, 0.6), w);
        for (let d = 0; d < 3; d++) { const q = (t * 0.55 + d / 3) % 1; if (k >= 1) disc(lerp(a[0], b[0], q), lerp(a[1], b[1], q), 2.4, c); }
      }
      at.forEach((x, j) => { const v = mult[i][j], on = stage(single ? j * 1.5 : j) >= 1; box(x, y - bh / 2, pw, bh, C.bg); box(x, y - bh / 2, pw, bh, alpha(c, on ? 0.28 : 0.1), c, 1.25, 4); const label = boxes[j], ch = chans[j + 1]; text(label === 'pool' ? (M ? '3 × 3 max' : '3 × 3 max pool') : `${label}${M ? '' : ' conv'}, ${ch}`, x + pw / 2, y - 2, fs, C.ink, { al: 'center', w: 600 }); text(label === 'pool' ? '0' : mega(v), x + pw / 2, y + 14, fs - 0.5, C.muted, { al: 'center' }); });
      const k = stage(n - 1); if (k >= 1) { box(xc, yc, sw, h, alpha(c, 0.5), C.bg, 1); if (h > 13) text(`${outs[i]}`, xc + sw / 2, yc + h / 2 + 5, M ? 12 : 13, C.ink, { al: 'center' }); } yc += h;
    });
    const done = stage(n - 1), by = H - 38, bw = W - 2 * m; text(tr('input', '입력'), xin, mid - hIn / 2 - 8, fs, C.muted); if (done >= 1) text(M ? `= ${tot}` : `concat: ${tot}`, W - m, mid + hOut / 2 + 17, fs, C.ink, { al: 'right', w: 600 });
    text(tr(`${mega(TOTAL[+reduced])} multiplications`, `곱셈 ${mega(TOTAL[+reduced])}`) + (reduced && !M ? ` (naive version: ${mega(TOTAL[0])})` : ''), m, by - 4, fs + 0.5, C.rust, { w: 600 }); box(m, by + 6, bw, 16, alpha(C.faint, 0.12), C.line, 1, 3);
    let x = m; mult.forEach((v, i) => v.forEach((q, j) => { const w = (bw * q) / TOTAL[0], on = stage(j) >= 1; if (on && w) box(x, by + 6, w, 16, C[BRANCH[i][1]], C.bg, 0.75); x += w; }));
  },
});
export const inceptionNaive = inception(false, [
  [0, 'Four branches read the same 192 channels: 1 × 1, 3 × 3 and 5 × 5 convolutions and max pooling.', '네 branch가 같은 채널 192개를 읽습니다. 1 × 1, 3 × 3, 5 × 5 convolution과 max pooling입니다.'],
  [2.8, 'Their outputs are concatenated. Pooling keeps all 192 channels, so the module gives 416.', '각 output을 concat합니다. Pooling은 192개 채널을 그대로 두므로 모듈의 output은 416개가 됩니다.'],
  [6, 'The next module starts with more channels, and the large filters multiply all of them. The cost grows quickly.', '다음 모듈은 더 많은 채널로 시작하고, 큰 필터는 그 채널을 모두 곱합니다. 계산량이 빠르게 늘어납니다.'],
]);
export const inceptionReduced = inception(true, [
  [0, 'Now a 1 × 1 convolution first reduces the channels: 192 to 96, and 192 to 16.', '이번에는 1 × 1 convolution이 먼저 채널을 192개에서 96개, 16개로 줄입니다.'],
  [2.8, 'The 3 × 3 and 5 × 5 filters work on the short vectors, so they need far fewer multiplications.', '3 × 3과 5 × 5 필터는 줄어든 채널에 적용되므로 곱셈이 훨씬 적습니다.'],
  [7, 'After pooling, a 1 × 1 projection cuts 192 channels to 32. The output has 256 channels instead of 416.', 'Pooling 뒤에도 1 × 1 projection으로 192개를 32개로 줄입니다. Output은 416개가 아니라 256개입니다.'],
]);

/* ---------- standard and depthwise separable convolution, 3 channels in, 4 out ---------- */
const CHAN = ['warm', 'moss', 'cool'];
export const separableConvolution = {
  size: [[720, 292], [400, 560]],
  dur: 15, still: 13,
  steps: [
    [0, 'A standard filter reads every input channel. Each of the 4 output maps needs its own three 3 × 3 kernels.', '일반 convolution의 필터는 모든 입력 채널을 읽습니다. Output map 4개마다 3 × 3 kernel이 3개씩 필요합니다.'],
    [4.4, 'A depthwise convolution uses one kernel per channel. The channels are not mixed.', 'Depthwise convolution은 채널마다 kernel 하나만 씁니다. 채널끼리 섞이지 않습니다.'],
    [7.6, 'A 1 × 1 convolution then combines the channels at each pixel into 4 new maps.', '이어서 1 × 1 convolution이 픽셀마다 채널을 결합해 새로운 map 4개를 만듭니다.'],
    [11.5, 'For each output position that is 39 multiplications instead of 108.', 'Output 위치 하나에 필요한 곱셈이 108번에서 39번으로 줄어듭니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, fs = M ? 12.5 : 14, si = M ? 46 : 48, so = M ? 34 : 36;
    const map = (x, y, s, col, k, win) => { box(x, y, s, s, C.sheet); box(x, y, s, s, alpha(col, 0.08 + 0.32 * k), k > 0.5 ? col : C.line, 1.25); if (win) { const [u, v] = raster((t / 3) % 1, 0.4, 3); box(x + u * s, y + v * s, 0.4 * s, 0.4 * s, alpha(C.ink, 0.25), C.ink, 1.25); } };
    const kern = (x, y, col, k = 1) => { const s = M ? 5.5 : 6; box(x - 1.5 * s, y - 1.5 * s, 3 * s, 3 * s, C.bg); box(x - 1.5 * s, y - 1.5 * s, 3 * s, 3 * s, alpha(col, 0.45 * k), alpha(col, k), 1); grid(x - 1.5 * s, y - 1.5 * s, 3 * s, 3 * s, 3, 3, alpha(col, 0.7 * k), 0.75); };
    const chips = (names, x, y, w, at) => names.forEach((n, i) => { const c = w / names.length, on = i === floor(at); box(x + i * c + 2, y, c - 4, 25, on ? alpha(C.ink, 0.12) : C.sheet, on ? C.ink : C.line, 1.25, 4); text(n, x + (i + 0.5) * c, y + 17, names.length > 3 || M ? 12 : 13, C.ink, { al: 'center' }); });
    const Y = (n, s, i, y) => y + ((3 * si + 24) * (i + 0.5)) / n, panel = (z) => [M ? 14 : 14 + z * 366, M ? z * 278 : 0, M ? 372 : z ? 326 : 316];
    // standard: every output needs all inputs
    { const [x, y0, w] = panel(0), y = y0 + 34, xo = x + w - so, k = clamp((t - 0.4) / 0.95, 0, 4), n = min(3, floor(k)); text(tr('Standard convolution', '일반 convolution'), x, y0 + 18, 15, C.ink, { w: 600 });
      for (let o = 0; o < 4; o++) for (let i = 0; i < 3; i++) { const f = clamp((k - o) * 1.3), a = [x + si + 3, Y(3, si, i, y)], b = [xo - 3, Y(4, so, o, y)], now = o === n && k < 4; line(...a, ...b, alpha(C[CHAN[i]], f ? (now ? 0.9 : 0.35) : 0.08), now ? 1.75 : 1); if (now) { kern(lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5), C[CHAN[i]]); disc(lerp(a[0], b[0], f), lerp(a[1], b[1], f), 3, C[CHAN[i]]); } }
      for (let i = 0; i < 3; i++) map(x, Y(3, si, i, y) - si / 2, si, C[CHAN[i]], 1, t < 4.4); for (let o = 0; o < 4; o++) map(xo, Y(4, so, o, y) - so / 2, so, C.ochre, S(k - o, 0.6, 1));
      const c = min(4, floor(k + 0.2)) * 27, yb = y + 3 * si + 42; text(`3 · 3 · 3 · ${min(4, floor(k + 0.2))} = ${c}`, x + w / 2, yb, fs + 1.5, C.rust, { al: 'center', w: 600 }); chips(['3×3 Conv', 'BN', 'ReLU'], x, yb + 14, w * (M ? 0.62 : 0.76), t < 4.4 ? (t % 1.5) * 2 : -1); }
    { const [x, y0, w] = panel(1), y = y0 + 34, xm = x + w * 0.42, xo = x + w - so, k1 = clamp((t - 4.4) / 2.6), k2 = clamp((t - 7.6) / 0.95, 0, 4), n = min(3, floor(k2)), a1 = S(t, 4.2, 4.6); text('Depthwise separable convolution', x, y0 + 18, 15, C.ink, { w: 600 });
      for (let i = 0; i < 3; i++) { const a = [x + si + 3, Y(3, si, i, y)], b = [xm - 3, a[1]]; line(...a, ...b, alpha(C[CHAN[i]], 0.15 + 0.6 * a1), 1.75); if (k1 > 0) { kern((a[0] + b[0]) / 2, a[1], C[CHAN[i]], a1); if (k1 < 1) disc(lerp(a[0], b[0], (k1 * 2) % 1), a[1], 3, C[CHAN[i]]); }
        for (let o = 0; o < 4; o++) { const p = [xm + si + 3, a[1]], q = [xo - 3, Y(4, so, o, y)], f = clamp((k2 - o) * 1.3), now = o === n && k2 < 4 && k2 > 0; line(...p, ...q, alpha(C[CHAN[i]], f ? (now ? 0.9 : 0.35) : 0.08), now ? 1.75 : 1); if (now) { disc(lerp(p[0], q[0], f), lerp(p[1], q[1], f), 3, C[CHAN[i]]); } }
        map(x, a[1] - si / 2, si, C[CHAN[i]], 1, k1 > 0 && k1 < 1); map(xm, a[1] - si / 2, si, C[CHAN[i]], k1); }
      for (let o = 0; o < 4; o++) map(xo, Y(4, so, o, y) - so / 2, so, C.ochre, S(k2 - o, 0.6, 1));
      const d = round(k1 * 3) * 9, p = min(4, floor(k2 + 0.2)) * 3, yb = y + 3 * si + 42; if (d) text(`3 · 3 · ${d / 9} + 3 · ${p / 3} = ${d} + ${p} = ${d + p}`, x + w / 2, yb, fs + 1.5, C.rust, { al: 'center', w: 600 }); chips(['DW 3×3', 'BN', 'ReLU', '1×1', 'BN', 'ReLU'], x, yb + 14, w, t < 4.4 || t > 11.5 ? -1 : t < 7.6 ? (t - 4.4) * 0.9 : 3 + (t - 7.6) * 0.76); }
  },
};

/* ---------- chains of volumes: separable blocks and the inverted residual ---------- */
/** vols: [channels in px, size 0…1, {hatch, dash}]; ops between them: 'conv' (all channels, 3 × 3), 'dw' (one channel, 3 × 3), 'pw' (all channels, 1 × 1). */
const OP = { conv: ['3 × 3', 0.3, true], dw: ['DW 3 × 3', 0.3, false], pw: ['1 × 1', 0.1, true] };
const chain = (vols, ops, x, base, w, h, t, labels, fs, lift = 0) => {
  const { C } = g, ws = vols.map(([c, s = 1]) => c + h * s * 0.42), gap = (w - sum(ws)) / (vols.length - 1), pos = []; let X = x;
  const all = vols.map(([c, s = 1, o = {}], i) => { const v = slab(X, base - h * s, c, h * s, o.dash ? C.faint : C.teal, { ...o, k: o.dash ? 0.5 : 1 }); pos.push(X); X += ws[i] + gap; if (labels) text(labels[i], min(pos[i] + ws[i] / 2, g.W - (g.M ? 40 : 60)), base + 18, fs, C.ink, { al: 'center' }); return v; });
  const f = (t * 0.32) % ops.length, now = floor(f), q = f - now;
  ops.forEach((op, i) => {
    const [name, a, full] = OP[op], A = all[i], B = all[i + 1], nc = max(1, round(B.w / 5)), ch = i === now ? min(nc - 1, floor(q * nc)) : 0, c0 = full ? 0 : ch / nc, c1 = full ? 1 : (ch + 1) / nc, on = i === now ? 1 : 0.35, v = 0.35;
    A.front(c0, c1, v, a, C.rust, 0.75 * on); if (full || ch === nc - 1) A.patch(0, v, a, a, C.rust, 0.5 * on);
    const y = A.y + (v + a / 2) * A.h, to = [B.x + ((ch + 0.5) / nc) * B.w, B.y + (v + a / 2) * B.h]; B.front(ch / nc, (ch + 1) / nc, v + a / 2 - 0.05, 0.1, C.rust, 0.9 * on);
    const from = [A.x + c1 * A.w, y]; poly([[from[0], A.y + v * A.h], [to[0], to[1]], [from[0], A.y + (v + a) * A.h]], alpha(C.rust, 0.16 * on)); if (i === now) disc(lerp(from[0], to[0], (q * nc) % 1), lerp(from[1], to[1], (q * nc) % 1), 2.6, C.rust);
    text(name, A.x + ws[i] + gap / 2 + 2, base - h * 1.32 - lift, fs, i === now ? C.rust : C.muted, { al: 'center', w: i === now ? 700 : 400 });
  });
  return { all, pos, ws };
};
const HATCH = { hatch: true }, NEXT = { dash: true }, BLOCKS = [
  ['(a)', ['Regular', 'Regular'], [[26], [26, 1, NEXT]], ['conv']],
  ['(b)', ['Separable', 'Separable'], [[26], [26], [26, 1, NEXT]], ['dw', 'pw']],
  ['(c)', ['Separable with linear bottleneck', 'Linear bottleneck 추가'], [[26], [26], [10, 1, HATCH], [26, 1, NEXT]], ['dw', 'pw', 'pw']],
  ['(d)', ['Bottleneck with expansion layer', 'Expansion layer가 있는 bottleneck'], [[10, 1, HATCH], [30], [30], [10, 1, { ...HATCH, ...NEXT }]], ['pw', 'dw', 'pw']],
];
export const separableBlocks = {
  size: [[720, 350], [400, 604]],
  dur: 14, still: 8,
  steps: [
    [0, '(a) mixes space and channels in one step. (b) splits it: depthwise 3 × 3, then 1 × 1.', '(a)는 공간과 채널을 한 번에 섞습니다. (b)는 depthwise 3 × 3과 1 × 1로 나눕니다.'],
    [4.5, '(c) ends the block with few channels and no ReLU. Hatching marks volumes without a nonlinearity.', '(c)는 채널 수를 줄이고 ReLU 없이 block을 끝냅니다. 빗금은 비선형 함수가 없는 volume입니다.'],
    [9.5, '(d) starts at the thin volume, expands it, filters it and projects it back. Stacked, (c) and (d) are the same.', '(d)는 얇은 volume에서 시작해 채널을 늘리고, 필터를 적용하고, 다시 줄입니다. 여러 번 쌓으면 (c)와 (d)는 같습니다.'],
  ],
  draw(t) {
    const { C, M } = g; BLOCKS.forEach(([id, name, vols, ops], i) => {
      const x = M ? 16 : 20 + (i % 2) * 364, y = M ? i * 150 : floor(i / 2) * 174, w = M ? 368 : 320, h = M ? 74 : 92, ww = ops.length === 1 ? w * 0.45 : ops.length === 2 ? w * 0.72 : w;
      text(id, x, y + 20, 14.5, C.rust, { w: 700 }); text(tr(...name), x + 26, y + 20, M ? 14 : 14.5, C.ink, { w: 600 }); chain(vols, ops, x, y + (M ? 144 : 168), ww, h, t + i * 0.4, null, M ? 12.5 : 13);
    });
  },
};
export const invertedResidual = {
  size: [[720, 444], [400, 470]],
  dur: 13, still: 5,
  steps: [
    [0, 'A 1 × 1 convolution expands k channels to tk. A depthwise 3 × 3 filters each channel, and a linear 1 × 1 projects back to k′.', '1 × 1 convolution이 채널을 k개에서 tk개로 늘립니다. Depthwise 3 × 3이 채널별로 필터를 적용하고, linear 1 × 1이 k′개로 줄입니다.'],
    [5, 'With stride 1 and k′ = k the input is added to the output. The shortcut connects the thin volumes, hence the name inverted residual.', 'Stride 1이고 k′ = k이면 입력을 output에 더합니다. Shortcut이 얇은 volume끼리 이어지므로 inverted residual이라고 부릅니다.'],
    [9.4, 'With stride 2 the depthwise step halves height and width, so there is no shortcut.', 'Stride 2이면 depthwise 단계에서 높이와 너비가 절반이 되므로 shortcut이 없습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g; [1, 2].forEach((s, i) => {
      const x = M ? 18 : 60, w = W - 2 * x, h = M ? 84 : 98, y0 = i * (M ? 238 : 232), base = y0 + (M ? 172 : 172), sz = s === 2 ? 0.55 : 1, d = s === 2 ? (M ? 'h/2×w/2' : 'h/2 × w/2') : M ? 'h×w' : 'h × w', fs = M ? 12 : 14;
      text(s === 1 ? 'Stride 1' : 'Stride 2', M ? 14 : 20, y0 + 20, 15, C.ink, { w: 600 }); const lab = [`${M ? 'h×w' : 'h × w'}${M ? '×k' : ' × k'}`, `${M ? 'h×w' : 'h × w'}${M ? '×tk' : ' × tk'}`, `${d}${M ? '×tk' : ' × tk'}`, `${d}${M ? '×k′' : ' × k′'}`];
      const { all, pos, ws } = chain([[10, 1, HATCH], [M ? 34 : 44], [M ? 34 : 44, sz], [10, sz, HATCH]], ['pw', 'dw', 'pw'], x, base, w, h, t, lab, fs, 14);
      ['ReLU6', s === 2 ? 'stride 2, ReLU6' : 'ReLU6', 'Linear'].forEach((n, k) => text(M && k === 1 && s === 2 ? 'ReLU6' : n, pos[k] + ws[k] + (pos[k + 1] - pos[k] - ws[k]) / 2 + 2, base - h * 1.32 + 2, M ? 12 : 13, C.muted, { al: 'center' }));
      if (s === 1) { const a = pos[0] + ws[0] / 2, b = pos[3] + ws[3] / 2, yy = base + 42, k = ((t * 0.32) % 3) / 3; line(a, base + 24, a, yy, C.plum, 2); line(a, yy, b, yy, C.plum, 2); arrow(b, yy, b, base + 24, C.plum, 2); disc(lerp(a, b, k), yy, 4, C.plum); text(tr('Add: input + output', 'Add: 입력 + output'), W / 2, yy + 17, fs, C.plum, { al: 'center', w: 600 }); }
    });
  },
};

/* ---------- a two-dimensional sheet rolled up in three dimensions ---------- */
const NS = 130, SHEET = range(520).map((i) => [hash(i * 3 + 1), hash(i * 7 + 2) - 0.5]);
/** The roll at a share k of the way to flat: a curve with curvature (1 − k) · κ(s), so lengths along the sheet never change. */
const unrolled = (k) => { let x = 0, y = 0, a = 0; const out = [[0, 0]]; for (let i = 0; i < NS; i++) { const r = 0.16 + 0.42 * Math.sqrt((i + 0.5) / NS); a += ((1 - k) * 5.2) / (r * NS); x += (5.2 * cos(a)) / NS; y += (5.2 * sin(a)) / NS; out.push([x, y]); } const mx = sum(out.map((p) => p[0])) / out.length, my = sum(out.map((p) => p[1])) / out.length; return out.map((p) => [p[0] - mx, p[1] - my]); };
export const manifold = {
  size: [[720, 330], [400, 330]],
  dur: 12, still: 5.2,
  steps: [
    [0, 'These points live in three dimensions, but they all lie on one rolled-up sheet.', '점들은 3차원 공간에 있지만 모두 말려 있는 면 하나 위에 있습니다.'],
    [2.5, 'Unroll the sheet. Neighbours stay neighbours, and no point is lost.', '면을 펼칩니다. 이웃한 점은 계속 이웃이고, 사라지는 점도 없습니다.'],
    [8, 'Two numbers are now enough for each point: the manifold has two dimensions.', '이제 점마다 숫자 두 개면 충분합니다. 이 manifold는 2차원입니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, k = S(t, 2.5, 8), curve = unrolled(k), depth = 1.5;
    const flat = (s, v) => { const f = s * NS, i = min(NS - 1, floor(f)), x = lerp(curve[i][0], curve[i + 1][0], f - i), y = lerp(curve[i][1], curve[i + 1][1], f - i); return [x + v * depth * 0.62, y - v * depth * 0.5, y, x]; };
    // scale the sheet to the frame at every moment
    const rim = range(66).map((i) => flat((i >> 1) / 32, i % 2 ? 0.5 : -0.5)), lim = [0, 1].map((q) => { const v = rim.map((p) => p[q]); return [min(...v), max(...v)]; }), sc = min((W - (M ? 30 : 80)) / (lim[0][1] - lim[0][0]), (H - 96) / (lim[1][1] - lim[1][0]));
    const at = (s, v) => { const p = flat(s, v); return [W / 2 + (p[0] - (lim[0][0] + lim[0][1]) / 2) * sc, H / 2 + (p[1] - (lim[1][0] + lim[1][1]) / 2) * sc, p[2], p[3]]; };
    const col = (s) => (s < 0.25 ? C.cool : s < 0.5 ? C.moss : s < 0.75 ? C.ochre : C.warm);
    for (const v of [-0.5, 0.5]) for (let i = 0; i < 64; i++) line(...at(i / 64, v).slice(0, 2), ...at((i + 1) / 64, v).slice(0, 2), alpha(C.faint, 0.6), 1); for (const s of [0, 1]) line(...at(s, -0.5).slice(0, 2), ...at(s, 0.5).slice(0, 2), alpha(C.faint, 0.6), 1);
    for (const [s, v] of SHEET) { const p = at(s, v); disc(p[0], p[1], M ? 2.3 : 3, alpha(col(s), 0.85)); }
    const P = [0.62, 0.05], p = at(...P); disc(p[0], p[1], 7, C.bg); disc(p[0], p[1], 5.5, C.ink); const c3 = [p[3], P[1] * depth, p[2]].map((v) => num(v, 2)).join(', ');
    const s = k > 0.98 ? `(${num(P[0] * 5.2, 2)}, ${num(P[1] * depth, 2)})` : `(${c3})`; text(s, W / 2, 26, M ? 14 : 16, C.ink, { al: 'center', w: 600 }); text(k > 0.98 ? tr('the marked point: position along and across the sheet', '표시한 점: 면을 따라간 위치와 가로 위치') : tr('coordinates of the marked point in space', '표시한 점의 공간 좌표'), W / 2, H - 12, M ? 13 : 14, C.muted, { al: 'center' });
  },
};

/* ---------- ReLU in n dimensions, seen from two (computed as in the MobileNetV2 paper) ---------- */
const gauss = (i) => Math.sqrt(-2 * Math.log(1 - hash(i * 2 + 0.5))) * cos(2 * PI * hash(i * 2 + 1.5)), NP = 420;
const SPIRAL = range(NP).map((i) => { const a = (i / NP) * 2 * PI * 7, r = i / NP; return [r * cos(a), r * sin(a)]; });
const RELU = [0, 2, 3, 5, 15, 30].map((n) => {
  if (!n) return { n, pts: SPIRAL };
  const T = range(n).map((i) => [gauss(582 + n * 40 + i * 2 + 3), gauss(582 + n * 40 + i * 2 + 4)]), a = sum(T.map((r) => r[0] * r[0])), b = sum(T.map((r) => r[0] * r[1])), d = sum(T.map((r) => r[1] * r[1])), det = a * d - b * b;
  const raw = SPIRAL.map(([x, y]) => { const z = T.map((r) => max(0, r[0] * x + r[1] * y)), p = sum(z.map((v, i) => v * T[i][0])), q = sum(z.map((v, i) => v * T[i][1])); return [(d * p - b * q) / det, (a * q - b * p) / det]; }); // (TᵀT)⁻¹Tᵀ ReLU(Tx)
  const xs = raw.map((p) => p[0]), ys = raw.map((p) => p[1]), mx = (max(...xs) + min(...xs)) / 2, my = (max(...ys) + min(...ys)) / 2, s = max(max(...xs) - min(...xs), max(...ys) - min(...ys)) / 2;
  return { n, pts: raw.map((p) => [(p[0] - mx) / s, (p[1] - my) / s]) };
});
export const reluManifold = {
  size: [[720, 440], [400, 560]],
  dur: 14, still: 13.9,
  steps: [
    [0, 'A spiral in 2-D is multiplied by a random n × 2 matrix T, goes through ReLU in n dimensions, and is brought back to 2-D with the pseudo-inverse of T.', '2차원 나선에 무작위 n × 2 행렬 T를 곱하고, n차원에서 ReLU를 적용한 뒤, T의 pseudo-inverse로 다시 2차원으로 돌려놓습니다.'],
    [5, 'With n = 2 or 3, ReLU cuts off a large part of the plane, and whole arcs collapse onto each other.', 'n = 2나 3에서는 ReLU가 평면의 많은 부분을 잘라내어, 여러 호가 서로 겹쳐 무너집니다.'],
    [9.5, 'With n = 15 or 30 the turns stay apart. The shape may bend, but the information is still there.', 'n = 15나 30에서는 나선의 각 바퀴가 분리되어 있습니다. 모양은 휠 수 있지만 정보는 남아 있습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, cols = M ? 2 : 3, cw = W / cols, ch = M ? 184 : 216, s = M ? 74 : 86, k = max(2, floor(clamp(t / 12) * (NP - 1)));
    RELU.forEach(({ n, pts }, i) => {
      const cx = (i % cols + 0.5) * cw, cy = floor(i / cols) * ch + 30 + s; box(cx - s - 10, cy - s - 6, 2 * s + 20, 2 * s + 12, C.sheet, C.line, 1, 5); text(n ? `n = ${n}` : tr('Input', '입력'), cx, cy - s - 13, M ? 13.5 : 15, C.ink, { al: 'center', w: 600 });
      const { ctx } = g, P = (p) => [cx + p[0] * s, cy - p[1] * s]; for (const [to, c, w] of [[NP - 1, alpha(C.faint, 0.2), 1], [k, n ? C.teal : C.rust, 1.6]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let j = 0; j <= to; j++) j ? ctx.lineTo(...P(pts[j])) : ctx.moveTo(...P(pts[j])); ctx.stroke(); }
      disc(...P(pts[k]), 5, C.ink);
    });
  },
};

/* ---------- a plain block and a residual block, with real vectors ---------- */
const A0 = [1.2, 0.4, 0.9, 0.1], WEIGHT = range(4).map((z) => range(4).map((i) => range(4).map((j) => round((hash(z * 40 + i * 4 + j + 11) * 2 - 0.95) * 10) / 10))), affine = (w, a) => w.map((r) => sum(r.map((v, j) => v * a[j]))), relu = (a) => a.map((v) => max(0, v));
const PLAIN = (() => { const z1 = affine(WEIGHT[0], A0), a1 = relu(z1), z2 = affine(WEIGHT[1], a1), a2 = relu(z2); return [A0, z1, a1, z2, a2, affine(WEIGHT[2], a2)]; })();
const residual = (w) => { const z1 = affine(w[0], A0), a1 = relu(z1), z2 = affine(w[1], a1), s = z2.map((v, i) => v + A0[i]); return [A0, z1, a1, z2, s, relu(s)]; };
const RES = [residual(WEIGHT), residual(range(2).map(() => range(4).map(() => Array(4).fill(0))))];
const vecs = (vals, ops, t, dt, o = {}) => {
  // six vectors on one line, or on two lines in the narrow layout
  const { C, W, M } = g, cw = M ? 46 : 50, c = M ? 25 : 29, y0 = o.y, per = M ? 3 : 6, m = M ? 26 : 16, gap = (W - 2 * m - per * cw) / (per - 1), at = (i) => [m + (i % per) * (cw + gap), y0 + floor(i / per) * (M ? 178 : 0)], fs = M ? 12.5 : 13.5;
  vals.forEach((v, i) => {
    const [X, Y] = at(i), k = i ? S(t, (i - 1) * dt + dt * 0.55, i * dt) : 1, top = max(...vals.flat().map(abs));
    box(X, Y, cw, 4 * c, C.sheet); if (k > 0) v.forEach((q, j) => { box(X, Y + j * c, cw, c, alpha(q < 0 ? C.cool : C.warm, (q ? 0.08 + (0.5 * abs(q)) / top : 0) * k)); text(num(q, 1), X + cw / 2, Y + (j + 0.5) * c + 1, fs + 0.5, alpha(C.ink, k), { al: 'center', bl: 'middle' }); }); grid(X, Y, cw, 4 * c, 1, 4, C.line); box(X, Y, cw, 4 * c, null, k > 0 ? C.ink : C.line, 1.25); if (o.names) text(o.names[i], X + cw / 2, Y + 4 * c + 18, fs + 0.5, C.ink, { al: 'center', w: 600 });
    if (!i) return; const [px, py] = at(i - 1), f = clamp((t - (i - 1) * dt) / (dt * 0.55)), op = ops[i - 1], my = Y + 2 * c, on = f > 0 && f < 1, col = on ? C.rust : C.faint;
    if (Y === py) { arrow(px + cw + 5, my, X - 5, my, col, on ? 2.25 : 1.5); for (let q = 0; q < 4; q++) if (on) disc(lerp(px + cw + 4, X - 6, f), my + (q - 1.5) * c, 3, C.rust); if (op) [op].flat().forEach((s, z, a) => { const ly = my - 12 - (a.length - 1 - z) * 16; if (on) box((px + cw + X) / 2 - s.length * 4, ly - 12, s.length * 8, 15, C.bg); text(s, (px + cw + X) / 2, ly, fs, on ? C.rust : C.muted, { al: 'center', w: on ? 700 : 400 }); }); } else {
      const ya = py + 4 * c + (o.names ? 30 : 16), ex = X + cw / 2; line(px + cw / 2, ya - 4, px + cw / 2, ya + 10, col, 1.75); line(px + cw / 2, ya + 10, ex, ya + 10, col, 1.75); arrow(ex, ya + 10, ex, Y - 6, col, 1.75); if (on) disc(lerp(px + cw / 2, ex, f), ya + 10, 3.5, C.rust); text([op].flat().join(' '), W / 2, ya + 5, fs, on ? C.rust : C.muted, { al: 'center', w: on ? 700 : 400 }); }
  });
  return { at, cw, c, gap };
};
export const plainBlock = {
  size: [[720, 180], [400, 330]],
  dur: 13, still: 12.9,
  steps: [
    [0, 'Data goes through the layers one after another. Linear/Conv multiplies by weights and mixes the values.', '데이터가 layer를 차례로 통과합니다. Linear/Conv는 weight를 곱해 값들을 섞습니다.'],
    [2.2, 'ReLU sets every negative value to 0. What is lost here cannot be used by later layers.', 'ReLU는 음수를 모두 0으로 만듭니다. 여기서 사라진 값은 다음 layer가 쓸 수 없습니다.'],
    [8.8, 'The only path from input to output, and for the gradient back, leads through every layer.', '입력에서 output까지, 그리고 gradient가 돌아오는 길도 모든 layer를 지나야 합니다.'],
  ],
  draw(t) { vecs(PLAIN, ['Linear/Conv', 'ReLU', 'Linear/Conv', 'ReLU', 'Linear/Conv'].map((s) => (g.M ? s : s.includes('/') ? ['Linear', '/ Conv'] : s)), t, 2.2, { y: g.M ? 20 : 30 }); },
};
export const residualBlock = {
  size: [[720, 250], [400, 390]],
  dur: 18, still: 8.6,
  steps: [
    [0, 'The main path computes z[L+2] from a[L] through two layers.', '기본 경로는 두 layer를 거쳐 a[L]에서 z[L+2]를 계산합니다.'],
    [5.2, 'The shortcut adds a[L] to z[L+2], element by element, before the last ReLU.', 'Shortcut은 마지막 ReLU 전에 a[L]을 z[L+2]에 원소별로 더합니다.'],
    [9.2, 'Now set all weights and biases to 0. The main path gives only zeros.', '이제 weight와 bias를 모두 0으로 둡니다. 기본 경로에서는 0만 나옵니다.'],
    [14.4, 'The output is still a[L]. The block starts from the identity and only has to learn the difference.', '그래도 output은 a[L]입니다. Block은 항등함수에서 출발해 차이만 배우면 됩니다.'],
  ],
  draw(t) {
    const { C, M } = g, z = t < 9 ? 0 : 1, q = t - z * 9, dt = 1.5, y = M ? 46 : 96, w = z ? 'W = 0' : 'Linear', { at, cw, c } = vecs(RES[z], [w, 'ReLU', w, '+ a[L]', 'ReLU'], q, dt, { y, names: ['a[L]', 'z[L+1]', 'a[L+1]', 'z[L+2]', M ? 'sum' : 'z + a', 'a[L+2]'] });
    // the shortcut leaves above the main path and joins it at the sum
    const [ax, ay] = at(0), [bx, by] = at(4), f = clamp((q - 0.2) / (3 * dt + 0.5)), on = q > 0.2 && f < 1, P = M ? [[ax + 10, ay - 6], [ax + 10, 22], [10, 22], [10, by + 4 * c + 44], [bx + cw / 2, by + 4 * c + 44], [bx + cw / 2, by + 4 * c + 24]] : [[ax + cw / 2, ay - 8], [ax + cw / 2, 34], [bx + cw / 2, 34], [bx + cw / 2, by - 7]];
    const len = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), L = sum(len);
    for (let i = 0; i < P.length - 2; i++) line(...P[i], ...P[i + 1], C.plum, 2.25); arrow(...P.at(-2), ...P.at(-1), C.plum, 2.25);
    if (on) for (let d = 0; d < 4; d++) { let s = max(0, f * L - d * 9), i = 0; while (i < len.length - 1 && s > len[i]) s -= len[i++]; disc(lerp(P[i][0], P[i + 1][0], s / len[i]), lerp(P[i][1], P[i + 1][1], s / len[i]), 3.5, C.plum); }
    text(tr('shortcut: a[L] unchanged', 'shortcut: a[L] 그대로'), M ? 60 : (ax + bx + cw) / 2, M ? 18 : 24, M ? 13 : 14.5, C.plum, { al: M ? 'left' : 'center', w: 600 });
  },
};

/* ---------- one fully connected layer, node by node ---------- */
/** An italic symbol with a subscript and a superscript, centred on x. */
const sub = (base, lo, hi, x, y, size, col = g.C.ink) => { const { ctx } = g, z = size * 0.7, F = (s) => `italic 400 ${s}px 'STIX Two Text Variable', 'Noto Serif KR', Georgia, serif`; ctx.font = F(size); const a = ctx.measureText(base).width; ctx.font = F(z); const b = max(ctx.measureText(lo).width, ctx.measureText(hi).width), X = x - (a + b) / 2; text(base, X, y, size, col, { it: 1 }); text(lo, X + a, y + size * 0.26, z, col, { it: 1 }); text(hi, X + a + 0.5, y - size * 0.4, z, col, { it: 1 }); };
const AIN = [0.9, 0.2, 1.4, 0.6, 1.1], WL = range(5).map((j) => range(5).map((k) => round((hash(j * 9 + k * 5 + 70) * 2 - 1) * 10) / 10)), BIAS = [0.3, -0.2, 0.1, 0.4, -0.1], ZL = WL.map((r, j) => sum(r.map((w, k) => w * AIN[k])) + BIAS[j]), SOFT = ZL.map((v) => Math.exp(v)), SM = SOFT.map((v) => v / sum(SOFT)), IDX = (a, n) => ['1', `${a}−1`, a, `${a}+1`, n];
const nodes = (x, h, y0) => range(5).map((i) => [x, y0 + [0, 0.27, 0.5, 0.73, 1][i] * h]);
const layer = (L, R, names, on, r) => {
  const { C, M } = g; [L, R].forEach((P, s) => {
    for (const [a, b] of [[0, 1], [3, 4]]) line(P[a][0], P[a][1] + r + 4, P[b][0], P[b][1] - r - 4, C.faint, 2, [2, 5]);
    P.forEach(([x, y], i) => { const act = s ? on === i || on === 5 : true, c = s ? C.rust : C.teal; disc(x, y, r, act ? c : C.line); disc(x, y, r - 1.5, C.bg); disc(x, y, r - 1.5, alpha(c, act ? 0.14 : 0.03)); sub(names[s][0], `${IDX(names[s][1], 'n')[i]},i`, names[s][2], x, y + 5, M ? 15 : 17); });
  });
};
export const weightedSum = {
  size: [[720, 400], [400, 470]],
  dur: 15.5, still: 8.2,
  steps: [
    [0, 'Every node of layer l is connected to all nodes of layer l − 1. Each connection has its own weight.', 'l층의 각 node는 l − 1층의 모든 node와 연결됩니다. 연결마다 자기 weight가 있습니다.'],
    [2.6, 'For one node, multiply each activation by the weight of its line, add the products and the bias.', 'Node 하나를 계산하려면 각 activation에 연결된 weight를 곱해 더하고 bias를 더합니다.'],
    [7, 'The weights of one node are one row of W. So all nodes together are one matrix product, Wa + b.', 'Node 하나의 weight는 W의 한 행입니다. 그래서 모든 node의 계산은 행렬곱 Wa + b 하나가 됩니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, r = M ? 20 : 25, h = M ? 236 : 300, y0 = M ? 28 : 40, L = nodes(M ? 40 : 50, h, y0), R = nodes(M ? 340 : 350, h, y0), i = clamp(floor((t - 0.4) / 2.6), 0, 4), f = clamp((t - 0.4 - i * 2.6) / 2.6), end = t > 13.4, j = end ? 5 : i;
    for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) line(L[a][0] + r, L[a][1], R[b][0] - r, R[b][1], alpha(C.faint, 0.3), 0.75);
    if (!end) for (let a = 0; a < 5; a++) { const w = WL[i][a], p = [L[a][0] + r, L[a][1]], q = [R[i][0] - r, R[i][1]], c = w < 0 ? C.cool : C.warm, k = clamp((f - 0.1 - a * 0.05) / 0.45); line(...p, ...q, c, 0.75 + abs(w) * 2.5); if (k > 0 && k < 1) disc(lerp(p[0], q[0], k), lerp(p[1], q[1], k), 4, C.rust); const lx = lerp(p[0], q[0], M ? 0.26 : 0.28), ly = lerp(p[1], q[1], M ? 0.26 : 0.28); box(lx - 17, ly - 10, 34, 20, C.bg); text(num(w, 1), lx, ly + 5, M ? 12.5 : 14, c, { al: 'center', w: 600 }); }
    layer(L, R, [['a', 'k', '[l−1]'], ['z', 'j', '[l]']], j, r);
    // the same step in the matrix: row j of W times a, plus b
    const c = M ? 24 : 31, X = M ? 42 : 416, Y = M ? 322 : 116, fs = M ? 12 : 13, col = (v, hh = 1) => (v ? alpha(v < 0 ? C.cool : C.warm, (0.1 + 0.35 * min(1, abs(v))) * hh) : null), cw = M ? 31 : c, gp = M ? 13 : 16, vec = (x, v, name, show) => { text(name, x + cw / 2, Y - 8, M ? 15 : 17, C.ink, { al: 'center', it: 1 }); box(x, Y, cw, 5 * c, C.sheet); v.forEach((q, a) => { if (!show(a)) return; box(x, Y + a * c, cw, c, col(q)); text(num(q, 1), x + cw / 2, Y + (a + 0.5) * c + 1, fs, C.ink, { al: 'center', bl: 'middle' }); }); grid(x, Y, cw, 5 * c, 1, 5, C.line); box(x, Y, cw, 5 * c, null, C.ink, 1.25); };
    const done = (a) => a < i || end || (a === i && f > 0.7), x0 = X; text('W', x0 + 2.5 * cw, Y - 8, M ? 15 : 17, C.ink, { al: 'center', it: 1 }); box(x0, Y, 5 * cw, 5 * c, C.sheet); WL.forEach((q, a) => q.forEach((v, b) => { const now = a === i && !end; box(x0 + b * cw, Y + a * c, cw, c, col(v, now || end ? 1 : 0.35)); text(num(v, 1), x0 + (b + 0.5) * cw, Y + (a + 0.5) * c + 1, fs, now || end ? C.ink : C.muted, { al: 'center', bl: 'middle' }); })); grid(x0, Y, 5 * cw, 5 * c, 5, 5, C.line); box(x0, Y, 5 * cw, 5 * c, null, C.ink, 1.25); if (!end) box(x0, Y + i * c, 5 * cw, c, null, C.rust, 2.5);
    const xa = x0 + 5 * cw + 5, xb = xa + cw + gp, xz = xb + cw + gp; vec(xa, AIN, 'a', () => true); vec(xb, BIAS, 'b', () => true); vec(xz, ZL, 'z', done); text('+', xb - gp / 2, Y + 2.5 * c + 4, 14, C.muted, { al: 'center' }); text('=', xz - gp / 2, Y + 2.5 * c + 4, 14, C.muted, { al: 'center' });
  },
};
export const activationLayer = {
  size: [[720, 390], [400, 360]],
  dur: 15, still: 12.5,
  steps: [
    [0, 'In general, each activation may depend on every z of the layer, so all nodes are connected.', '일반적으로 activation 하나는 그 layer의 모든 z에 의존할 수 있으므로 모든 node를 연결합니다.'],
    [4.5, 'ReLU looks at one value only. The connections become one to one: negative values turn into 0.', 'ReLU는 값 하나만 봅니다. 연결은 1 대 1이 되고, 음수는 0이 됩니다.'],
    [9.5, 'Softmax divides by the sum over all nodes, so every output needs every z. The outputs add up to 1.', 'Softmax는 모든 node의 합으로 나누므로 output마다 모든 z가 필요합니다. Output의 합은 1입니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, r = M ? 20 : 25, h = M ? 254 : 290, y0 = 58, L = nodes(M ? 86 : 200, h, y0), R = nodes(M ? 314 : 520, h, y0), mode = t < 4.5 ? 0 : t < 9.5 ? 1 : 2, u = mode ? t - (mode === 1 ? 4.5 : 9.5) : t, q = mode === 0 ? floor(u / 0.9) % 5 : clamp(floor((u - 0.3) / 0.75), 0, 4), end = mode && u > 4.2, f = mode ? clamp((u - 0.3 - q * 0.75) / 0.75) : (u / 0.9) % 1, out = mode === 1 ? relu(ZL) : SM;
    for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) { const one = mode === 1, live = !one || a === b, now = b === q && live && !end; line(L[a][0] + r, L[a][1], R[b][0] - r, R[b][1], alpha(now ? C.rust : C.faint, live ? (now ? 0.9 : one ? 0.8 : 0.35) : 0.06), now ? 2 : 0.9); const k = clamp(f / 0.7); if (now && k < 1) disc(lerp(L[a][0] + r, R[b][0] - r, k), lerp(L[a][1], R[b][1], k), 3.5, C.rust); }
    layer(L, R, [['z', 'j', '[l]'], ['a', 'j', '[l]']], end ? 5 : q, r);
    ZL.forEach((v, i) => { text(num(v, 2), L[i][0] - r - 10, L[i][1] + 5, M ? 13.5 : 15.5, v < 0 ? C.cool : C.warm, { al: 'right', w: 600 }); if (mode && (i < q || end || (i === q && f > 0.75))) text(num(out[i], 2), R[i][0] + r + 10, R[i][1] + 5, M ? 13.5 : 15.5, C.ink, { w: 600 }); });
    text(['g(z₁, …, zₙ)', 'ReLU: max(0, z)', 'softmax'][mode], W / 2, 24, M ? 15 : 17, C.rust, { al: 'center', w: 600 });
  },
};
