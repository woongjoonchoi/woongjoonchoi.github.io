/** Figures for the post on the machine learning landscape (after Hands-On Machine Learning, chapter 1). */
import { g, PI, S, abs, alpha, arrow, box, clamp, disc, floor, hash, hypot, lerp, line, max, min, round, sin, text, tr } from './kit.js';

/* ---------- box-and-arrow flows ----------
   nodes: { id: { at: [wide, narrow] as [cx, cy, w, h], label, sub, col, kind, born (faint before this time) } }
   edges: { 'a>b': { via: 'hv' | 'vh' | [wide points, narrow points], off, dash, both, label } }
   runs:  [['a>b', start, end, { back, text, col }], …], one packet each. A node lights up when a packet leaves or arrives. */
const P = (v) => (g.M ? v[1] : v[0]), L = (v) => (Array.isArray(v) ? tr(...v) : v);
const pulse = (t, a, b) => S(t, a - 0.2, a) * (1 - S(t, b, b + 0.4));
function wrap(s, w, size, weight = 400) {
  const out = []; g.ctx.font = `${weight} ${size}px 'Inter Variable', 'Pretendard Variable', Pretendard, system-ui, sans-serif`;
  for (const part of s.split('\n')) { let row = ''; for (const word of part.split(' ')) { const next = row ? `${row} ${word}` : word; if (row && g.ctx.measureText(next).width > w) { out.push(row); row = word; } else row = next; } out.push(row); }
  return out;
}
/** Where the way to q leaves a node: straight out of the nearest side if possible. */
function port([cx, cy, w, h], q, diamond) {
  const dx = q[0] - cx, dy = q[1] - cy, a = w / 2, b = h / 2;
  if (abs(dx) < a && abs(dy) >= b) return [q[0], cy + Math.sign(dy) * (diamond ? b * (1 - abs(dx) / a) : b)];
  if (abs(dy) < b && abs(dx) >= a) return [cx + Math.sign(dx) * (diamond ? a * (1 - abs(dy) / b) : a), q[1]];
  const k = diamond ? 1 / (abs(dx) / a + abs(dy) / b) : 1 / max(abs(dx) / a, abs(dy) / b); return [cx + dx * k, cy + dy * k];
}
function route(nodes, key, e) {
  const [i, j] = key.split('>'), A = P(nodes[i].at), B = P(nodes[j].at), via = Array.isArray(e.via) ? P(e.via) : e.via, off = e.off || 0, dia = (n) => nodes[n].kind === 'diamond';
  let mid = via === 'hv' ? [[B[0] + off, A[1]]] : via === 'vh' ? [[A[0] + off, B[1]]] : via || [], p = mid[0] || B, q = mid.at(-1) || A;
  if (!mid.length) { // straight, and square to the sides where the two nodes overlap
    const span = (k) => [max(A[k] - A[k + 2] / 2, B[k] - B[k + 2] / 2), min(A[k] + A[k + 2] / 2, B[k] + B[k + 2] / 2)], [x0, x1] = span(0), [y0, y1] = span(1);
    if (x1 > x0) { const x = (x0 + x1) / 2 + off; p = [x, B[1]]; q = [x, A[1]]; } else if (y1 > y0) { const y = (y0 + y1) / 2 + off; p = [B[0], y]; q = [A[0], y]; }
  }
  const pts = [port(A, p, dia(i)), ...mid, port(B, q, dia(j))], cut = (a, b, d) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + ((b[0] - a[0]) / l) * d, a[1] + ((b[1] - a[1]) / l) * d]; };
  pts[0] = cut(pts[0], pts[1], 3); pts[pts.length - 1] = cut(pts.at(-1), pts.at(-2), 3); return pts;
}
function along(pts, f) {
  const len = pts.slice(1).map((p, i) => hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let d = clamp(f) * len.reduce((a, b) => a + b, 0), i = 0;
  while (i < len.length - 1 && d > len[i]) d -= len[i++]; const k = d / (len[i] || 1); return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)];
}
function polyline(pts, col, w, o = {}) {
  for (let i = 1; i < pts.length - 1; i++) line(...pts[i - 1], ...pts[i], col, w, o.dash && [5, 4]);
  const [a, b] = pts.slice(-2); if (o.dash) line(...a, ...b, col, w, [5, 4]); arrow(...(o.dash ? along([a, b], 1 - 9 / hypot(b[0] - a[0], b[1] - a[1])) : a), ...b, col, w); if (o.both) { const [p, q] = pts, d = hypot(q[0] - p[0], q[1] - p[1]) || 1, k = min(1, 14 / d); arrow(lerp(p[0], q[0], k), lerp(p[1], q[1], k), ...p, col, w); }
}
function shape(kind, x, y, w, h, fill, stroke, lw) {
  const { ctx } = g; ctx.beginPath();
  if (kind === 'diamond') { ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w, y + h / 2); ctx.lineTo(x + w / 2, y + h); ctx.closePath(); }
  else if (kind === 'store') { ctx.ellipse(x + w / 2, y + 7, w / 2, 7, 0, PI, 0); ctx.lineTo(x + w, y + h - 7); ctx.ellipse(x + w / 2, y + h - 7, w / 2, 7, 0, 0, PI); ctx.closePath(); }
  else ctx.roundRect(x, y, w, h, kind === 'pill' ? h / 2 : 6);
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke();
  if (kind === 'store') { ctx.beginPath(); ctx.ellipse(x + w / 2, y + 7, w / 2, 7, 0, 0, PI); ctx.stroke(); }
}
function node(n, lit = 0) {
  const { C } = g, [cx, cy, w, h] = P(n.at), col = C[n.col] || C.faint, size = P(n.size || [14, 12.5]), small = P([12.5, 12]), rows = wrap(L(n.label), w - (n.kind === 'diamond' ? w * 0.34 : 8), size, 600), sub = n.sub ? wrap(L(n.sub), w - 8, small) : [], lh = size * 1.2, sh = small * 1.22;
  shape(n.kind, cx - w / 2, cy - h / 2, w, h, C.sheet, 'transparent', 0); shape(n.kind, cx - w / 2, cy - h / 2, w, h, alpha(col, 0.12 + 0.26 * lit), col, 1.25 + lit);
  let y = cy - (rows.length * lh + sub.length * sh) / 2 + lh * 0.78 + (n.kind === 'store' ? 4 : 0);
  for (const r of rows) { text(r, cx, y, size, C.ink, { al: 'center', w: 600 }); y += lh; } for (const r of sub) { text(r, cx, y, small, C.muted, { al: 'center' }); y += sh; }
}
/** A labelled area behind some nodes; lx moves the label out of the way of an arrow. */
function frame(f) { const { C } = g, [x, y, w, h] = P(f.at), col = C[f.col] || C.faint; box(x, y, w, h, alpha(col, 0.07), alpha(col, 0.6), 1.25, 8); if (f.label) text(L(f.label), x + P(f.lx || [10, 10]), y + 18, P([13, 12]), C.muted, { w: 600 }); }
function packet([x, y], o) {
  const { C, W } = g, col = C[o.col || 'rust']; if (!o.text) { box(x - 5.5, y - 5.5, 11, 11, col, C.bg, 1.25, 2.5); return; }
  const s = L(o.text), size = P([13, 12]), w = (g.ctx.font = `600 ${size}px 'Inter Variable', 'Pretendard Variable', Pretendard, system-ui, sans-serif`, g.ctx.measureText(s).width) + 14, X = clamp(x, w / 2 + 3, W - w / 2 - 3);
  box(X - w / 2, y - 11, w, 22, C.sheet, col, 1.5, 11); text(s, X, y + 4.5, size, C.ink, { al: 'center', w: 600 });
}
const flow = ({ nodes, edges, runs, frames = [], under, over, ...scene }) => ({
  ...scene,
  draw(t) {
    const { C } = g, lit = {}, on = {}, ways = Object.fromEntries(Object.entries(edges).map(([k, e]) => [k, route(nodes, k, e)])), glow = (id, v) => { lit[id] = max(lit[id] || 0, v); };
    for (const [k, a, b, o = {}] of runs) { const [i, j] = k.split('>'); glow(o.back ? j : i, pulse(t, a - 0.2, a + 0.2)); glow(o.back ? i : j, pulse(t, b, b + 0.5)); on[k] = max(on[k] || 0, pulse(t, a, b)); }
    frames.forEach(frame); under?.(t, lit);
    for (const [k, e] of Object.entries(edges)) {
      const pts = ways[k]; polyline(pts, on[k] > 0 ? alpha(C.ink, 0.45 + 0.5 * on[k]) : alpha(C.ink, 0.45), 1.5 + 0.5 * (on[k] || 0), e); if (!e.label) continue;
      // beside the middle of the longest part
      let q = 0, best = -1; for (let i = 1; i < pts.length; i++) { const d = hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d > best) { best = d; q = i; } }
      const [a, b] = [pts[q - 1], pts[q]], flat = abs(a[1] - b[1]) < abs(a[0] - b[0]), s = e.side || 1, [dx, dy] = P(e.move || [[0, 0], [0, 0]]), rows = L(e.label).split('\n');
      rows.forEach((r, i) => text(r, (a[0] + b[0]) / 2 + (flat ? 0 : 8 * s) + dx, (a[1] + b[1]) / 2 + (flat ? (s > 0 ? -8 - (rows.length - 1 - i) * 15 : 17 + i * 15) : 4 + (i - (rows.length - 1) / 2) * 15) + dy, P([13, 12]), C.muted, { al: flat ? 'center' : s > 0 ? 'left' : 'right' }));
    }
    for (const [id, n] of Object.entries(nodes)) { g.ctx.globalAlpha = n.born ? lerp(0.18, 1, S(t, n.born, n.born + 0.4)) : 1; node(n, lit[id]); } g.ctx.globalAlpha = 1;
    over?.(t, lit, ways);
    for (const [k, a, b, o = {}] of runs) if (t >= a && t <= b) packet(along(ways[k], o.back ? 1 - S(t, a, b) : S(t, a, b)), o);
  },
});
/** Runs one after another: each edge takes d seconds, with a pause at every node. */
const chain = (start, d, pause, keys, o) => keys.map((k, i) => [k, start + i * (d + pause), start + i * (d + pause) + d, o]);

