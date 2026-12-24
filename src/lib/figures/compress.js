/**
 * Figures for the posts on model compression and on architecture search with Optuna.
 * The searches, trainings and decompositions shown here are small, but they are really run
 * (once, when the module loads); their data is made up and the captions say so.
 */
import { g, S, abs, alpha, arrow, box, clamp, cos, disc, floor, grid, hash, lerp, line, max, min, round, sin, text, tr } from './kit.js';

/* ---------- shared ---------- */
const range = (n) => [...Array(n).keys()], sum = (a) => a.reduce((x, y) => x + y, 0), softmax = (z, T = 1) => { const m = max(...z), e = z.map((v) => Math.exp((v - m) / T)), s = sum(e); return e.map((v) => v / s); };
const num = (v, d = 0) => (+v.toFixed(d) === 0 ? (0).toFixed(d) : v.toFixed(d)).replace('-', '−'), signed = (v, top) => alpha(v < 0 ? g.C.cool : g.C.warm, v ? 0.12 + 0.55 * min(1, abs(v) / top) : 0);
const width = (s, size, w = 400) => { text('', 0, 0, size, '#000', { w }); return g.ctx.measureText(s).width; };
const mid = (s, x, y, size, col = g.C.ink, w = 400) => text(s, x, y, size, col, { al: 'center', bl: 'middle', w });
/** A labelled box centred on (x, y); a list gives several lines. `on` fills it. */
const node = (label, x, y, w, h, col, on = 0, fs = 13, k = 1) => { const L = [label].flat(); box(x - w / 2, y - h / 2, w, h, alpha(g.C.bg, k), null, 0, 5); box(x - w / 2, y - h / 2, w, h, alpha(col, (0.12 + 0.3 * on) * k), alpha(col, k), 1.25 + on, 5); L.forEach((s, i) => mid(s, x, y + 1 + (i - (L.length - 1) / 2) * (fs + 2.5), fs, alpha(g.C.ink, k), i ? 400 : 600)); };
/** A point at share k of a polyline. */
const along = (P, k) => { const len = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])); let s = clamp(k) * sum(len), i = 0; while (i < len.length - 1 && s > len[i]) s -= len[i++]; const f = len[i] ? s / len[i] : 0; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; };
const path = (P, col, w = 1.75, head = true) => { for (let i = 0; i < P.length - (head ? 2 : 1); i++) line(...P[i], ...P[i + 1], col, w); if (head) arrow(...P.at(-2), ...P.at(-1), col, w); };
/** Dots that travel along a polyline while 0 < k < 1. */
const flow = (P, k, col, n = 3, r = 3.5) => { if (k > 0 && k < 1) for (let i = 0; i < n; i++) { const q = k * 1.2 - i * 0.07; if (q > 0 && q < 1) disc(...along(P, q), r, col); } };
const cellMat = (x, y, w, h, rows, show, fill, fs) => { const { C } = g, n = rows.length, m = rows[0].length; box(x, y, m * w, n * h, C.sheet); rows.forEach((r, i) => r.forEach((v, j) => { const f = fill?.(v, i, j), s = show(v, i, j); if (f) box(x + j * w, y + i * h, w, h, f); if (s) mid(s, x + (j + 0.5) * w, y + (i + 0.5) * h + 1, fs); })); grid(x, y, m * w, n * h, m, n, C.line); box(x, y, m * w, n * h, null, C.ink, 1.25); };

