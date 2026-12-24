/**
 * Figures for the posts on optimization: batch size, momentum, batch norm, AutoML.
 * The paths, averages, fits and networks are computed when the module loads, on small made-up data.
 */
import { g, PI, S, abs, alpha, arrow, box, clamp, cos, disc, floor, hash, hypot, lerp, line, max, min, round, sin, sym, text, tr } from './kit.js';

const range = (n) => [...Array(n).keys()];
const { sqrt, exp, log, tanh } = Math;
const num = (v, d = 0) => (abs(v) < 0.5 / 10 ** d ? 0 : v).toFixed(d).replace('-', '−');
const normal = (i) => sqrt(-2 * log(hash(i) + 1e-9)) * sin(2 * PI * hash(i + 0.5));
/** Runs a longer computation when a figure first needs it. */
const once = (f) => { let v; return () => (v ??= f()); };
const argmax = (v) => v.indexOf(max(...v));

/* ---------- plots ---------- */
const plane = (x, y, w, h, [a, b], [c, d]) => ({ x, y, w, h, a, b, c, d, X: (v) => x + ((v - a) / (b - a)) * w, Y: (v) => y + h - ((v - c) / (d - c)) * h });
/** An italic symbol with a superscript, centred on x: the layer number of a[2], w[3]. */
const sup = (s, e, x, y, size, col) => { const w = size * (0.5 + 0.3 * e.length); const a = text(s, x - w / 2, y, size, col, { it: 1 }); text(e, x - w / 2 + a + 1, y - size * 0.38, size * 0.7, col); };
const frame = (p) => { line(p.x, p.y, p.x, p.y + p.h, g.C.line, 1.25); line(p.x, p.y + p.h, p.x + p.w, p.y + p.h, g.C.line, 1.25); };
const ticksX = (p, vs, d = 0, fs = g.M ? 12.5 : 13.5) => vs.forEach((v) => text(num(v, d), p.X(v), p.y + p.h + 17, fs, g.C.muted, { al: 'center' }));
const ticksY = (p, vs, d = 0, fs = g.M ? 12.5 : 13.5) => vs.forEach((v) => { line(p.x, p.Y(v), p.x + p.w, p.Y(v), g.C.soft, 1); text(num(v, d), p.x - 7, p.Y(v), fs, g.C.muted, { al: 'right', bl: 'middle' }); });
const inside = (p, f) => { const { ctx } = g; ctx.save(); ctx.beginPath(); ctx.rect(p.x, p.y, p.w, p.h); ctx.clip(); f(); ctx.restore(); };
/** A polyline through points in canvas coordinates; `fill` closes it down to the height `base`. */
function poly(pts, col, lw = 2.25, dash, fill, base) {
  if (!pts.length) return; const { ctx } = g; ctx.beginPath(); pts.forEach((p) => ctx.lineTo(p[0], p[1]));
  if (col) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); }
  if (fill) { ctx.lineTo(pts.at(-1)[0], base); ctx.lineTo(pts[0][0], base); ctx.fillStyle = fill; ctx.fill(); }
}
const curve = (p, f, col, lw, dash, to = p.b, fill) => inside(p, () => poly(range(141).map((i) => { const x = lerp(p.a, to, i / 140); return [p.X(x), clamp(p.Y(f(x)), p.y - 999, p.y + 999)]; }), col, lw, dash, fill, p.y + p.h));
/** The first s points of a path (s may be fractional). */
const upto = (P, s) => { const n = min(P.length - 1, floor(s)), f = clamp(s - n); return n < P.length - 1 && f > 0 ? [...P.slice(0, n + 1), [lerp(P[n][0], P[n + 1][0], f), lerp(P[n][1], P[n + 1][1], f)]] : P.slice(0, n + 1); };
const key = (x, y, s, col, dash, fs = g.M ? 13 : 14) => { line(x, y - 4, x + 20, y - 4, col, 2.75, dash?.length ? dash : dash === true ? [5, 4] : []); return x + 27 + text(s, x + 27, y, fs, g.C.muted) + (g.M ? 13 : 22); };
const cross = (x, y, s = 6, col = g.C.ink, w = 1.5) => { line(x - s, y, x + s, y, col, w); line(x, y - s, x, y + s, col, w); };
/** Contours ½ eᵀHe = c of a quadratic loss, H = [a, b, d] symmetric, `ux`, `uy` canvas units per unit. */
function contours(cx, cy, ux, uy, [a, b, d], levels, col) {
  const { ctx } = g, m = (a + d) / 2, q = hypot((a - d) / 2, b), v = Math.atan2(2 * b, a - d) / 2;
  for (const c of levels) { const r1 = sqrt((2 * c) / (m + q)), r2 = sqrt((2 * c) / (m - q)); ctx.beginPath(); for (let i = 0; i <= 72; i++) { const z = (i / 36) * PI, x = r1 * cos(z), y = r2 * sin(z); ctx.lineTo(cx + ux * (x * cos(v) - y * sin(v)), cy - uy * (x * sin(v) + y * cos(v))); } ctx.strokeStyle = col; ctx.lineWidth = 1.25; ctx.stroke(); }
}