/* ---------- a toy spam filter: the weight of a word is learned from labelled mails ---------- */
const WORDS = [['free', '무료'], ['customer', '고객님'], ['★★★', '★★★'], ['meeting', '회의'], ['report', '보고서'], ['fr3e', '무.료']];
const MAILS = [[1, [0, 1]], [0, [3, 4]], [1, [0, 2]], [0, [3]], [1, [1, 2]], [0, [4]], [1, [0]], [0, [3, 1]], [1, [2]], [1, [0, 1, 2]], [0, [4, 3]], [0, [4]], [1, [5]], [1, [5, 1]], [1, [5]], [1, [5, 2]], [1, [5]], [1, [5, 1]]];
/** Naive Bayes with add-one smoothing: log of how much more often a word is in spam than in other mail, after k mails. */
const learned = MAILS.concat([0]).map((_, k) => { const seen = MAILS.slice(0, k), n = [0, 1].map((c) => seen.filter((m) => m[0] === c).length); return WORDS.map((_, w) => { const has = [0, 1].map((c) => (seen.filter((m) => m[0] === c && m[1].includes(w)).length + 1) / (n[c] + 2)); return Math.log(has[1] / has[0]); }); });
const weightsAt = (k) => { const i = min(MAILS.length, floor(k)); return learned[i].map((v, w) => lerp(v, learned[min(MAILS.length, i + 1)][w], S(k - i, 0, 1))); };
/** Bars to the right mean spam, to the left not spam. */
function wordPanel([x, y, w, h], title, rows, weights, mark = {}) {
  const { C } = g, mid = x + 74 + (w - 84) * 0.55, u = ((w - 84) * 0.45) / 2.2, rh = (h - 62) / rows.length;
  box(x, y, w, h, C.sheet, C.line, 1, 6); wrap(title, w - 16, 13, 600).forEach((r, i) => text(r, x + 10, y + 18 + i * 15, 13, C.ink, { w: 600 })); line(mid, y + 38, mid, y + h - 24, C.line, 1);
  rows.forEach((id, i) => { const v = weights[id], cy = y + 40 + (i + 0.5) * rh, k = mark[id] || 0; if (k) box(x + 4, cy - rh / 2 + 1, w - 8, rh - 2, alpha(C.ochre, 0.22 * k), null, 0, 4); text(tr(...WORDS[id]), x + 10, cy + 4.5, 13, C.ink); box(v > 0 ? mid : mid + v * u, cy - 6, max(1, abs(v) * u), 12, v > 0 ? C.rust : C.teal, null, 0, 2); });
  text(tr('not spam', '정상'), mid - 5, y + h - 7, 12, C.teal, { al: 'right', w: 600 }); text(tr('spam', '스팸'), mid + 5, y + h - 7, 12, C.rust, { w: 600 });
}