/* ---------- neural architecture search: a controller trained with REINFORCE ---------- */
const OPS = ['conv 3×3', 'conv 5×5', 'sep 3×3', 'pool'], GAIN = [[0.05, 0.09, 0.03, 0], [0.04, 0.02, 0.11, 0.01], [0.03, 0.06, 0.1, 0.02]]; // what each choice adds to the toy accuracy
const NAS = (() => { const th = range(3).map(() => [0, 0, 0, 0]), log = []; let b = 0.7; for (let i = 0; i < 90; i++) { const p = th.map((r) => softmax(r)), pick = p.map((r, l) => { let u = hash(i * 5 + l * 3 + 2), a = 0; while (a < 3 && u > r[a]) u -= r[a++]; return a; }), R = 0.62 + sum(pick.map((a, l) => GAIN[l][a])); log.push({ p, pick, R }); th.forEach((r, l) => r.forEach((_, a) => { r[a] += 7 * (R - b) * ((a === pick[l] ? 1 : 0) - p[l][a]); })); b = 0.8 * b + 0.2 * R; } return log; })();
export const nasLoop = {
  size: [[720, 306], [400, 510]],
  dur: 17, still: 15.5,
  steps: [
    [0, 'The controller holds a probability for every choice and samples an architecture A from them.', 'Controller는 선택지마다 확률을 갖고 있고, 그 확률로 architecture A를 뽑습니다.'],
    [1.7, 'The sampled child network is trained, and its accuracy R comes back.', '뽑힌 child network를 학습시켜 accuracy R을 얻습니다.'],
    [3.4, 'The gradient of the probability, scaled by R, updates the controller. Good choices become more likely.', '확률의 gradient에 R을 곱해 controller를 갱신합니다. 좋은 선택의 확률이 올라갑니다.'],
    [10, 'After many rounds the controller proposes good architectures almost every time.', '이 과정을 여러 번 반복하면 controller가 거의 매번 좋은 architecture를 제안합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, slow = t < 10, i = slow ? floor(t / 5) : min(89, 2 + floor(((t - 10) / 5.4) * 88)), f = slow ? (t % 5) / 5 : 1, { p, pick, R } = NAS[i], fs = M ? 12.5 : 13.5, cw = M ? 70 : 66, ch = 34;
    const bx = M ? 36 : 16, by = M ? 14 : 62, bw = M ? 328 : 284, bh = 176, kx = M ? 36 : 458, ky = M ? 264 : 62, kw = M ? 328 : 246, kh = M ? 106 : 176;
    box(bx, by, bw, bh, alpha(C.rust, 0.07), C.rust, 1.5, 8); text('Controller (RNN)', bx + 12, by + 22, 15, C.ink, { w: 600 });
    const gx = bx + (bw - 4 * cw) / 2, gy = by + 58; OPS.forEach((o, a) => mid(o, gx + (a + 0.5) * cw, gy - 12, M ? 12.5 : 13, C.muted));
    const next = NAS[min(89, i + 1)].p, up = slow ? S(f, 0.82, 0.96) : 0; cellMat(gx, gy, cw, ch, p.map((r, l) => r.map((v, a) => lerp(v, next[l][a], up))), (v) => num(v, 2), (v) => alpha(C.rust, 0.65 * v), 14);
    pick.forEach((a, l) => { if (f > 0.05) box(gx + a * cw + 2, gy + l * ch + 2, cw - 4, ch - 4, null, C.teal, 2.5, 3); });
    // the child network
    box(kx, ky, kw, kh, alpha(C.teal, 0.07), C.teal, 1.5, 8); text('Child network A', kx + 12, ky + 22, 15, C.ink, { w: 600 }); const k = slow ? S(f, 0.12, 0.3) : 1, train = slow ? clamp((f - 0.34) / 0.28) : 1;
    pick.forEach((a, l) => { const X = M ? kx + 58 + l * 106 : kx + 68, Y = M ? ky + 48 : ky + 54 + l * 44; if (l) M ? arrow(X - 60, Y, X - 48, Y, C.faint, 1.5) : arrow(X, Y - 30, X, Y - 16, C.faint, 1.5); node(OPS[a], lerp(gx + (a + 0.5) * cw, X, k), lerp(gy + (l + 0.5) * ch, Y, k), M ? 90 : 100, 28, C.teal, 0.3, 13, k > 0 ? 1 : 0); });
    const px = M ? kx + 12 : kx + 132, py = M ? ky + 76 : ky + 62, pw = M ? 170 : 100; box(px, py, pw, 10, C.sheet, C.line, 1, 5); if (train > 0) box(px, py, pw * train, 10, C.teal, null, 0, 5); text(tr('training', '학습'), px, py - 6 + (M ? 28 : 0), fs, C.muted); if (train >= 1) text(`R = ${num(R, 2)}`, M ? kx + kw - 12 : px, M ? py + 12 : py + 44, M ? 16 : 19, C.ink, { w: 700, al: M ? 'right' : 'left' });
    // the two arrows of the loop
    const down = M ? [[W - 60, by + bh + 4], [W - 60, ky - 6]] : [[bx + bw / 2, by - 4], [bx + bw / 2, 34], [kx + kw / 2, 34], [kx + kw / 2, ky - 6]], back = M ? [[60, ky - 4], [60, by + bh + 6]] : [[kx + kw / 2, ky + kh + 4], [kx + kw / 2, 268], [bx + bw / 2, 268], [bx + bw / 2, by + bh + 7]], fast = slow ? 0 : (t * 1.6) % 1;
    path(down, C.teal, 2); path(back, C.rust, 2); flow(down, slow ? f / 0.3 : fast, C.teal); flow(back, slow ? (f - 0.64) / 0.2 : fast, C.rust);
    M ? (text(tr('sample A', 'A를 sample'), W - 72, by + bh + 26, fs, C.teal, { al: 'right', w: 600 }), text(tr('with probability p', '(확률 p)'), W - 72, by + bh + 42, fs, C.teal, { al: 'right' }), text(tr('gradient of p,', 'p의 gradient를'), 72, by + bh + 26, fs, C.rust, { w: 600 }), text(tr('scaled by R', 'R배로 반영'), 72, by + bh + 42, fs, C.rust)) : (text(tr('sample architecture A with probability p', '확률 p로 architecture A를 sample'), W / 2, 24, 14.5, C.teal, { al: 'center', w: 600 }), text(tr('gradient of p, scaled by R, updates the controller', 'p의 gradient에 R을 곱해 controller를 갱신'), W / 2, 290, 14.5, C.rust, { al: 'center', w: 600 }));
    // accuracy of all children so far
    const X = M ? 44 : 328, Y = M ? 400 : 100, w = M ? 312 : 106, h = M ? 70 : 100, lo = 0.62, hi = 0.95; line(X, Y + h, X + w, Y + h, C.line, 1.25); line(X, Y, X, Y + h, C.line, 1.25); text('accuracy R', X, Y - 8, fs, C.muted);
    for (let q = 0; q <= i; q++) if (q < i || train >= 1) disc(X + (w * (q + 0.5)) / 90, Y + h - (h * (NAS[q].R - lo)) / (hi - lo), M ? 2.6 : 2.2, q === i ? C.ink : C.teal); text(tr(`round ${i + 1}`, `${i + 1}번째`), X + w, Y + h + 18, fs, C.ink, { al: 'right' });
  },
};

/* ---------- the two cells found by the search in the NASNet paper ---------- */
/** Nodes: id → [x, y, label, kind]; edges: [from, to]. x and y in units of the panel. */
const cell = (nodes, edges) => { const depth = {}; const d = (id) => (depth[id] ??= max(-1, ...edges.filter((e) => e[1] === id).map((e) => d(e[0]))) + 1); Object.keys(nodes).forEach(d); return { nodes, edges, depth, last: max(...Object.values(depth)) }; };
const build = (adds, ops) => { const n = {}, e = []; for (const [id, x, y, srcs] of adds) { n[id] = [x, y, 'add', 'add']; srcs.forEach(([src, op, ox, oy], i) => { const o = `${id}${i}`; n[o] = [ox, oy, op, 'op']; e.push([src, o], [o, id]); }); if (ops.includes(id)) e.push([id, 'concat']); } return [n, e]; };
const NORMAL = (() => { const s = [[['h', 'sep 3×3'], ['h', 'id']], [['p', 'sep 3×3'], ['h', 'sep 5×5']], [['h', 'avg 3×3'], ['p', 'id']], [['p', 'avg 3×3'], ['p', 'avg 3×3']], [['p', 'sep 5×5'], ['p', 'sep 3×3']]].map((q, i) => [`a${i}`, 0.1 + i * 0.2, 0.4, q.map(([a, o], j) => [a, o, 0.052 + i * 0.2 + j * 0.096, 0.6])]), [n, e] = build(s, s.map((q) => q[0])); return cell({ p: [0.5, 0.96, 'h[i−1]', 'p'], h: [0.5, 0.81, 'h[i]', 'h'], ...n, concat: [0.5, 0.2, 'concat', 'cat'], out: [0.5, 0.05, 'h[i+1]', 'h'] }, [...e, ['concat', 'out']]); })();
const REDUCTION = (() => { const s = [['a1', 0.29, 0.52, [['p', 'sep 7×7', 0.23, 0.67], ['h', 'sep 5×5', 0.35, 0.67]]], ['a2', 0.6, 0.52, [['h', 'max 3×3', 0.54, 0.67], ['p', 'sep 7×7', 0.66, 0.67]]], ['a3', 0.88, 0.52, [['h', 'avg 3×3', 0.82, 0.67], ['p', 'sep 5×5', 0.94, 0.67]]], ['a4', 0.12, 0.25, [['h', 'max 3×3', 0.06, 0.385], ['a1', 'sep 3×3', 0.2, 0.385]]], ['a5', 0.43, 0.25, [['a1', 'avg 3×3', 0.36, 0.385], ['a2', 'id', 0.5, 0.385]]]], [n, e] = build(s, ['a3', 'a4', 'a5']); return cell({ p: [0.5, 0.96, 'h[i−1]', 'p'], h: [0.5, 0.83, 'h[i]', 'h'], ...n, concat: [0.5, 0.14, 'concat', 'cat'], out: [0.5, 0.03, 'h[i+1]', 'h'] }, [...e, ['concat', 'out']]); })();
const drawCell = (c, x, y, w, h, at) => {
  const { C } = g, KIND = { p: C.plum, h: C.teal, op: C.ochre, add: C.moss, cat: C.rust }, P = (id) => [x + c.nodes[id][0] * w, y + c.nodes[id][1] * h], H = { op: 34, add: 21, cat: 22, p: 22, h: 22 };
  for (const [a, b] of c.edges) {
    const [ax, ay] = P(a), [bx, by] = P(b), src = c.nodes[a][3], y1 = ay - H[src] / 2, y2 = by + H[c.nodes[b][3]] / 2, k = at - c.depth[b] + 1, col = src === 'p' ? C.plum : src === 'h' ? C.teal : C.faint, { ctx } = g;
    // inputs reach the operations on curves that leave sideways
    const bend = src === 'p' || src === 'h', cx = bend ? bx : (ax + bx) / 2, cy = bend ? (ay + y1) / 2 : (y1 + y2) / 2, Q = (q) => [(1 - q) ** 2 * ax + 2 * q * (1 - q) * cx + q * q * bx, (1 - q) ** 2 * y1 + 2 * q * (1 - q) * cy + q * q * y2]; if (a === 'concat' || b === 'concat' || !bend) { line(ax, y1, bx, y2, alpha(col, k >= 1 ? 1 : 0.4), 1.5); if (k > 0 && k < 1) disc(lerp(ax, bx, k), lerp(y1, y2, k), 3.5, C.ink); continue; }
    ctx.strokeStyle = alpha(col, k >= 1 ? 1 : 0.4); ctx.lineWidth = 1.5; ctx.setLineDash(src === 'p' ? [4, 4] : []); ctx.beginPath(); ctx.moveTo(ax, y1); ctx.quadraticCurveTo(cx, cy, bx, y2); ctx.stroke(); ctx.setLineDash([]); if (k > 0 && k < 1) disc(...Q(k), 3.5, C.ink);
  }
  for (const [id, [, , label, kind]] of Object.entries(c.nodes)) { const [X, Y] = P(id), on = clamp(at - c.depth[id] + 0.2); if (kind === 'op') node(label === 'id' ? ['iden', 'tity'] : label.split(' '), X, Y, g.M ? 33 : 31, H.op, C.ochre, on, g.M ? 12 : 12.5); else node(label, X, Y, kind === 'add' ? 36 : 56, H[kind], KIND[kind], on, 13); }
};
export const nasnetCells = {
  size: [[720, 420], [400, 430]],
  dur: 15, still: 6.4,
  steps: [
    [0, 'Both cells were found by the search. They take the outputs of the two cells before them, h[i−1] and h[i].', '두 cell 모두 탐색으로 찾은 것입니다. 바로 앞 두 cell의 output인 h[i−1]과 h[i]를 입력으로 받습니다.'],
    [2.5, 'Every block applies two operations and adds the results. Which operations and which inputs was decided by the search.', 'Block마다 연산 두 개를 적용하고 결과를 더합니다. 어떤 연산과 입력을 쓸지는 탐색이 정했습니다.'],
    [7.5, 'The wiring follows no pattern a person would draw. It was kept because it scored better.', '연결 방식은 사람이 그릴 만한 규칙을 따르지 않습니다. 점수가 더 좋아서 남은 구조입니다.'],
  ],
  draw(t) {
    const { C, M } = g, q = (t % 7.5) / 6.2, one = t < 7.5 ? 0 : 1;
    [['Normal cell', NORMAL], ['Reduction cell', REDUCTION]].forEach(([name, c], i) => { if (M && i !== one) return; const x = M ? 12 : 8 + i * 364, w = M ? 376 : 340; text(name, x + 6, 24, 15.5, C.ink, { w: 600 }); drawCell(c, x, 30, w, M ? 380 : 370, clamp(q) * (c.last + 0.4)); });
  },
};

/* ---------- pruning ---------- */
/* The factors make one neuron in layer 2 and one in layer 3 weak, as in the drawing in the post. */
const LAY = [5, 4, 3, 2], WEAK = { '1-1': 0.35, '2-1': 0.4 }, SYN = LAY.slice(1).flatMap((n, l) => range(LAY[l]).flatMap((a) => range(n).map((b) => ({ l, a, b, w: (0.12 + 0.88 * hash(l * 41 + a * 7 + b * 3 + 5)) * (WEAK[`${l + 1}-${b}`] || 1) * (WEAK[`${l}-${a}`] || 1) })))).sort((p, q) => p.w - q.w);
const CUT = 20, GONE = (l, i) => `${l}-${i}` in WEAK; // 20 weakest connections, then the two weak neurons with what is left of them
export const networkPruning = {
  size: [[720, 340], [400, 420]],
  dur: 14, still: 13,
  steps: [
    [0, 'Each line is a weight; its thickness shows the magnitude. On the chart the weights are sorted.', '선 하나가 weight 하나이고, 굵기는 크기를 나타냅니다. 차트는 weight를 크기순으로 정렬한 것입니다.'],
    [2, 'Pruning synapses: the threshold rises, and the connections with the smallest weights are removed.', 'Synapse pruning: 기준값을 올리면서 weight가 작은 연결부터 제거합니다.'],
    [8, 'Pruning neurons: a neuron whose weights have a small L2 norm is removed together with all its connections.', 'Neuron pruning: weight의 L2 norm이 작은 neuron을 연결된 weight와 함께 제거합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, cut = S(t, 2, 7.2) * CUT, out = S(t, 8.4, 10), nx = M ? 200 : 210, sp = M ? 74 : 78, P = (l, i) => [nx + (i - (LAY[l] - 1) / 2) * sp, 36 + l * (M ? 68 : 88)];
    const alive = (s, r) => (r < cut ? 1 - clamp(cut - r) : 1) * (GONE(s.l, s.a) || GONE(s.l + 1, s.b) ? 1 - out : 1); let left = 0;
    SYN.forEach((s, r) => { const k = alive(s, r), [x1, y1] = P(s.l, s.a), [x2, y2] = P(s.l + 1, s.b); if (k > 0.5) left++; if (k > 0) line(x1, y1, x2, y2, alpha(k < 1 ? C.rust : C.teal, k * 0.85), 0.5 + s.w * 3.5); else line(x1, y1, x2, y2, alpha(C.faint, 0.14), 1, [2, 4]); });
    LAY.forEach((n, l) => range(n).forEach((i) => { const k = GONE(l, i) ? 1 - out : 1, [x, y] = P(l, i), r = M ? 11 : 13; disc(x, y, r + 1.5, k < 1 && k > 0 ? C.rust : k ? C.ink : C.line); disc(x, y, r, C.bg); disc(x, y, r, alpha(C.teal, 0.25 * k)); if (!k) { line(x - 5, y - 5, x + 5, y + 5, C.rust, 2); line(x + 5, y - 5, x - 5, y + 5, C.rust, 2); } }));
    const X = M ? 20 : 440, Y = M ? 300 : 60, w = M ? 360 : 260, h = M ? 80 : 190, bw = w / SYN.length; text(tr('|w|, sorted', '|w|, 크기순'), X, Y - 8, 14, C.muted); line(X, Y + h, X + w, Y + h, C.line, 1.25);
    SYN.forEach((s, r) => { const k = alive(s, r), hh = s.w * h; box(X + r * bw + 1, Y + h - hh, bw - 2, hh, k > 0.5 ? alpha(C.teal, 0.8) : alpha(C.rust, 0.28)); });
    if (t > 2) { const r = floor(min(CUT - 1, cut)), y = Y + h - SYN[r].w * h; line(X, y, X + w, y, C.rust, 1.75, [5, 4]); text(tr('threshold', '기준값'), X + w, Y - 8, 14, C.rust, { al: 'right', w: 600 }); }
    text(tr(`${left} of ${SYN.length} weights`, `weight ${left} / ${SYN.length}개`), X + w, Y + h + 26, M ? 15 : 17, C.ink, { al: 'right', w: 600 });
  },
};
const SCALE = [1.17, 0.001, 0.29, 0.003, 0.82], KSTRUCT = [1, 0, 0, 1, 1, 0].map((v) => Array(9).fill(v)), KFREE = ['101010100', '001010100', '001011100', '100010001', '101000100', '000110001'].map((s) => [...s].map(Number));
export const structuredPruning = {
  size: [[720, 330], [400, 460]],
  dur: 13, still: 5.4,
  steps: [
    [0, 'Every channel of a conv layer has a scaling factor. A factor close to 0 means the channel hardly matters.', 'Conv layer의 채널마다 scaling factor가 있습니다. 0에 가까우면 그 채널은 거의 영향이 없습니다.'],
    [4, 'The channels with 0.001 and 0.003 are removed, with every weight that reads them.', '0.001과 0.003인 채널을 제거하고, 그 채널을 읽는 weight도 함께 제거합니다.'],
    [8, 'A smaller dense network remains. Unstructured pruning removes single weights and leaves holes instead.', '더 작은 dense network가 남습니다. 반면 unstructured pruning은 weight를 하나씩 지워 빈칸이 남습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, out = S(t, 4.4, 6), close = S(t, 6.2, 7.8), y0 = 66, sp = 46, sx = M ? 204 : 248, nx = M ? 288 : 372, fs = M ? 13 : 14.5;
    const plane = (x, y, col, k, label) => { const { ctx } = g, w = M ? 82 : 96, h = 24, s = 22; ctx.beginPath(); ctx.moveTo(x + s, y - h / 2); ctx.lineTo(x + w + s, y - h / 2); ctx.lineTo(x + w, y + h / 2); ctx.lineTo(x, y + h / 2); ctx.closePath(); ctx.fillStyle = alpha(col, 0.35 * k); ctx.fill(); ctx.strokeStyle = alpha(col, k); ctx.lineWidth = 1.25; ctx.stroke(); mid(label, x + (w + s) / 2, y + 1, 13.5, alpha(C.ink, k), 600); };
    const kept = [0, 2, 4], Y = (i) => y0 + 14 + lerp(i, kept.includes(i) ? kept.indexOf(i) + 1 : i, close) * sp, next = [y0 + 14 + 1.2 * sp, y0 + 14 + 2.8 * sp];
    text('conv layer i', 14, 26, fs, C.ink, { w: 600 }); text('scaling', sx, 20, fs - 0.5, C.muted, { al: 'center' }); text('factor', sx, 36, fs - 0.5, C.muted, { al: 'center' }); text('layer i + 1', nx + (M ? 45 : 58), 26, fs, C.ink, { al: 'center', w: 600 });
    SCALE.forEach((v, i) => { const low = v < 0.01, k = low ? 1 - out : 1, y = Y(i), col = low ? C.rust : C.teal; if (k <= 0) return; plane(14, y, col, k, `C${i + 1}`); arrow(M ? 122 : 138, y, sx - 32, y, alpha(col, k), 1.5); box(sx - 28, y - 13, 56, 26, alpha(C.bg, k), alpha(col, k), 1.25, 13); mid(num(v, 3), sx, y + 1, 13.5, alpha(low ? C.rust : C.ink, k), 600); next.forEach((ny, j) => { line(sx + 30, y, nx + 8, ny, alpha(col, k * (low ? 0.6 : 0.8)), low ? 1 : 0.8 + v * 2.2, low ? [4, 4] : null); const q = (t * 0.6 + i * 0.13 + j * 0.3) % 1; if (!low) disc(lerp(sx + 30, nx + 8, q), lerp(y, ny, q), 2.6, col); }); });
    next.forEach((y, j) => plane(nx, y, C.moss, 1, `C${j + 1}`));
    const gx = M ? [28, 226] : [540, 540], gy = M ? [360, 360] : [64, 204], c = M ? 12 : 14; [['structured', KSTRUCT], ['unstructured', KFREE]].forEach(([name, K], z) => { text(name, gx[z], gy[z] - 12, fs, C.ink, { w: 600 }); K.forEach((k, i) => { const x = gx[z] + (i % 3) * (3 * c + 9), y = gy[z] + floor(i / 3) * (3 * c + 9), p = S(t, 4.4 + i * 0.2, 5 + i * 0.2); box(x, y, 3 * c, 3 * c, C.sheet); k.forEach((v, q) => { const a = v ? 0.6 : 0.6 * (1 - p); if (a > 0) box(x + (q % 3) * c, y + floor(q / 3) * c, c, c, alpha(v ? C.teal : C.rust, a)); }); grid(x, y, 3 * c, 3 * c, 3, 3, C.line, 0.75); box(x, y, 3 * c, 3 * c, null, C.ink, 1.5); }); });
  },
};

/* ---------- a sparse matrix in compressed form (the numbers of the slide) ---------- */
const SPARSE = [[0, 0.2, 0, 1.1, 0, 2.5, 0, 0, 1.7], [0, 5.1, 0.8, 0, 0, 0, 0, 0, 2.7], [0.3, 0, 1.3, 4.1, 2, 0, 0, 1, 0]], KEPT = SPARSE.flatMap((r, i) => r.flatMap((v, j) => (v ? [{ i, j, v, skip: j % 3 - 1 - max(-1, ...range(j % 3).filter((q) => r[j - (j % 3) + q])) }] : []))), PER3 = SPARSE.flatMap((r) => range(3).map((k) => r.slice(k * 3, k * 3 + 3).filter(Boolean).length)), PER9 = SPARSE.map((r) => r.filter(Boolean).length);
export const sparseCompression = {
  size: [[720, 330], [400, 420]],
  dur: 17.5, still: 9,
  steps: [
    [0, 'After unstructured pruning most weights are 0. Reading the matrix row by row, only the others are stored.', 'Unstructured pruning을 하면 대부분의 weight가 0입니다. 행렬을 한 행씩 읽으면서 0이 아닌 값만 저장합니다.'],
    [4.5, 'Index is the number of zeros skipped inside a group of 3 before the value.', 'Index는 3칸 묶음 안에서 그 값 앞에 건너뛴 0의 개수입니다.'],
    [9.5, 'R_pointer counts the values in each group of 3, Offset the values in each row.', 'R_pointer는 3칸 묶음마다, Offset은 행마다 남은 값의 개수입니다.'],
    [14.8, 'These four lists are enough to compute with the matrix without restoring the zeros.', '이 네 목록만 있으면 0을 복원하지 않고도 행렬 연산을 할 수 있습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, cw = M ? 41 : 50, ch = M ? 30 : 30, x = M ? 15 : (W - 9 * cw) / 2, y = 30, p = clamp((t - 0.8) / 0.5, 0, 27), at = min(26, floor(p)), on = t > 0.8 && p < 27, fs = M ? 13.5 : 14.5;
    text(tr('Pruned weights, 3 × 9', 'Pruning된 weight, 3 × 9'), x, y - 10, M ? 13.5 : 14.5, C.muted); cellMat(x, y, cw, ch, SPARSE, (v) => (v ? `${v}` : ''), (v, i, j) => (v ? alpha(C.teal, i * 9 + j < p ? 0.42 : 0.2) : null), fs);
    SPARSE.forEach((r, i) => r.forEach((v, j) => { if (!v) mid('0', x + (j + 0.5) * cw, y + (i + 0.5) * ch + 1, fs, C.faint); })); for (let i = 0; i < 3; i++) for (let k = 1; k < 3; k++) line(x + k * 3 * cw, y + i * ch, x + k * 3 * cw, y + (i + 1) * ch, C.ink, 1.75); if (on) box(x + (at % 9) * cw, y + floor(at / 9) * ch, cw, ch, null, C.rust, 3);
    const lx = M ? 14 : 128, lc = M ? 31 : 45, ly = M ? 158 : 146, lh = 28, step = M ? 62 : 45, col = [C.teal, C.ochre, C.plum, C.moss], done = floor(p), flat = (q) => q.i * 9 + q.j;
    const LISTS = [['Non-zero weight', KEPT.map((q) => [`${q.v}`, flat(q), q])], ['Index', KEPT.map((q) => [`${q.skip}`, flat(q), q])], ['R_pointer', PER3.map((v, k) => [`${v}`, k * 3 + 2])], ['Offset', PER9.map((v, k) => [`${v}`, k * 9 + 8])]];
    LISTS.forEach(([name, items], z) => {
      const Y = ly + z * step; M ? text(name, lx, Y - 7, 13, C.ink, { w: 600 }) : text(z ? name : 'Non-zero', lx - 12, Y + 19, 14, C.ink, { al: 'right', w: 600 });
      items.forEach(([s, when, q], i) => { const X = lx + i * lc, f = clamp(p - when - 0.05, 0, 1); box(X, Y, lc, lh, C.sheet, C.line, 1); if (f <= 0) return; const k = S(f, 0, 0.8); if (z === 0 && k < 1) { const sx = x + q.j * cw, sy = y + q.i * ch; box(lerp(sx, X, k), lerp(sy, Y, k), lerp(cw, lc, k), lh, alpha(C.teal, 0.6), C.teal, 1.5); mid(s, lerp(sx + cw / 2, X + lc / 2, k), lerp(sy + ch / 2, Y + lh / 2, k) + 1, 13); } else { box(X, Y, lc, lh, alpha(col[z], 0.28 * (z ? k : 1)), col[z], 1); mid(s, X + lc / 2, Y + lh / 2 + 1, M ? 13 : 14.5, alpha(C.ink, z ? k : 1)); } });
    });
    // tie the last value to where its index comes from
    if (on && SPARSE[floor(at / 9)][at % 9]) { const q = KEPT.find((e) => flat(e) === at), i = at - q.skip; if (q.skip) box(x + (i % 9) * cw + 3, y + q.i * ch + 3, q.skip * cw - 6, ch - 6, alpha(C.ochre, 0.3), C.ochre, 1.5, 3); }
    text(done >= 27 ? tr('27 weights, 12 stored', 'weight 27개 중 12개만 저장') : '', W - (M ? 14 : 40), M ? 412 : 318, 14.5, C.rust, { al: 'right', w: 600 });
  },
};

/* ---------- knowledge distillation, trained for real on one made-up example ---------- */
const DIGITS = ['1', '2', '3', '7', '8'], TEACH = [1.2, 6, 3.6, 3, 0.8], TEMP = 3, ALPHA = 0.5, LABEL = [0, 1, 0, 0, 0], SOFT = softmax(TEACH, TEMP);
const KD = (() => { let z = [1.5, 0.2, -0.5, 0.4, 1.8]; return range(121).map(() => { const s = softmax(z, TEMP), h = softmax(z), kl = sum(SOFT.map((p, i) => p * Math.log(p / s[i]))), ce = -Math.log(h[1]), out = { s, h, kl, ce }; z = z.map((v, i) => v - 0.28 * ((1 - ALPHA) * (h[i] - LABEL[i]) + ALPHA * TEMP * (s[i] - SOFT[i]))); return out; }); })();
export const distillation = {
  size: [[720, 400], [400, 430]],
  dur: 15, still: 13.5,
  steps: [
    [0, 'The same image of a 2 goes through the trained teacher and through the small student.', '숫자 2가 그려진 같은 이미지를 학습된 teacher와 작은 student에 넣습니다.'],
    [2.6, 'With temperature T = 3 the teacher shows more than the answer: this 2 also looks a little like a 3 and a 7.', 'Temperature T = 3으로 부드럽게 하면 정답 외의 정보도 보입니다. 이 2는 3이나 7과도 조금 닮았습니다.'],
    [5.5, 'Two losses compare the student with the soft targets and with the true label. Only the student is updated.', '두 loss가 student를 soft target, 실제 label과 각각 비교합니다. Student만 갱신됩니다.'],
    [11.5, 'The student has learned the right answer and also the similarities between the classes.', 'Student가 정답뿐 아니라 class 사이의 유사도까지 배웠습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, w = M ? 150 : 236, x1 = M ? 8 : 18, x3 = W - x1 - w, cx = W / 2, k = clamp((t - 5.5) / 6), s = KD[round(k * k * 120)], fs = M ? 12.5 : 14, yn = 62, yb = [M ? 146 : 138, M ? 300 : 278], bh = M ? 74 : 72;
    const net = (x, name, n, col) => { box(x, yn - 32, w, 64, alpha(col, 0.08), col, 1.25, 7); text(name, x + 10, yn - 13, M ? 13.5 : 14.5, C.ink, { w: 600 }); range(n).forEach((i) => { const bx = x + 12 + ((w - 24) * (i + 0.5)) / n, q = (t * 0.7) % 1.4, on = q * n > i && q * n < i + 1.2; box(bx - (M ? 9 : 11), yn - 3, M ? 18 : 22, 26, alpha(col, on ? 0.7 : 0.3), col, 1, 3); if (i) line(bx - (w - 24) / n + (M ? 9 : 11), yn + 10, bx - (M ? 9 : 11), yn + 10, col, 1.25); }); };
    net(x1, 'Teacher', M ? 6 : 7, C.teal); net(x3, 'Student', 3, C.rust); node('x', cx, yn, 30, 30, C.ink, 0, 16); arrow(cx - 18, yn, x1 + w + 4, yn, C.faint, 1.5); arrow(cx + 18, yn, x3 - 4, yn, C.faint, 1.5); flow([[cx - 18, yn], [x1 + w + 4, yn]], (t * 0.7) % 1.4, C.ink, 1); flow([[cx + 18, yn], [x3 - 4, yn]], (t * 0.7) % 1.4, C.ink, 1);
    const bars = (x, y, p, title, col, r) => { text(title, x, y - 9, fs, C.ink, { w: 600 }); const bw = w / 5; line(x, y + bh, x + w, y + bh, C.line, 1.25); p.forEach((v, i) => { const h = (bh - 18) * v * r; box(x + i * bw + 3, y + bh - h, bw - 6, h, alpha(col, i === 1 ? 0.85 : 0.5)); if (r > 0.9) mid(v < 0.005 ? '0' : num(v, 2).replace(/^0/, ''), x + (i + 0.5) * bw, y + bh - h - 8, M ? 12 : 13, C.muted); mid(DIGITS[i], x + (i + 0.5) * bw, y + bh + 11, M ? 13 : 14, C.ink, 600); }); };
    const r = S(t, 1.8, 2.8); bars(x1, yb[0], SOFT, tr(M ? 'soft targets, T = 3' : 'soft targets, softmax(T = 3)', M ? 'soft target, T = 3' : 'soft target, softmax(T = 3)'), C.teal, r); bars(x3, yb[0], s.s, tr(M ? 'soft output, T = 3' : 'soft predictions, softmax(T = 3)', M ? 'soft output, T = 3' : 'soft prediction, softmax(T = 3)'), C.rust, r); bars(x1, yb[1], LABEL, tr('true label y', '실제 label y'), C.moss, r); bars(x3, yb[1], s.h, tr(M ? 'prediction, T = 1' : 'hard prediction, softmax(T = 1)', M ? 'prediction, T = 1' : 'hard prediction, softmax(T = 1)'), C.rust, r);
    [['distillation', 'KL', s.kl], ['student', 'CE', s.ce]].forEach(([a, b, v], i) => { const y = yb[i] + bh / 2 - 6, hw = M ? 36 : 56; arrow(x1 + w + 3, y, cx - hw - 3, y, C.faint, 1.5); arrow(x3 - 3, y, cx + hw + 3, y, C.faint, 1.5); node([a, `${b} ${num(v, 3)}`], cx, y, hw * 2, 44, C.plum, t > 5.5 && k < 1 ? 0.4 : 0, M ? 12 : 14); });
    // the gradient goes back to the student only
    line(cx, yb[0] + bh / 2 + 18, cx, yb[1] + bh / 2 - 30, alpha(C.plum, t > 5.5 && k < 1 ? 1 : 0.35), 2); const back = [[cx, yb[0] + bh / 2 - 30], [cx, yn + 44], [x3 + w * 0.5, yn + 44], [x3 + w * 0.5, yn + 35]], on = t > 5.5 && k < 1; path(back, alpha(C.plum, on ? 1 : 0.35), 2); if (on) flow(back, (t * 0.9) % 1.1, C.plum); text('gradient', cx + (M ? 6 : 10), yn + 39, M ? 12 : 13, C.plum, { w: 600 });
    text(tr(`total loss (1 − α)·CE + α·T²·KL = ${num((1 - ALPHA) * s.ce + ALPHA * TEMP * TEMP * s.kl, 3)},  α = 0.5`, `전체 loss (1 − α)·CE + α·T²·KL = ${num((1 - ALPHA) * s.ce + ALPHA * TEMP * TEMP * s.kl, 3)},  α = 0.5`), cx, M ? 418 : 390, M ? 13 : 14.5, C.ink, { al: 'center' });
  },
};

/* ---------- a tensor as a sum of outer products, found one after another ---------- */
const TN = 12, TENSOR = range(3).map((k) => range(TN).map((i) => range(TN).map((j) => Math.exp(-((i - 3.5 - k) ** 2 + (j - 4) ** 2) / 9) - 0.8 * Math.exp(-((i - 8) ** 2 + (j - 7.5 - k * 0.7) ** 2) / 7) + 0.35 * sin(0.9 * i + 0.5 * k) * cos(0.6 * j) + 0.12 * (hash(k * 200 + i * 13 + j) - 0.5))));
const each = (f) => range(3).map((k) => range(TN).map((i) => range(TN).map((j) => f(k, i, j)))), norm2 = (T) => sum(T.flat(2).map((v) => v * v));
const CP = (() => {
  const steps = [{ approx: each(() => 0), err: 1 }], all = norm2(TENSOR); let R = TENSOR;
  for (let r = 0; r < 6; r++) {
    let b = range(TN).map((j) => sin(j * 0.7 + r + 1)), c = [1, 0.8, 0.6], a; const unit = (v) => { const n = Math.sqrt(sum(v.map((x) => x * x))); return v.map((x) => x / n); };
    for (let it = 0; it < 60; it++) { a = unit(range(TN).map((i) => sum(range(3).flatMap((k) => range(TN).map((j) => R[k][i][j] * b[j] * c[k]))))); b = unit(range(TN).map((j) => sum(range(3).flatMap((k) => range(TN).map((i) => R[k][i][j] * a[i] * c[k]))))); c = range(3).map((k) => sum(range(TN).flatMap((i) => range(TN).map((j) => R[k][i][j] * a[i] * b[j])))); }
    const was = R, prev = steps.at(-1).approx; R = each((k, i, j) => was[k][i][j] - a[i] * b[j] * c[k]); steps.push({ a, b, c, approx: each((k, i, j) => prev[k][i][j] + a[i] * b[j] * c[k]), err: Math.sqrt(norm2(R) / all) });
  }
  return steps;
})();
export const cpDecomposition = {
  size: [[720, 330], [400, 430]],
  dur: 14.5, still: 9,
  steps: [
    [0, 'A 12 × 12 × 3 tensor holds 432 numbers. It is shown as three slices.', '12 × 12 × 3 tensor에는 숫자가 432개 있습니다. 세 장의 slice로 나누어 그렸습니다.'],
    [1.6, 'One term is the outer product of three vectors a, b and c, so it needs only 12 + 12 + 3 = 27 numbers.', '항 하나는 세 vector a, b, c의 outer product입니다. 숫자는 12 + 12 + 3 = 27개면 됩니다.'],
    [6, 'Every new term removes a part of the remaining error.', '항을 더할 때마다 남은 오차가 줄어듭니다.'],
    [12.4, 'Six terms use 162 numbers instead of 432. What is left is the approximation error.', '항 6개에는 432개가 아니라 162개만 필요합니다. 나머지가 근사 오차입니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, u = clamp((t - 1.6) / 1.8, 0, 6), r = min(6, floor(u) + (u < 6 ? 1 : 0)), f = u >= 6 ? 1 : u - floor(u), add = S(f, 0.45, 0.9), cur = CP[r], old = CP[r - 1], c = M ? 9.6 : 8.6, gap = M ? 10 : 9, sw = TN * c, fs = M ? 13.5 : 14.5, started = t > 1.6;
    const slices = (T, x, y) => { for (let k = 0; k < 3; k++) { const X = x + k * (sw + gap); box(X, y, sw, sw, C.sheet); for (let i = 0; i < TN; i++) for (let j = 0; j < TN; j++) { const v = T(k, i, j); if (abs(v) > 0.03) box(X + j * c, y + i * c, c + 0.3, c + 0.3, alpha(v < 0 ? C.cool : C.warm, min(0.95, abs(v)))); } box(X, y, sw, sw, null, C.ink, 1.25); } };
    const xl = M ? 17 : 16, xr = M ? 17 : W - 16 - 3 * sw - 2 * gap, yt = 34, yr = M ? 272 : 34; text('X', xl, yt - 11, 18, C.ink, { it: 1 }); text(tr('sum of the terms so far', '지금까지 더한 항의 합'), xr, yr - 11, fs, C.ink, { w: 600 }); slices((k, i, j) => TENSOR[k][i][j], xl, yt); slices((k, i, j) => (started ? lerp(old.approx[k][i][j], cur.approx[k][i][j], add) : 0), xr, yr); if (!M) mid('≈', W / 2, yt + sw / 2, 24, C.muted);
    // the terms: a is a column, b a row, c three cells
    const ty = M ? 172 : 184, tw = (W - 32) / 6, z = M ? 2.9 : 4.4;
    for (let q = 1; q <= 6; q++) { if (!started || q > r) continue; const k = q < r ? 1 : S(f, 0, 0.4), { a, b, c: cc } = CP[q], X = 16 + (q - 1) * tw + (M ? 12 : 22), on = q === r && u < 6, ax = X, m = max(...cc.map(abs)); if (q > 1) mid('+', X - (M ? 7 : 12), ty + TN * z * 0.6, 16, C.muted);
      a.forEach((v, i) => box(ax, ty + 14 + i * z, M ? 8 : 11, z, alpha(v < 0 ? C.cool : C.warm, k * min(1, 0.1 + abs(v) * 1.6)))); b.forEach((v, j) => box(ax + (M ? 11 : 16) + j * z * 0.95, ty + 14, z * 0.95, M ? 8 : 11, alpha(v < 0 ? C.cool : C.warm, k * min(1, 0.1 + abs(v) * 1.6)))); cc.forEach((v, j) => box(ax + (M ? 13 : 20) + j * (M ? 9 : 13), ty + (M ? 28 : 34), M ? 8 : 12, M ? 8 : 11, alpha(v < 0 ? C.cool : C.warm, k * (0.15 + 0.8 * abs(v) / m)), C.line, 0.75));
      box(ax - 1, ty + 13, (M ? 10 : 13), TN * z + 2, null, on ? C.rust : C.line, on ? 1.75 : 1); box(ax + (M ? 10 : 15), ty + 13, TN * z * 0.95 + 2, M ? 10 : 13, null, on ? C.rust : C.line, on ? 1.75 : 1); if (!M || q === 1) { text('a', ax + (M ? -8 : -8), ty + 14 + TN * z, 14, C.muted, { it: 1, al: 'center' }); text('b', ax + (M ? 28 : 42), ty + 8, 14, C.muted, { it: 1, al: 'center' }); } if (!M) text('c', ax + 66, ty + 44, 14, C.muted, { it: 1, al: 'center' }); }
    const n = started ? r : 0, e = started ? lerp(old.err, cur.err, add) : 1, y = M ? 410 : 292, bx = M ? 17 : 16, bw = W - 2 * bx; text(tr(`${n * 27} of 432 numbers`, `숫자 ${n * 27} / 432개`), bx, y, fs + 0.5, C.teal, { w: 600 }); text(tr(`relative error ${round(e * 100)} %`, `상대 오차 ${round(e * 100)}%`), W - bx, y, fs + 0.5, C.rust, { al: 'right', w: 600 });
    box(bx, y + 8, bw, 8, alpha(C.faint, 0.15), null, 0, 4); box(bx, y + 8, max(4, (bw * n * 27) / 432), 8, C.teal, null, 0, 4); if (!M) { box(bx, y + 21, bw, 8, alpha(C.faint, 0.15), null, 0, 4); box(bx, y + 21, bw * e, 8, C.rust, null, 0, 4); }
  },
};
/** One convolution against the four small ones of its CP decomposition; example sizes S = T = 64, d = 3, R = 32. */
const CONV = { S: 64, T: 64, d: 3, R: 32 }, FULL = CONV.S * CONV.T * CONV.d ** 2, PIECES = [CONV.S * CONV.R, CONV.d * CONV.R, CONV.d * CONV.R, CONV.R * CONV.T];
export const cpConvolution = {
  size: [[720, 394], [400, 426]],
  dur: 13, still: 9,
  steps: [
    [0, 'A full convolution reads a d × d window through all S channels for each of its T outputs.', '일반 convolution은 output 채널 T개마다 S개 채널 전체를 d × d window로 읽습니다.'],
    [3.6, 'CP decomposition splits it into four small steps: 1 × 1, then d × 1 and 1 × d inside each channel, then 1 × 1.', 'CP decomposition은 이를 네 단계로 나눕니다. 1 × 1, 채널별 d × 1과 1 × d, 그리고 1 × 1입니다.'],
    [9.4, 'With these sizes 4,288 weights replace 36,864. The rank R sets the balance between size and error.', '이 크기에서는 weight 36,864개가 4,288개로 줄어듭니다. Rank R이 크기와 오차의 균형을 정합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, fs = M ? 12.5 : 14, h = M ? 66 : 80, k = 0.42;
    const vol = (x, base, ch, label) => { const w = ch * (M ? 0.42 : 0.6), s = h * k, q = s * 0.6, y = base - h, P = (u, v) => [x + w + u * s, y - u * q + v * h], poly = (pts, f, c) => { const { ctx } = g; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.fillStyle = f; ctx.fill(); if (c) { ctx.strokeStyle = c; ctx.lineWidth = 1.25; ctx.stroke(); } }; poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], alpha(C.teal, 0.2), C.teal); poly([[x, y], [x + s, y - q], P(1, 0), P(0, 0)], alpha(C.teal, 0.08), C.teal); box(x, y, w, h, alpha(C.teal, 0.34), C.teal, 1.25); mid(label, x + (w + s) / 2, base + 14, fs, C.ink, 600); return { x, y, w, P, poly, full: w + s }; };
    /** The kernel: size a × b on the face; `all` reads every channel, otherwise only one. */
    const kernel = (A, B, a, b, all, q, col, on) => { const u = 0.3, v = 0.38, n = 6, i = min(n - 1, floor(q * n)), f = q * n - i, c0 = all ? 0 : i / n, c1 = all ? 1 : (i + 1) / n, hue = alpha(col, on ? 0.85 : 0.35); A.poly([A.P(u, v), A.P(u + a, v), A.P(u + a, v + b), A.P(u, v + b)], hue, hue); box(A.x + c0 * A.w, A.y + v * h, (c1 - c0) * A.w, b * h, hue); const from = [A.P(u + a, v + b / 2)[0], A.P(u + a, v + b / 2)[1]], to = [B.x + ((i + 0.5) / n) * B.w, B.y + (v + 0.08) * h]; line(...from, ...to, alpha(col, on ? 0.9 : 0.25), 1.5); box(B.x + (i / n) * B.w, B.y + v * h, B.w / n, 0.14 * h, hue); if (on) disc(lerp(from[0], to[0], f), lerp(from[1], to[1], f), 3, col); };
    const y1 = M ? 122 : 134, y2 = M ? 282 : 308; text(tr('Full convolution', '일반 convolution'), 14, y1 - h - 34, 15, C.ink, { w: 600 }); const x1 = M ? 90 : 220, A = vol(x1, y1, CONV.S, 'S = 64'), B = vol(W - x1 - A.full, y1, CONV.T, 'T = 64'), late = t >= 3.6; mid('d × d', (A.x + A.full + B.x) / 2, y1 - h - 4, fs + 1, late ? C.muted : C.rust, 600); kernel(A, B, 0.34, 0.3, true, (t / 3.6) % 1, C.rust, !late);
    const chans = [64, 32, 32, 32, 64], tot = sum(chans.map((c) => c * (M ? 0.42 : 0.6) + h * k)), m = M ? 10 : 40, gp = (W - 2 * m - tot) / 4; text('CP decomposition', 14, y2 - h - (M ? 48 : 54), 15, C.ink, { w: 600 }); let x = m; const V = chans.map((c, i) => { const v = vol(x, y2, c, ['S', 'R = 32', 'R', 'R', 'T'][i]); x += v.full + gp; return v; }), st = late ? floor((t - 3.6) / 1.5) % 4 : -1;
    [['1 × 1', 0.1, 0.1, true, C.moss], ['d × 1', 0.1, 0.34, false, C.rust], ['1 × d', 0.34, 0.1, false, C.plum], ['1 × 1', 0.1, 0.1, true, C.moss]].forEach(([name, a, b, all, col], i) => { const on = i === st; kernel(V[i], V[i + 1], a, b, all, on ? ((t - 3.6) / 1.5) % 1 : 0.1, col, on); mid(name, V[i].x + V[i].full + gp / 2 + 1, y2 - h * 1.25 - 12, fs, on ? col : C.muted, 600); });
    const by = M ? 336 : 356, bw = W - 28, fmt = (v) => v.toLocaleString('en-US'), k1 = S(t, 0.3, 2), k2 = S(t, 3.8, 9.4), bar = (y, v, q, name, col) => { if (M) { text(name, 14, y, fs + 0.5, C.ink); box(14, y + 6, bw, 10, alpha(C.faint, 0.14), null, 0, 3); box(14, y + 6, (bw * v * q) / FULL, 10, col, null, 0, 3); } else { box(220, y - 11, W - 240, 12, alpha(C.faint, 0.14), null, 0, 3); box(220, y - 11, ((W - 240) * v * q) / FULL, 12, col, null, 0, 3); text(name, 14, y, fs, C.ink); } };
    bar(by, FULL, k1, `S · T · d² = ${fmt(FULL)}`, C.rust); bar(by + (M ? 44 : 22), sum(PIECES), k2, `R (S + 2d + T) = ${fmt(sum(PIECES))}`, C.teal);
  },
};

/* ---------- quantization to int8 (the numbers of the slide) ---------- */
const FW = [[-0.18120981, -0.2904384], [0.49722983, 0.22141714]], FX = [0.77412377, 0.49299395], mul = (a, x) => a.map((r) => sum(r.map((v, j) => v * x[j]))), FY = mul(FW, FX).map((v) => Math.trunc(v * 1e8) / 1e8), toInt = (v) => floor(v * 128), IW = FW.map((r) => r.map(toInt)), IX = FX.map(toInt), IY = mul(IW, IX), DQ = IY.map((v) => v / 128 ** 2);
export const quantization = {
  size: [[720, 380], [400, 400]],
  dur: 15, still: 14,
  steps: [
    [0, 'The product with 32-bit floats.', '32-bit float으로 계산한 행렬곱입니다.'],
    [2, 'Quantize: multiply every value by 128 and round down. Each number now fits in 8 bits.', 'Quantize: 모든 값에 128을 곱하고 내림합니다. 이제 숫자 하나가 8-bit에 들어갑니다.'],
    [6.5, 'The multiplication runs on integers. The sums are kept in a wider integer type.', '곱셈은 정수로 수행합니다. 합은 더 큰 정수 타입에 저장합니다.'],
    [10.5, 'Dequantize: divide by 128 · 128. The result differs from the float result by less than 0.01.', 'Dequantize: 128 · 128로 나눕니다. Float으로 계산한 결과와의 차이는 0.01보다 작습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, d = M ? 5 : 8, cw = M ? 74 : 112, ch = M ? 30 : 34, fs = M ? 12.5 : 14.5, tot = 4 * cw + 2 * (M ? 24 : 44) + 0, x0 = (W - tot) / 2, xx = x0 + 2 * cw + (M ? 24 : 44), xy = xx + cw + (M ? 24 : 44), Y = [44, M ? 166 : 164, M ? 292 : 288], q = clamp((t - 2.2) / 0.62, 0, 6), VALS = [...FW.flat(), ...FX];
    const spot = (i, y) => (i < 4 ? [x0 + (i % 2) * cw, y + floor(i / 2) * ch] : [xx, y + (i - 4) * ch]), ops = (y) => { mid('×', xx - (M ? 12 : 22), y + ch, 17, C.muted); mid('=', xy - (M ? 12 : 22), y + ch, 17, C.muted); };
    const tag = (s, y, col) => text(s, x0, y - 12, M ? 14 : 15, col, { w: 600 }); tag('Float32', Y[0], C.teal); cellMat(x0, Y[0], cw, ch, FW, (v) => num(v, d), () => alpha(C.teal, 0.14), fs); cellMat(xx, Y[0], cw, ch, FX.map((v) => [v]), (v) => num(v, d), () => alpha(C.teal, 0.14), fs); cellMat(xy, Y[0], cw, ch, FY.map((v) => [v]), (v) => num(v, d), () => alpha(C.teal, 0.3), fs); ops(Y[0]);
    tag('Int8', Y[1], C.rust); const hide = () => ''; cellMat(x0, Y[1], cw, ch, IW, hide, null, fs); cellMat(xx, Y[1], cw, ch, [[0], [0]], hide, null, fs); cellMat(xy, Y[1], cw, ch, [[0], [0]], hide, null, fs); ops(Y[1]);
    VALS.forEach((v, i) => { const k = clamp(q - i), [ax, ay] = spot(i, Y[0]), [bx, by] = spot(i, Y[1]); if (k <= 0) return; const e = S(k, 0, 0.75), X = lerp(ax, bx, e), Yy = lerp(ay, by, e); box(X, Yy, cw, ch, k < 1 ? C.bg : null); box(X, Yy, cw, ch, alpha(C.rust, 0.18), k < 1 ? C.rust : C.line, 1); mid(e < 0.5 ? num(v, d) : k < 1 ? num(v * 128, 2) : num(toInt(v)), X + cw / 2, Yy + ch / 2 + 1, k < 1 ? fs : M ? 15 : 17); });
    if (q > 0 && q < 6) text(tr('× 128, round down', '× 128, 내림'), W - x0, Y[1] - 12, M ? 13.5 : 15, C.rust, { al: 'right', w: 600 });
    for (let r = 0; r < 2; r++) {
      const k = clamp((t - 6.8 - r * 1.8) / 1.5); if (k <= 0) continue; if (k < 1) { box(x0, Y[1] + r * ch, 2 * cw, ch, null, C.ink, 2.5); box(xx, Y[1], cw, 2 * ch, null, C.ink, 2.5); }
      const now = k < 1 || r === 1; if (now && t < 10.5) text(`${num(IW[r][0])} · ${IX[0]} ${IW[r][1] < 0 ? '−' : '+'} ${abs(IW[r][1])} · ${IX[1]} = ${num(IY[r])}`, W / 2, Y[1] + 2 * ch + 22, M ? 14 : 16, C.rust, { al: 'center', w: 600 }); if (k > 0.7) { box(xy, Y[1] + r * ch, cw, ch, alpha(C.rust, 0.36), C.line, 1); mid(num(IY[r]), xy + cw / 2, Y[1] + (r + 0.5) * ch + 1, M ? 15 : 17, C.ink, 600); }
    }
    const z = S(t, 10.7, 12); if (z > 0) {
      const wide = cw + (M ? 20 : 30); tag(tr('Dequantized', 'Dequantize'), Y[2], C.plum);
      DQ.forEach((v, r) => { const y = Y[2] + r * ch, sx = xy, sy = Y[1] + r * ch, X = lerp(sx, M ? 150 : 330, z), Yy = lerp(sy, y, z); mid(`${num(IY[r])} / 128² =`, M ? 82 : 238, y + ch / 2 + 1, M ? 13.5 : 15.5, alpha(C.ink, z)); box(X, Yy, wide, ch, z < 1 ? C.bg : null); box(X, Yy, wide, ch, alpha(C.plum, 0.22), C.plum, 1.25); mid(z < 0.5 ? num(IY[r]) : num(v, M ? 6 : 8), X + wide / 2, Yy + ch / 2 + 1, M ? 14 : 15.5, C.ink, 600); if (z >= 1) text(tr(`error ${num(abs(v - FY[r]), 4)}`, `오차 ${num(abs(v - FY[r]), 4)}`), X + wide + 14, y + ch / 2 + 6, M ? 13.5 : 15.5, C.rust, { w: 600 }); });
    }
  },
};

/* ---------- graphs that a compiler rewrites ---------- */
/**
 * states: [{ rule, at: id → [x, level, label], edges, hot }]. A node that disappears moves into `into[id]`,
 * a new one starts from there too. x is in units of half a slot.
 */
const rewrite = (states, o, steps) => ({
  size: [[720, o.H], [400, o.h]], dur: o.t0 + (states.length - 1) * o.dt + 2.4, still: o.t0 + (states.length - 1) * o.dt + 1, steps,
  draw(t) {
    const { C, W, M } = g, n = states.length, slots = M ? o.slots : n, sw = W / slots, y0 = 58, lh = M ? o.lm : o.lh, u = clamp((t - o.t0) / o.dt, 0, n - 1), i = min(n - 2, floor(u)), f = u >= n - 1 ? 1 : S(u - i, 0.25, 0.85), half = sw / 2, bw = min(o.bw || 76, M ? 78 : 78);
    const slotX = (s) => (slots === n ? s + 0.5 : 0.5) * sw;
    const graph = (s, cx, k, hot) => {
      const st = states[s], P = (id) => [cx + st.at[id][0] * half, y0 + st.at[id][1] * lh]; for (const [a, b] of st.edges) { const [ax, ay] = P(a), [bx, by] = P(b), far = st.at[b][1] - st.at[a][1] > 1 && ax === bx; if (far) { const { ctx } = g; ctx.strokeStyle = alpha(C.faint, k); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ax + bw * 0.3, ay + 16); ctx.quadraticCurveTo(ax + bw * 0.95, (ay + by) / 2, bx + bw * 0.42, by - 14); ctx.stroke(); } else arrow(ax, ay + 17, bx, by - 18, alpha(C.faint, k), 1.5); }
      for (const id of Object.keys(st.at)) { const h = hot?.includes(id); node(st.at[id][2], ...P(id), bw, [st.at[id][2]].flat().length > 1 ? 36 : 26, h ? C.rust : C.teal, h ? 0.4 : 0, M ? 12.5 : 13, k); }
    };
    const show = (s, k = 1) => graph(s, slotX(s), k, s === i && f < 1 && t > o.t0 ? states[s + 1].hot : null);
    if (slots === n) for (let s = 0; s <= (f >= 1 ? i + 1 : i); s++) show(s); else show(f >= 1 ? i + 1 : i, f > 0 && f < 1 ? 0 : 1);
    if (f > 0 && f < 1) { // the graph on its way: nodes move to where they are in the next state
      const A = states[i], B = states[i + 1], x = lerp(slotX(i), slotX(i + 1), slots === n ? f : 0), pos = {}; const ids = new Set([...Object.keys(A.at), ...Object.keys(B.at)]);
      for (const id of ids) { const a = A.at[id] || A.at[B.from[id]], b = B.at[id] || B.at[B.into[id]]; pos[id] = [x + lerp(a[0], b[0], f) * half, y0 + lerp(a[1], b[1], f) * lh, A.at[id] ? A.at[id][2] : null, B.at[id] ? B.at[id][2] : null]; }
      for (const [a, b] of B.edges) line(pos[a][0], pos[a][1], pos[b][0], pos[b][1], alpha(C.faint, f), 1.5); for (const id of ids) { const [X, Y, la, lb] = pos[id], L = f < 0.6 ? la : lb; if (L) node(L, X, Y, bw, [L].flat().length > 1 ? 36 : 26, B.hot.includes(id) || B.hot.includes(B.into?.[id]) ? C.rust : C.teal, B.hot.includes(id) ? 0.4 : 0, M ? 12.5 : 13); }
    }
    // names of the rules
    if (slots === n) for (let s = 1; s < n; s++) { const on = s <= (f >= 1 ? i + 1 : i) || (s === i + 1 && u > i && t > o.t0), k = on ? 1 : 0.35, x = slotX(s) - half; arrow(x - 11, 22, x + 9, 22, alpha(C.rust, k), 2.25); text(states[s].rule, slotX(s) + 6, 27, n > 2 ? 13 : M ? 12.5 : 14.5, alpha(C.rust, k), { al: 'center', w: 600 }); } else mid(u > i && u < n - 1 && t > o.t0 ? `${i + 1}. ${states[i + 1].rule}` : f >= 1 ? 'Optimized graph' : 'Input graph', W / 2, 22, 15.5, C.rust, 600);
    if (slots === n) text('Input graph', slotX(0), 27, M ? 13 : 14, C.ink, { al: 'center', w: 600 }); if (o.note && t >= o.dur - 2.2) mid(tr(...o.note), W / 2, g.H - 16, M ? 13 : 15.5, C.ink, 600);
  },
});
const c33 = 'conv3×3', c11 = 'conv1×1', R2 = '+ relu', SPLIT = 0.5;
export const layerFusion = rewrite([
  { at: { in: [0, 0, 'Input'], a: [-SPLIT, 1, c33], ar: [-SPLIT, 2, 'relu'], b: [SPLIT, 1, c11], br: [SPLIT, 2, 'relu'], c: [-SPLIT, 3, c33], add: [0, 4, 'add'], r: [0, 5, 'relu'] }, edges: [['in', 'a'], ['a', 'ar'], ['ar', 'c'], ['c', 'add'], ['in', 'b'], ['b', 'br'], ['br', 'add'], ['add', 'r']] },
  { rule: 'Fuse conv + relu', hot: ['a', 'b', 'ar', 'br'], into: { ar: 'a', br: 'b' }, from: {}, at: { in: [0, 0, 'Input'], a: [-SPLIT, 1, [c33, R2]], b: [SPLIT, 1, [c11, R2]], c: [-SPLIT, 2, c33], add: [0, 3, 'add'], r: [0, 4, 'relu'] }, edges: [['in', 'a'], ['a', 'c'], ['c', 'add'], ['in', 'b'], ['b', 'add'], ['add', 'r']] },
], { H: 380, h: 380, lh: 58, lm: 58, slots: 2, bw: 84, t0: 2.5, dt: 4.5, dur: 9.4 }, [
  [0, 'The compiler reads the graph and looks for patterns it has a rule for.', 'Compiler는 graph를 읽고, 정의된 rule에 맞는 패턴을 찾습니다.'],
  [2.5, 'The rule fuse conv + relu matches twice. Each pair becomes a single operation.', 'Fuse conv + relu rule이 두 곳에 맞습니다. 각 쌍이 연산 하나로 합쳐집니다.'],
  [6.8, 'The fused kernel clamps each value while it computes it, so there is no second pass over memory.', '합쳐진 kernel은 값을 계산하면서 바로 clamp하므로, 메모리를 한 번 더 읽지 않아도 됩니다.'],
]);
const relu33 = [c33, R2], relu11 = [c11, R2];
export const fusionSteps = rewrite([
  { at: { in: [0, 0, 'Input'], a: [-SPLIT, 1, relu33], b: [SPLIT, 1, relu11], c: [-SPLIT, 2, c33], add: [0, 3, 'add'], r: [0, 4, 'relu'] }, edges: [['in', 'a'], ['a', 'c'], ['c', 'add'], ['in', 'b'], ['b', 'add'], ['add', 'r']] },
  { rule: 'Enlarge conv', hot: ['b'], into: {}, from: {}, at: { in: [0, 0, 'Input'], a: [-SPLIT, 1, relu33], b: [SPLIT, 1, relu33], c: [-SPLIT, 2, c33], add: [0, 3, 'add'], r: [0, 4, 'relu'] }, edges: [['in', 'a'], ['a', 'c'], ['c', 'add'], ['in', 'b'], ['b', 'add'], ['add', 'r']] },
  { rule: 'Fuse convs', hot: ['a', 'b'], into: { b: 'a' }, from: { s: 'a' }, at: { in: [0, 0, 'Input'], a: [0, 1, relu33], s: [0, 2, 'split'], c: [-0.4, 3, c33], add: [0, 4, 'add'], r: [0, 5, 'relu'] }, edges: [['in', 'a'], ['a', 's'], ['s', 'c'], ['s', 'add'], ['c', 'add'], ['add', 'r']] },
  { rule: 'Fuse conv + add', hot: ['s', 'c', 'add'], into: { s: 'c', add: 'c' }, from: {}, at: { in: [0, 0, 'Input'], a: [0, 1, relu33], c: [0, 2, c33], r: [0, 3, 'relu'] }, edges: [['in', 'a'], ['a', 'c'], ['c', 'r']] },
  { rule: 'Fuse conv + relu', hot: ['c', 'r'], into: { r: 'c' }, from: {}, at: { in: [0, 0, 'Input'], a: [0, 1, relu33], c: [0, 2, relu33] }, edges: [['in', 'a'], ['a', 'c']] },
], { H: 400, h: 400, lh: 58, lm: 58, slots: 1, bw: 66, t0: 1.6, dt: 2.9, dur: 15.6, note: ['Final graph: 30 % faster on V100, 10 % slower on K80', '최종 graph: V100에서 30% 빠르고, K80에서 10% 느림'] }, [
  [0, 'Input graph: two branches that meet in an addition.', '입력 graph입니다. 두 branch가 add에서 만납니다.'],
  [1.6, 'First the 1 × 1 conv is enlarged to 3 × 3. This step alone makes the graph slower.', '먼저 1 × 1 conv를 3 × 3으로 키웁니다. 이 단계만 보면 더 느려집니다.'],
  [4.5, 'Now both convs have the same shape and can be fused. Then conv and add, and conv and relu, are fused too.', '이제 두 conv의 모양이 같아 하나로 합칠 수 있습니다. 이어서 conv와 add, conv와 relu도 합칩니다.'],
  [13.2, 'Only two operations remain. Whether that is faster depends on the hardware.', '연산 두 개만 남습니다. 실제로 더 빠른지는 하드웨어에 따라 다릅니다.'],
]);

/* ---------- every framework on every kind of hardware ---------- */
const FRAMES = ['TensorFlow', 'Core ML', 'PyTorch', 'ONNX', 'Keras', 'MXNet'], HARD = [['Server CPU', 'AVX'], ['NVIDIA GPU', 'CUDA'], ['AMD GPU', 'ROCm'], ['ARM board', 'NEON'], ['Phone', 'NPU'], ['FPGA', 'custom logic']];
export const deployCombinations = {
  size: [[720, 310], [400, 310]],
  dur: 13, still: 12.5,
  steps: [
    [0, 'A model written in one framework has to run on one kind of hardware. That needs its own optimized kernels.', '한 framework로 만든 모델을 한 하드웨어에서 돌리려면 그 조합에 맞게 최적화한 kernel이 필요합니다.'],
    [4, 'Another device has different cores, instructions and libraries, so the work starts again.', '다른 장치는 core와 instruction set, 가속 라이브러리가 달라서 같은 일을 다시 해야 합니다.'],
    [9, 'Six frameworks and six kinds of hardware already give 36 combinations.', 'Framework 6개와 하드웨어 6종류만으로도 조합이 36개입니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, bw = M ? 104 : 140, bh = 32, x1 = M ? 10 : 60, x2 = W - x1 - (M ? 126 : 190), Y = (i) => 24 + i * 43 + bh / 2, k = clamp((t - 0.6) / 10, 0, 1), n = k * k * 36, at = min(35, floor(n * 0.999)), f = clamp(n - at);
    for (let q = 0; q <= at; q++) { const a = floor(q / 6), b = q % 6, now = q === at && k < 1; line(x1 + bw, Y(a), x2, Y(b), alpha(now ? C.rust : C.teal, now ? 0.9 : 0.45), now ? 2.25 : 1.25); if (now) disc(lerp(x1 + bw, x2, f), lerp(Y(a), Y(b), f), 4.5, C.rust); }
    FRAMES.forEach((s, i) => node(s, x1 + bw / 2, Y(i), bw, bh, C.ochre, floor(at / 6) === i && k < 1 ? 0.6 : 0, M ? 13 : 14.5)); HARD.forEach(([s, lib], i) => { const w = M ? 126 : 190, on = at % 6 === i && k < 1; box(x2, Y(i) - bh / 2, w, bh, C.bg); box(x2, Y(i) - bh / 2, w, bh, alpha(C.plum, on ? 0.4 : 0.12), C.plum, on ? 2 : 1.25, 5); if (M) mid(s, x2 + w / 2, Y(i) + 1, 13, C.ink, 600); else { text(s, x2 + 10, Y(i) + 5, 14.5, C.ink, { w: 600 }); text(lib, x2 + w - 10, Y(i) + 5, 13, C.muted, { al: 'right' }); } });
    text(tr(`${min(36, at + (k < 1 ? 0 : 1))} combinations`, `조합 ${min(36, at + (k < 1 ? 0 : 1))}개`), W / 2, 302, 15.5, C.rust, { al: 'center', w: 600 });
  },
};

/* ---------- hyperparameter search as a loop, with a small optimizer that really runs ---------- */
const score = (x) => 0.35 + 0.42 * Math.exp(-((x - 0.72) ** 2) / 0.012) + 0.25 * Math.exp(-((x - 0.25) ** 2) / 0.03) - 0.1 * x, GX = range(101).map((i) => i / 100);
/* The next λ maximizes a kernel-weighted mean of the scores so far plus a bonus where little is known. */
const TRIALS = (() => { const xs = [0.12], out = []; for (let n = 0; n < 14; n++) { const pts = xs.map((x) => [x, score(x)]), mean = GX.map((q) => { let a = 0.45 * 0.3, b = 0.3; for (const [x, y] of pts) { const k = Math.exp(-((q - x) ** 2) / 0.0045); a += k * y; b += k; } return [a / b, 0.42 / Math.sqrt(0.4 + 4 * (b - 0.3))]; }), acq = mean.map(([m, u]) => m + u); let best = 0; acq.forEach((v, i) => { if (v > acq[best] + 1e-9) best = i; }); out.push({ pts, mean: mean.map((v) => v[0]), next: GX[best] }); xs.push(GX[best]); } return out; })();
const searchLoop = (boxes, steps) => ({
  size: [[720, 330], [400, 420]],
  dur: 17, still: 15.8, steps,
  draw(t) {
    const { C, W, M } = g, slow = t < 7, i = slow ? floor(t / 3.5) : min(13, 2 + floor((t - 7) / 0.72)), f = slow ? (t % 3.5) / 3.5 : t > 15.6 ? 1 : ((t - 7) / 0.72) % 1, { pts, mean, next } = TRIALS[i], [x, y] = pts.at(-1), end = t > 15.6, bw = M ? 176 : 222, bh = M ? 82 : 96, B = [[M ? 6 : 14, M ? 10 : 16], [W - bw - (M ? 6 : 14), M ? 10 : 16], [W - bw - (M ? 6 : 14), M ? 328 : 218], [M ? 6 : 14, M ? 328 : 218]], col = [C.teal, C.ochre, C.rust, C.plum], stage = end ? -1 : f < 0.2 ? 0 : f < 0.5 ? 1 : f < 0.72 ? 2 : 3;
    boxes.forEach(([title, ...rest], q) => { const [X, Y] = B[q], on = q === stage; box(X, Y, bw, bh, alpha(col[q], on ? 0.3 : 0.08), col[q], on ? 2.25 : 1.25, 7); text(tr(...[title].flat().length > 1 ? title : [title, title]), X + 10, Y + 23, M ? 13.5 : 15, C.ink, { w: 700 }); rest.forEach((l, j) => text(tr(...(Array.isArray(l) ? l : [l, l])), X + 10, Y + 43 + j * 18, M ? 12 : 13.5, C.muted)); });
    // arrows round the loop
    const A = [[[B[0][0] + bw + 3, B[0][1] + bh / 2], [B[1][0] - 4, B[1][1] + bh / 2]], [[B[1][0] + bw * 0.7, B[1][1] + bh + 3], [B[2][0] + bw * 0.7, B[2][1] - 5]], [[B[2][0] - 3, B[2][1] + bh / 2], [B[3][0] + bw + 4, B[3][1] + bh / 2]], [[B[3][0] + bw * 0.3, B[3][1] - 3], [B[0][0] + bw * 0.3, B[0][1] + bh + 5]]];
    const times = [[0.14, 0.24], [0.44, 0.54], [0.66, 0.76], [0.9, 1]]; A.forEach((P, q) => { path(P, alpha(col[q], 0.8), 2.25); if (!end) flow(P, (f - times[q][0]) / (times[q][1] - times[q][0]), col[q], slow ? 3 : 1, 4); });
    // what the optimizer knows
    const px = M ? 72 : 262, pw = M ? 256 : 196, py = M ? 132 : 100, ph = M ? 140 : 126, X = (v) => px + v * pw, Y = (v) => py + ph - ((v - 0.2) / 0.55) * ph, known = f >= 0.6 || end ? pts : pts.slice(0, -1);
    box(px - 1, py - 4, pw + 2, ph + 4, C.bg); line(px, py + ph, px + pw, py + ph, C.faint, 1.25); line(px, py - 4, px, py + ph, C.faint, 1.25); text('λ', px + pw + 4, py + ph + 5, 15, C.ink); text('f(λ)', px + 6, py + 6, 13.5, C.ink); text(`trial ${pts.length}`, px + pw, py + ph + 18, M ? 13 : 13.5, C.muted, { al: 'right' });
    for (let q = 0; q < 50; q++) line(X(q / 50), Y(score(q / 50)), X((q + 0.5) / 50), Y(score((q + 0.5) / 50)), alpha(C.faint, 0.75), 1.25);
    const M0 = f >= 0.72 || end || i === 0 ? mean : TRIALS[i - 1].mean; if (f >= 0.72 || end || i) for (let q = 0; q < 100; q++) line(X(q / 100), Y(M0[q]), X((q + 1) / 100), Y(M0[q + 1]), C.plum, 2);
    known.forEach(([a, b]) => disc(X(a), Y(b), 4, C.rust)); const top = known.reduce((m, p) => (!m || p[1] > m[1] ? p : m), null); if (top) { box(X(top[0]) - 7, Y(top[1]) - 7, 14, 14, null, C.ink, 1.5, 7); if (end) text('best trial', X(top[0]), Y(top[1]) - 13, 13.5, C.ink, { al: 'center', w: 600 }); }
    if (!end) { line(X(x), py + ph, X(x), f < 0.6 ? py + 14 : Y(y), alpha(C.teal, 0.9), 1.5, [4, 4]); if (f > 0.76) line(X(next), py + ph, X(next), py + 14, alpha(C.plum, 0.9), 1.5, [2, 4]); }
  },
});
export const blackboxLoop = searchLoop([
  ['λ', ['model structure, optimizer,', '모델 구조, optimizer,'], ['loss, batch size, epochs, …', 'loss, batch size, epoch 수, …']],
  [['Train with λ', 'λ로 학습'], ['λ = (model, hyperparam)', 'λ = (model, hyperparam)']],
  ['f(λ)', ['the measure to improve:', '개선하려는 기준:'], ['accuracy, + speed, + size', 'accuracy, + 속도, + 크기']],
  [['Black-box optimization', 'Blackbox optimization'], ['choose λ to maximize f(λ)', 'f(λ)를 최대로 하는 λ를 선택']],
], [
  [0, 'Pick a setting λ, train the model with it, and measure f(λ). One round is one trial.', '설정 λ를 하나 고르고, 그 설정으로 모델을 학습해 f(λ)를 측정합니다. 한 바퀴가 trial 하나입니다.'],
  [2.5, 'The optimizer sees only the points it has tried, never the dashed curve itself.', 'Optimizer는 시도해 본 점만 볼 수 있고, 점선으로 그린 실제 곡선은 알지 못합니다.'],
  [7, 'From all earlier trials it estimates f and proposes the next λ, where f looks good or is still unknown.', '지금까지의 trial로 f를 추정하고, 값이 좋아 보이거나 아직 모르는 곳에서 다음 λ를 제안합니다.'],
]);
export const optunaLoop = searchLoop([
  [['Sample', 'Sample'], 'search_model(trial)', 'search_hyperparam(trial)'],
  [['Train', 'Train'], 'train_model(model,', '  hyperparams) → Module'],
  [['Evaluate', 'Evaluate'], 'evaluate(model) → float'],
  [['Optimize', 'Optimize'], 'study.optimize(objective,', '  n_trials=500)'],
], [
  [0, 'The same loop as functions. The search functions draw a model and hyperparameters from a trial.', '같은 loop를 함수로 나타낸 것입니다. Search 함수가 trial에서 모델과 hyperparameter를 뽑습니다.'],
  [2.5, 'train_model trains it and evaluate returns one score. Together these calls are the objective.', 'train_model이 학습하고 evaluate가 점수를 돌려줍니다. 이 호출들을 묶은 것이 objective입니다.'],
  [7, 'study.optimize repeats the loop and uses the scores of all trials to choose the next one.', 'study.optimize가 loop를 반복하면서, 지금까지의 점수를 이용해 다음 trial을 정합니다.'],
]);

/* ---------- from the table of a paper to a config file ---------- */
/** head: [name, x wide, x narrow]; rows: [cells, tokens]; a token is a string, or [string, column it comes from]. */
const tableToConfig = (head, rows, o) => ({
  size: [[720, 62 + rows.length * 28], [400, 46 + rows.length * 43]], dur: 1 + rows.length * 1.2 + 2.2, still: 1 + 6.7 * 1.2, steps: o.steps,
  draw(t) {
    const { C, W, M } = g, rh = M ? 43 : 28, y0 = M ? 48 : 58, fs = M ? 12.5 : 13.5, u = (t - 0.8) / 1.2, i = clamp(floor(u), 0, rows.length - 1), cx = M ? 34 : o.x, KIND = { r: C.rust, m: C.teal, a: C.plum };
    if (!M) { box(cx - 12, 30, W - cx + 4, 28 + rows.length * 28, alpha(C.faint, 0.07), C.line, 1, 6); text('backbone:', cx, 21, 14.5, C.ink, { w: 600 }); text('# [repeat, module, args]', cx + 78, 21, 13, C.muted); } else text('# [repeat, module, args]', W - 10, 20, 12.5, C.muted, { al: 'right' });
    head.forEach(([name, a, b]) => text(name, M ? b : a, M ? 38 : 47, fs, C.muted, { w: 600 })); if (M) line(8, 44, W - 8, 44, C.line, 1); else line(14, 53, cx - 26, 53, C.line, 1);
    rows.forEach(([cells, tokens], r) => {
      const y = y0 + r * rh, k = clamp(u - r), now = r === i && k > 0 && k < 1, X = (c) => (M ? head[c][2] : head[c][1]), ty = y + (M ? 15 : 18), cy = M ? y + 34 : y + 18; if (now) box(M ? 4 : 10, y + (M ? 0 : 1), M ? W - 8 : cx - 32, M ? rh - 2 : 26, alpha(C.ochre, 0.16), null, 0, 4);
      cells.forEach((s, c) => s && text(s, X(c), ty, fs, k >= 1 ? C.muted : C.ink)); let x = cx;
      for (const tok of tokens) { const [s, c, kind] = Array.isArray(tok) ? tok : [tok], w = width(s, fs + 0.5, kind ? 600 : 400); if (k > 0) { const q = kind ? S(k, 0.05, 0.7) : S(k, 0.6, 0.8), col = kind ? KIND[kind] : C.muted; if (c === undefined || c === null) text(s, x, cy, fs + 0.5, alpha(col, kind ? S(k, 0.4, 0.8) : q), { w: kind ? 600 : 400 }); else text(s, lerp(X(c), x, q), lerp(ty, cy, q), fs + 0.5, alpha(col, 0.22 + 0.78 * S(q, 0.75, 1)), { w: 600 }); } x += w; }
    });
  },
});
const conf = (n, m, args) => ['[', [n[0], n[1], 'r'], ', ', [m[0], m[1], 'm'], ', [', ...args.flatMap((a, i) => [...(i ? [', '] : []), [a[0], a[1], 'a']]), ']]'];
const RB = (n, stage, out, w) => [[stage, out, `1×1, ${w} / 3×3, ${w} / 1×1, ${w * 4}`, `×${n}`], conf([`${n}`, 3], ['ResBottleneck', 2], [[`${w}`, 2]])];
export const resnetConfig = tableToConfig([['stage', 16, 8], ['output', 66, 60], ['ResNet-50', 140, 124], ['', 338, 372]], [
  [['conv1', '112×112', '7×7, 64, stride 2', ''], conf(['1'], ['Conv', 2], [['64', 2], ['7', 2], ['2', 2]])],
  [['conv2', '56×56', '3×3 max pool, stride 2', ''], conf(['1'], ['MaxPool', 2], [['3', 2], ['2', 2]])],
  RB(3, 'conv2', '56×56', 64), RB(4, 'conv3', '28×28', 128), RB(6, 'conv4', '14×14', 256), RB(3, 'conv5', '7×7', 512),
  [['', '1×1', 'global average pool', ''], conf(['1'], ['GlobalAvgPool', 2], [])],
  [['', '', '', ''], conf(['1'], ['Flatten'], [])],
  [['', '', '1000-d fc, softmax', ''], conf(['1'], ['Linear', 2], [['1000', 2], ['softmax', 2]])],
], { x: 408, steps: [
  [0, 'Every row of the ResNet-50 table describes one stage.', 'ResNet-50 표의 각 행은 stage 하나를 나타냅니다.'],
  [2.6, 'A row turns into three entries: how often to repeat, which module, and its arguments.', '한 행이 세 항목이 됩니다. 반복 횟수, module 이름, 그리고 argument입니다.'],
  [8, 'The bottleneck block always has the same shape, so its width is the only argument.', 'Bottleneck block은 형태가 항상 같으므로 width 하나만 argument로 넘기면 됩니다.'],
] });
const IR = (inp, t, c, n, s) => [[inp, 'bottleneck', t, c, n, s], conf([n, 4], ['InvertedResidualv2', 1], [[c, 3], [t, 2], [s, 5]])];
export const mobilenetConfig = tableToConfig([['Input', 16, 8], ['Operator', 106, 104], ['t', 206, 226], ['c', 242, 268], ['n', 294, 322], ['s', 326, 362]], [
  [['224² × 3', 'conv2d', '-', '32', '1', '2'], conf(['1', 4], ['Conv', 1], [['32', 3], ['3'], ['2', 5]])],
  IR('112² × 32', '1', '16', '1', '1'), IR('112² × 16', '6', '24', '2', '2'), IR('56² × 24', '6', '32', '3', '2'), IR('28² × 32', '6', '64', '4', '2'), IR('14² × 64', '6', '96', '3', '1'), IR('14² × 96', '6', '160', '3', '2'), IR('7² × 160', '6', '320', '1', '1'),
  [['7² × 320', 'conv2d 1×1', '-', '1280', '1', '1'], conf(['1', 4], ['Conv', 1], [['1280', 3], ['1', 1], ['1', 5]])],
  [['7² × 1280', 'avgpool 7×7', '-', '-', '1', '-'], conf(['1', 4], ['GlobalAvgPool', 1], [])],
  [['1 × 1 × 1280', 'conv2d 1×1', '-', 'k', '-', ''], conf(['1'], ['Conv', 1], [['1000', 3], ['1', 1], ['1'], ['null'], ['1'], ['null']])],
], { x: 382, steps: [
  [0, 'The MobileNetV2 table lists t (expansion), c (channels), n (repeats) and s (stride) for every row.', 'MobileNetV2 표에는 행마다 t(expansion), c(채널 수), n(반복 횟수), s(stride)가 있습니다.'],
  [2.4, 'n goes to the front as the repeat count. The arguments of the block are [c, t, s].', 'n은 맨 앞의 반복 횟수가 되고, block의 argument는 [c, t, s] 순서입니다.'],
  [10.4, 'Values that the table does not list, such as the kernel size of the first conv, are filled in by hand.', '첫 conv의 kernel size처럼 표에 없는 값은 직접 채워 넣습니다.'],
] });

/* ---------- a fixed macro structure with searched cells ---------- */
export const scalableArchitecture = {
  size: [[720, 330], [400, 352]],
  dur: 14, still: 6,
  steps: [
    [0, 'The network is built from two cells. A normal cell keeps the size, a reduction cell halves it.', 'Network는 두 가지 cell로 만듭니다. Normal cell은 크기를 유지하고 reduction cell은 절반으로 줄입니다.'],
    [5, 'N, the number of normal cells in a row, can change. The rest of the structure stays fixed.', '연속한 normal cell의 개수 N은 바꿀 수 있습니다. 나머지 구조는 고정입니다.'],
    [9, 'For large images there are more reductions, so the same cells also work on ImageNet.', '큰 이미지에는 reduction이 더 들어갑니다. 그래서 같은 cell을 ImageNet에도 쓸 수 있습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, N = t < 5 ? 2 : t < 9 ? 3 : 4, m = M ? 8 : 16, KIND = { i: C.faint, c: C.plum, n: C.ochre, r: C.teal, s: C.rust };
    [['CIFAR-10', [['i', 32], ['n', 32], ['r', 16], ['n', 16], ['r', 8], ['n', 8], ['s', 1]]], ['ImageNet', [['i', 224], ['c', 112], ['r', 56], ['r', 28], ['n', 28], ['r', 14], ['n', 14], ['r', 7], ['n', 7], ['s', 1]]]].forEach(([name, spec], z) => {
      const y = (M ? 122 : 100) + z * 150, seq = spec.flatMap(([k, r]) => (k === 'n' ? range(N).map((q) => [k, r, q]) : [[k, r, 0]])), step = (W - 2 * m) / 19, w = step * 0.72, hh = (r) => (r === 1 ? 26 : 22 + 58 * (Math.log2(r / 4) / Math.log2(224 / 4))), at = ((t * 0.28) % 1) * seq.length;
      text(name, m, y - 58 + (z || M ? 0 : 8), 15.5, C.ink, { w: 600 }); let x = m;
      seq.forEach(([k, r, q], i) => { const h = hh(r), on = i === floor(at), cx = x + w / 2; if (i) line(x - step + w, y, x, y, C.faint, 1.5); box(x, y - h / 2, w, h, C.bg); box(x, y - h / 2, w, h, alpha(KIND[k], on ? 0.7 : 0.28), KIND[k], on ? 2 : 1.25, 3); if (k === 'n' && q === 0) { const e = x + (N - 1) * step + w; line(x, y + h / 2 + 7, e, y + h / 2 + 7, C.ochre, 1.75); text(`× N = ${N}`, (x + e) / 2, y + h / 2 + 23, M ? 12.5 : 14, C.ink, { al: 'center', w: 600 }); } if (on) text(k === 's' ? 'softmax' : `${r} × ${r}`, clamp(cx, m + 28, W - 40), y - h / 2 - 9, M ? 12.5 : 14, C.ink, { al: 'center', w: 600 }); x += step; }); disc(m + clamp(at, 0, seq.length - 0.3) * step, y, 3.5, C.ink);
    });
    const keys = [[tr('image', '이미지'), 'i'], ['3×3 conv, stride 2', 'c'], ['normal cell', 'n'], ['reduction cell', 'r'], ['softmax', 's']]; let x = m; let y = M ? 14 : 18; keys.forEach(([s, k]) => { const w = 18 + width(s, M ? 12.5 : 13.5) + (M ? 10 : 18); if (x + w > W + 8) { x = m; y += 18; } box(x, y - 9, 11, 11, alpha(KIND[k], 0.45), KIND[k], 1.25, 2); text(s, x + 16, y + 1, M ? 12.5 : 13.5, C.muted); x += w; });
  },
};

/* ---------- reading the config file ---------- */
const FIELDS = [['input_channel', '3', 'self.in_channel'], ['depth_multiple', '1.0', 'self.depth_multiply'], ['width_multiple', '1.0', 'self.width_multiply'], ['backbone', '[ … ]', 'self.model_cfg']];
export const configFields = {
  size: [[720, 270], [400, 300]],
  dur: 12, still: 10.5,
  steps: [
    [0, 'ModelParser loads the YAML file into a dictionary, self.cfg.', 'ModelParser가 YAML 파일을 읽어 dictionary인 self.cfg에 담습니다.'],
    [1.6, 'Each entry goes to one attribute: the input channels, the two scaling factors and the list of modules.', '각 항목이 attribute 하나에 들어갑니다. 입력 채널 수, 두 가지 배율, 그리고 module 목록입니다.'],
    [9, 'With these four, _parse_model() can build the network.', '이 네 가지로 _parse_model()이 network를 만듭니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, w1 = M ? 164 : 250, w2 = M ? 196 : 330, x1 = M ? 6 : 24, x2 = W - x1 - w2, y = 44, rh = M ? 50 : 42, h = 4 * rh + 14, fs = M ? 12.5 : 15; text('model.yaml', x1, 30, 15, C.ink, { w: 600 }); text('ModelParser', x2, 30, 15, C.ink, { w: 600 }); box(x1, y, w1, h, alpha(C.ochre, 0.07), C.ochre, 1.25, 7); box(x2, y, w2, h, alpha(C.teal, 0.07), C.teal, 1.25, 7);
    FIELDS.forEach(([k, v, a], i) => { const cy = y + 7 + (i + 0.5) * rh, q = clamp((t - 1.6 - i * 1.8) / 1.5), on = q > 0 && q < 1, e = S(q, 0.1, 0.8), wk = text(`${k}: `, x1 + 10, cy + 5, fs, C.ink, { w: on ? 700 : 400 }); text(v, x1 + 10 + wk + 3, cy + 5, fs, C.rust, { w: 600 }); if (q > 0) arrow(x1 + w1 + 2, cy, x2 - 4, cy, on ? C.rust : C.line, 1.75, S(q, 0, 0.3)); const wa = text(`${a} = `, x2 + 10, cy + 5, fs, q > 0 ? C.ink : C.muted, { w: on ? 700 : 400 }); if (q > 0) text(v, lerp(x1 + 10 + wk + 3, x2 + 10 + wa + 3, e), cy + 5, fs, C.rust, { w: 600 }); });
    const z = S(t, 9.2, 10.2); text('self.model = self._parse_model()', M ? W - x1 : x2 + 10, y + h + 26, M ? 13.5 : 15, alpha(C.ink, z), { w: 600, al: M ? 'right' : 'left' });
  },
};
const MODEL = [['1', 'Conv', '[64, 7, 2]', 64], ['1', 'MaxPool', '[3, 2]'], ['3', 'Bottleneck', '[64]', 64], ['4', 'Bottleneck', '[128]', 128], ['6', 'Bottleneck', '[256]', 256], ['3', 'Bottleneck', '[512]', 512], ['1', 'GlobalAvgPool', '[]'], ['1', 'Flatten', '[]'], ['1', 'Linear', '[1000, Softmax]', 1000]], OUTS = MODEL.reduce((a, r) => [...a, r[3] || a.at(-1)], [3]);
export const moduleGenerator = {
  size: [[720, 370], [400, 500]],
  dur: 17, still: 7.7,
  steps: [
    [0, 'The parser reads the backbone line by line and unpacks repeat, module name and arguments.', 'Parser가 backbone을 한 줄씩 읽어 repeat, module 이름, argument로 나눕니다.'],
    [2.6, 'ModuleGenerator looks up the generator with that name. It returns the module, repeated as often as needed.', 'ModuleGenerator가 이름에 맞는 generator를 찾고, repeat만큼 반복한 module을 돌려줍니다.'],
    [6, 'The module is appended to layers, and its out_channel becomes the in_channel of the next line.', 'Module을 layers에 추가하고, out_channel을 다음 줄의 in_channel로 넘깁니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, u = (t - 0.6) / 1.62, i = clamp(floor(u), 0, 8), f = clamp(u - i), end = u >= 9, done = end ? 9 : i + (f > 0.88 ? 1 : 0), fs = M ? 12.5 : 14, rh = M ? 23 : 28, x = M ? 6 : 14, y = 40, w1 = M ? 190 : 216, [rep, name, args] = MODEL[i], KIND = [C.rust, C.teal, C.plum];
    text('backbone', x, 26, 15, C.ink, { w: 600 }); box(x, y - 6, w1, 9 * rh + 12, alpha(C.faint, 0.07), C.line, 1, 7); if (!end) box(x + 3, y + i * rh, w1 - 6, rh, alpha(C.ochre, 0.28), C.ochre, 1.25, 4);
    MODEL.forEach((r, k) => { let X = x + 9; const Y = y + (k + 0.68) * rh; X += text('[', X, Y, fs, C.muted); r.slice(0, 3).forEach((s, j) => { X += text(s, X, Y, fs, KIND[j], { w: 600 }); X += text(j < 2 ? ', ' : ']', X, Y, fs, C.muted) + (j < 2 ? 3 : 0); }); });
    // unpacked values, then the generator that is chosen
    const mx = M ? 208 : 262, mw = M ? 186 : 220, k1 = S(f, 0.02, 0.25), slots = [['repeat', rep], ['module', name], ['args', args]], sy = (j) => y + 12 + j * (M ? 26 : 30); text('unpack', mx, 26, 15, C.ink, { w: 600 }); box(mx, y - 6, mw, M ? 86 : 98, alpha(C.faint, 0.07), C.line, 1, 7);
    slots.forEach(([s, v], j) => { text(s, mx + 10, sy(j) + 8, fs, C.muted); if (end || f > 0.02) text(v, lerp(x + 60, mx + (M ? 64 : 74), end ? 1 : k1), lerp(y + (i + 0.68) * rh, sy(j) + 8, end ? 1 : k1), fs + 0.5, KIND[j], { w: 600 }); });
    const gy = M ? y + 100 : y + 128, gens = ['Conv', 'MaxPool', 'Bottleneck', 'GlobalAvgPool', 'Flatten', 'Linear'], gh = M ? 20 : 28; arrow(mx + mw / 2, y + (M ? 82 : 94), mx + mw / 2, gy - (M ? 6 : 24), f > 0.25 && f < 0.5 ? C.rust : C.faint, 2); if (!M) text('ModuleGenerator', mx, gy - 8, 15, C.ink, { w: 600 }); else text('ModuleGenerator', mx + 10, gy + 15, 13, C.ink, { w: 600 }); const g0 = gy + (M ? 22 : 0); box(mx, gy, mw, 6 * gh + 10 + (M ? 20 : 0), alpha(C.teal, 0.06), C.teal, 1.25, 7);
    gens.forEach((s, j) => { const on = !end && s === name && f > 0.35; if (on) box(mx + 4, g0 + 5 + j * gh, mw - 8, gh, alpha(C.teal, 0.35), C.teal, 1.5, 4); text(`${s}Generator`, mx + 12, g0 + 5 + (j + 0.7) * gh, M ? 12.5 : 13.5, on ? C.ink : C.muted, { w: on ? 700 : 400 }); });
    // the growing list of layers
    const lx = M ? 6 : 516, lw = M ? 188 : 190, ly = M ? 330 : y, lr = M ? 26 : 28, pos = (j) => (M ? [lx + floor(j / 5) * 200, ly + (j % 5) * lr] : [lx, ly + j * lr]); text('layers', lx, M ? 318 : 26, 15, C.ink, { w: 600 }); text('out_channel', M ? 194 : lx + lw, M ? 318 : 26, 13, C.muted, { al: 'right' });
    MODEL.forEach(([n, m], j) => { const [X, Y] = pos(j), fly = !end && j === i ? S(f, 0.6, 0.88) : j < done || end ? 1 : 0; if (fly <= 0) { box(X, Y, lw, lr - 5, null, alpha(C.line, 0.7), 1, 4); return; } const X0 = lerp(mx + 4, X, fly), Y0 = lerp(g0 + 5 + gens.indexOf(m) * gh, Y, fly); box(X0, Y0, lw, lr - 5, C.bg); box(X0, Y0, lw, lr - 5, alpha(C.teal, 0.25), C.teal, 1.25, 4); text(`${m}${n > 1 ? ` × ${n}` : ''}`, X0 + 8, Y0 + (lr - 5) / 2 + 5, fs, C.ink, { w: 600 }); text(`${OUTS[j + 1]}`, X0 + lw - 8, Y0 + (lr - 5) / 2 + 5, fs, C.ink, { al: 'right' }); });
    const iy = M ? 488 : 334; text(`in_channel = ${OUTS[done]}`, lx, iy, M ? 14.5 : 16, C.rust, { w: 600 }); if (!end && f > 0.88 && i < 8) { const [X, Y] = pos(i); line(X + lw - 14, Y + lr - 3, X + lw - 14, Y + lr + 3, C.rust, 2.5); }
  },
};
/* Python's round() goes to the even neighbour at .5, so round(1.5) = 2 and round(2.5) = 2. */
const pyRound = (v) => { const r = Math.round(v); return abs(v % 1) === 0.5 && r % 2 ? r - 1 : r; }, repeats = (n, d) => (n > 1 ? max(pyRound(n * d), 1) : n);
const STAGES = [[3, 64], [4, 128], [6, 256], [3, 512]], SETTINGS = [[1, 1, 0], [0.5, 1, 3.4], [0.33, 1, 7.4], [1, 2, 11.2]];
export const repeatScaling = {
  size: [[720, 330], [400, 420]],
  dur: 15, still: 5.6,
  steps: [
    [0, 'depth_multiple = 1.0 keeps the repeat counts of the config file.', 'depth_multiple = 1.0이면 config 파일의 반복 횟수를 그대로 씁니다.'],
    [3.4, 'With 0.5 every count above 1 is halved and rounded, but it never drops below 1.', '0.5이면 1보다 큰 반복 횟수를 절반으로 줄여 반올림합니다. 1보다 작아지지는 않습니다.'],
    [7.4, 'With 0.33 an even smaller network comes from the same file, for example for an edge device.', '0.33이면 같은 파일에서 더 작은 network가 나옵니다. 예를 들어 edge device에 쓸 수 있습니다.'],
    [11.2, 'width_multiple scales the output channels instead: 2.0 turns 64 into 128.', 'width_multiple은 output 채널 수를 조절합니다. 2.0이면 64가 128이 됩니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, s = SETTINGS.findLastIndex((q) => t >= q[2]), [d, w, t0] = SETTINGS[s], [d0, w0] = SETTINGS[max(0, s - 1)], k = s ? S(t, t0 + 0.3, t0 + 1.4) : 1, rh = M ? 88 : 66, y0 = M ? 62 : 54, bx = M ? 14 : 380, bw = M ? 50 : 44, fs = M ? 13 : 14.5;
    text(`depth_multiple = ${d.toFixed(d === 0.33 ? 2 : 1)}`, M ? 12 : 20, 27, M ? 15 : 17, s < 3 ? C.rust : C.muted, { w: 600 }); text(`width_multiple = ${w.toFixed(1)}`, M ? W - 12 : 380, 27, M ? 15 : 17, s === 3 ? C.plum : C.muted, { w: 600, al: M ? 'right' : 'left' });
    STAGES.forEach(([n, c], i) => {
      const y = y0 + i * rh, a = repeats(n, d0), b = repeats(n, d), cy = M ? y + 54 : y + rh / 2, h = (q) => 14 + 11 * Math.log2((c * q) / 32) * 0.62, hh = lerp(h(w0), h(w), k); text(`[${n}, Bottleneck, [${c}]]`, M ? 12 : 20, M ? y + 16 : cy - 4, fs, C.ink, { w: 600 }); text(`max(round(${n} × ${d}), 1) = ${b}`, M ? W - 12 : 20, M ? y + 16 : cy + 17, fs - 0.5, C.rust, { al: M ? 'right' : 'left' });
      for (let q = 0; q < n; q++) { const v = lerp(q < a ? 1 : 0, q < b ? 1 : 0, k), x = bx + q * (bw + 8); box(x, cy - hh / 2, bw, hh, null, C.line, 1, 4); if (v > 0) { box(x, cy - hh / 2, bw, hh, alpha(C.teal, 0.35 * v), alpha(C.teal, v), 1.5, 4); if (q) line(x - 8, cy, x, cy, alpha(C.teal, v), 1.5); if (v > 0.5) mid(`${c * (k > 0.5 ? w : w0)}`, x + bw / 2, cy + 1, 13, C.ink); } }
    });
  },
};