/* ---------- batch size: linear regression with two weights on 256 examples ---------- */
const N = 256, ROWS = range(N).map((i) => { const a = normal(i), b = 0.55 * a + 0.75 * normal(i + 900); return [a, b, a + b + 0.7 * normal(i + 1800)]; }); // the best weights are close to (1, 1)
const gradOf = (rows, [u, v]) => { let a = 0, b = 0, j = 0; for (const [x, y, t] of rows) { const r = u * x + v * y - t; a += r * x; b += r * y; j += r * r; } return [a / rows.length, b / rows.length, j / 2 / rows.length]; };
const HESS = ROWS.reduce((h, [x, y]) => [h[0] + (x * x) / N, h[1] + (x * y) / N, h[2] + (y * y) / N], [0, 0, 0]);
/** Gradient descent that reads `size` rows per update; also returns the cost measured on those rows. */
const train = (size, lr, n, w) => { const P = [w], J = []; for (let i = 0; i < n; i++) { const rows = size === N ? ROWS : range(size).map((k) => ROWS[floor(hash(i * 37 + k * 5 + size) * N)]), [a, b, j] = gradOf(rows, w); J.push(j); w = [w[0] - lr * a, w[1] - lr * b]; P.push(w); } return { P, J }; };
const BEST = train(N, 0.8, 400, [0, 0]).P.at(-1);
const COST = [train(N, 0.032, 80, [-0.9, -0.5]).J, train(16, 0.032, 80, [-0.9, -0.5]).J];
export const costCurves = {
  size: [[720, 330], [400, 470]],
  dur: 13, still: 10,
  steps: [
    [0, 'The same model, trained twice. Batch gradient descent computes the cost on all 256 examples at every update.', '같은 모델을 두 번 학습합니다. Batch gradient descent는 update마다 전체 256개로 cost를 계산합니다.'],
    [3.4, 'With mini-batches, each update sees 16 other examples. Some batches are harder than others, so the cost goes up and down.', 'Mini-batch는 update마다 다른 16개를 봅니다. 어려운 batch와 쉬운 batch가 있어서 cost가 오르내립니다.'],
    [9.4, 'Both go down. The noisy curve only needed a sixteenth of the data per update.', '둘 다 내려갑니다. 흔들리는 쪽은 update마다 데이터의 16분의 1만 썼습니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, s = clamp((t - 0.6) / 9) * 79;
    ['Batch', 'Mini-batch'].forEach((name, q) => {
      const p = plane(M ? 34 : 44 + q * 354, M ? 34 + q * 232 : 40, M ? W - 48 : 306, M ? 118 : H - 136, [0, 79], [0, 8]), col = q ? C.warm : C.cool, i = floor(s); frame(p); poly(upto(COST[q].map((v, k) => [p.X(k), p.Y(v)]), s), col, 2); disc(p.X(s), p.Y(lerp(COST[q][i], COST[q][min(79, i + 1)], s - i)), 4.5, col);
      text(name, p.x, p.y - 13, 16, C.ink, { w: 600 }); q ? sup('J', '{t}', p.x + 24, p.y + 20, 18, C.muted) : text('J', p.x + 9, p.y + 20, 18, C.muted, { it: 1 }); text(q ? 'mini-batch t' : '# iterations', p.x + p.w, p.y + p.h + 20, 13.5, C.muted, { al: 'right' });
      // which examples this update reads: 16 columns, one per group of 16
      const y = p.y + p.h + (M ? 34 : 44), c = p.w / 16; range(16).forEach((k) => { const on = !q || floor(hash(i * 7.3) * 16) === k; box(p.x + k * c + 1, y, c - 2, M ? 14 : 18, on ? alpha(col, 0.75) : C.soft, null, 0, 2); }); if (!M) text(q ? tr('16 of 256 examples', '256개 중 16개') : tr('all 256 examples', '256개 전체'), p.x, y + 38, 13.5, C.muted);
    });
  },
};

const RUNS = [['Stochastic (1)', 1, 0.09, 160, [2.9, 3], 'plum', 0], ['Mini-batch (16)', 16, 0.3, 40, [3.7, 0.6], 'moss', 1], ['Batch (256)', N, 0.32, 14, [-1.5, -1.4], 'cool', 2]].map(([name, size, lr, n, w, hue]) => ({ name, size, n, hue, P: train(size, lr, n, w).P }));
export const batchPaths = {
  size: [[720, 400], [400, 480]],
  dur: 14, still: 12.4,
  steps: [
    [0, 'Three runs on the same loss, which start in different places and differ in how many examples each update reads.', '같은 loss에서 세 가지 방법을 다른 곳에서 출발시켰습니다. Update마다 읽는 데이터의 수가 다릅니다.'],
    [3.6, 'One example per update gives cheap but very noisy steps. All examples give smooth steps, each of which reads all 256.', '한 번에 하나만 읽으면 step은 가볍지만 많이 흔들립니다. 전체를 읽으면 매끄럽지만 step마다 256개를 모두 읽어야 합니다.'],
    [9, 'Stochastic descent keeps wandering around the minimum. The mini-batch comes close with far fewer examples than the full batch.', 'Stochastic 방식은 최솟값 주변을 계속 맴돕니다. Mini-batch는 batch보다 훨씬 적은 데이터로 최솟값에 가까워집니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, w = M ? W - 16 : 440, h = M ? 340 : H - 20, u = w / 6.6, cx = (M ? 8 : 10) + w / 2, cy = 10 + h / 2, at = ([a, b]) => [cx + (a - BEST[0]) * u, cy - (b - BEST[1]) * u], k = clamp((t - 0.6) / 11);
    inside(plane(M ? 8 : 10, 10, w, h, [0, 1], [0, 1]), () => { contours(cx, cy, u, u, HESS, [0.1, 0.45, 1.1, 2.1, 3.5, 5.3, 7.5], C.line); cross(cx, cy); RUNS.forEach((r) => { const P = upto(r.P, k * r.n).map(at); poly(P, alpha(C[r.hue], 0.85), r.size === 1 ? 1.25 : 2); if (r.size > 1) P.slice(0, -1).forEach((p) => disc(...p, r.size === 16 ? 2 : 3, C[r.hue])); }); RUNS.forEach((r) => { const p = at(upto(r.P, k * r.n).at(-1)); disc(...p, 7, C.bg); disc(...p, 5.5, C[r.hue]); }); });
    RUNS.forEach((r, i) => { const n = floor(k * r.n + 1e-6), x = M ? 8 : 478, y = M ? 376 + i * 34 : 70 + i * 104; line(x, y - 5, x + 20, y - 5, C[r.hue], 3); text(r.name, x + 28, y, 15.5, C.ink, { w: 600 }); const s = `${n} × ${r.size} = ${(n * r.size).toLocaleString('en-US')}`; M ? text(s, W - 8, y, 14.5, C.muted, { al: 'right' }) : (text(tr(`${n} updates`, `update ${n}번`), x + 28, y + 25, 14.5, C.muted), text(tr(`${s} examples`, `읽은 데이터 ${s}`), x + 28, y + 47, 14.5, C.muted)); });
  },
};

/* One parameter and a loss with a local minimum. Example i adds aᵢ·sin 1.3θ + bᵢ·cos 1.3θ + cᵢ·θ, which averages out over all 64. */
const BASIS = (x) => [sin(1.3 * x), cos(1.3 * x), x], SLOPE = (x) => [1.3 * cos(1.3 * x), -1.3 * sin(1.3 * x), 1];
const BUMP = range(64).map((i) => [normal(i + 31), normal(i + 131), 0.5 * normal(i + 231)]), MEAN = range(3).map((j) => BUMP.reduce((s, r) => s + r[j] / 64, 0)); BUMP.forEach((r) => MEAN.forEach((m, j) => { r[j] -= m; }));
const whole = (x) => 0.13 * x * x + 0.45 * cos(2.1 * x + 2.6) + 0.12 * x + 1.1, wholeSlope = (x) => 0.26 * x - 0.945 * sin(2.1 * x + 2.6) + 0.12;
const add = (w, b) => w[0] * b[0] + w[1] * b[1] + w[2] * b[2];
/** Mini-batch descent: the average of 4 examples chosen for each step, and where the step leads. */
const HOPS = (seed) => { let x = 3.5; const out = []; for (let i = 0; i < 16; i++) { const w = range(3).map((j) => range(4).reduce((s, k) => s + BUMP[floor(hash(seed * 17.3 + i * 11 + k) * 64)][j] / 4, 0)), y = x - 0.42 * (wholeSlope(x) + add(w, SLOPE(x))); out.push({ w, x, y }); x = y; } return out; };
const STUCK = (() => { let x = 3.5; const out = [x]; for (let i = 0; i < 16; i++) { x -= 0.42 * wholeSlope(x); out.push(x); } return out; })();
const HOP = HOPS(7);
export const changingObjective = {
  size: [[720, 380], [400, 350]],
  dur: 17, still: 6.2,
  steps: [
    [0, 'The grey curve is the loss over all data. The coloured curve is the loss of the current mini-batch, and it changes with every step.', '회색 곡선은 전체 데이터의 loss입니다. 색이 있는 곡선은 현재 mini-batch의 loss이고, step마다 모양이 바뀝니다.'],
    [5, 'Each step follows the slope of the current mini-batch curve, not the slope of the grey one.', '각 step은 회색 곡선이 아니라 현재 mini-batch 곡선의 기울기를 따라갑니다.'],
    [10.5, 'Full-batch descent (ring) stops in the local minimum. In this run the changing curves carried the mini-batch past it.', 'Full batch(고리)는 local minimum에서 멈춥니다. 이 실행에서는 곡선이 계속 바뀐 덕분에 mini-batch가 그곳을 지나갔습니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, p = plane(M ? 14 : 30, 34, W - (M ? 28 : 60), H - 66, [-3.6, 4.4], [-0.3, 4]), s = clamp((t - 0.6) / 0.95, 0, 15.999), i = floor(s), f = s - i, { w, x, y } = HOP[i], prev = HOP[max(0, i - 1)].w, m = S(f, 0, 0.3), mix = w.map((v, j) => lerp(prev[j], v, i ? m : 1)), batch = (v) => whole(v) + add(mix, BASIS(v)), now = lerp(x, y, S(f, 0.5, 0.95));
    line(p.x, p.y + p.h, p.x + p.w, p.y + p.h, C.line, 1.25); text('θ', p.x + p.w, p.y + p.h + 18, 18, C.muted, { it: 1, al: 'right' });
    curve(p, whole, C.faint, 2.5); curve(p, batch, C.cool, 2.25); key(p.x, 18, tr('all data', '전체 데이터'), C.faint); key(p.x + (M ? 118 : 140), 18, tr('current mini-batch', '현재 mini-batch'), C.cool);
    const q = wholeSlope(x) + add(mix, SLOPE(x)), r = M ? 0.8 : 0.65; if (f > 0.2) line(p.X(x - r), p.Y(batch(x) - q * r), p.X(x + r), p.Y(batch(x) + q * r), alpha(C.ink, S(f, 0.2, 0.35)), 1.5);
    const X = p.X(now), Y = p.Y(batch(now)); line(X, Y, X, p.y + p.h, C.warm, 1.25, [3, 4]); if (f > 0.35) arrow(p.X(x), p.y + p.h, p.X(y), p.y + p.h, C.warm, 2.5, S(f, 0.35, 0.6)); disc(X, Y, 6.5, C.warm);
    const { ctx } = g, z = lerp(STUCK[i], STUCK[i + 1], S(f, 0.5, 0.95)); ctx.beginPath(); ctx.arc(p.X(z), p.Y(whole(z)), 7, 0, 2 * PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.25; ctx.stroke(); text(`step ${i + 1}`, p.x + p.w, 18, 15, C.ink, { al: 'right', w: 600 });
  },
};

/* ---------- exponentially weighted averages of a synthetic year of daily temperatures ---------- */
const TEMP = (() => { let e = 0; return range(365).map((d) => { e = 0.55 * e + 1.75 * normal(d + 60); return 11.5 - 6.8 * cos((2 * PI * (d - 22)) / 365) + e; }); })();
const ewma = (b) => { let v = 0; return TEMP.map((x) => (v = b * v + (1 - b) * x)); }, unbias = (b) => ewma(b).map((v, d) => v / (1 - b ** (d + 1)));
const V90 = ewma(0.9), U50 = unbias(0.5), U90 = unbias(0.9), U98 = unbias(0.98), V98 = ewma(0.98);
const year = (top = 34) => { const { W, H, M } = g, p = plane(M ? 30 : 42, top, W - (M ? 40 : 60), H - top - 40, [0, 364], [-3, 25]); ticksY(p, [0, 10, 20]); frame(p); text('°C', p.x + 7, p.y + 12, 13, g.C.muted); text(tr('day', '일'), p.x + p.w, p.y + p.h + 19, 13.5, g.C.muted, { al: 'right' }); ticksX(p, [0, 100, 200, 300]); return p; };
const daily = (p, n, k = 1) => { for (let d = 0; d < n; d++) disc(p.X(d), p.Y(TEMP[d]), g.M ? 1.7 : 2.3, alpha(g.C.faint, 0.75 * k)); };
export const weightedAverage = {
  size: [[720, 380], [400, 350]],
  dur: 15, still: 9,
  steps: [
    [0, 'Dots are daily temperatures. Every day the average V keeps 90% of its old value and takes 10% of the new temperature.', '점은 하루의 기온입니다. 평균 V는 매일 이전 값의 90%를 유지하고 새 기온의 10%를 더합니다.'],
    [5, 'V follows the season, but a single hot or cold day moves it only a little.', 'V는 계절을 따라가지만, 하루의 더위나 추위에는 조금만 움직입니다.'],
    [10, 'The shaded band marks the last 10 days, about the span that β = 0.9 averages over.', '음영은 최근 10일입니다. β = 0.9는 대략 이 기간의 평균에 해당합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, p = year(M ? 52 : 44), d = min(364, floor(clamp((t - 0.6) / 12.6) * 364.99)); daily(p, d + 1);
    box(p.X(max(0, d - 9.5)), p.y, p.X(d + 0.5) - p.X(max(0, d - 9.5)), p.h, alpha(C.warm, 0.16)); poly(V90.slice(0, d + 1).map((v, i) => [p.X(i), p.Y(v)]), C.warm, 2.75); disc(p.X(d), p.Y(TEMP[d]), 4.5, C.cool); disc(p.X(d), p.Y(V90[d]), 5, C.warm);
    let x = p.x; const fs = M ? 14.5 : 18; for (const [s, col, b] of [['V = 0.9 × ', C.muted], [num(d ? V90[d - 1] : 0, 1), C.warm, 1], [' + 0.1 × ', C.muted], [num(TEMP[d], 1), C.cool, 1], [' = ', C.muted], [num(V90[d], 1), C.warm, 1]]) x += text(s, x, M ? 20 : 24, fs, col, { w: b ? 700 : 400 }); text(tr(`day ${d + 1}`, `${d + 1}일`), W - (M ? 10 : 18), M ? 40 : 24, M ? 13.5 : 16, C.ink, { al: 'right', w: 600 });
  },
};
export const compareBetas = {
  size: [[720, 380], [400, 350]],
  dur: 14, still: 12.4,
  steps: [
    [0, 'Three values of β, applied to the same temperatures.', '같은 기온에 β 값 세 개를 적용합니다.'],
    [3.4, 'β = 0.5 averages about 2 days and copies most of the noise.', 'β = 0.5는 약 2일의 평균이라 noise를 거의 그대로 따라갑니다.'],
    [8, 'β = 0.98 averages about 50 days. It is smooth, but it reacts late: in autumn it is still too warm.', 'β = 0.98은 약 50일의 평균입니다. 매끄럽지만 늦게 반응해서 가을에도 온도가 높게 남아 있습니다.'],
  ],
  draw(t) {
    const { C, M } = g, p = year(), s = clamp((t - 0.6) / 11.2) * 364; daily(p, 365, 0.7);
    [[U50, C.ochre, 1.5], [U90, C.warm, 2.5], [U98, C.moss, 3]].forEach(([v, col, lw]) => { const P = upto(v.map((y, i) => [p.X(i), p.Y(y)]), s); poly(P, col, lw); disc(...P.at(-1), 4.5, col); });
    let x = p.x; for (const [b, col] of [['0.5', C.ochre], ['0.9', C.warm], ['0.98', C.moss]]) x = key(x, 18, `β = ${b}`, col);
  },
};
export const biasCorrection = {
  size: [[720, 380], [400, 370]],
  dur: 14, still: 6.4,
  steps: [
    [0, 'V starts at 0, so with β = 0.98 the first averages are far too low.', 'V는 0에서 시작하므로 β = 0.98이면 처음 평균은 실제보다 훨씬 낮습니다.'],
    [3, 'Dividing by 1 − βᵗ corrects this. On day 1 the divisor is 0.02, so V becomes the first temperature itself.', '1 − βᵗ로 나누면 보정됩니다. 첫날의 분모는 0.02이므로 V는 첫날 기온과 같아집니다.'],
    [9, 'The divisor approaches 1, and after some months the two curves are the same.', '분모는 1에 가까워지고, 몇 달이 지나면 두 곡선은 같아집니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, p = year(M ? 56 : 44), s = clamp((t - 0.6) / 11.4) ** 1.7 * 364, d = floor(s); daily(p, 365, 0.55);
    const A = V98.map((v, i) => [p.X(i), p.Y(v)]), B = U98.map((v, i) => [p.X(i), p.Y(v)]), a = upto(A, s), b = upto(B, s); poly(b, C.moss, 3); poly(a, C.plum, 2.5, [7, 4]); if (p.Y(V98[d]) - p.Y(U98[d]) > 8) arrow(a.at(-1)[0], a.at(-1)[1] - 5, b.at(-1)[0], b.at(-1)[1] + 6, C.ink, 1.5); disc(...a.at(-1), 4.5, C.plum); disc(...b.at(-1), 4.5, C.moss);
    const x = key(p.x, 18, 'V', C.plum, true); key(x, 18, 'V / (1 − βᵗ)', C.moss); text(`t = ${d + 1}:  ${V98[d].toFixed(1)} / ${(1 - 0.98 ** (d + 1)).toFixed(2)} = ${U98[d].toFixed(1)}`, M ? p.x : W - 18, M ? 42 : 18, M ? 14.5 : 16, C.ink, { al: M ? 'left' : 'right', w: 600 });
  },
};

/* The value on day 100, written out as one weighted sum. */
export const decayingWeights = {
  size: [[720, 400], [400, 400]],
  dur: 14, still: 8.4,
  steps: [
    [0, 'Above, the temperatures up to day 100. Below, the weight of each day in V₁₀₀: 0.1 for the last day, then 10% less for every day further back.', '위는 100일까지의 기온입니다. 아래는 V₁₀₀에서 각 날짜의 가중치입니다. 마지막 날은 0.1이고, 하루 전으로 갈 때마다 10%씩 줄어듭니다.'],
    [3, 'Each temperature is multiplied by its weight, and the products are added up.', '기온마다 가중치를 곱해서 모두 더합니다.'],
    [7, 'Ten days back the weight has fallen to about 1/e of the first. The last 10 days hold 65% of all the weight.', '10일 전의 가중치는 처음의 약 1/e로 줄어듭니다. 최근 10일이 전체 가중치의 65%를 차지합니다.'],
    [10, 'The older days together make up the remaining 35%, and each of them counts very little.', '그보다 오래된 날은 모두 합쳐 35%이고, 하루하루의 영향은 아주 작습니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, n = 40, h = (H - (M ? 128 : 110)) / 2, p = plane(M ? 38 : 52, 14, W - (M ? 48 : 72), h, [59.5, 100.5], [0, 15]), q = plane(p.x, 14 + h + 26, p.w, h, [59.5, 100.5], [0, 0.11]);
    const done = t < 3 ? 0 : t < 7 ? S(t, 3, 6.6) * 10 : t < 10 ? 10 : 10 + S(t, 10, 12.2) * 30, cw = p.w / 41; let sum = 0, share = 0; frame(p); frame(q); ticksY(p, [5, 10]); ticksY(q, [0.05, 0.1], 2); ticksX(q, [60, 70, 80, 90, 100]); text('θ', p.x + 8, p.y + 14, 18, C.muted, { it: 1 }); text(tr('weight', '가중치'), q.x + 8, q.y + 8, 13.5, C.muted);
    for (let k = 0; k < n; k++) {
      const d = 100 - k, on = k < done, w = 0.1 * 0.9 ** k, X = p.X(d), v = TEMP[d - 1], grow = S(t, 0.4 + k * 0.04, 1 + k * 0.04), now = on && k === floor(done - 0.001) && done < n && t > 3 && done !== 10; if (on) { sum += w * v; share += w; }
      disc(X, p.Y(v), M ? 3 : 4.5, on ? C.cool : C.faint); if (now) line(X, p.Y(v), X, q.Y(w), C.warm, 1.5, [3, 3]); box(X - cw * 0.38, q.Y(w * grow), cw * 0.76, q.y + q.h - q.Y(w * grow), alpha(C.warm, on ? 0.9 : 0.35));
    }
    if (t > 7) { const k = S(t, 7, 7.6), y = q.Y(0.1 * 0.9 ** 10); line(q.X(89.5), q.y, q.X(89.5), q.y + q.h, alpha(C.ink, k), 1.5, [5, 4]); text('0.1 / e', q.X(88.7), y - 14, 14, alpha(C.ink, k), { al: 'right' }); line(q.X(83), y, q.X(91), y, alpha(C.ink, k * 0.6), 1.25); }
    text(M ? `Σ = ${sum.toFixed(1)}` : tr(`sum of the products: ${sum.toFixed(1)}`, `곱의 합: ${sum.toFixed(1)}`), q.x, H - 12, M ? 15 : 17, C.ink, { w: 600 }); text(tr(`${round(share * 100)}% of the weight`, `가중치의 ${round(share * 100)}%`), q.x + q.w, H - 12, M ? 15 : 17, C.warm, { al: 'right', w: 600 });
  },
};

/* ---------- momentum on a long narrow valley, ½(x² + 70y²) ---------- */
const slide = (lr, b, n) => { let x = -3, y = 0.3, u = 0, v = 0; const P = [[x, y]]; for (let i = 0; i < n; i++) { u = b * u + (1 - b) * x; v = b * v + (1 - b) * 70 * y; x -= lr * u; y -= lr * v; P.push([x, y]); } return P; };
const VALLEY = [slide(0.028, 0, 70), slide(0.028, 0.9, 70), slide(0.03, 0, 12)];
export const momentumPaths = {
  size: [[720, 330], [400, 400]],
  dur: 15, still: 9.4,
  steps: [
    [0, 'A long, narrow valley. Gradient descent jumps from wall to wall and moves slowly towards the minimum.', '길고 좁은 골짜기입니다. Gradient descent는 양쪽 벽 사이를 튀면서 최솟값 쪽으로는 느리게 움직입니다.'],
    [5, 'With momentum and the same learning rate, the up and down parts of the gradients cancel, and the parts along the valley add up.', '같은 learning rate에 momentum을 더하면 위아래 방향의 gradient는 서로 상쇄되고, 골짜기 방향은 쌓입니다.'],
    [10.6, 'Raising the learning rate a little does not help gradient descent: the jumps grow and it diverges.', 'Gradient descent의 learning rate를 조금 올리면 빨라지지 않습니다. 튀는 폭이 점점 커져 발산합니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, top = M ? 84 : 44, p = plane(M ? 6 : 12, top, W - (M ? 12 : 24), H - top - 40, [-3.5, 1.5], [-0.58, 0.58]), at = ([x, y]) => [p.X(x), p.Y(y)], ux = p.w / 5, uy = p.h / 1.16;
    const runs = [['GD, α = 0.028', C.cool, clamp((t - 0.6) / 9.6) * 70], ['Momentum, α = 0.028, β = 0.9', C.warm, clamp((t - 5) / 5.2) * 70], ['GD, α = 0.030', C.plum, clamp((t - 10.8) / 2.6) * 12]];
    box(p.x, p.y, p.w, p.h, null, C.line, 1, 4); inside(p, () => { contours(p.X(0), p.Y(0), ux, uy, [1, 0, 70], [0.12, 0.7, 1.9, 3.7, 6.2, 9.5], C.line); runs.forEach(([, col, s], i) => { if (!s) return; const P = upto(VALLEY[i], s).map(at); poly(P, col, i === 1 ? 2.75 : 1.75); if (i !== 1) P.forEach((q) => disc(...q, 2.2, col)); disc(...P.at(-1), 5.5, col); }); cross(p.X(0), p.Y(0), 7); });
    let x = p.x; runs.forEach(([s, col, n], i) => { const y = M ? 18 + i * 22 : 22; if (M) x = p.x; const e = key(x, y, s, col, false, 14); if (M) text(`${floor(n)} steps`, p.x + p.w, y, 13.5, C.ink, { al: 'right', w: 600 }); x = e; });
    if (!M) runs.forEach(([, col, n], i) => { if (n || i < 1) text(`${floor(n)} steps`, p.x + 150 * i, H - 14, 15, col, { w: 600 }); }); else text(tr('minimum: +', '최솟값: +'), p.x + p.w, H - 14, 13, C.muted, { al: 'right' });
  },
};

/* ---------- friction and drag ---------- */
const MU = 0.5;
export const dryFriction = {
  size: [[720, 360], [400, 400]],
  dur: 13, still: 5.2,
  steps: [
    [0, 'A block rests on a slope that is slowly raised. Friction holds it with exactly the force that gravity pulls along the slope.', '천천히 기울어지는 비탈 위에 물체가 있습니다. 마찰력은 중력이 비탈을 따라 당기는 힘과 같은 크기로 버팁니다.'],
    [6.2, 'Dry friction has an upper limit, μ times the normal force. At 26.6° (μ = 0.5) gravity exceeds it, and the block starts to slide.', 'Dry friction에는 한계가 있습니다. 수직항력의 μ배입니다. μ = 0.5이면 26.6°를 넘을 때 중력이 더 커져 물체가 미끄러집니다.'],
    [8.6, 'While it slides, the friction stays the same, however fast the block is.', '미끄러지는 동안 마찰력은 속도와 상관없이 일정합니다.'],
  ],
  draw(t) {
    const { C, W, H, M, ctx } = g, deg = 32 * S(t, 0.6, 8.2), a = (deg * PI) / 180, pull = sin(a), limit = MU * cos(a), slip = t > 6.2 && pull > limit, fr = slip ? limit : min(pull, limit), k = max(0, t - 7.05), L = M ? 330 : 420, ox = M ? 30 : 40, oy = M ? 236 : H - 62, pos = lerp(0.7, 0.3, clamp((k * k) / 18)), s = M ? 46 : 58, F = M ? 82 : 100;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + L * cos(a), oy - L * sin(a)); ctx.lineTo(ox + L * cos(a), oy); ctx.closePath(); ctx.fillStyle = C.soft; ctx.fill(); line(ox, oy, ox + L * cos(a), oy - L * sin(a), C.muted, 2); line(ox, oy, ox + L, oy, C.line, 1.25); text(`${deg.toFixed(1)}°`, ox, oy + 22, 15, C.ink, { w: 600 });
    const u = [cos(a), -sin(a)], v = [-sin(a), -cos(a)], px = ox + L * pos * u[0], py = oy + L * pos * u[1], c = [px + (v[0] * s) / 2, py + (v[1] * s) / 2], P = (i, j) => [px + i * s * u[0] + j * s * v[0], py + i * s * u[1] + j * s * v[1]];
    ctx.beginPath(); [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]].forEach((q) => ctx.lineTo(...P(...q))); ctx.closePath(); ctx.fillStyle = alpha(C.teal, 0.25); ctx.fill(); ctx.strokeStyle = C.teal; ctx.lineWidth = 2; ctx.stroke();
    arrow(c[0], c[1], c[0], c[1] + F, C.plum, 2.75); text('mg', c[0] + 8, c[1] + F - 2, 17, C.plum, { it: 1 }); const nF = F * cos(a), n0 = P(0, 1); arrow(...n0, n0[0] + v[0] * nF, n0[1] + v[1] * nF, C.muted, 2.25); text('N', n0[0] + v[0] * nF + 9, n0[1] + v[1] * nF + 12, 17, C.muted, { it: 1 });
    if (fr > 0.03) { const f0 = P(0.5, 0.12); arrow(...f0, f0[0] + u[0] * F * fr, f0[1] + u[1] * F * fr, C.warm, 3); const g0 = P(-0.5, 0.5); arrow(...g0, g0[0] - u[0] * F * pull, g0[1] - u[1] * F * pull, C.ochre, 3); }
    // the two forces along the slope, in units of mg, and the limit
    const bx = M ? 18 : 490, bw = M ? W - 90 : 150, by = M ? 304 : 60; [[tr('gravity along the slope', '비탈 방향 중력'), pull, C.ochre], [tr('friction', '마찰력'), fr, C.warm]].forEach(([name, val, col], i) => { const y = by + i * (M ? 46 : 74); text(name, bx, y, 14.5, C.muted); box(bx, y + 8, bw, 16, alpha(col, 0.12), null, 0, 3); box(bx, y + 8, bw * val, 16, col, null, 0, 3); text(`${val.toFixed(2)} mg`, bx + bw + 8, y + 21, 14.5, C.ink, { w: 600 }); });
    const lx = bx + bw * limit, ly = by + (M ? 46 : 74); line(lx, ly + 4, lx, ly + 28, C.ink, 2); text('μN', lx, ly + 44, 15, C.ink, { al: 'center', it: 1 });
  },
};

const DRAG = [[(t) => tanh(t), (t) => 1 - exp(-t)], [(t) => tanh(t), (t) => 1 - exp(-2 * t)]];
export const dragSpeed = {
  size: [[720, 330], [400, 480]],
  dur: 13, still: 5.4,
  steps: [
    [0, 'Two falling bodies. One has a drag that grows with its speed v, the other a drag that grows with v².', '두 물체가 떨어집니다. 하나는 속도 v에 비례하는 항력을, 다른 하나는 v²에 비례하는 항력을 받습니다.'],
    [4, 'The drag grows until it balances the weight. From then on the speed stays constant at the terminal velocity.', '항력은 무게와 같아질 때까지 커집니다. 그 뒤로는 terminal velocity로 속도가 일정합니다.'],
    [8.6, 'Which one gets there first depends on the constants. In the second plot, the body with drag in v approaches its limit twice as fast as in the first.', '어느 쪽이 먼저 도달하는지는 상수에 따라 다릅니다. 두 번째 그래프에서는 항력이 v에 비례하는 물체가 첫 번째보다 두 배 빠르게 한계 속도에 가까워집니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, s = clamp((t - 0.6) / 10) * 6.5; key(M ? 34 : 44, 18, tr('drag ∝ v²', '항력 ∝ v²'), C.cool); key(M ? 160 : 190, 18, tr('drag ∝ v', '항력 ∝ v'), C.warm, true);
    DRAG.forEach((fs, q) => {
      const p = plane(M ? 34 : 44 + q * 356, M ? 44 + q * 222 : 48, M ? W - 48 : 300, M ? 160 : H - 96, [0, 6.5], [0, 1.08]); frame(p); ticksY(p, [0.5, 1], 1); ticksX(p, [0, 2, 4, 6]); line(p.x, p.Y(1), p.x + p.w, p.Y(1), C.line, 1.5, [2, 4]); if (!q || !M) text(tr('time', '시간'), p.x + p.w, p.y + p.h - 8, 13, C.muted, { al: 'right' }); text('v / terminal v', p.x + 6, p.y - 5, 13, C.muted);
      fs.forEach((f, i) => { const col = i ? C.warm : C.cool; curve(p, f, col, 2.5, i ? [8, 5] : [], max(0.01, s)); const v = f(s), y = p.Y(v), x = p.X(s); disc(x, y, 5, col); });
      // weight (grey) and drag (coloured) on each body
      fs.forEach((f, i) => { const v = f(s), d = i ? v : v * v, x = p.x + p.w * (M ? 0.5 : 0.52) + i * 46, y = p.Y(0.42), L = p.h * 0.24, col = i ? C.warm : C.cool; arrow(x, y, x, y + L, C.faint, 2.25); if (d > 0.06) arrow(x, y, x, y - L * d, col, 2.25); disc(x, y, 7, col); });
    });
  },
};

/** A throw at 70° with no drag, drag ∝ v and drag ∝ v², by small steps of the equations of motion. */
const THROW = [[0, 0], [0, 0.62], [0.35, 0]].map(([n, s]) => { let x = 0, y = 0, u = cos(1.22), v = sin(1.22); const P = [[0, 0]], h = 0.002; for (let i = 1; y >= 0 && i < 2000; i++) { const d = s + n * hypot(u, v); u -= h * d * u; v -= h * (1 + d * v); x += h * u; y += h * v; if (i % 10 === 0) P.push([x, max(0, y)]); } return P; });
export const dragThrow = {
  size: [[720, 380], [400, 370]],
  dur: 12, still: 6,
  steps: [
    [0, 'Three bodies are thrown with the same speed at the same angle.', '세 물체를 같은 속도와 같은 각도로 던집니다.'],
    [3.4, 'Without drag the path is a symmetric parabola. With drag the body slows down, stays lower and falls more steeply.', '항력이 없으면 대칭인 포물선입니다. 항력이 있으면 느려지고, 더 낮게 날고, 더 가파르게 떨어집니다.'],
    [8, 'The vertical speed is 0 at the top of each path. After that the body falls back down.', '각 경로의 꼭대기에서 수직 속도는 0이 됩니다. 그 뒤로 물체는 다시 떨어집니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, p = plane(M ? 28 : 40, M ? 44 : 34, W - (M ? 38 : 60), H - (M ? 76 : 70), [0, 0.68], [0, 0.48]), n = clamp((t - 0.6) / 8.6) * THROW[0].length; frame(p); text(tr('distance', '거리'), p.x + p.w, p.y + p.h + 20, 14, C.muted, { al: 'right' }); text(tr('height', '높이'), p.x + 7, p.y + 14, 14, C.muted);
    let x = p.x; [[tr('no drag', '항력 없음'), C.faint, []], [tr('drag ∝ v²', '항력 ∝ v²'), C.cool, []], [tr('drag ∝ v', '항력 ∝ v'), C.warm, [8, 5]]].forEach(([s, col, dash], i) => { const P = THROW[[0, 2, 1][i]].map(([a, b]) => [p.X(a), p.Y(b)]), Q = upto(P, n), top = P.reduce((m, q) => (q[1] < m[1] ? q : m)); poly(Q, col, 2.5, dash); disc(...Q.at(-1), 6, col); if (n > P.indexOf(top)) line(top[0] - 14, top[1], top[0] + 14, top[1], col, 1.5); x = key(x, 18, s, col, dash); });
  },
};

/* ---------- covariate shift ---------- */
/* The true rule never changes: class 1 lies above the curve. The model, a straight line, is trained on the left part only. */
const RULE = (x) => 0.75 - 0.42 * (x + 0.2) ** 2, CATS = (n, seed, a, b) => range(n).map((i) => { const x = lerp(a, b, (i + 0.5) / n), up = i % 2, y = RULE(x) + (up ? 1 : -1) * lerp(0.22, 0.95, hash(i + seed)); return [x, y, up]; });
const SEEN = CATS(26, 3, -2.4, -0.9), UNSEEN = CATS(44, 77, -2.4, 2.4);
const LINES = once(() => { let w = [0, 0, 0]; const out = [[0.05, 1, 0.9]]; for (let i = 1; i <= 1600; i++) { const d = [0, 0, 0]; SEEN.forEach(([x, y, c]) => { const r = 1 / (1 + exp(-(w[0] * (x + 1.6) + w[1] * (y + 0.2) + w[2]))) - c; d[0] += r * (x + 1.6); d[1] += r * (y + 0.2); d[2] += r; }); w = w.map((v, j) => v - (0.6 * d[j]) / SEEN.length); if (i % 40 === 0) out.push([...w]); } return out; });
const lineAt = (w) => (x) => -(w[0] * (x + 1.6) + w[2]) / w[1] - 0.2;
const score = (P, w) => P.filter(([x, y, c]) => +(y > lineAt(w)(x)) === c).length / P.length;
export const covariateShift = {
  size: [[720, 360], [400, 360]],
  dur: 14, still: 12,
  steps: [
    [0, 'The training data covers only a part of the input space, like photos of black cats only. The dashed curve is the true rule.', 'Training data는 입력 공간의 일부만 차지합니다. 검은 고양이 사진만 있는 경우와 같습니다. 점선은 실제 경계입니다.'],
    [2.4, 'The model finds a boundary that separates the training data well.', '모델은 training data를 잘 나누는 경계를 찾습니다.'],
    [7, 'The test data has another distribution. The true rule is the same, but the learned boundary is wrong where the model has never seen data.', 'Test data는 분포가 다릅니다. 실제 경계는 그대로인데, 학습 때 보지 못한 영역에서는 모델의 경계가 틀립니다.'],
  ],
  draw(t) {
    const { C, W, H, M, ctx } = g, p = plane(8, 36, W - 16, H - 72, [-2.7, 2.7], [-2.6, 1.95]), w = LINES()[floor(S(t, 2.4, 6) * 40)], far = S(t, 7, 8.4), f = lineAt(w), acc = t < 7 ? score(SEEN, w) : score(UNSEEN, w);
    box(p.x, p.y, p.w, p.h, null, C.line, 1, 4); inside(p, () => { box(p.X(-2.55), p.y, p.X(-0.75) - p.X(-2.55), p.h, alpha(C.faint, 0.1)); }); text('training data', p.X(-2.55) + 8, p.y + p.h - 10, 14, C.muted); curve(p, RULE, C.moss, 2, [7, 5]); if (t > 2.4) curve(p, f, C.warm, 2.75);
    const mark = ([x, y, c], k, chk) => { if (k <= 0) return; const X = p.X(x), Y = p.Y(y), s = M ? 4.5 : 5.5; ctx.globalAlpha = k; if (c) { line(X - s, Y - s, X + s, Y + s, C.cool, 2.5); line(X - s, Y + s, X + s, Y - s, C.cool, 2.5); } else { ctx.beginPath(); ctx.arc(X, Y, s, 0, 2 * PI); ctx.strokeStyle = C.ochre; ctx.lineWidth = 2.5; ctx.stroke(); } if (chk && +(y > f(x)) !== c) { ctx.beginPath(); ctx.arc(X, Y, s + 6, 0, 2 * PI); ctx.strokeStyle = C.warm; ctx.lineWidth = 1.5; ctx.stroke(); } ctx.globalAlpha = 1; };
    SEEN.forEach((q, i) => mark(q, S(t, 0.2 + i * 0.05, 0.6 + i * 0.05) * (1 - far))); UNSEEN.forEach((q, i) => mark(q, S(t, 7.2 + i * 0.06, 7.6 + i * 0.06), t > 10.4));
    const x = key(p.x, 20, tr('true rule', '실제 경계'), C.moss, true); key(x, 20, tr('model', '모델'), C.warm); if (t > 2.4) text(t < 7 ? tr(`training accuracy ${round(acc * 100)}%`, `training 정확도 ${round(acc * 100)}%`) : t > 10.2 ? tr(`test accuracy ${round(acc * 100)}%`, `test 정확도 ${round(acc * 100)}%`) : '', p.x + p.w, M ? H - 10 : 20, 15.5, C.ink, { al: 'right', w: 600 });
  },
};

/* ---------- a small network, really trained: 3 inputs, four hidden layers of 4 tanh units, one output ---------- */
const NET = [3, 4, 4, 4, 4, 1], TOY = range(24).map((i) => { const x = range(3).map((j) => normal(i * 3 + j + 500)); return [x, +(x[0] - 0.8 * x[1] + 0.6 * x[2] > 0)]; });
const START = NET.slice(1).map((n, l) => range(n).map((i) => range(NET[l] + 1).map((j) => (j === NET[l] ? 0 : 0.75 * normal(l * 50 + i * 5 + j + 700)))));
const forward = (net, x) => { const A = [x], Z = []; net.forEach((L, l) => { const a = A.at(-1), z = L.map((w) => w.reduce((s, v, j) => s + v * (j < a.length ? a[j] : 1), 0)); Z.push(z); A.push(z.map(l === net.length - 1 ? (v) => 1 / (1 + exp(-v)) : tanh)); }); return { A, Z }; };
/** Full-batch training that updates the layers from `first` on; keeps a snapshot every second step. */
function learn(first, steps, lr) {
  let net = START; const shots = [];
  for (let s = 0; s <= steps; s++) {
    const runs = TOY.map(([x]) => forward(net, x)); if (s % 2 === 0) shots.push({ net, z: runs.map((r) => r.Z[1]), a: runs[0].A, loss: runs.reduce((q, r, i) => { const o = clamp(r.A.at(-1)[0], 1e-6, 1 - 1e-6); return q - log(TOY[i][1] ? o : 1 - o) / 24; }, 0) });
    const G = net.map((L) => L.map((w) => w.map(() => 0)));
    runs.forEach(({ A }, i) => { let d = [A.at(-1)[0] - TOY[i][1]]; for (let l = net.length - 1; l >= 0; l--) { const a = A[l]; d.forEach((v, r) => { for (let j = 0; j <= a.length; j++) G[l][r][j] += (v * (j < a.length ? a[j] : 1)) / 24; }); d = a.map((v, j) => (1 - v * v) * net[l].reduce((q, w, r) => q + w[j] * d[r], 0)); } });
    net = net.map((L, l) => (l < first ? L : L.map((w, r) => w.map((v, j) => v - lr * G[l][r][j]))));
  }
  return shots;
}
const LATER = once(() => learn(2, 160, 0.5)), ALL = once(() => learn(0, 160, 0.25));
/** The network in the rectangle x, y, w, h. `hot` layers are being updated; a pulse runs forward with k from 0 to 1. */
function network({ net, a }, x, y, w, h, hot, k) {
  const { C, M } = g, r = M ? 10 : 14, X = (l) => x + r + (l / 5) * (w - 2 * r), Y = (l, i) => y + h / 2 + (i - (NET[l] - 1) / 2) * (h / 4), at = k * 5;
  net.forEach((L, l) => L.forEach((ws, i) => ws.slice(0, -1).forEach((v, j) => { const on = hot.includes(l), x1 = X(l) + r, y1 = Y(l, j), x2 = X(l + 1) - r, y2 = Y(l + 1, i); line(x1, y1, x2, y2, alpha(on ? C.warm : C.faint, clamp(0.18 + abs(v) * 0.4, 0, 0.85)), 0.6 + min(3, abs(v) * 1.3)); if (at > l && at < l + 1) disc(lerp(x1, x2, at - l), lerp(y1, y2, at - l), M ? 1.8 : 2.4, C.ink); })));
  NET.forEach((n, l) => range(n).forEach((i) => { disc(X(l), Y(l, i), r, C.bg); disc(X(l), Y(l, i), r, alpha(C.cool, 0.08 + 0.55 * min(1, abs(a[l][i])))); const { ctx } = g; ctx.beginPath(); ctx.arc(X(l), Y(l, i), r, 0, 2 * PI); ctx.strokeStyle = l === 2 ? C.cool : C.muted; ctx.lineWidth = l === 2 ? 2.25 : 1.25; ctx.stroke(); }));
  return { X, Y, r };
}
export const laterLayers = {
  size: [[720, 380], [400, 400]],
  dur: 14, still: 6,
  steps: [
    [0, 'Cover the first two layers. For the layers after them, a[2] is simply the input.', '앞의 두 layer를 가려 봅니다. 그 뒤의 layer에게 a[2]는 입력일 뿐입니다.'],
    [3, 'They update their weights to map this input to the right output. The loss falls.', '뒤의 layer들은 이 입력에서 올바른 출력이 나오도록 weight를 update합니다. Loss가 줄어듭니다.'],
    [9, 'This works well as long as the values of a[2] keep the same distribution.', 'a[2] 값의 분포가 그대로인 동안에는 학습이 잘 됩니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, s = floor(S(t, 3, 11.4) * 80), h = M ? 200 : 210, x = M ? 12 : 26, w = W - 2 * x - (M ? 0 : 20), { X, Y, r } = network(LATER()[s], x, 30, w, h, t > 3 && t < 11.4 ? [2, 3, 4] : [], t < 13 ? lerp(0.4, 1, (t * 0.55) % 1) : 1);
    const cw = X(2) - r - (M ? 6 : 16) - 4; box(4, 22, cw, h + 16, C.sheet, C.line, 1.25, 6); text(tr('layers 1 and 2', 'layer 1, 2'), 4 + cw / 2, 22 + h / 2 + 2, M ? 13.5 : 16, C.muted, { al: 'center' }); text(tr('(covered)', '(가림)'), 4 + cw / 2, 22 + h / 2 + 22, M ? 13 : 14.5, C.muted, { al: 'center' });
    sup('a', '[2]', X(2), 20, 18, C.cool); [3, 4, 5].forEach((l) => sup('w', `[${l}]`, (X(l - 1) + X(l)) / 2, 20, M ? 14.5 : 17, C.warm)); LATER()[s].a[2].forEach((v, i) => { if (!M) text(num(v, 1), X(2), Y(2, i), 12.5, C.ink, { al: 'center', bl: 'middle', w: 600 }); }); text('ŷ', X(5), Y(5, 0) + r + 20, 18, C.ink, { al: 'center', it: 1 });
    lossPlot(LATER(), s, M ? 34 : 60, h + 78, W - (M ? 48 : 90), H - h - 100);
  },
};
function lossPlot(shots, s, x, y, w, h) { const { C } = g, p = plane(x, y, w, h, [0, 80], [0, shots[0].loss * 1.08]); frame(p); poly(shots.slice(0, s + 1).map((q, i) => [p.X(i), p.Y(q.loss)]), C.warm, 2.5); disc(p.X(s), p.Y(shots[s].loss), 4.5, C.warm); text('loss', p.x + 7, p.y - 6, 13.5, C.muted); text(`step ${s * 2}`, p.x + p.w, p.y - 6, 14, C.muted, { al: 'right' }); text(shots[s].loss.toFixed(2), clamp(p.X(s) + 10, p.x + 44, p.x + p.w - 34), p.Y(shots[s].loss) - 10, 14.5, C.ink, { w: 600 }); }
const stats = (z, j) => { const m = z.reduce((s, v) => s + v[j], 0) / z.length; return [m, sqrt(z.reduce((s, v) => s + (v[j] - m) ** 2, 0) / z.length)]; };
export const shiftingInput = {
  size: [[720, 480], [400, 440]],
  dur: 16, still: 9.4,
  steps: [
    [0, 'Now the whole network is trained. The first two layers change as well, so their output changes at every step.', '이제 네트워크 전체를 학습합니다. 앞의 두 layer도 바뀌므로 그 출력이 step마다 달라집니다.'],
    [4, 'Left: the values z[2] of two units for the 24 examples. The cloud moves and spreads, so the later layers keep getting a new input distribution.', '왼쪽은 데이터 24개에 대한 두 unit의 z[2] 값입니다. 점들이 이동하고 퍼지므로, 뒤의 layer는 계속 새로운 분포의 입력을 받습니다.'],
    [8.6, 'Right: the same values after normalization over the batch. Mean 0 and variance 1 hold at every step.', '오른쪽은 같은 값을 batch로 normalize한 결과입니다. 어느 step에서나 평균은 0, 분산은 1입니다.'],
    [12.4, 'Batch norm then scales by γ and shifts by β. Both are learned, so mean and variance need not stay at 0 and 1.', 'Batch norm은 여기에 γ를 곱하고 β를 더합니다. 둘 다 학습하는 값이므로 평균과 분산이 0과 1에 묶이지는 않습니다.'],
  ],
  draw(t) {
    const { C, W, M, ctx } = g, s = floor(S(t, 1, 12) * 80), h = M ? 168 : 190, x = M ? 12 : 60, { X } = network(ALL()[s], x, 28, W - 2 * x, h, t > 1 && t < 12 ? [0, 1, 2, 3, 4] : [], (t * 0.55) % 1), z = ALL()[s].z, st = [stats(z, 0), stats(z, 1)], y0 = h + (M ? 78 : 72);
    sup('a', '[2]', X(2), 20, 18, C.cool); [1, 2].forEach((l) => sup('w', `[${l}]`, (X(l - 1) + X(l)) / 2, 20, M ? 14.5 : 17, C.warm));
    // γ and β are illustrative here; the network above is trained without batch norm
    const ga = lerp(1, 0.62, S(t, 12.8, 14.2)), be = lerp(0, 0.75, S(t, 12.8, 14.2));
    [0, 1].forEach((q) => {
      const w = M ? 184 : 312, px = M ? 8 + q * 200 : 30 + q * 348, ph = M ? 176 : 192, p = plane(px, y0, w, ph, [-2.9 * (w / ph), 2.9 * (w / ph)], [-2.9, 2.9]), f = (v, j) => (q ? ((v - st[j][0]) / st[j][1]) * ga + be * (j ? 0.6 : 1) : v), c = q ? [be, be * 0.6] : [st[0][0], st[1][0]], sd = q ? [ga, ga] : [st[0][1], st[1][1]];
      box(px, y0, w, ph, null, C.line, 1, 4); line(p.X(0), y0, p.X(0), y0 + ph, C.soft, 1.25); line(px, p.Y(0), px + w, p.Y(0), C.soft, 1.25); text(q ? (t > 12.6 ? 'γ · z norm + β' : tr('normalized', 'normalize한 값')) : 'z[2]', px, y0 - 11, M ? 14 : 15.5, C.ink, { w: 600 });
      inside(p, () => { ctx.beginPath(); ctx.ellipse(p.X(c[0]), p.Y(c[1]), (sd[0] / 5.8) * ph, (sd[1] / 5.8) * ph, 0, 0, 2 * PI); ctx.fillStyle = alpha(C.cool, 0.14); ctx.fill(); ctx.strokeStyle = C.cool; ctx.lineWidth = 1.5; ctx.stroke(); z.forEach((v, i) => { const a = p.X(f(v[0], 0)), b = p.Y(f(v[1], 1)), e = M ? 3.4 : 4.4; if (TOY[i][1]) { line(a - e, b - e, a + e, b + e, C.warm, 2); line(a - e, b + e, a + e, b - e, C.warm, 2); } else { ctx.beginPath(); ctx.arc(a, b, e, 0, 2 * PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.75; ctx.stroke(); } }); });
      text(`μ ${num(c[0], 1)}, ${num(c[1], 1)}`, px + w, y0 - 11, M ? 12.5 : 14, C.muted, { al: 'right' }); text(`σ ${sd[0].toFixed(1)}, ${sd[1].toFixed(1)}`, px + w - 7, y0 + ph - 9, M ? 12.5 : 14, C.muted, { al: 'right' });
    });
  },
};

/* ---------- normalizing the input: the contours of a linear model follow from the data, H = XᵀX / n ---------- */
const RAW = range(60).map((i) => [2.1 + 1.25 * normal(i + 11), 0.75 + 0.3 * normal(i + 411)]), MID = [stats(RAW, 0), stats(RAW, 1)];
const stage = (c, d) => RAW.map((p) => p.map((v, j) => (v - MID[j][0] * c) / lerp(1, MID[j][1], d)));
const hess = (P) => P.reduce((h, [x, y]) => [h[0] + (x * x) / 60, h[1] + (x * y) / 60, h[2] + (y * y) / 60], [0, 0, 0]);
const peak = ([a, b, d]) => (a + d) / 2 + hypot((a - d) / 2, b);
const fall = (h) => { let x = -1.7, y = 1.9; const lr = 1.75 / peak(h), P = [[x, y]]; for (let i = 0; i < 30; i++) { const a = h[0] * x + h[1] * y, b = h[1] * x + h[2] * y; x -= (peak(h) < 1.6 ? 0.55 : 1) * lr * a; y -= (peak(h) < 1.6 ? 0.55 : 1) * lr * b; P.push([x, y]); } return P; };
const DOWN = [fall(hess(stage(0, 0))), fall(hess(stage(1, 1)))];
export const inputNormalization = {
  size: [[720, 370], [400, 600]],
  dur: 15, still: 13.4,
  steps: [
    [0, 'Two inputs with different ranges. The contours of the loss are stretched, and gradient descent moves in a zigzag.', '두 입력의 범위가 다릅니다. Loss의 등고선이 길쭉하고, gradient descent는 지그재그로 움직입니다.'],
    [5.4, 'Subtract the mean, so that the data is centred at 0.', '평균을 빼서 데이터의 중심을 0으로 옮깁니다.'],
    [7.2, 'Divide by the standard deviation, so that both inputs have the same spread. The contours become almost round.', '표준편차로 나누면 두 입력의 퍼진 정도가 같아지고, 등고선은 거의 원이 됩니다.'],
    [9.4, 'From the same starting point, gradient descent now goes almost straight to the minimum.', '같은 출발점에서 gradient descent가 이제 거의 곧바로 최솟값으로 갑니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, c = S(t, 5.4, 7), d = S(t, 7.2, 9), P = stage(c, d), h = hess(P), w = M ? W - 16 : 340, ph = M ? 262 : H - 40, a = plane(8, 30, w, ph, [-2.8, 5.8], [(-4.3 * ph) / w + 0.1, (4.3 * ph) / w + 0.1]), b = plane(M ? 8 : 370, M ? 330 : 30, w, ph, [-3.2, 3.2], [(-3.2 * ph) / w, (3.2 * ph) / w]);
    [[a, 'x'], [b, 'w']].forEach(([p, s], q) => { box(p.x, p.y, p.w, p.h, null, C.line, 1, 4); sym(s, '1', p.x + p.w - 16, (q ? p.y + p.h - 12 : p.Y(0) + 20), 18, C.muted); sym(s, '2', q ? p.x + 18 : p.X(0) - 14, p.y + 22, 18, C.muted); text(q ? tr('loss and gradient descent', 'loss와 gradient descent') : tr('input data', '입력 데이터'), p.x, p.y - 10, 15, C.ink, { w: 600 }); });
    line(a.x, a.Y(0), a.x + a.w, a.Y(0), C.line, 1.25); line(a.X(0), a.y, a.X(0), a.y + a.h, C.line, 1.25); inside(a, () => P.forEach((q) => disc(a.X(q[0]), a.Y(q[1]), M ? 3.2 : 3.6, alpha(C.cool, 0.8))));
    const u = w / 6.4, late = t > 9.4, k = late ? clamp((t - 9.6) / 3.4) * 14 : clamp((t - 0.8) / 4) * 24; inside(b, () => { contours(b.X(0), b.Y(0), u, u, h, [0.08, 0.35, 0.8, 1.5, 2.5, 3.8], C.line); cross(b.X(0), b.Y(0)); if (late || t < 5.6) { const Q = upto(DOWN[+late], k).map(([x, y]) => [b.X(x), b.Y(y)]); poly(Q, C.warm, 2); Q.forEach((q) => disc(...q, 2.6, C.warm)); disc(...Q.at(-1), 5.5, C.warm); } });
    if (late || t < 5.6) text(`step ${floor(k)}`, b.x + b.w, b.y - 10, 14.5, C.muted, { al: 'right' });
  },
};

/* ---------- human-level performance (a sketch, no measured values) ---------- */
const HUMAN = 0.62, BAYES = 0.86, skill = (x) => { if (x > 0.36) return lerp(HUMAN, BAYES, 1 - exp(-2.1 * (x - 0.36))); const k = x / 0.36; return 1.4 * k * (1 - k) ** 2 + HUMAN * k * k * (3 - 2 * k) + 0.18 * k * k * (k - 1); };
export const humanLevel = {
  size: [[720, 360], [400, 350]],
  dur: 13, still: 10.8,
  steps: [
    [0, 'Below human level, accuracy rises fast. People can label data and explain errors, so it is clear what to improve.', '사람보다 못할 때는 정확도가 빠르게 올라갑니다. 사람이 label을 달고 error를 설명할 수 있어서 무엇을 고칠지 분명합니다.'],
    [4.6, 'Past human level, progress slows down: there is no longer a clear target to measure bias and variance against.', '사람을 넘어서면 느려집니다. Bias와 variance를 판단할 분명한 기준이 없기 때문입니다.'],
    [9.4, 'The Bayes optimal error is the best possible result. The curve can approach it but never cross it.', 'Bayes optimal error는 이론상 가장 좋은 결과입니다. 곡선은 가까워질 수 있지만 넘을 수는 없습니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, p = plane(M ? 14 : 30, 30, W - (M ? 28 : 60), H - 62, [0, 1], [0, 1]), x = clamp((t - 0.5) / 10.5), y = skill(x); frame(p); text(tr('accuracy', '정확도'), p.x, 18, 14.5, C.muted); text(tr('time', '시간'), p.x + p.w, p.y + p.h + 21, 14.5, C.muted, { al: 'right' });
    [[BAYES, C.plum, 'Bayes optimal error'], [HUMAN, C.cool, 'Human-level performance']].forEach(([v, col, s], i) => { line(p.x, p.Y(v), p.x + p.w, p.Y(v), col, 1.75, [7, 5]); text(s, i && !M ? p.x + p.w : p.x + p.w, p.Y(v) + (i ? 20 : -10), M ? 14 : 15.5, col, { al: 'right', w: 600 }); });
    curve(p, skill, C.warm, 3, null, max(0.002, x)); const sl = (skill(x + 0.01) - skill(max(0, x - 0.01))) / (x < 0.01 ? 0.01 + x : 0.02), dx = 0.09 / hypot(1, sl * 0.8); if (x < 1) arrow(p.X(x), p.Y(y), p.X(x + dx), p.Y(y + sl * dx), C.ink, 2); disc(p.X(x), p.Y(y), 6, C.warm);
  },
};

/* ---------- a cliff in the loss ---------- */
/** Flat ground that slopes gently towards a steep wall at u = 0. */
const WALL = 0.03, land = (u) => 0.45 * tanh(u) + 1.05 / (1 + exp(u / WALL)), landSlope = (u) => { const q = 1 / (1 + exp(u / WALL)); return 0.45 / Math.cosh(u) ** 2 - (1.05 * q * (1 - q)) / WALL; };
/** Twelve updates with learning rate 0.5, with the gradient cut to size `clip` if that is set. */
const walk = (clip) => { let u = 1.04; const P = [u]; for (let i = 0; i < 12; i++) { const d = landSlope(u); u -= 0.5 * (clip ? clamp(d, -clip, clip) : d); P.push(u); } return P; };
const CLIP = 0.5, CLIFF = [walk(0), walk(CLIP)];
export const lossCliff = {
  size: [[720, 400], [400, 420]],
  dur: 15, still: 5,
  steps: [
    [0, 'On the flat ground the gradient is small, and gradient descent walks slowly towards the cliff.', '평평한 곳에서는 gradient가 작아서 절벽 쪽으로 조금씩 다가갑니다.'],
    [3.4, 'On the face of the cliff the gradient is huge. A single update throws the parameters far away.', '절벽 면에서는 gradient가 아주 큽니다. Update 한 번에 parameter가 멀리 날아갑니다.'],
    [8, 'With gradient clipping, the same gradient gives a short step in the same direction, and the parameters stay near the valley.', 'Gradient clipping을 쓰면 같은 방향으로 짧게만 움직이므로 parameter가 골짜기 근처에 남습니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, clip = t >= 8, P = CLIFF[+clip], s = clip ? clamp((t - 8.4) / 0.5, 0, 12) : clamp((t - 0.6) / 0.5, 0, 12), i = min(11, floor(s)), f = S(s - i, 0, 0.75), U = M ? 74 : 132, ox = M ? 92 : 178, oy = H - (M ? 118 : 104), Z = M ? 175 : 200, B = M ? [-24, 21] : [-48, 24], at = (u, b, z = land(u)) => [ox + u * U + b * B[0], oy + u * (M ? 6 : 8) + b * B[1] - z * Z];
    const us = [-0.7, -0.35, -0.08, 0, 0.08, 0.35, 0.8, 1.3, 1.8, 2.3, 2.8, 3.3], bs = [-2, -1, 0, 1, 2]; bs.forEach((b) => poly(range(161).map((k) => at(-0.7 + (k / 160) * 4, b)), alpha(C.cool, 0.55), 1.4)); us.forEach((u) => poly([at(u, -2), at(u, 2)], alpha(C.cool, 0.4), 1.1));
    const pts = P.map((u) => at(u, 0)), done = i + (s >= 12 ? 1 : 0); for (let k = 0; k < done; k++) line(...pts[k], ...pts[k + 1], C.warm, 2.5); const now = done > i ? pts[12] : [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; if (done === i) line(...pts[i], ...now, C.warm, 2.5); for (let k = 0; k <= done; k++) disc(...pts[k], 3.6, C.warm); disc(...now, 6.5, C.warm);
    const e = at(3.3, 2), l = at(-0.7, 2); text('b', (e[0] + l[0]) / 2, (e[1] + l[1] + 1.05 * Z) / 2 + 26, 19, C.muted, { it: 1, al: 'center' }); const r = at(3.3, 0); text('w', r[0] + 14, r[1] + 4, 19, C.muted, { it: 1 }); text('J(w, b)', M ? 10 : 24, 24, 18, C.muted, { it: 1 });
    const d = landSlope(P[min(12, done)]), step = clip ? min(abs(d), CLIP) : abs(d); text(clip ? tr('with gradient clipping', 'gradient clipping 사용') : tr('plain gradient descent', '일반 gradient descent'), W - 14, 24, M ? 15 : 17, C.ink, { al: 'right', w: 600 }); text(`|∇J| = ${abs(d).toFixed(2)}${clip && abs(d) > CLIP ? ` → ${step.toFixed(2)}` : ''}`, W - 14, 48, M ? 14.5 : 16, abs(d) > CLIP ? C.warm : C.muted, { al: 'right', w: 600 });
  },
};

/* ---------- AutoML pipelines ---------- */
/** The toy objective that the AutoML figures search, for one hyperparameter λ between 0 and 1. */
const toy = (x) => 0.32 + 0.42 * exp(-(((x - 0.74) / 0.12) ** 2)) + 0.24 * exp(-(((x - 0.28) / 0.17) ** 2)) + 0.05 * sin(9 * x);
/**
 * A loop of boxes. `nodes`: [title, second line, colour, wide rectangle, narrow rectangle]; the token visits them in order,
 * `ways` are the arrows between them (canvas points per layout), and `hold` is how long it stays in each box.
 */
const loop = ({ size, nodes, order, hold, dur, still, steps, extra, tried, group }) => ({
  size, dur, still, steps,
  draw(t) {
    const { C, W, M } = g, R = nodes.map((n) => n[3 + +M]), T = hold.reduce((a, b) => a + b, 0) + order.length * 0.45, k = max(0, t - 0.4), lap = floor(k / T); let q = k % T, at = 0, go = 0;
    for (; at < order.length; at++) { if (q < hold[at]) break; q -= hold[at]; if (q < 0.45) { go = S(q, 0, 0.45); break; } q -= 0.45; }
    at = min(at, order.length - 1); const here = order[at], next = order[(at + 1) % order.length], inBox = go ? 1 : clamp(q / hold[at]);
    if (group) { const z = group[+M]; box(...z, null, C.line, 1.5, 8); }
    const edge = (a, b) => { const p = R[a], r = R[b], c = [p[0] + p[2] / 2, p[1] + p[3] / 2], d = [r[0] + r[2] / 2, r[1] + r[3] / 2], same = min(p[1] + p[3], r[1] + r[3]) - max(p[1], r[1]) > 0; if (same) { const s = Math.sign(d[0] - c[0]), y = c[1] + (nodes.length === 3 && order.length === 2 ? s * -10 : 0); return [c[0] + (s * p[2]) / 2 + s * 4, y, d[0] - (s * r[2]) / 2 - s * 4, y]; } const s = Math.sign(d[1] - c[1]), x = clamp((c[0] + d[0]) / 2, max(p[0], r[0]) + 14, min(p[0] + p[2], r[0] + r[2]) - 14); return [x, c[1] + (s * p[3]) / 2 + s * 4, x, d[1] - (s * r[3]) / 2 - s * 4]; };
    order.forEach((a, i) => arrow(...edge(a, order[(i + 1) % order.length]), C.muted, 2)); if (nodes.length > order.length) arrow(...edge(0, 1), C.muted, 2);
    nodes.forEach(([a, b, hue], i) => { const r = R[i], on = i === here && !go; box(...r, alpha(C[hue], on ? 0.3 : 0.12), C[hue], on ? 2.5 : 1.25, 6); if (on && hold[at] > 1.2) box(r[0] + 8, r[1] + r[3] - 11, (r[2] - 16) * inBox, 5, C[hue], null, 0, 2); const fs = M ? 13.5 : 16, L = tr(...a).split('\n'), y = r[1] + r[3] / 2 - (L.length + (b ? 1 : 0) - 1) * 9.5 + 5; L.forEach((s, j) => text(s, r[0] + r[2] / 2, y + j * 19, fs, C.ink, { al: 'center', w: 600 })); if (b) text(tr(...b), r[0] + r[2] / 2, y + L.length * 19, M ? 12.5 : 14, C.muted, { al: 'center' }); });
    const [x1, y1, x2, y2] = edge(here, next); if (go) disc(lerp(x1, x2, go), lerp(y1, y2, go), 6, C.rust);
    extra?.({ lap, at, go, t, W, M, C, tried, passed: lap + (at > order.indexOf(tried?.at) || (at === order.indexOf(tried?.at) && go) ? 1 : 0) });
  },
});
const EN = (s) => [s, s];
/** The configurations tried so far: λ, f(λ), and the best one. */
const board = (xs, y) => ({ lap, passed, W, M, C }) => {
  const m = M ? 10 : 20, n = min(passed, xs.length), best = n ? argmax(xs.slice(0, n).map(toy)) : -1, c = (W - 2 * m) / xs.length, Y = y[+M]; text(tr(`trial ${min(lap + 1, xs.length)}`, `${min(lap + 1, xs.length)}번째 시도`), m, Y - 8, 14, C.muted);
  xs.forEach((x, i) => { const on = i < n; box(m + i * c + 2, Y, c - 4, 40, on ? alpha(C.cool, i === best ? 0.3 : 0.1) : null, i === best ? C.cool : C.line, i === best ? 2 : 1, 4); if (i <= lap) text(`λ ${x.toFixed(2)}`, m + (i + 0.5) * c, Y + 16, 12.5, C.muted, { al: 'center' }); if (on) text(toy(x).toFixed(2), m + (i + 0.5) * c, Y + 34, 14, C.ink, { al: 'center', w: 700 }); });
};
const DATA = (x, y, X, Y) => [EN('Dataset'), null, 'plum', x, X];
export const humanTuning = loop({
  size: [[720, 260], [400, 330]], dur: 14, still: 6,
  nodes: [DATA([14, 70, 120, 76], 0, [130, 12, 140, 54]), [['Model architecture,\nhyperparameters', '모델 구조,\nhyperparameter'], ['chosen by a person', '사람이 선택'], 'rust', [212, 62, 190, 92], [12, 118, 166, 92]], [EN('Train and evaluate'), null, 'teal', [510, 62, 180, 92], [226, 118, 160, 92]]],
  order: [1, 2], hold: [1.6, 1.6], tried: { at: 2 }, group: [[190, 34, 520, 208], [4, 90, 392, 226]],
  extra: ({ lap, W, M, C }) => { text(tr(`round ${lap + 1}`, `${lap + 1}번째 반복`), M ? W / 2 : 450, M ? 240 : 186, 16, C.ink, { al: 'center', w: 600 }); M ? [['Repeated until a good configuration', '좋은 configuration을 찾을 때까지'], ['is found, usually by an expert', '반복하며, 주로 expert가 합니다']].forEach((s, i) => text(tr(...s), W / 2, 270 + i * 21, 14, C.muted, { al: 'center' })) : text(tr('Repeated until a good configuration is found, usually by an expert', '좋은 configuration을 찾을 때까지 반복하며, 주로 expert가 합니다'), 450, 218, 14.5, C.muted, { al: 'center' }); },
  steps: [[0, 'A person picks a model architecture and hyperparameters, trains the model and looks at the result.', '사람이 모델 구조와 hyperparameter를 고르고, 학습한 뒤 결과를 확인합니다.'], [4.2, 'Then the person changes something and starts again. The loop cannot run without the person.', '그리고 무언가를 바꿔 다시 시작합니다. 사람이 없으면 이 반복은 돌아가지 않습니다.']],
});
export const autoMl = loop({
  size: [[720, 260], [400, 330]], dur: 12, still: 6,
  nodes: [DATA([14, 70, 120, 76], 0, [130, 12, 140, 54]), [['Model architecture,\nhyperparameters', '모델 구조,\nhyperparameter'], ['chosen by an algorithm', '알고리즘이 선택'], 'cool', [212, 62, 190, 92], [12, 118, 166, 92]], [EN('Train and evaluate'), null, 'teal', [510, 62, 180, 92], [226, 118, 160, 92]]],
  order: [1, 2], hold: [0.5, 0.9], group: [[190, 34, 520, 208], [4, 90, 392, 226]],
  extra: ({ lap, W, M, C }) => { text(tr(`round ${lap + 1}`, `${lap + 1}번째 반복`), M ? W / 2 : 450, M ? 240 : 186, 16, C.ink, { al: 'center', w: 600 }); text('Automated Machine Learning (AutoML)', M ? W / 2 : 450, M ? 278 : 220, M ? 15.5 : 17, C.cool, { al: 'center', w: 600 }); },
  steps: [[0, 'In AutoML an algorithm makes the choice, so the loop runs from the dataset to a good model by itself.', 'AutoML에서는 알고리즘이 선택합니다. 데이터셋에서 좋은 모델까지 반복이 스스로 돌아갑니다.'], [5, 'This takes the human out of the loop.', '반복 과정에서 사람이 빠집니다.']],
});
const TOP = [[[20, 30, 190, 76], [6, 24, 114, 84]], [[265, 30, 190, 76], [143, 24, 114, 84]], [[510, 30, 190, 76], [280, 24, 114, 84]]];
const STAGES = (train = 'teal') => [[EN('Config λ'), ['backbone, …', 'backbone 등'], 'teal', ...TOP[0]], [EN('Train with λ'), EN('black box'), train, ...TOP[1]], [EN('Evaluate f(λ)'), ['accuracy, speed', '정확도, 속도'], 'teal', ...TOP[2]]];
export const searchLoop = loop({
  size: [[720, 300], [400, 306]], dur: 17, still: 14.6,
  nodes: [...STAGES(), [EN('Black-box optimization'), EN('argmax f(λ)'), 'cool', [20, 150, 680, 60], [6, 150, 388, 60]]],
  order: [0, 1, 2, 3], hold: [0.2, 0.7, 0.2, 0.25], tried: { at: 2 }, extra: board([0.12, 0.55, 0.9, 0.34, 0.66], [244, 252]),
  steps: [[0, 'A configuration λ is used to train a model. Its result f(λ), such as accuracy or speed, is measured.', 'Configuration λ로 모델을 학습하고, 정확도나 속도 같은 결과 f(λ)를 측정합니다.'], [4, 'Nobody knows f as a formula. The optimizer only sees pairs of λ and f(λ), and proposes the next λ.', 'f의 식은 아무도 모릅니다. Optimizer는 λ와 f(λ)의 쌍만 보고 다음 λ를 제안합니다.'], [12.4, 'After a number of trials, the λ with the largest f(λ) is kept.', '여러 번 시도한 뒤 f(λ)가 가장 큰 λ를 고릅니다.']],
});
export const slowTraining = loop({
  size: [[720, 300], [400, 306]], dur: 13.5, still: 6,
  nodes: [...STAGES('rust'), [EN('Black-box optimization'), EN('argmax f(λ)'), 'cool', [20, 150, 680, 60], [6, 150, 388, 60]]],
  order: [0, 1, 2, 3], hold: [0.1, 3.6, 0.1, 0.1],
  extra: ({ lap, at, go, W, M, C }) => { const n = min(100, lap + (at > 1 || (at === 1 && go) ? 1 : 0)); text(tr(`${n} trial${n === 1 ? '' : 's'}: ${n * 3} days`, `${n}번 시도: ${n * 3}일`), M ? 10 : 20, 248, M ? 15.5 : 18, C.ink, { w: 600 }); text(tr('100 trials: 300 days', '100번 시도: 300일'), W - (M ? 10 : 20), M ? 248 : 248, M ? 15.5 : 18, C.rust, { al: 'right', w: 600 }); box(M ? 10 : 20, 264, W - (M ? 20 : 40), 14, alpha(C.rust, 0.12), null, 0, 3); box(M ? 10 : 20, 264, max(2, ((W - (M ? 20 : 40)) * n) / 100), 14, C.rust, null, 0, 3); },
  steps: [[0, 'Almost all the time of one iteration goes into training. The other boxes take moments.', '한 iteration의 시간은 거의 모두 학습에 쓰입니다. 나머지 단계는 금방 끝납니다.'], [5, 'If one training run takes 3 days, 100 trials one after another take 300 days.', '학습 한 번에 3일이 걸리면 100번을 차례로 시도하는 데 300일이 걸립니다.']],
});

/* ---------- Gaussian process regression and Bayesian optimization ---------- */
const kern = (a, b) => 0.045 * exp(-((a - b) ** 2) / (2 * 0.13 ** 2)), PRIOR = 0.5, GRID = range(141).map((i) => i / 140);
/** Posterior mean and standard deviation on GRID, through a Cholesky factor of K(X, X). */
function posterior(xs) {
  const n = xs.length, L = range(n).map(() => Array(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = kern(xs[i], xs[j]) + (i === j ? 1e-7 : 0); for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; L[i][j] = i === j ? sqrt(s) : s / L[j][j]; }
  const low = (b) => { const y = []; for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i][k] * y[k]; y.push(s / L[i][i]); } return y; }, z = low(xs.map((x) => toy(x) - PRIOR));
  const mu = [], sd = []; GRID.forEach((x) => { const v = low(xs.map((q) => kern(q, x))); mu.push(PRIOR + v.reduce((s, a, i) => s + a * z[i], 0)); sd.push(sqrt(max(0, kern(x, x) - v.reduce((s, a) => s + a * a, 0)))); }); return { mu, sd };
}
const pdf = (z) => exp((-z * z) / 2) / sqrt(2 * PI), cdf = (z) => { const k = 1 / (1 + 0.2316419 * abs(z)), q = pdf(z) * k * (0.31938153 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429)))); return z > 0 ? 1 - q : q; };
const improve = ({ mu, sd }, best) => mu.map((m, i) => { const s = sd[i]; if (s < 1e-4) return [0, 0]; const z = (m - best - 0.005) / s; return [s * (z * cdf(z) + pdf(z)), cdf(z)]; });
/** Bayesian optimization of the toy objective: start with two points, then always try the maximum of the expected improvement. */
const BO = (() => { const xs = [0.12, 0.5], out = []; for (let i = 0; i < 5; i++) { const post = posterior(xs), ei = improve(post, max(...xs.map(toy))).map((v) => v[0]), next = GRID[argmax(ei)]; out.push({ xs: [...xs], ...post, ei, next }); xs.push(next); } return out; })();
export const bayesLoop = loop({
  size: [[720, 300], [400, 316]], dur: 17, still: 14.8,
  nodes: [...STAGES(), [EN('Update surrogate'), ['regression model of f', 'f의 regression 모델'], 'cool', [400, 150, 300, 60], [212, 150, 182, 68]], [EN('Update acquisition'), ['where to look next?', '다음은 어디를 볼까?'], 'cool', [20, 150, 300, 60], [6, 150, 182, 68]]],
  order: [0, 1, 2, 3, 4], hold: [0.15, 0.5, 0.15, 0.15, 0.15], tried: { at: 2 }, extra: board([...BO[0].xs, ...BO.slice(0, 3).map((s) => s.next)], [244, 256]),
  steps: [[0, 'The loop is the same, but the optimizer now has two parts.', '같은 반복이지만 optimizer가 두 부분으로 나뉩니다.'], [4, 'The surrogate function is a regression model of f, fitted to all results so far.', 'Surrogate function은 지금까지의 결과에 맞춘 f의 regression 모델입니다.'], [8, 'The acquisition function uses this model to decide which λ to try next.', 'Acquisition function은 이 모델을 이용해 다음에 시도할 λ를 정합니다.']],
});
/** The posterior band and mean, the hidden objective and the observations. */
function process(p, { mu, sd }, xs, fresh = -1) {
  const { C } = g; inside(p, () => { const up = mu.map((m, i) => [p.X(GRID[i]), p.Y(m + sd[i])]), lo = mu.map((m, i) => [p.X(GRID[i]), p.Y(m - sd[i])]).reverse(), { ctx } = g; ctx.beginPath(); [...up, ...lo].forEach((q) => ctx.lineTo(...q)); ctx.fillStyle = alpha(C.cool, 0.2); ctx.fill(); });
  curve(p, toy, C.muted, 1.75, [6, 5]); inside(p, () => poly(mu.map((m, i) => [p.X(GRID[i]), p.Y(m)]), C.cool, 2.5)); xs.forEach((x, i) => { disc(p.X(x), p.Y(toy(x)), 7, C.bg); disc(p.X(x), p.Y(toy(x)), 5.5, i === fresh ? C.warm : C.ink); });
}
const mixed = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const gpKeys = (x) => { x = key(x, 18, tr('objective f(λ)', 'f(λ)'), g.C.muted, true); x = key(x, 18, tr('mean', '평균'), g.C.cool); const { C } = g; box(x, 8, 20, 12, alpha(C.cool, 0.2)); text('±σ', x + 27, 18, 14, C.muted); };
export const bayesianOptimization = {
  size: [[720, 430], [400, 420]],
  dur: 15, still: 13.4,
  steps: [
    [0, 'Two configurations have been evaluated. The Gaussian process gives a mean and an uncertainty for every other λ.', 'Configuration 두 개를 평가했습니다. Gaussian process는 나머지 모든 λ에 대해 평균과 불확실성을 줍니다.'],
    [3, 'The acquisition function (below) is largest where a better value is most promising. That λ is evaluated next.', '아래의 acquisition function은 더 좋은 값이 기대되는 곳에서 가장 큽니다. 그곳의 λ를 다음에 평가합니다.'],
    [6.6, 'Each result updates the surrogate. The band closes at the observed points, and the search moves on.', '결과가 나올 때마다 surrogate를 update합니다. 관측한 점에서는 불확실성이 사라지고 탐색은 다음 곳으로 갑니다.'],
    [11.4, 'After three new trials the best point lies close to the maximum of the objective (dashed).', '세 번 더 시도한 뒤 가장 좋은 점은 objective(점선)의 최댓값에 가깝습니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, d = 3.6, s = clamp((t - 0.6) / d, 0, 3.32), i = floor(s), f = s - i, a = BO[i], b = BO[i + 1], k = S(f, 0.72, 0.95), p = plane(M ? 10 : 20, 30, W - (M ? 20 : 40), H - (M ? 160 : 170), [0, 1], [0.05, 1.05]), q = plane(p.x, p.y + p.h + 26, p.w, M ? 74 : 86, [0, 1], [0, 1.12]);
    box(p.x, p.y, p.w, p.h, null, C.line, 1, 4); box(q.x, q.y, q.w, q.h, null, C.line, 1, 4); gpKeys(p.x); text(`n = ${a.xs.length + (f > 0.72 ? 1 : 0)}`, p.x + p.w, 18, 16, C.ink, { al: 'right', w: 600 });
    const xs = f > 0.55 ? b.xs : a.xs; process(p, { mu: mixed(a.mu, b.mu, k), sd: mixed(a.sd, b.sd, k) }, xs, f > 0.55 ? xs.length - 1 : i ? xs.length - 1 : -1);
    const ma = max(...a.ei), mb = max(...b.ei), e = mixed(a.ei.map((v) => v / ma), b.ei.map((v) => v / mb), k); inside(q, () => poly(e.map((v, j) => [q.X(GRID[j]), q.Y(v)]), C.moss, 2, null, alpha(C.moss, 0.18), q.y + q.h));
    text('acquisition function (expected improvement)', p.x, q.y - 8, 13.5, C.muted); text('λ', q.x + q.w, q.y + q.h + 20, 18, C.muted, { it: 1, al: 'right' });
    if (f > 0.15 && f < 0.95) { const X = q.X(a.next), y = lerp(q.Y(1), p.Y(toy(a.next)), S(f, 0.3, 0.55)); line(X, q.Y(1), X, y, C.warm, 1.75, [4, 4]); disc(X, q.Y(1), 5.5, C.warm); }
  },
};

const ACQ = { xs: [0.1, 0.3, 0.45, 0.62] }; Object.assign(ACQ, posterior(ACQ.xs)); ACQ.im = improve(ACQ, max(...ACQ.xs.map(toy)));
const ucb = (k) => ACQ.mu.map((m, i) => m + k * ACQ.sd[i]), unit = (v) => { const a = min(...v), b = max(...v); return v.map((x) => (x - a) / (b - a)); };
export const acquisitionFunctions = {
  size: [[720, 430], [400, 430]],
  dur: 15, still: 11.4,
  steps: [
    [0, 'Upper confidence bound: the posterior mean plus κ times the standard deviation. With κ = 0 the next trial stays at the best mean. This is exploitation.', 'Upper confidence bound는 posterior 평균에 표준편차의 κ배를 더한 값입니다. κ = 0이면 평균이 가장 높은 곳을 고릅니다. Exploitation입니다.'],
    [3, 'A larger κ gives more weight to uncertainty, and the maximum moves to a region that has not been tried. This is exploration.', 'κ가 커지면 불확실성의 비중이 커지고, 최댓값이 아직 가 보지 않은 영역으로 옮겨 갑니다. Exploration입니다.'],
    [9.4, 'Other acquisition functions weigh the two in their own way. EI and PI are expected improvement and probability of improvement.', '다른 acquisition function은 둘의 균형을 각자의 방식으로 잡습니다. EI는 expected improvement, PI는 probability of improvement입니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, kap = t < 9.2 ? 3 * S(t, 2.4, 7.8) : 2, all = t >= 9.2, p = plane(M ? 10 : 20, 30, W - (M ? 20 : 40), H - (M ? 190 : 196), [0, 1], [0, 1.05]), q = plane(p.x, p.y + p.h + 32, p.w, M ? 96 : 104, [0, 1], [-0.04, 1.14]);
    box(p.x, p.y, p.w, p.h, null, C.line, 1, 4); box(q.x, q.y, q.w, q.h, null, C.line, 1, 4); gpKeys(p.x); process(p, ACQ, ACQ.xs); const u = ucb(kap); if (!all) inside(p, () => poly(u.map((v, i) => [p.X(GRID[i]), p.Y(v)]), C.warm, 2, [2, 3]));
    const rows = all ? [['UCB, κ = 2', unit(u), C.warm, []], ['EI', unit(ACQ.im.map((v) => v[0])), C.moss, [7, 4]], ['PI', unit(ACQ.im.map((v) => v[1])), C.plum, [2, 3]]] : [['UCB = μ + κσ', unit(u), C.warm, []]]; let x = q.x;
    rows.forEach(([s, v, col, dash], i) => { const k = all ? S(t, 9.2 + i * 0.3, 9.8 + i * 0.3) : 1, j = argmax(v), X = q.X(GRID[j]); inside(q, () => poly(v.map((y, m) => [q.X(GRID[m]), q.Y(y)]), alpha(col, k), 2.25, dash)); line(X, q.Y(1), X, p.Y(ACQ.mu[j]), alpha(col, k * 0.7), 1.5, [3, 4]); disc(X, q.Y(1), 5.5, alpha(col, k)); x = key(x, q.y - 9, s, col, dash); });
    if (!all) text(`κ = ${kap.toFixed(1)}`, q.x + q.w, q.y - 9, 16, C.ink, { al: 'right', w: 600 }); text('λ', q.x + q.w, q.y + q.h + 20, 18, C.muted, { it: 1, al: 'right' });
    text(tr('dot: next trial', '점: 다음 시도'), q.x, q.y + q.h + 20, 13.5, C.muted);
  },
};

/* Joint distribution of the original figure: means 0 and 1, variances 1, correlation 0.8. */
const RHO = 0.8, CS = sqrt(1 - RHO * RHO);
export const gaussianIdentities = {
  size: [[720, 420], [400, 420]],
  dur: 16, still: 12.4,
  steps: [
    [0, 'Two variables with a joint Gaussian distribution. The rings are lines of equal density.', '두 변수가 joint Gaussian 분포를 따릅니다. 고리는 밀도가 같은 선입니다.'],
    [2.2, 'Marginal: collect all the density along one axis. The result is again a Gaussian.', 'Marginal은 한 축을 따라 밀도를 모두 모은 것입니다. 결과는 다시 Gaussian입니다.'],
    [7, 'Conditional: fix y and cut through the joint density. The cut, scaled to area 1, is a narrower Gaussian.', 'Conditional은 y를 고정하고 joint 분포를 자른 단면입니다. 넓이가 1이 되도록 맞추면 더 좁은 Gaussian입니다.'],
    [11.4, 'The same holds for x = −1. Its mean moves to 0.2, because x and y are correlated.', 'x = −1로 고정해도 마찬가지입니다. x와 y가 correlation을 가지므로 평균이 0.2로 옮겨 갑니다.'],
  ],
  draw(t) {
    const { C, W, M, ctx } = g, s = M ? 250 : 286, x0 = M ? 34 : 110, sh = M ? 92 : 80, gw = M ? 92 : 170, p = plane(x0, 12, s, s, [-2.6, 2.6], [-1.6, 3.6]), bx = plane(x0, 12 + s + 26, s, sh, [-2.6, 2.6], [0, 0.72]), by = { x: x0 + s + 14, w: gw }, u = s / 5.2;
    box(p.x, p.y, s, s, null, C.line, 1); inside(p, () => [2.2, 1.7, 1.25, 0.85, 0.45].forEach((r) => { ctx.beginPath(); ctx.ellipse(p.X(0), p.Y(1), r * sqrt(1 + RHO) * u, r * sqrt(1 - RHO) * u, -PI / 4, 0, 2 * PI); ctx.fillStyle = alpha(C.teal, 0.15); ctx.fill(); ctx.strokeStyle = alpha(C.teal, 0.5); ctx.lineWidth = 1; ctx.stroke(); }));
    ticksX(p, [-2, -1, 0, 1, 2], 0, 12.5); [-1, 0, 1, 2, 3].forEach((v) => text(num(v), p.x - 6, p.Y(v), 12.5, C.muted, { al: 'right', bl: 'middle' })); text('x', p.x + s - 10, p.y + s - 8, 17, C.muted, { it: 1 }); text('y', p.x + 7, p.y + 16, 17, C.muted, { it: 1 });
    line(bx.x, bx.y + sh, bx.x + s, bx.y + sh, C.line, 1.25); line(by.x, p.y, by.x, p.y + s, C.line, 1.25);
    const cut = t > 7, yv = t < 7 ? 1 : lerp(2.4, 1, S(t, 7.8, 10.6)), on = S(t, 7, 7.6), on2 = S(t, 11.4, 12), m = S(t, 2.2, 4.4), n = S(t, 4.6, 6.6), px = (a, b, sd) => (v) => pdf((v - a) / sd) / sd * b;
    // marginals, swept out
    if (m > 0) { curve(bx, px(0, 1, 1), alpha(C.muted, cut ? 0.55 : 1), 2, null, lerp(-2.6, 2.6, m), alpha(C.muted, cut ? 0.05 : 0.15)); if (m < 1) line(p.X(lerp(-2.6, 2.6, m)), p.y, p.X(lerp(-2.6, 2.6, m)), bx.y + sh, C.ink, 1.5); }
    const side = (f, col, to, lw, dash) => poly(range(101).map((i) => { const v = lerp(-1.6, to, i / 100); return [by.x + (f(v) / 0.72) * gw, p.Y(v)]; }), col, lw, dash);
    if (n > 0) { side(px(1, 1, 1), alpha(C.muted, on2 ? 0.55 : 1), lerp(-1.6, 3.6, n), 2); if (n < 1) line(p.x, p.Y(lerp(-1.6, 3.6, n)), by.x + gw, p.Y(lerp(-1.6, 3.6, n)), C.ink, 1.5); }
    if (on > 0) { line(p.x, p.Y(yv), p.x + s, p.Y(yv), alpha(C.warm, on), 2, [6, 4]); curve(bx, px(RHO * (yv - 1), 1, CS), alpha(C.warm, on), 2.5, [6, 4]); } if (on2 > 0) { line(p.X(-1), p.y, p.X(-1), p.y + s, alpha(C.cool, on2), 2); side(px(1 - RHO, 1, CS), alpha(C.cool, on2), 3.6, 2.5); }
    const lx = bx.x + s + 16, ly = bx.y + 14; if (M) { text('p(x)', bx.x + 2, bx.y + sh - 46, 14, C.muted); if (on) text(`p(x|y=${yv.toFixed(1)})`, lx - 6, bx.y + sh - 40, 14, alpha(C.warm, on)); if (n > 0) text('p(y)', by.x + gw - 6, p.y + 14, 14, C.muted, { al: 'right' }); if (on2) text('p(y|x=−1)', by.x + gw + 4, p.y + s - 6, 14, alpha(C.cool, on2), { al: 'right' }); }
    else { text('marginal p(x)', lx, ly, 15, C.muted); if (on) text(`p(x | y = ${yv.toFixed(1)})`, lx, ly + 24, 15, alpha(C.warm, on), { w: 600 }); if (n > 0) text('marginal p(y)', by.x + 92, p.y + 16, 15, C.muted); if (on2) text('p(y | x = −1)', by.x + 60, p.y + s - 10, 15, alpha(C.cool, on2), { w: 600 }); }
  },
};

/* Tree-structured Parzen estimator, on a loss that should be small. */
const lossOf = (x) => 1.02 - toy(x), TRIED = [0.04, 0.13, 0.21, 0.33, 0.42, 0.5, 0.58, 0.67, 0.72, 0.81, 0.88, 0.96], CUTOFF = (() => { const s = TRIED.map(lossOf).sort((a, b) => a - b); return (s[2] + s[3]) / 2; })();
const GOOD = TRIED.filter((x) => lossOf(x) < CUTOFF), BAD = TRIED.filter((x) => lossOf(x) >= CUTOFF), density = (P, h) => (x) => P.reduce((s, q) => s + pdf((x - q) / h) / h, 0) / P.length, LX = density(GOOD, 0.06), GX = density(BAD, 0.12), RATIO = GRID.map((x) => 1 / (0.25 + (0.75 * GX(x)) / max(1e-12, LX(x)))), PICK = GRID[argmax(RATIO)];
export const parzenEstimator = {
  size: [[720, 430], [400, 420]],
  dur: 15, still: 13,
  steps: [
    [0, 'Twelve configurations have been tried. The loss should be small.', 'Configuration 열두 개를 시도했습니다. Loss는 작을수록 좋습니다.'],
    [2.6, 'The threshold y* separates the best 25% (good) from the other 75% (bad).', '기준 y*로 가장 좋은 25%(good)와 나머지 75%(bad)를 나눕니다.'],
    [5.4, 'Each group gets its own density: ℓ(x) for the good points and g(x) for the bad ones.', '두 그룹의 밀도를 따로 구합니다. 좋은 점은 ℓ(x), 나쁜 점은 g(x)입니다.'],
    [9.4, 'Expected improvement grows with ℓ(x)/g(x). The next trial is where good points are dense and bad ones are rare.', 'Expected improvement는 ℓ(x)/g(x)가 클수록 큽니다. 좋은 점이 많고 나쁜 점이 적은 곳을 다음에 시도합니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, p = plane(M ? 10 : 20, 14, W - (M ? 20 : 40), M ? 150 : 160, [0, 1], [0.1, 0.9]), q = plane(p.x, p.y + p.h + 38, p.w, H - p.h - 82, [0, 1], [0, max(...GRID.map(LX)) * 1.12]), sp = S(t, 2.6, 3.6);
    box(p.x, p.y, p.w, p.h, null, C.line, 1, 4); box(q.x, q.y, q.w, q.h, null, C.line, 1, 4); curve(p, lossOf, C.faint, 1.5, [5, 5]); text('loss y', p.x + 8, p.y + 20, 14, C.muted); if (sp > 0) { line(p.x, p.Y(CUTOFF), p.x + p.w * sp, p.Y(CUTOFF), C.ink, 1.5, [7, 5]); text('y*', p.x + p.w - 8, p.Y(CUTOFF) - 7, 17, alpha(C.ink, sp), { it: 1, al: 'right' }); }
    TRIED.forEach((x, i) => { const good = lossOf(x) < CUTOFF, k = clamp((t - 0.3 - i * 0.14) / 0.2), col = sp > 0.5 ? (good ? C.warm : C.cool) : C.muted, drop = S(t, 5.4 + i * 0.05, 6.2 + i * 0.05), X = p.X(x), y = p.Y(lossOf(x)); if (k > 0) { disc(X, y, 5.5 * k, col); if (drop > 0) { line(X, y, X, lerp(y, q.y + q.h, drop), alpha(col, 0.35), 1); disc(X, lerp(y, q.y + q.h, drop), 4, col); } } });
    const a = S(t, 6.4, 7.6), b = S(t, 7.8, 9), r = S(t, 9.6, 11); if (a > 0) curve(q, (x) => LX(x) * a, C.warm, 2.5, null, 1, alpha(C.warm, 0.12)); if (b > 0) curve(q, (x) => GX(x) * b, C.cool, 2.5, null, 1, alpha(C.cool, 0.12));
    if (r > 0) { const top = max(...RATIO); inside(q, () => poly(RATIO.map((v, i) => [q.X(GRID[i]), q.Y((v / top) * r * (q.d / 1.12))]), C.ink, 2, [6, 4])); const X = p.X(PICK), k = S(t, 11, 11.8); if (k > 0) { arrow(X, q.Y(q.d / 1.12), X, lerp(q.Y(q.d / 1.12), p.Y(lossOf(PICK)) + 8, k), C.moss, 2.5); text(tr('next trial', '다음 시도'), X + 9, p.y + p.h + 25, 14.5, alpha(C.moss, k), { w: 600 }); } }
    let x = q.x; const put = (s, col, k, dash) => { if (k > 0) x = key(x, H - 12, s, alpha(col, k), dash); }; put('ℓ(x), good', C.warm, a); put('g(x), bad', C.cool, b); put(tr('EI (scaled)', 'EI (크기 조정)'), C.ink, r, true);
  },
};