/* ---------- traditional approach and ML approach: work goes round until the filter is good enough ---------- */
const loopAt = { // shared places, so that the two figures can be compared
  study: [[72, 150, 112, 54], [52, 150, 92, 50]], make: [[222, 150, 112, 54], [178, 150, 98, 50]], judge: [[398, 150, 176, 88], [322, 150, 142, 84]], launch: [[398, 36, 112, 44], [322, 36, 104, 42]], errors: [[222, 252, 112, 50], [178, 244, 98, 50]], data: [[222, 42, 112, 54], [178, 42, 98, 54]],
};
const loop = (make, col, extra = {}) => ({
  study: { at: loopAt.study, label: ['Study the problem', '문제 분석'] }, make: { at: loopAt.make, label: make, col }, judge: { at: loopAt.judge, label: ['Evaluate', '평가'], kind: 'diamond', col: 'teal' }, launch: { at: loopAt.launch, label: ['Launch', '출시'], col: 'moss' }, errors: { at: loopAt.errors, label: ['Analyze errors', '오류 분석'] }, ...extra,
});
const loopEdges = { 'study>make': {}, 'make>judge': {}, 'judge>launch': { label: ['good', '통과'] }, 'judge>errors': { via: 'vh', label: ['not yet', '미흡'], side: -1, move: [[0, 0], [0, 0]] }, 'errors>study': { via: 'hv' } };
const SPAM = [['Dear customer', '안녕하세요 고객님'], ['D3ar cust0mer', '안7녕7하7세요 고갱님'], ['★★★★★★★★', '★★★★★★★★'], ['[Web] Dear cu.st', '[웹발신] 고.객.님']];
const RULES = [['Dear customer', '안녕하세요'], ['D3ar', '안7녕7'], ['★★★', '★★★']];
const lapT = (i) => 0.5 + i * 3.9; // start of lap i, 0.7 s per edge
export const traditionalApproach = flow({
  size: [[720, 292], [400, 470]],
  dur: 16.5, still: 12.9,
  steps: [
    [0, 'A person studies the spam and writes a rule for it by hand.', '사람이 스팸을 살펴보고 규칙을 직접 작성합니다.'],
    [2.2, 'A slightly different spelling gets past the rule, so someone has to analyze it and write one more.', '표기를 조금만 바꿔도 규칙을 통과합니다. 사람이 다시 분석해서 규칙을 하나 더 써야 합니다.'],
    [11.4, 'After launch the next variant arrives, and the list of rules has to grow again.', '출시한 뒤에도 새로운 변형이 들어오고, 규칙 목록은 다시 늘어나야 합니다.'],
  ],
  nodes: loop(['Write rules', '규칙 작성'], 'rust'), edges: loopEdges,
  runs: [0, 1, 2].flatMap((i) => chain(lapT(i), 0.7, 0.25, i < 2 ? ['study>make', 'make>judge', 'judge>errors', 'errors>study'] : ['study>make', 'make>judge', 'judge>launch'])),
  over(t) {
    const { C, M } = g, [x, y, w] = M ? [10, 288, 380] : [506, 12, 206], rows = [0, 1, 2].filter((i) => t > lapT(i) + 0.8), rh = 25;
    box(x, y, w, M ? 178 : 268, C.sheet, C.line, 1, 6); text(tr('rules written by hand', '손으로 쓴 규칙'), x + 10, y + 20, 13, C.ink, { w: 600 });
    rows.forEach((i) => { const k = S(t, lapT(i) + 0.8, lapT(i) + 1.2); box(x + 8, y + 30 + i * rh, w - 16, rh - 4, alpha(C.rust, 0.14 * k), null, 0, 4); text(`${i + 1}.  ${tr('contains', '포함:')} "${tr(...RULES[i])}"`, x + 14, y + 45.5 + i * rh, 13, alpha(C.ink, k)); });
    // every message so far, checked against the rules that exist now
    const top = y + (M ? 118 : 128), n = t > 11.6 ? 4 : t > lapT(2) + 1.6 ? 3 : t > lapT(1) + 1.6 ? 3 : t > lapT(0) + 1.6 ? 2 : 1, half = (w - 16) / 2;
    line(x + 8, top - 6, x + w - 8, top - 6, C.line, 1); text(tr('messages', '들어온 문자'), x + 10, top + 12, 13, C.ink, { w: 600 });
    for (let i = 0; i < n; i++) { const s = tr(...SPAM[i]), hit = rows.some((r) => s.includes(tr(...RULES[r]))), a = i ? S(t, [0, lapT(0) + 1.6, lapT(1) + 1.6, 11.6][i], [1, lapT(0) + 2, lapT(1) + 2, 12][i]) : 1, X = M ? x + 10 + (i % 2) * half : x + 10, Y = M ? top + 32 + floor(i / 2) * 20 : top + 34 + i * 25; text(hit ? '✓' : '✗', X, Y, 13, alpha(hit ? C.moss : C.rust, a), { w: 700 }); text(s, X + 18, Y, 12.5, alpha(hit ? C.muted : C.ink, a)); }
  },
});
export const mlApproach = flow({
  size: [[720, 292], [400, 480]],
  dur: 13, still: 10.6,
  steps: [
    [0, 'Now data goes into training. The algorithm works out by itself how strongly each word points to spam.', '이번에는 데이터를 학습에 넣습니다. 각 단어가 스팸을 얼마나 뜻하는지는 알고리즘이 스스로 계산합니다.'],
    [3.4, 'With two mails it has never seen ★★★ and misses it. The fix is more data, not a new rule.', '메일 두 통으로는 ★★★을 본 적이 없어 놓칩니다. 규칙을 새로 쓰지 않고 데이터를 더 넣습니다.'],
    [8.6, 'After 12 labelled mails the weights separate spam from normal mail, and the filter can be launched.', 'Label이 붙은 메일 12통을 학습하면 가중치가 스팸과 정상 메일을 구분하고, 필터를 출시할 수 있습니다.'],
  ],
  nodes: loop(['Train ML algorithm', 'ML 알고리즘 학습'], 'moss', { data: { at: loopAt.data, label: ['Data', '데이터'], sub: ['labelled mails', 'label이 있는 메일'], kind: 'store', col: 'plum' } }), edges: { ...loopEdges, 'data>make': { dash: 1 } },
  runs: [...chain(0.4, 0.7, 0.2, ['study>make']), ['data>make', 1.2, 1.7, { col: 'plum' }], ['data>make', 1.5, 2, { col: 'plum' }], ...chain(2.5, 0.7, 0.25, ['make>judge', 'judge>errors', 'errors>study', 'study>make']), ...Array.from({ length: 10 }, (_, i) => ['data>make', 6 + i * 0.22, 6.5 + i * 0.22, { col: 'plum' }]), ...chain(8.9, 0.7, 0.25, ['make>judge', 'judge>launch'])],
  over(t) {
    const k = t < 6 ? clamp((t - 1.5) / 0.35, 0, 2) : 2 + clamp((t - 6.4) / 0.22, 0, 10), at = g.M ? [10, 292, 380, 180] : [506, 12, 206, 268];
    wordPanel(at, tr(`learned weight per word, ${floor(k)} mails`, `학습한 단어 가중치, 메일 ${floor(k)}통`), [0, 1, 2, 3, 4], weightsAt(k), { 2: pulse(t, 3.5, 6) });
  },
});

/* ---------- the same loop without a person in it ---------- */
export const adaptToChange = flow({
  size: [[720, 270], [400, 440]],
  dur: 14, still: 12.6,
  steps: [
    [0, 'After launch, new spam arrives with a spelling the model does not know yet. Its weight is zero.', '출시한 뒤 모델이 모르는 표기의 스팸이 들어옵니다. 처음에 이 단어의 가중치는 0입니다.'],
    [2.6, 'The new mails are added to the data, and the model is trained and evaluated again.', '새 메일을 데이터에 더하고, 모델을 다시 학습하고 평가합니다.'],
    [8.6, 'Each turn raises the weight of the new word. No one writes a rule, so the loop can be automated.', '한 바퀴 돌 때마다 새 단어의 가중치가 올라갑니다. 규칙을 쓰는 사람이 없으므로 이 과정은 자동화할 수 있습니다.'],
  ],
  nodes: {
    launch: { at: [[422, 48, 112, 48], [336, 44, 104, 46]], label: ['Launch', '출시'], col: 'moss' }, update: { at: [[230, 48, 112, 48], [196, 44, 100, 46]], label: ['Update data', '데이터 갱신'] }, data: { at: [[66, 132, 104, 62], [54, 128, 92, 60]], label: ['Data', '데이터'], kind: 'store', col: 'plum' },
    make: { at: [[230, 216, 112, 54], [196, 208, 100, 52]], label: ['Train ML algorithm', 'ML 알고리즘 학습'], col: 'moss' }, judge: { at: [[422, 216, 156, 88], [336, 208, 122, 84]], label: ['Evaluate', '평가'], kind: 'diamond', col: 'teal' },
  },
  edges: { 'launch>update': {}, 'update>make': {}, 'update>data': { dash: 1 }, 'data>make': { dash: 1 }, 'make>judge': {}, 'judge>launch': { label: ['good', '통과'] } },
  runs: [0, 1, 2].flatMap((i) => { const s = 0.4 + i * 4; return [['launch>update', s, s + 0.7, { text: WORDS[5] }], ['update>data', s + 0.9, s + 1.5, { col: 'plum' }], ['update>make', s + 1, s + 1.7], ['data>make', s + 1.6, s + 2.1, { col: 'plum' }], ['make>judge', s + 2.3, s + 2.9], ['judge>launch', s + 3.1, s + 3.8]]; }),
  over(t) {
    const { C, M } = g, [cx, cy] = M ? [268, 126] : [326, 130], k = 12 + [0, 1, 2].reduce((a, i) => a + 2 * clamp((t - (2.2 + i * 4)) / 0.9), 0); g.ctx.strokeStyle = C.line; g.ctx.lineWidth = 1.5; g.ctx.beginPath(); g.ctx.ellipse(cx, cy, M ? 54 : 74, M ? 24 : 26, 0, -t * 0.9, -t * 0.9 + 5.4); g.ctx.stroke();
    text(tr('can be automated', '자동화 가능'), cx, cy + 4.5, M ? 12 : 13, C.muted, { al: 'center' });
    wordPanel(M ? [10, 262, 380, 170] : [526, 10, 186, 250], tr(`learned weights, ${floor(k)} mails`, `단어 가중치, 메일 ${floor(k)}통`), [0, 2, 3, 4, 5], weightsAt(k), { 5: 1 });
  },
});

/* ---------- people learn from the trained model ---------- */
export const humansLearn = flow({
  size: [[720, 290], [400, 480]],
  dur: 13, still: 9,
  steps: [
    [0, 'The model is trained on a lot of data.', '많은 데이터로 모델을 학습합니다.'],
    [4.4, 'Then we look inside. The words with the largest weights show which patterns the spam uses, some of them new to us.', '그다음 모델 안을 들여다봅니다. 가중치가 큰 단어를 보면 스팸이 쓰는 패턴이 드러나고, 몰랐던 패턴도 찾을 수 있습니다.'],
    [8.4, 'This helps people understand the problem better, and they can start the next round from there.', '사람이 문제를 더 잘 이해하게 되고, 필요하면 거기서 다시 시작합니다.'],
  ],
  nodes: {
    study: { at: [[72, 44, 112, 54], [54, 42, 94, 50]], label: ['Study the problem', '문제 분석'] }, make: { at: [[236, 44, 112, 54], [190, 42, 98, 50]], label: ['Train ML algorithm', 'ML 알고리즘 학습'], col: 'moss' }, solution: { at: [[412, 44, 112, 54], [334, 42, 104, 50]], label: ['Solution', '학습된 모델'], col: 'moss' },
    data: { at: [[236, 142, 122, 62], [190, 136, 104, 62]], label: ['Lots of data', '많은 데이터'], kind: 'store', col: 'plum' }, inspect: { at: [[412, 142, 112, 54], [334, 136, 104, 50]], label: ['Inspect the solution', '모델 살펴보기'], col: 'ochre' }, better: { at: [[288, 244, 190, 50], [226, 232, 176, 48]], label: ['Understand the problem better', '문제를 더 잘 이해'], kind: 'pill', col: 'ochre' },
  },
  edges: { 'study>make': {}, 'data>make': { dash: 1 }, 'make>solution': {}, 'solution>inspect': {}, 'inspect>better': { via: 'vh' }, 'better>study': { via: 'hv', dash: 1, label: ['iterate if needed', '필요하면 반복'], move: [[0, 40], [0, 42]] } },
  runs: [['study>make', 0.3, 1], ...Array.from({ length: 18 }, (_, i) => ['data>make', 1 + i * 0.14, 1.5 + i * 0.14, { col: 'plum' }]), ...chain(4, 0.7, 0.4, ['make>solution', 'solution>inspect']), ['inspect>better', 8, 8.9, { col: 'ochre' }], ['better>study', 9.8, 11.2, { col: 'ochre' }]],
  over(t) { const k = clamp((t - 1.4) / 0.14, 0, 18), w = weightsAt(k), order = [0, 1, 2, 3, 4, 5].sort((a, b) => learned[18][b] - learned[18][a]), m = Object.fromEntries(order.slice(0, 3).map((id, i) => [id, S(t, 5.8 + i * 0.5, 6.2 + i * 0.5)])); wordPanel(g.M ? [10, 278, 380, 194] : [508, 12, 204, 268], tr(`learned weights, ${floor(k)} mails`, `단어 가중치, 메일 ${floor(k)}통`), order, w, m); },
});

/* ---------- a labelled training set ---------- */
function mail(x, y, m, o = {}) { // an envelope, its words, and the label on a tag
  const { C, ctx } = g, w = 34, h = 23, a = o.a ?? 1, spam = m[0], col = spam === null ? C.faint : spam ? C.rust : C.teal; ctx.globalAlpha = a;
  box(x, y, w, h, C.sheet, C.ink, 1.25, 2); ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.lineTo(x + w / 2, y + 13); ctx.lineTo(x + w, y + 1); ctx.strokeStyle = C.ink; ctx.stroke();
  const label = spam === null ? '?' : spam ? tr('spam', '스팸') : tr('not spam', '정상'), size = o.size || 13; if (!o.bare) { ctx.font = `600 ${size - 1}px 'Inter Variable', 'Pretendard Variable'`; const tw = ctx.measureText(label).width + 12; box(x + w + 7, y - 6, tw, 18, alpha(col, 0.18), col, 1.25, 9); text(label, x + w + 7 + tw / 2, y + 7.5, size - 1, C.ink, { al: 'center', w: 600 }); text(m[1].map((i) => tr(...WORDS[i])).join(', '), x + w + 8, y + 26, size, C.muted); }
  ctx.globalAlpha = 1;
}
export const labelledTrainingSet = {
  size: [[720, 330], [400, 456]],
  dur: 14, still: 10.2,
  steps: [
    [0, 'Every mail in the training set comes with its answer, the label: spam or not spam.', 'Training set의 메일에는 정답인 label이 함께 있습니다. 스팸이거나 정상입니다.'],
    [1.2, 'The algorithm goes through them and learns which words belong to which label.', '알고리즘은 메일을 하나씩 보면서 어떤 단어가 어떤 label에 속하는지 학습합니다.'],
    [7.2, 'A new mail has no label. The model adds up the learned weights of its words and predicts one.', '새 메일에는 label이 없습니다. 모델은 단어들의 학습된 가중치를 더해서 label을 예측합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, box1 = M ? [10, 8, 380, 178] : [10, 10, 264, 310], panel = M ? [10, 200, 380, 170] : [290, 52, 186, 230], k = clamp((t - 1.6) / 0.85, 0, 6), at = (i) => (M ? [22 + (i % 2) * 186, 42 + floor(i / 2) * 47] : [26 + (i % 2 ? 100 : 0), 50 + i * 45]);
    box(...box1, alpha(C.plum, 0.07), alpha(C.plum, 0.6), 1.25, 8); text('Training set', box1[0] + 12, box1[1] + 20, 13.5, C.ink, { w: 600 });
    const weights = weightsAt(k), q = t < 10.6 ? 0 : 1, news = [[null, [0, 1]], [null, [3, 4]]][q], s = q ? 10.8 : 7.6, sum = news[1].reduce((a, i) => a + learned[6][i], 0), hot = S(t, s + 0.7, s + 1.1) * (t < 7.2 ? 0 : 1);
    wordPanel(panel, tr('model: weight of each word', '모델: 단어별 가중치'), [0, 1, 2, 3, 4], weights, Object.fromEntries(news[1].map((i) => [i, hot])));
    for (let i = 0; i < 6; i++) { const [x, y] = at(i), f = S(t, 1.2 + i * 0.85, 1.9 + i * 0.85); mail(x, y, MAILS[i], { a: f > 0 && f < 1 ? 0.55 : 1 }); if (f > 0 && f < 1) mail(lerp(x, panel[0] + panel[2] / 2 - 17, f), lerp(y, panel[1] + (M ? 10 : 60), f), MAILS[i], { bare: 1 }); }
    if (t > 7.2) {
      const X = M ? 22 : 512, Y = M ? 408 : 98, a = S(t, s - 0.4, s), done = S(t, s + 1.3, s + 1.7), v = sum * S(t, s + 0.8, s + 1.5);
      text(tr('new mail', '새 메일'), X, Y - 16, 13.5, alpha(C.ink, a), { w: 600 }); mail(X, Y, done > 0.5 ? [+(sum > 0), news[1]] : news, { a });
      M ? arrow(X + 17, Y - 34 + 0, X + 17, 374, alpha(C.ink, 0.5 * a), 1.5) : arrow(X - 6, Y + 12, panel[0] + panel[2] + 5, Y + 12, alpha(C.ink, 0.5 * a), 1.5);
      const parts = news[1].map((i) => `${learned[6][i] < 0 ? '−' : ''}${abs(learned[6][i]).toFixed(1)}`), tx = M ? 200 : X, ty = M ? Y - 4 : Y + 66; text(`${parts[0]} + ${learned[6][news[1][1]] < 0 ? `(${parts[1]})` : parts[1]} = ${v < 0 ? '−' : ''}${abs(v).toFixed(1)}`, tx, ty, 16, alpha(C.ink, hot), { w: 600 });
      text(sum > 0 ? tr('above 0: spam', '0보다 크므로 스팸') : tr('below 0: not spam', '0보다 작으므로 정상'), tx, ty + 24, 14, alpha(sum > 0 ? C.rust : C.teal, done), { w: 600 });
    }
  },
};

/* ---------- semi-supervised learning: a few labels spread through the unlabelled points ---------- */
const tri = (x, y, r, fill, stroke, lw = 1.25) => { const { ctx } = g; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r * 0.8); ctx.lineTo(x - r, y + r * 0.8); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };
const mark = (cls, x, y, r, fill, stroke, lw) => (cls ? box(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76, fill, stroke, lw) : tri(x, y, r * 1.08, fill, stroke, lw));
const cross = (x, y, r, col, w = 4) => { line(x - r, y - r, x + r, y + r, col, w); line(x - r, y + r, x + r, y - r, col, w); };
function axes(l, top, w, h) { const { C } = g; arrow(l, top + h, l + w, top + h, C.muted, 1.25); arrow(l, top + h, l, top, C.muted, 1.25); text(tr('feature 1', 'feature 1'), l + w, top + h + 17, 13, C.muted, { al: 'right' }); text(tr('feature 2', 'feature 2'), l + 8, top + 8, 13, C.muted); }
const semi = (() => { // three triangles and four squares have labels; X is the point we ask about
  const pts = [[61, 183, 0], [148, 168, 0], [41, 132, 0], [337, 165, 1], [116, 30, 1], [194, 38, 1], [379, 26, 1]].map(([x, y, c]) => ({ x, y, c, at: 0 })), n0 = pts.length, X = { x: 130, y: 80 };
  const inside = (x, y) => (x < 265 && y > 78 + max(0, x - 150) * 0.45 && y < 192) || (x > 262 && y > 66 + (412 - x) * 0.5 - 45 && y < 100 + (x - 262) * 0.75) || y < 34; pts.push(X);
  for (let i = 0; i < 4000 && pts.length < 150; i++) { const x = 14 + hash(i * 2 + 1) * 398, y = 8 + hash(i * 2 + 2) * 184; if (inside(x, y) && pts.every((p) => hypot(p.x - x, p.y - y) > 15)) pts.push({ x, y }); }
  let near = pts[0]; for (const p of pts.slice(0, n0)) if (hypot(p.x - X.x, p.y - X.y) < hypot(near.x - X.x, near.y - X.y)) near = p;
  // again and again, the unlabelled point closest to any labelled one takes over its label
  for (let step = 1; ; step++) { let best = null; for (const p of pts) if (p.at === undefined) for (const q of pts) if (q.at !== undefined) { const d = hypot(p.x - q.x, p.y - q.y); if (!best || d < best.d) best = { d, p, q }; } if (!best) return { pts, X, near, steps: step - 1 }; Object.assign(best.p, { c: best.q.c, at: step, from: best.q }); }
})();
export const semiSupervised = {
  size: [[720, 360], [400, 250]],
  dur: 14, still: 6.5,
  steps: [
    [0, 'Only seven points have a label. The gray points have none, because labelling everything is expensive. Which class is ×?', 'Label이 있는 점은 7개뿐입니다. 전부 라벨링하려면 비용이 많이 들어서 회색 점에는 label이 없습니다. ×는 어느 쪽일까요?'],
    [2, 'The nearest labelled point is a square. With the labels alone, × would be a square too.', '가장 가까운 label이 있는 점은 사각형입니다. Label만 보면 ×도 사각형이 됩니다.'],
    [4.6, 'Now each unlabelled point takes the label of its closest labelled neighbour, one after another.', '이제 label이 없는 점이 가장 가까운 이웃의 label을 차례로 이어받습니다.'],
    [11.6, 'The unlabelled points show that × belongs to the group at the top left: a triangle.', 'Label이 없는 점들 덕분에 ×가 왼쪽 위 무리에 속한다는 것이 드러납니다. 삼각형입니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, k = M ? 0.86 : 1.56, l = M ? 14 : 34, b = H - 24, X = (p) => l + p.x * k, Y = (p) => b - p.y * k, col = [C.moss, C.ochre], r = M ? 5 : 7, done = clamp((t - 4.8) / 6.6) * semi.steps, q = semi.X, naive = S(t, 2.1, 2.8) * (1 - S(t, 4.4, 4.9));
    axes(l, M ? 12 : 14, W - l - 12, b - (M ? 12 : 14));
    for (const p of semi.pts) if (p.from && p.at <= done) line(X(p.from), Y(p.from), X(p), Y(p), alpha(col[p.c], 0.55), 1.25);
    for (const p of semi.pts) { if (p === q) continue; if (p.at === 0) mark(p.c, X(p), Y(p), r + (M ? 1.5 : 2.5), col[p.c], C.ink, 1.5); else if (p.at <= done) mark(p.c, X(p), Y(p), r * 0.8, alpha(col[p.c], 0.75)); else disc(X(p), Y(p), r * 0.55, C.faint); }
    if (naive > 0) line(X(q), Y(q), lerp(X(q), X(semi.near), S(t, 2.1, 2.8)), lerp(Y(q), Y(semi.near), S(t, 2.1, 2.8)), alpha(C.rust, naive), 2, [5, 4]);
    const known = q.at <= done; if (known) { disc(X(q), Y(q), r * 2.1, C.bg); mark(q.c, X(q), Y(q), r * 2, alpha(col[q.c], 0.4), C.ink, 1.5); } cross(X(q), Y(q), r * 0.8, C.ink, M ? 2.5 : 3.5);
    const s = known ? (q.c ? tr('square', '사각형') : tr('triangle', '삼각형')) : naive > 0.5 ? tr('square?', '사각형?') : tr('class?', '어느 쪽?'); g.ctx.font = "600 14px 'Inter Variable', 'Pretendard Variable'"; const w = g.ctx.measureText(s).width; box(X(q) + r * 2.2 + 3, Y(q) - 10, w + 10, 20, alpha(C.bg, 0.9), null, 0, 4); text(s, X(q) + r * 2.2 + 8, Y(q) + 5, 14, C.rust, { w: 600 });
  },
};

/* ---------- reinforcement learning: Q-learning in a corridor with fire at one end and water at the other ---------- */
const walk = (() => { // states 0 (fire) … 4 (water); the agent starts in the middle
  const Q = Array.from({ length: 5 }, () => [0, 0]), out = []; let n = 0;
  for (let ep = 1; ep <= 5; ep++) for (let s = 2, i = 0; s > 0 && s < 4 && i < 12; i++) {
    const tie = Q[s][0] === Q[s][1], a = tie ? +(ep > 1 && hash(n * 3 + 0.5) > 0.4) : +(Q[s][1] > Q[s][0]), to = s + (a ? 1 : -1), r = to === 0 ? -50 : to === 4 ? 50 : 0, before = Q.map((q) => [...q]);
    Q[s][a] += 0.5 * (r + 0.9 * (r ? 0 : max(...Q[to])) - Q[s][a]); out.push({ ep, s, a, to, r, before, after: Q.map((q) => [...q]) }); s = to; n++;
  }
  let at = 0; for (const e of out) { e.t = at; e.d = e.ep === 1 ? 2.5 : e.ep === 2 ? 1 : 0.62; at += e.d; if (e.r) at += 0.35; } return Object.assign(out, { end: at });
})();
const DOES = [['Observe', '관찰'], ['Select action using policy', 'Policy로 행동 선택'], ['Action', '행동'], ['Get reward or penalty', 'Reward 또는 penalty'], ['Update policy (learning step)', 'Policy 갱신 (학습)'], ['Iterate until an optimal policy is found', '최적의 policy를 찾을 때까지 반복']];
export const reinforcementLearning = {
  size: [[720, 240], [400, 372]],
  dur: round((walk.end + 1.5) * 10) / 10, still: 4.9,
  steps: [
    [0, 'The agent stands between fire and water and knows nothing. It observes, picks a direction and moves.', 'Agent는 불과 물 사이에 있고 아무것도 모릅니다. 관찰하고, 방향을 골라 움직입니다.'],
    [2.5, 'The fire gives a penalty of −50. The policy value of the step that led there drops.', '불에 닿으면 −50의 penalty를 받습니다. 거기로 이끈 행동의 값이 내려갑니다.'],
    [5.4, 'In the next rounds it avoids the fire, finds the water and gets +50.', '다음부터는 불을 피하고, 물을 찾아 +50을 받습니다.'],
    [walk.end - 1.4, 'The value spreads back to the earlier steps, until every arrow points to the water.', '값이 앞선 행동까지 퍼지고, 결국 모든 화살표가 물을 향합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, e = walk.findLast((v) => t >= v.t), i = walk.indexOf(e), f = clamp((t - e.t) / e.d), over = i === walk.length - 1 && t > e.t + e.d + 0.3, cw = M ? 75 : 88, l = M ? 12 : 16, y = 74, h = M ? 96 : 104, cx = (s) => l + (s + 0.5) * cw, Q = f > 0.78 ? e.after : e.before, phase = over ? 5 : f < 0.16 ? 0 : f < 0.34 ? 1 : f < 0.56 ? 2 : f < 0.78 ? 3 : 4;
    { const w = text('environment', l + 2, 22, 13, C.muted); text(tr(`round ${e.ep}`, `${e.ep}번째 시도`), l + w + 14, 22, 14, C.ink, { w: 600 }); }
    for (let s = 0; s < 5; s++) box(l + s * cw + 2, y - 32, cw - 4, h + 32, s === 0 ? alpha(C.rust, 0.16) : s === 4 ? alpha(C.teal, 0.18) : C.sheet, s === 0 ? C.rust : s === 4 ? C.teal : C.line, 1.25, 6);
    // fire: three flickering tongues; water: a surface that moves
    const { ctx } = g; for (const [dx, hh, p] of [[-11, 24, 0], [11, 26, 2], [0, 36, 4]]) { const z = hh + 3 * sin(t * 6 + p); ctx.fillStyle = p === 4 ? C.rust : alpha(C.rust, 0.55); ctx.beginPath(); ctx.moveTo(cx(0) + dx - 9, y + 26); ctx.quadraticCurveTo(cx(0) + dx - 11, y + 26 - z * 0.5, cx(0) + dx, y + 26 - z); ctx.quadraticCurveTo(cx(0) + dx + 11, y + 26 - z * 0.5, cx(0) + dx + 9, y + 26); ctx.fill(); }
    ctx.fillStyle = C.teal; ctx.beginPath(); ctx.moveTo(cx(4) - 24, y + 26); for (let q = -24; q <= 24; q += 4) ctx.lineTo(cx(4) + q, y + 4 + 2.5 * sin(q * 0.25 + t * 3)); ctx.lineTo(cx(4) + 24, y + 26); ctx.fill();
    text(tr('fire', '불'), cx(0), y + 50, 13.5, C.ink, { al: 'center', w: 600 }); text('−50', cx(0), y + 70, 14, C.rust, { al: 'center', w: 600 }); text(tr('water', '물'), cx(4), y + 50, 13.5, C.ink, { al: 'center', w: 600 }); text('+50', cx(4), y + 70, 14, C.teal, { al: 'center', w: 600 });
    for (let s = 1; s < 4; s++) for (const a of [0, 1]) { // the policy: value of going left and going right
      const v = Q[s][a], hot = phase === 4 && e.s === s && e.a === a, yy = y + 46 + a * 28, best = Q[s][a] > Q[s][1 - a], u = S(abs(v), 0, 40), col = v > 0 ? C.teal : v < 0 ? C.rust : C.faint;
      if (hot) box(l + s * cw + 6, yy - 12, cw - 12, 24, alpha(C.ochre, 0.4), null, 0, 5); a ? arrow(cx(s) - 32, yy, cx(s) - 12, yy, best ? C.ink : col, best ? 2.75 : 1.5) : arrow(cx(s) - 12, yy, cx(s) - 32, yy, best ? C.ink : col, best ? 2.75 : 1.5); text(`${v < 0 ? '−' : ''}${abs(v).toFixed(v ? 1 : 0)}`, cx(s) + (M ? 30 : 34), yy + 4.5, 13, v ? col : C.muted, { al: 'right', w: best ? 700 : 400 }); }
    const move = S(f, 0.34, 0.54), ax = over ? cx(e.to) : lerp(cx(e.s), cx(e.to), move), hit = e.r && f > 0.52, ay = y - 2; if (phase === 0 && !over) for (const s of [-1, 1]) line(ax + s * 15, ay, ax + s * (15 + 44 * S(f, 0, 0.14)), ay, C.ink, 1.25, [4, 4]);
    disc(ax, ay, 13, C.plum); disc(ax - 4.5 + 2 * (e.a ? 1 : -1), ay - 2, 2, C.bg); disc(ax + 4.5 + 2 * (e.a ? 1 : -1), ay - 2, 2, C.bg); if (phase === 1 && !over) text('?', ax + 18, ay - 8, 16, C.ink, { w: 700 });
    if (hit) text(e.r < 0 ? '−50' : '+50', ax, ay - 15 - 2 * S(f, 0.52, 0.75), 17, e.r < 0 ? C.rust : C.teal, { al: 'center', w: 700 });
    DOES.forEach((s, j) => { const x = M ? 14 : 476, yy = (M ? 204 : 34) + j * (M ? 28 : 34), on = j === phase; if (on) box(x - 4, yy - 13, W - x - 6, 26, alpha(C.ochre, 0.28), null, 0, 5); disc(x + 10, yy, 10, on ? C.ink : alpha(C.ink, 0.55)); text(`${j + 1}`, x + 10, yy + 4.5, 12.5, C.bg, { al: 'center', w: 700 }); wrap(tr(...s), W - x - 36, 13).slice(0, 2).forEach((r, q, all) => text(r, x + 28, yy + 4.5 + (q - (all.length - 1) / 2) * 13, 13, on ? C.ink : C.muted, { w: on ? 600 : 400 })); });
  },
};

/* ---------- online learning: the launched model keeps learning from mini-batches ---------- */
const drift = (() => { // the relation in the data changes slowly; every batch of 6 points makes a few small gradient steps
  let w = 0.75, b = 0.1; const batches = [], fits = [[w, b]];
  for (let i = 0; i < 9; i++) { const slope = 0.75 - 1.05 * S(i, 0.5, 6), bias = 0.1 + 0.72 * S(i, 0.5, 6), pts = Array.from({ length: 6 }, (_, j) => { const x = 0.06 + ((j + hash(i * 7 + j)) / 6) * 0.9; return [x, slope * x + bias + (hash(i * 31 + j * 5 + 3) - 0.5) * 0.14]; }); batches.push(pts); for (let s = 0; s < 12; s++) { let gw = 0, gb = 0; for (const [x, y] of pts) { const e = w * x + b - y; gw += (2 * e * x) / 6; gb += (2 * e) / 6; } w -= 0.28 * gw; b -= 0.28 * gb; } fits.push([w, b]); }
  return { batches, fits };
})();
const batchT = (i) => 3.6 + i * 1.05; // when batch i reaches the model
export const onlineLearning = flow({
  size: [[720, 300], [400, 500]],
  dur: 15, still: 9.5,
  steps: [
    [0, 'The model is trained and evaluated first, as usual, and then launched.', '먼저 평소처럼 모델을 학습하고 평가한 뒤 출시합니다.'],
    [3.2, 'After launch, new data keeps arriving in small batches. Each one moves the line a little.', '출시한 뒤에도 새 데이터가 mini-batch로 계속 들어오고, 그때마다 직선이 조금씩 움직입니다.'],
    [7.8, 'So the model follows data that changes. How far it moves per batch is set by the learning rate, and a bad batch pulls it away just as easily.', '그래서 모델은 변하는 데이터를 따라갑니다. 한 번에 움직이는 정도는 learning rate가 정하며, 나쁜 batch가 들어와도 그만큼 끌려갑니다.'],
  ],
  nodes: {
    data: { at: [[70, 150, 100, 60], [54, 152, 88, 58]], label: ['Data', '데이터'], kind: 'store', col: 'plum' }, make: { at: [[70, 248, 112, 54], [54, 244, 96, 50]], label: ['Train ML algorithm', 'ML 알고리즘 학습'], col: 'moss' }, judge: { at: [[250, 248, 160, 84], [210, 244, 138, 82]], label: ['Evaluate', '평가'], kind: 'diamond', col: 'teal' }, launch: { at: [[250, 148, 112, 46], [210, 146, 104, 44]], label: ['Launch', '출시'], col: 'moss' },
    run: { at: [[250, 46, 112, 54], [210, 44, 104, 52]], label: ['Run and learn', '실행하며 학습'], col: 'rust' }, fresh: { at: [[408, 46, 104, 54], [338, 44, 104, 52]], label: ['New data', '새 데이터'], sub: ['on the fly', '계속 들어옴'], col: 'plum' },
  },
  edges: { 'data>make': { dash: 1 }, 'make>judge': {}, 'judge>launch': { label: ['good', '통과'] }, 'launch>run': {}, 'fresh>run': { dash: 1 } },
  runs: [['data>make', 0.3, 0.9, { col: 'plum' }], ...chain(1.1, 0.45, 0.15, ['make>judge', 'judge>launch', 'launch>run']), ...drift.batches.map((_, i) => ['fresh>run', batchT(i) - 0.55, batchT(i), { col: 'plum' }])],
  over(t) {
    const { C, M } = g, [x, y, w, h] = M ? [10, 296, 380, 196] : [482, 12, 228, 276], n = clamp(floor((t - batchT(0)) / 1.05), -1, 8), now = n < 0 ? drift.fits[0] : drift.fits[n].map((v, q) => lerp(v, drift.fits[n + 1][q], S(t, batchT(n) + 0.1, batchT(n) + 0.7))), l = x + 12, b = y + h - 12, X = (v) => l + v * (w - 24), Y = (v) => b - v * (h - 52);
    box(x, y, w, h, C.sheet, C.line, 1, 6); text(tr('the running model', '실행 중인 모델'), x + 12, y + 20, 13, C.ink, { w: 600 }); text(tr(`batch ${n + 1}`, `batch ${n + 1}`), x + w - 12, y + 20, 13, C.muted, { al: 'right' }); arrow(l, b, x + w - 10, b, C.faint, 1); arrow(l, b, l, y + 32, C.faint, 1);
    for (let i = max(0, n - 3); i <= n; i++) for (const [px, py] of drift.batches[i]) disc(X(px), Y(py), i === n ? 4.5 : 3.5, alpha(C.plum, i === n ? 1 : 0.45 - (n - i) * 0.11));
    if (n > 0) line(X(0), Y(drift.fits[0][1]), X(1), Y(drift.fits[0][0] + drift.fits[0][1]), C.faint, 1.25, [4, 4]); if (t > 2.6) line(X(0), Y(now[1]), X(1), Y(now[0] + now[1]), C.rust, 2.5);
  },
});

/* ---------- instance-based: compare with the stored examples ---------- */
const STORED = [...[[61, 182], [108, 162], [164, 170], [203, 190], [41, 130], [86, 107], [128, 130], [228, 144], [266, 125], [267, 81], [41, 81]].map((p) => [...p, 0]), ...[[312, 191], [351, 164], [275, 157], [304, 127], [376, 121], [401, 96], [343, 82], [376, 65], [191, 108], [257, 47], [286, 54], [337, 30], [379, 26], [90, 48], [95, 15], [176, 25]].map((p) => [...p, 1])];
const ASK = [[125, 77], [222, 112], [318, 60]];
const nearest = (p) => STORED.map((s) => ({ s, d: hypot(s[0] - p[0], s[1] - p[1]) })).sort((a, b) => a.d - b.d).slice(0, 3);
export const instanceBased = {
  size: [[720, 350], [400, 268]],
  dur: 14.4, still: 3.4,
  steps: [
    [0, 'The model is simply the stored examples. A new instance × is compared with them by distance.', '모델은 저장해 둔 예시 그 자체입니다. 새 instance ×가 들어오면 거리로 비교합니다.'],
    [1.6, 'The circle grows until it holds the three nearest examples, and their majority decides the class.', '원을 넓혀서 가장 가까운 예시 3개를 찾고, 다수결로 class를 정합니다.'],
    [4.8, 'Every new instance needs a new search. Move the pointer over the figure to ask about any place.', '새 instance마다 다시 찾아야 합니다. 그림 위에서 포인터를 움직이면 원하는 위치를 물어볼 수 있습니다.'],
  ],
  draw(t) {
    const { C, W, H, M, mouse } = g, k = M ? 0.86 : 1.44, l = M ? 14 : 30, b = H - 24, X = (v) => l + v * k, Y = (v) => b - v * k, col = [C.moss, C.ochre], r = M ? 6.5 : 9, i = min(2, floor(t / 4.8)), u = t - i * 4.8, free = mouse && mouse[0] > l && mouse[1] < b;
    const q = free ? [(mouse[0] - l) / k, (b - mouse[1]) / k] : ASK[i].map((v, j) => lerp(ASK[max(0, i - 1)][j], v, S(u, 0, 0.7))), top = nearest(q), R = free ? top[2].d : top[2].d * S(u, 1.5, 3), found = top.filter((n) => n.d <= R + 0.01), votes = found.reduce((a, n) => a + n.s[2], 0), done = free || u > 3.1;
    axes(l, M ? 34 : 40, W - l - 12, b - (M ? 34 : 40)); if (R > 0) { g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(l, 0, W - l, b); g.ctx.clip(); disc(X(q[0]), Y(q[1]), R * k, alpha(C.rust, 0.09)); g.ctx.beginPath(); g.ctx.arc(X(q[0]), Y(q[1]), R * k, 0, PI * 2); g.ctx.strokeStyle = alpha(C.rust, 0.8); g.ctx.lineWidth = 1.5; g.ctx.stroke(); g.ctx.restore(); }
    for (const s of STORED) { const on = found.some((n) => n.s === s); if (on) line(X(q[0]), Y(q[1]), X(s[0]), Y(s[1]), C.ink, 1.5); mark(s[2], X(s[0]), Y(s[1]), on ? r * 1.15 : r, on ? col[s[2]] : alpha(col[s[2]], 0.25), on ? C.ink : alpha(C.ink, 0.45), on ? 1.75 : 1); }
    cross(X(q[0]), Y(q[1]), M ? 5 : 7, C.ink, M ? 3 : 4);
    // the vote
    const n = [found.length - votes, votes], y = 16, x0 = W - (M ? 292 : 330); text('k = 3', x0, y + 5, 14, C.muted); mark(0, x0 + 62, y, 8, col[0], C.ink); text(`${n[0]}`, x0 + 77, y + 5, 16, C.ink, { w: 600 }); mark(1, x0 + 112, y, 8, col[1], C.ink); text(`${n[1]}`, x0 + 127, y + 5, 16, C.ink, { w: 600 }); if (done) { arrow(x0 + 148, y, x0 + 172, y, C.muted, 1.5); text(n[1] > n[0] ? tr('× is a square', '×는 사각형') : tr('× is a triangle', '×는 삼각형'), x0 + 182, y + 5, 14.5, C.ink, { w: 600 }); }
  },
};

/* ---------- model-based: fit a boundary, then only the boundary is needed ---------- */
const FITTED = (() => { // logistic regression on x, y and their squares and product; px of the original picture
  const pts = [...[[62, 182], [107, 163], [165, 172], [203, 190], [130, 143], [228, 145], [251, 140], [267, 124], [41, 130], [123, 120], [87, 107], [41, 80], [128, 75], [204, 70], [291, 90]].map((p) => [...p, 0]), ...[[312, 191], [352, 164], [275, 158], [304, 127], [376, 120], [401, 95], [343, 81], [376, 65], [74, 43], [171, 35], [117, 17], [257, 47], [286, 53], [337, 28], [379, 25]].map((p) => [...p, 1])];
  const phi = (x, y) => { const a = x / 220 - 1, b = y / 100 - 1; return [1, a, b, a * a, a * b, b * b, a * a * a, a * a * b, a * b * b, b * b * b]; }, F = pts.map(([x, y]) => phi(x, y)), w = [0, -0.2, 1.2, 0, 0, 0, 0, 0, 0, 0], shots = [[...w]]; let it = 0;
  for (const until of [4, 10, 22, 45, 90, 180, 360, 700, 1400, 3000, 6000, 12000]) { for (; it < until; it++) { const grad = w.map(() => 0); F.forEach((f, i) => { const e = 1 / (1 + Math.exp(-f.reduce((a, v, j) => a + v * w[j], 0))) - pts[i][2]; f.forEach((v, j) => { grad[j] += (e * v) / pts.length; }); }); grad.forEach((v, j) => { w[j] -= 1.2 * (v + 0.0004 * w[j] * (j > 0)); }); } shots.push([...w]); }
  return { pts, phi, shots, iters: [0, 4, 10, 22, 45, 90, 180, 360, 700, 1400, 3000, 6000, 12000] };
})();
const GX = 46, GY = 21; // cells of the grid the boundary is traced on, 10 units each
const basis = Array.from({ length: GY + 1 }, (_, j) => Array.from({ length: GX + 1 }, (_, i) => FITTED.phi(i * 10, j * 10)));
export const modelBased = {
  size: [[720, 350], [400, 268]],
  dur: 13, still: 10.6,
  steps: [
    [0, 'The model is a curve with a few parameters. At first it splits the plane badly.', '모델은 파라미터 몇 개로 정해지는 곡선입니다. 처음에는 두 class를 잘 나누지 못합니다.'],
    [1.2, 'Training changes the parameters step by step, until the curve separates triangles from squares.', '학습이 파라미터를 조금씩 바꾸면서 곡선이 삼각형과 사각형을 나누게 됩니다.'],
    [8.6, 'The examples are no longer needed. The side of the curve on which × falls gives its class.', '이제 예시는 없어도 됩니다. ×가 곡선의 어느 쪽에 있는지만 보면 class가 정해집니다.'],
  ],
  draw(t) {
    const { C, W, H, M, ctx } = { ...g }, k = M ? 0.8 : 1.5, l = M ? 14 : 30, b = H - 24, X = (v) => l + v * k, Y = (v) => b - v * k, col = [C.moss, C.ochre], r = M ? 6.5 : 9, p = clamp((t - 1.2) / 6.6) * (FITTED.shots.length - 1), i = min(FITTED.shots.length - 2, floor(p)), w = FITTED.shots[i].map((v, j) => lerp(v, FITTED.shots[i + 1][j], p - i));
    const val = basis.map((row) => row.map((f) => f.reduce((a, v, j) => a + v * w[j], 0))); ctx.save(); ctx.beginPath(); ctx.rect(l, b - 200 * k, 455 * k, 200 * k); ctx.clip();
    const segs = [], area = [new Path2D(), new Path2D()]; for (let j = 0; j < GY; j++) for (let x = 0; x < GX; x++) { // marching squares: the boundary, and the area on each side
      const c = [[x, j], [x + 1, j], [x + 1, j + 1], [x, j + 1]].map(([a, d]) => [X(a * 10), Y(d * 10), val[d][a]]), cut = [], poly = [[], []];
      for (let q = 0; q < 4; q++) { const u = c[q], v = c[(q + 1) % 4]; poly[+(u[2] > 0)].push(u); if (u[2] > 0 !== v[2] > 0) { const f = u[2] / (u[2] - v[2]), at = [lerp(u[0], v[0], f), lerp(u[1], v[1], f)]; cut.push(at); poly[0].push(at); poly[1].push(at); } }
      if (cut.length > 1) segs.push(cut); poly.forEach((q, side) => { q.forEach((v, n) => (n ? area[side].lineTo(v[0], v[1]) : area[side].moveTo(v[0], v[1]))); if (q.length) area[side].closePath(); });
    }
    area.forEach((a, side) => { ctx.fillStyle = alpha(col[side], 0.12); ctx.fill(a); });
    for (const [a, d] of segs) line(...a, ...d, C.rust, 2.5); ctx.restore(); axes(l, M ? 34 : 40, W - l - 12, b - (M ? 34 : 40));
    const gone = 1 - 0.82 * S(t, 8.6, 9.4), wrong = FITTED.pts.filter(([x, y, c]) => +(FITTED.phi(x, y).reduce((a, v, j) => a + v * w[j], 0) > 0) !== c); for (const s of FITTED.pts) mark(s[2], X(s[0]), Y(s[1]), r, alpha(col[s[2]], gone), alpha(C.ink, gone), wrong.includes(s) ? 2.75 : 1);
    text(tr(`step ${floor(lerp(FITTED.iters[i], FITTED.iters[i + 1], p - i)).toLocaleString('en')}`, `학습 ${floor(lerp(FITTED.iters[i], FITTED.iters[i + 1], p - i)).toLocaleString('en')}번째 step`), l + (M ? 92 : 104), 21, 14, C.muted); text(tr(`${wrong.length} on the wrong side`, `잘못 나뉜 점 ${wrong.length}개`), W - 12, 21, 14, C.ink, { al: 'right', w: 600 });
    const q = [270, 74], a = S(t, 9.2, 9.8), cls = +(FITTED.phi(...q).reduce((s, v, j) => s + v * w[j], 0) > 0); if (a > 0) { const y = Y(q[1]) - 40 * (1 - a), done = S(t, 9.9, 10.3); if (done > 0) mark(cls, X(q[0]), y, r * 2 * done, alpha(col[cls], 0.6), C.ink, 1.5); cross(X(q[0]), y, M ? 5 : 7, alpha(C.ink, a), M ? 3 : 4); text(cls ? tr('× is a square', '×는 사각형') : tr('× is a triangle', '×는 삼각형'), X(q[0]) - r * 2 - 8, y + 5, 14.5, alpha(C.ink, done), { al: 'right', w: 600 }); }
  },
};

/* ---------- accuracy by corpus size (Banko and Brill 2001; values read off the figure in the post, to about ±0.001) ---------- */
const SIZES = [0.25, 0.5, 1, 5, 10, 50, 100, 250, 500, 1000];
const CORPUS = [
  ['Memory-Based', 'plum', [0.831, 0.842, 0.86, 0.877, 0.885, 0.904, 0.917, 0.93, 0.935, 0.942], 'disc'],
  ['Winnow', 'warm', [0.752, 0.821, 0.835, 0.895, 0.913, 0.953, 0.954, 0.954, 0.971, 0.974], 'cross'],
  ['Perceptron', 'moss', [0.79, 0.821, 0.842, 0.886, 0.911, 0.947, 0.944, 0.961, 0.963, 0.968], 'tri'],
  ['Naïve Bayes', 'cool', [0.814, 0.816, 0.851, 0.909, 0.919, 0.94, 0.945, 0.956, 0.961, 0.965], 'box'],
];
export const accuracyByCorpusSize = {
  size: [[720, 410], [400, 390]],
  dur: 15, still: 11,
  steps: [
    [0, 'Four quite different algorithms learn the same language task, first from a small corpus.', '서로 많이 다른 알고리즘 네 개가 같은 언어 문제를 학습합니다. 처음에는 작은 corpus로 시작합니다.'],
    [3.4, 'The order changes on the way: Memory-Based is best with little data and last with a lot.', '데이터가 늘면서 순위가 바뀝니다. Memory-Based는 데이터가 적을 때 가장 좋고, 많을 때는 가장 낮습니다.'],
    [9.4, 'With a billion words all four are far better than any of them was with one million.', '단어가 10억 개가 되면 네 알고리즘 모두, 100만 개일 때의 어떤 알고리즘보다 훨씬 좋습니다.'],
  ],
  draw(t) {
    const { C, W, H, M, mouse } = g, l = M ? 38 : 48, r = M ? 16 : 24, top = M ? 72 : 62, bot = 46, X = (v) => l + ((Math.log10(v) + 1) / 4) * (W - l - r), Y = (v) => top + ((1 - v) / 0.3) * (H - top - bot), mk = (kind, x, y, col) => { disc(x, y, 7, C.bg); kind === 'disc' ? disc(x, y, 4.5, col) : kind === 'cross' ? cross(x, y, 4, col, 2.5) : kind === 'tri' ? tri(x, y, 5.5, col) : box(x - 4, y - 4, 8, 8, col); };
    for (let v = 70; v <= 100; v += 5) { line(l, Y(v / 100), W - r, Y(v / 100), v > 70 ? C.soft : C.line, 1); text((v / 100).toFixed(2), l - 8, Y(v / 100), 12, C.muted, { al: 'right', bl: 'middle' }); } for (const v of [0.1, 1, 10, 100, 1000]) text(v === 1000 ? '1,000' : `${v}`, min(X(v), W - 18), H - bot + 18, 12, C.muted, { al: 'center' });
    text(tr('training data (millions of words)', '학습 데이터 (백만 단어)'), (l + W - r) / 2, H - 7, 13, C.muted, { al: 'center' }); text(tr('test accuracy', 'test accuracy'), 4, top - 10, 12.5, C.muted);
    let at = clamp((t - 0.8) / 8.4) * 9; if (mouse && mouse[1] > top) { let q = 0; SIZES.forEach((v, i) => { if (abs(X(v) - mouse[0]) < abs(X(SIZES[q]) - mouse[0])) q = i; }); at = min(q, at); } const i = floor(at + 1e-6), end = clamp((t - 0.8) / 8.4) * 9;
    line(X(SIZES[i]), top, X(SIZES[i]), Y(0.7), C.faint, 1); text(`${SIZES[i].toLocaleString('en')}`, clamp(X(SIZES[i]), l + 8, W - 20), top - 8, 13, C.ink, { al: 'center', w: 600 });
    CORPUS.forEach(([name, hue, v, kind], j) => {
      const n = floor(end + 1e-6), f = end - n; for (let q = 0; q < n; q++) line(X(SIZES[q]), Y(v[q]), X(SIZES[q + 1]), Y(v[q + 1]), C[hue], 2); if (f > 0.001 && n < 9) line(X(SIZES[n]), Y(v[n]), lerp(X(SIZES[n]), X(SIZES[n + 1]), f), lerp(Y(v[n]), Y(v[n + 1]), f), C[hue], 2);
      for (let q = 0; q <= n; q++) mk(kind, X(SIZES[q]), Y(v[q]), C[hue]);
      const x = M ? 8 + (j % 2) * 196 : [48, 226, 372, 540][j], y = M ? 16 + floor(j / 2) * 22 : 22; mk(kind, x + 6, y - 4, C[hue]); const w = text(name, x + 18, y, 13, C.muted); text(v[i].toFixed(3), x + 24 + w, y, 13, C.ink, { w: 700 });
    });
  },
};
