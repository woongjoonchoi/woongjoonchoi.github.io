/** Figures for the posts on data engineering, loading data into BigQuery and access control in BigQuery. */
import { g, PI, S, abs, alpha, arrow, box, clamp, cos, disc, floor, hypot, lerp, line, max, min, sin, text, tr } from './kit.js';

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

/* Raw records are open plum circles, usable ones filled green squares: shape and colour both change when data is transformed. */
const record = (x, y, clean, r = 6, a = 1) => { const { C } = g; if (clean < 0.5) { disc(x, y, r, alpha(C.sheet, a)); g.ctx.beginPath(); g.ctx.arc(x, y, r, 0, PI * 2); g.ctx.strokeStyle = alpha(C.plum, a); g.ctx.lineWidth = 2; g.ctx.stroke(); } else box(x - r, y - r, r * 2, r * 2, alpha(C.moss, a), alpha(C.bg, a), 1, 2.5); };
/** Records waiting in rows of n, starting at x, y. */
const stack = (x, y, count, clean, n = 6, step = 16) => { for (let i = 0; i < count; i++) record(x + (i % n) * step, y + floor(i / n) * step, clean); };
const MONO = "'JetBrains Mono Variable', ui-monospace, Menlo, Consolas, monospace";
/** Code, one line; returns its width. */
const code = (s, x, y, size, col, w = 400) => { const { ctx } = g; ctx.font = `${w} ${size}px ${MONO}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col; ctx.letterSpacing = '0.01px'; ctx.fillText(s, x, y); const width = ctx.measureText(s).width; ctx.letterSpacing = '0px'; return width; }; // the letter spacing switches off ligatures such as ://

/* ---------- EL, ELT, ETL ---------- */
const LANES = [['EL', ['Extract and Load', '추출, 적재'], -1], ['ELT', ['Extract, Load, and Transform', '추출, 적재, 변환'], 1], ['ETL', ['Extract, Transform, and Load', '추출, 변환, 적재'], 0]]; // last: where T is, before (0) or inside (1) BigQuery
export const loadMethods = {
  size: [[720, 330], [400, 390]],
  dur: 13, still: 7.4,
  steps: [
    [0, 'EL: the data is usable as it is, so it is simply loaded.', 'EL: 데이터가 이미 쓸 수 있는 형태라서 그대로 적재합니다.'],
    [3.6, 'ELT: raw data is loaded first and transformed inside BigQuery.', 'ELT: 원본 데이터를 먼저 적재하고, BigQuery 안에서 변환합니다.'],
    [7.2, 'ETL: raw data is transformed on the way, before it is loaded.', 'ETL: 적재하기 전에 중간에서 변환합니다.'],
    [10.6, 'All three end with usable tables. They differ only in whether and where the transformation happens.', '셋 모두 쓸 수 있는 테이블로 끝납니다. 변환이 있는지, 어디에서 하는지만 다릅니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, lh = (H - 8) / 3, sw = M ? 66 : 92, bw = M ? 184 : 250, bx = W - bw - 8, n = 6;
    LANES.forEach(([name, full, at], i) => {
      const y = 4 + i * lh, cy = y + (M ? 74 : 60), start = 0.3 + i * 3.6, now = t >= start && t < start + 3.6, h = M ? 62 : 54, w = text(name, 12, y + 21, 17, C.ink, { w: 700 }); if (now) box(4, y + 2, W - 8, lh - 4, alpha(C.ochre, 0.09), null, 0, 8); text(name, 12, y + 21, 17, C.ink, { w: 700 }); text(tr(...full), 22 + w, y + 21, 13.5, C.muted);
      shape('store', 12, cy - h / 2, sw, h, alpha(C.faint, 0.12), C.faint, 1.25); text(tr('source', '원본'), 12 + sw / 2, cy + h / 2 + 15, 13, C.muted, { al: 'center' }); box(bx, cy - h / 2, bw, h, alpha(C.cool, 0.1), C.cool, 1.25, 6); text('BigQuery', bx + bw / 2, cy + h / 2 + 15, 13, C.muted, { al: 'center' });
      const tx = at === 0 ? (12 + sw + bx) / 2 : bx + bw / 2; arrow(16 + sw, cy, at === 0 ? tx - 18 : bx - 4, cy, C.muted, 1.5); if (at === 0) arrow(tx + 18, cy, bx - 4, cy, C.muted, 1.5);
      if (at >= 0) { box(tx - 15, cy - 17, 30, 34, alpha(C.ochre, now ? 0.5 : 0.25), C.ochre, 1.5, 5); text('T', tx, cy + 6, 16, C.ink, { al: 'center', w: 700 }); }
      for (let q = 0; q < n; q++) { // each record: source, on the way, first place in BigQuery, last place
        const s = start + 0.2 + q * 0.26, src = [12 + sw / 2 - 18 + (q % 3) * 18, cy - 2 + floor(q / 3) * 17], raw = [bx + (M ? 18 : 26) + (q % 3) * (M ? 18 : 22), cy - 9 + floor(q / 3) * 18], end = at === 1 ? [tx + (M ? 32 : 42) + (q % 3) * (M ? 18 : 22), raw[1]] : [bx + bw / 2 - 22 + (q % 3) * 22, raw[1]];
        const goal = at === 1 ? raw : end, f = clamp((t - s) / 1.5), u = clamp((t - s - 1.7) / 0.8), x = f < 1 ? (f < 0.15 ? lerp(src[0], 12 + sw + 4, f / 0.15) : f < 0.88 ? lerp(12 + sw + 4, bx, (f - 0.15) / 0.73) : lerp(bx, goal[0], (f - 0.88) / 0.12)) : at === 1 ? lerp(raw[0], end[0], u) : goal[0], yy = f < 0.15 ? lerp(src[1], cy, f / 0.15) : f < 0.88 ? cy : f < 1 ? lerp(cy, goal[1], (f - 0.88) / 0.12) : at === 1 && u > 0 && u < 1 ? lerp(raw[1], cy, sin(u * PI)) : goal[1];
        record(x, yy, at < 0 || x > tx ? 1 : 0);
      }
    });
  },
};

/* ---------- EL with the Data Transfer Service ---------- */
const DAY = 2.1, dayAt = (i) => 0.6 + i * DAY;
export const elTransfer = flow({
  size: [[720, 190], [400, 340]],
  dur: 13, still: 8.4,
  steps: [
    [0, 'The data can be used in its original form, so nothing has to be changed on the way.', '데이터를 원래 형태 그대로 쓸 수 있으므로, 중간에 바꿀 것이 없습니다.'],
    [2.6, 'The Data Transfer Service copies the new data into BigQuery on a schedule, without any code of our own.', 'Data Transfer Service가 정해진 일정에 따라 새 데이터를 BigQuery로 옮깁니다. 따로 코드를 짤 필요가 없습니다.'],
  ],
  nodes: {
    src: { at: [[80, 90, 128, 80], [200, 48, 200, 72]], label: ['Source', '원본'], kind: 'store' }, dts: { at: [[320, 90, 190, 80], [200, 156, 250, 66]], label: 'Data Transfer Service', sub: ['once a day', '하루에 한 번'], col: 'ochre' }, bq: { at: [[606, 90, 212, 134], [200, 282, 300, 108]], label: '', col: 'cool' },
  },
  edges: { 'src>dts': {}, 'dts>bq': {} },
  runs: [0, 1, 2, 3, 4].flatMap((i) => [['src>dts', dayAt(i), dayAt(i) + 0.55, { col: 'moss' }], ['dts>bq', dayAt(i) + 0.8, dayAt(i) + 1.4, { col: 'moss' }]]),
  over(t) { const { C, M } = g, [x, y] = M ? [66, 248] : [516, 46], d = clamp(floor((t - 0.6) / DAY) + 1, 1, 5), n = [0, 1, 2, 3, 4].filter((i) => t > dayAt(i) + 1.4).length; text('BigQuery', M ? 200 : 606, y + 2, 14, C.ink, { al: 'center', w: 600 }); stack(x + (M ? 44 : 24), y + 20, n * 6, 1, M ? 12 : 9, M ? 16 : 16); text(tr(`day ${d}`, `${d}일째`), M ? 338 : 320, M ? 160 : 34, 14, C.rust, { al: M ? 'left' : 'center', w: 600 }); },
});

/* ---------- the three ways into BigQuery tables ---------- */
export const loadPaths = flow({
  size: [[720, 270], [400, 330]],
  dur: 11, still: 6.3,
  steps: [
    [0, 'Files are loaded in batches, for example CSV, JSON, Avro, Parquet or ORC.', 'CSV, JSON, Avro, Parquet, ORC 같은 파일을 batch로 적재합니다.'],
    [3.4, 'A Dataflow job processes data and writes the result through the API.', 'Dataflow job은 데이터를 처리한 뒤 API를 통해 결과를 씁니다.'],
    [6.4, 'The Data Transfer Service brings in data from SaaS applications at regular times.', 'Data Transfer Service는 SaaS application의 데이터를 정해진 시간마다 가져옵니다.'],
  ],
  nodes: {
    bq: { at: [[360, 52, 220, 78], [200, 48, 220, 78]], label: 'BigQuery', sub: ['tables', '테이블'], col: 'cool' }, flow: { at: [[120, 206, 180, 66], [68, 246, 116, 76]], label: 'Cloud Dataflow', sub: 'API', col: 'ochre' }, files: { at: [[360, 206, 220, 88], [200, 258, 128, 120]], label: ['Files', '파일'], sub: 'CSV, JSON, Avro, Parquet, ORC', kind: 'store', col: 'plum' }, saas: { at: [[600, 206, 180, 66], [332, 246, 116, 76]], label: 'SaaS', sub: 'Data Transfer Service', col: 'rust' },
  },
  edges: { 'flow>bq': { via: 'vh' }, 'files>bq': {}, 'saas>bq': { via: 'vh' } },
  runs: [...[0.5, 0.8, 1.1, 1.4, 1.7].map((s) => ['files>bq', s, s + 1.1, { col: 'plum' }]), ...[3.6, 3.9, 4.2, 4.5].map((s) => ['flow>bq', s, s + 1.3, { col: 'ochre' }]), ...[6.6, 7.9, 9.2].map((s) => ['saas>bq', s, s + 1.1])],
});

/* ---------- loading through Cloud Storage, with or without a transformation in BigQuery ---------- */
const COMMANDS = ['gsutil -m cp *.csv gs://mybucket', 'bq load ...'];
const viaStorage = (transform, scene) => flow({
  ...scene,
  frames: [{ at: [[184, 10, 188, 116], [6, 82, 388, 86]], label: ['on-premises or other cloud', 'on-premise 또는 다른 cloud'] }, { at: [[486, 10, 224, transform ? 318 : 218], [6, 184, 388, transform ? 260 : 166]], label: 'Google Cloud', col: 'cool' }],
  nodes: {
    src: { at: [[70, 78, 120, 60], [200, 36, 220, 46]], label: ['Source systems', '원본 시스템'] }, own: { at: [[278, 78, 150, 60], [200, 134, 250, 46]], label: ['Existing system', '기존 시스템'] }, gcs: { at: [[598, 76, 176, 56], [200, 234, 250, 48]], label: 'Cloud Storage', col: 'plum' },
    bq: { at: [[598, 180, 176, 64], [200, 320, 250, 50]], label: 'BigQuery', sub: transform ? ['staging tables', 'staging 테이블'] : 'data warehouse', col: 'cool' }, ...(transform ? { wh: { at: [[598, 288, 176, 62], [200, 408, 250, 50]], label: 'BigQuery', sub: 'data warehouse', col: 'moss' } } : {}),
  },
  edges: { 'src>own': { label: ['persist', '저장'], move: [[-12, 0], [0, -14]] }, 'own>gcs': { label: ['transfer', '전송'], move: [[0, 0], [0, 15]] }, 'gcs>bq': { dash: 1, label: transform ? 'load job' : ['load job\nor streaming', 'load job,\nstreaming'], side: -1 }, ...(transform ? { 'bq>wh': { dash: 1, label: 'SQL', side: -1 } } : {}) },
  runs: [0, 1, 2, 3].flatMap((i) => { const s = 0.4 + i * 0.3; return [['src>own', s, s + 0.9, { col: 'plum' }], ['own>gcs', s + 3, s + 4.1, { col: 'plum' }], ['gcs>bq', s + 6.4, s + 7.1, { col: 'plum' }], ...(transform ? [['bq>wh', s + 9, s + 9.7, { col: 'moss' }]] : [])]; }),
  over(t) {
    const { C, W, H, M } = g, w = M ? 388 : 456, x = M ? 6 : 10, h = transform ? 106 : 78, y = H - h - 6, fs = M ? 13 : 15; box(x, y, w, h, C.sheet, C.line, 1, 6);
    [...COMMANDS, ...(transform ? ['CREATE TABLE ... AS SELECT ...'] : [])].forEach((s, i) => { const [a, b] = [[3, 7.4], [6.4, 10], [9, 12]][i], on = pulse(t, a + 0.2, b), n = floor(clamp((t - a) / 0.8) * s.length), yy = y + 30 + i * 28; if (on > 0) box(x + 6, yy - 19, w - 12, 26, alpha(C.ochre, 0.25 * on), null, 0, 4); code('>', x + 14, yy, fs, C.faint); code(s, x + 32, yy, fs, n ? alpha(C.ink, 0.35) : alpha(C.ink, 0.35)); code(s.slice(0, n), x + 32, yy, fs, C.ink); });
  },
});
export const throughCloudStorage = viaStorage(false, {
  size: [[720, 250], [400, 446]],
  dur: 11, still: 7.3,
  steps: [
    [0, 'The data first exists in a system outside Google Cloud.', '데이터는 처음에 Google Cloud 바깥의 시스템에 있습니다.'],
    [3, 'gsutil copies the files to a Cloud Storage bucket. -m runs many copies in parallel.', 'gsutil이 파일을 Cloud Storage bucket으로 복사합니다. -m은 여러 파일을 병렬로 복사합니다.'],
    [6.4, 'bq load reads them from the bucket and writes them into BigQuery tables.', 'bq load가 bucket에서 파일을 읽어 BigQuery 테이블에 씁니다.'],
  ],
});
export const loadAndTransform = viaStorage(true, {
  size: [[720, 336], [400, 566]],
  dur: 13.5, still: 9.9,
  steps: [
    [0, 'The first part is the same as before: the files go to Cloud Storage.', '앞부분은 이전과 같습니다. 파일은 Cloud Storage로 갑니다.'],
    [6.4, 'This time the raw data is loaded into staging tables.', '이번에는 원본 데이터를 staging 테이블에 적재합니다.'],
    [9, 'SQL reads the staging tables, transforms the rows and writes the result into the warehouse tables. The work happens inside BigQuery.', 'SQL이 staging 테이블을 읽어 변환하고, 결과를 warehouse 테이블에 씁니다. 이 작업은 BigQuery 안에서 이루어집니다.'],
  ],
});

/* ---------- Data Transfer Service: many connectors, one scheduled job ---------- */
export const dtsConnectors = flow({
  size: [[720, 300], [400, 480]],
  dur: 13, still: 3.2,
  steps: [
    [0, 'Ready-made connectors, more than 100 of them, reach SaaS applications and other data warehouses.', '미리 만들어진 connector가 100개 넘게 있어서 SaaS application이나 다른 data warehouse에 연결됩니다.'],
    [2.2, 'On every scheduled run a job fetches the data and shapes it with a transform template.', '예약된 시간이 되면 job이 데이터를 가져와 transform template에 맞춰 정리합니다.'],
    [3.5, 'The result is written to a table in our dataset.', '결과는 dataset의 테이블에 쓰입니다.'],
    [4.6, 'The next runs start by themselves, for a SaaS application as well as for an existing warehouse.', '다음 실행은 저절로 시작됩니다. SaaS application이든 기존 data warehouse든 마찬가지입니다.'],
  ],
  frames: [{ at: [[322, 14, 226, 272], [6, 206, 388, 158]], label: 'Data Transfer Service', col: 'ochre' }],
  nodes: {
    saas: { at: [[116, 88, 212, 128], [104, 74, 190, 132]], label: 'Software as a Service', sub: 'Cloud Storage, S3, YouTube, Google Ads, Salesforce', col: 'plum' }, dw: { at: [[116, 236, 212, 58], [304, 74, 176, 76]], label: 'Data warehouse', sub: 'Teradata', col: 'teal' },
    job: { at: [[434, 88, 150, 54], [200, 268, 160, 46]], label: ['job', 'job'], sub: ['repeats on schedule', '일정에 따라 반복'], col: 'ochre' }, tpl: { at: [[434, 236, 150, 46], [84, 334, 130, 44]], label: 'Transform template' }, out: { at: [[640, 88, 124, 84], [200, 426, 200, 74]], label: ['Table', '테이블'], sub: 'dataset', col: 'cool' },
  },
  edges: { 'saas>job': { label: ['> 100\nconnectors', 'connector\n100개 이상'], move: [[-18, 0], [6, 14]], via: [undefined, [[104, 180], [160, 180]]] }, 'dw>job': { via: [[[272, 236], [272, 104]], [[304, 180], [240, 180]]] }, 'tpl>job': { dash: 1, via: [undefined, [[84, 268]]] }, 'job>out': {} },
  runs: [0, 1, 2].flatMap((i) => { const s = 0.5 + i * 4; return [...[0, 0.35].map((d) => [i === 1 ? 'dw>job' : 'saas>job', s + d, s + 1.6 + d, { col: 'plum' }]), ['tpl>job', s + 2.2, s + 2.9, { col: 'ochre' }], ...[0, 0.3].map((d) => ['job>out', s + 3 + d, s + 3.6 + d, { col: 'moss' }])]; }),
  over(t) { const { C, M } = g, [x, y] = M ? [330, 268] : [434, 160], a = ((t - 0.5) / 4) * PI * 2 - PI / 2; g.ctx.beginPath(); g.ctx.arc(x, y, 18, 0, PI * 2); g.ctx.fillStyle = C.sheet; g.ctx.fill(); g.ctx.strokeStyle = C.ochre; g.ctx.lineWidth = 1.75; g.ctx.stroke(); line(x, y, x + 13 * cos(a), y + 13 * sin(a), C.ink, 2); line(x, y, x, y - 8, C.ink, 2); text(tr(`run ${clamp(floor((t - 0.5) / 4) + 1, 1, 3)}`, `${clamp(floor((t - 0.5) / 4) + 1, 1, 3)}번째 실행`), M ? x : x + 28, M ? y + 36 : y + 5, 13, C.muted, { al: M ? 'center' : 'left' }); },
});

/* ---------- how a transfer runs ---------- */
export const dtsTransfers = flow({
  size: [[720, 300], [400, 430]],
  dur: 12.5, still: 6.1,
  steps: [
    [0, 'You provide an empty dataset and configure the transfer: source type, connection and schedule.', '사용자는 빈 dataset을 준비하고 transfer를 설정합니다. 원본의 종류, 연결, 일정을 정합니다.'],
    [2.4, 'When the scheduled time comes, the job connects to the source and pulls the reports.', '예약된 시간이 되면 job이 원본에 연결해 report를 가져옵니다.'],
    [6, 'It transforms them and runs BigQuery jobs that create the tables and the views in the dataset.', '이를 변환한 뒤, BigQuery job을 실행해 dataset 안에 테이블과 view를 만듭니다.'],
  ],
  frames: [{ at: [[284, 10, 180, 280], [104, 106, 290, 186]], label: 'DTS transfer', col: 'ochre' }, { at: [[540, 36, 170, 228], [6, 318, 388, 104]], label: ['your dataset', '내 dataset'], col: 'cool' }],
  nodes: {
    saas: { at: [[90, 150, 150, 84], [200, 48, 220, 60]], label: ['SaaS reports', 'SaaS report'], col: 'plum' }, plan: { at: [[374, 78, 148, 50], [250, 214, 250, 40]], label: 'Schedule', col: 'ochre' }, conn: { at: [[374, 150, 148, 50], [250, 156, 250, 40]], label: 'Connection', col: 'ochre' }, form: { at: [[374, 230, 148, 50], [250, 268, 250, 36]], label: 'Transformation', col: 'ochre' },
    tab: { at: [[625, 100, 134, 62], [292, 376, 170, 56]], label: ['Tables', '테이블'], col: 'cool', born: 8 }, view: { at: [[625, 206, 134, 62], [104, 376, 170, 56]], label: ['Views', 'View'], col: 'cool', born: 9.6 },
  },
  edges: { 'plan>conn': {}, 'saas>conn': { label: 'pull', move: [[0, 0], [0, -14]] }, 'conn>form': { via: [undefined, [[384, 156], [384, 268]]] }, 'form>tab': { via: [[[500, 212], [500, 100]], undefined] }, 'form>view': {} },
  runs: [['plan>conn', 2, 2.6], ['saas>conn', 2.9, 3.6, { back: 1, text: ['request', '요청'], col: 'ochre' }], ...[0, 0.3, 0.6].map((d) => ['saas>conn', 3.9 + d, 4.7 + d, { col: 'plum' }]), ...[0, 0.3, 0.6].map((d) => ['conn>form', 5.5 + d, 6 + d, { col: 'plum' }]), ['form>tab', 7.1, 8, { col: 'moss' }], ['form>view', 8.8, 9.5, { col: 'moss' }]],
});

/* ---------- a simple transformation in SQL ---------- */
const PRICES = [12, 30, 48, 60, 24], TOP = max(...PRICES);
export const eltScaling = {
  size: [[720, 250], [400, 372]],
  dur: 11.5, still: 7.2,
  steps: [
    [0, 'The raw values are already in BigQuery. They only need a simple change, here scaling to the range 0 to 1.', '원본 값은 이미 BigQuery에 있습니다. 값을 0에서 1 사이로 맞추는 scaling 같은 간단한 변환만 필요합니다.'],
    [2.2, 'One SQL statement does it. First it finds the largest value.', 'SQL 한 문장이면 됩니다. 먼저 가장 큰 값을 찾습니다.'],
    [5, 'Then it divides every row by it. No other tool is needed.', '그다음 모든 행을 그 값으로 나눕니다. 다른 도구는 필요하지 않습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, sql = M ? ['SELECT price,', '  price / MAX(price) OVER ()', '    AS scaled', 'FROM raw'] : ['SELECT price, price / MAX(price) OVER () AS scaled', 'FROM raw'], rh = M ? 34 : 30, ty = M ? 158 : 94, x1 = M ? 14 : 90, x2 = M ? 212 : 450, w = M ? 174 : 180, scan = clamp((t - 2.4) / 2.2) * 5, div = (i) => S(t, 5.2 + i * 0.7, 5.8 + i * 0.7);
    box(10, 8, W - 20, sql.length * 22 + 16, C.sheet, C.line, 1, 6); sql.forEach((s, i) => { const y = 31 + i * 22, x0 = 24; const on = s.includes('MAX') && t > 2.2; if (on) { g.ctx.font = `400 ${M ? 13.5 : 15}px ${MONO}`; const cw = g.ctx.measureText('0').width, a = s.indexOf('MAX(price)'), b = s.indexOf('price /'); if (t < 5) box(x0 + a * cw - 3, y - 15, cw * 18 + 4, 20, alpha(C.ochre, 0.35), null, 0, 3); else box(x0 + b * cw - 3, y - 15, cw * 26 + 4, 20, alpha(C.moss, 0.3), null, 0, 3); } code(s, x0, y, M ? 13.5 : 15, C.ink); });
    [[x1, 'raw.price', C.plum], [x2, 'scaled', C.moss]].forEach(([x, s, col]) => { text(s, x + 10, ty - 10, 14, C.ink, { w: 600 }); box(x, ty, w, rh * 5, C.sheet, col, 1.25, 4); for (let i = 1; i < 5; i++) line(x, ty + i * rh, x + w, ty + i * rh, C.line, 1); });
    let best = 0; PRICES.forEach((v, i) => { const y = ty + (i + 0.5) * rh; if (scan > i && scan < i + 1) box(x1 + 2, y - rh / 2 + 2, w - 4, rh - 4, alpha(C.ochre, 0.3), null, 0, 3); if (scan >= i + 0.6) best = max(best, v); text(`${v}`, x1 + 40, y + 5, 15, C.ink, { al: 'right' }); box(x1 + 50, y - 5, (v / TOP) * (w - 62), 10, alpha(C.plum, 0.6), null, 0, 2); const k = div(i); if (k > 0) { text((v / TOP).toFixed(1), x2 + 40, y + 5, 15, alpha(C.ink, k), { w: 600 , al: 'right' }); box(x2 + 50, y - 5, (v / TOP) * (w - 62) * k, 10, C.moss, null, 0, 2); if (k < 1) { const xx = lerp(x1 + w, x2, k); record(xx, y, k, 6); } } });
    const now = clamp(floor((t - 5.2) / 0.7), 0, 4), mid = (x1 + w + x2) / 2; if (best) text(`max = ${best}`, M ? 200 : mid, M ? ty + rh * 5 + 28 : ty + 40, 15, C.rust, { al: M ? 'right' : 'center', w: 600 }); if (t > 5.2) text(`${PRICES[now]} / ${TOP} = ${(PRICES[now] / TOP).toFixed(1)}`, M ? 222 : mid, M ? ty + rh * 5 + 28 : ty + 72, 15, C.ink, { al: M ? 'left' : 'center', w: 600 });
  },
};

/* ---------- federated queries ---------- */
export const federatedQuery = flow({
  size: [[720, 300], [400, 400]],
  dur: 12.5, still: 4.2,
  steps: [
    [0, 'The data stays where it is. BigQuery sends the query, or reads the files, over a connection.', '데이터는 원래 자리에 그대로 있습니다. BigQuery가 연결을 통해 query를 보내거나 파일을 읽습니다.'],
    [3.2, 'Only the rows that are needed come back, for this one query. Nothing is stored in BigQuery.', '이번 query에 필요한 데이터만 돌아옵니다. BigQuery에는 아무것도 저장되지 않습니다.'],
    [6.6, 'It is convenient, but slower than data loaded into BigQuery, and the source is read again for every query.', '편리하지만 BigQuery에 적재한 데이터보다 느리고, query마다 원본을 다시 읽습니다.'],
  ],
  nodes: {
    user: { at: [[100, 60, 130, 50], [200, 30, 150, 42]], label: 'SQL query' }, bq: { at: [[400, 60, 240, 72], [200, 128, 300, 64]], label: 'BigQuery', sub: ['0 rows stored', '저장된 행 0개'], col: 'cool' },
    sql: { at: [[115, 230, 140, 74], [92, 246, 168, 60]], label: 'Cloud SQL', kind: 'store', col: 'plum' }, gcs: { at: [[280, 230, 140, 74], [308, 246, 168, 60]], label: 'Cloud Storage', kind: 'store', col: 'plum' }, big: { at: [[445, 230, 140, 74], [92, 356, 168, 60]], label: 'Cloud Bigtable', kind: 'store', col: 'plum' }, drive: { at: [[610, 230, 140, 74], [308, 356, 168, 60]], label: 'Google Drive', kind: 'store', col: 'plum' },
  },
  edges: { 'user>bq': { both: 1 }, 'bq>sql': { both: 1, via: [[[320, 140], [115, 140]], undefined] }, 'bq>gcs': { both: 1, via: [[[340, 156], [280, 156]], undefined] }, 'bq>big': { both: 1, via: [undefined, [[200, 356]]] }, 'bq>drive': { both: 1, via: [[[480, 140], [610, 140]], [[200, 356]]] } },
  runs: [['sql', 0.4], ['gcs', 4.2], ['drive', 7.8]].flatMap(([k, s]) => [['user>bq', s, s + 0.7, { text: 'query' }], [`bq>${k}`, s + 0.9, s + 1.8, { text: 'query' }], ...[0, 0.25, 0.5].map((d) => [`bq>${k}`, s + 2.2 + d, s + 2.9 + d, { back: 1, col: 'plum' }]), ['user>bq', s + 3.5, s + 4.1, { back: 1, text: ['result', '결과'], col: 'moss' }]]),
});

/* ---------- project.dataset.table ---------- */
const PROJECTS = [['Project X', ['Dataset A', 'Dataset B'], 'cool'], ['Project Y', ['Dataset C', 'Dataset D'], 'moss']];
const LOOKUPS = [[0, 0, 0], [1, 1, 1], [1, 0, 0]];
export const datasetHierarchy = {
  size: [[720, 320], [400, 500]],
  dur: 13.5, still: 3.6,
  steps: [
    [0, 'Tables live in datasets, and datasets live in projects. A full name is read from the left: first the project, then the dataset, then the table.', '테이블은 dataset 안에, dataset은 project 안에 있습니다. 전체 이름은 왼쪽부터 읽습니다. Project, dataset, table 순서입니다.'],
    [4.5, 'Each part narrows the search. Every dataset here has a Table 1, but the full name points to exactly one.', '이름의 각 부분이 범위를 좁힙니다. 모든 dataset에 Table 1이 있지만, 전체 이름이 가리키는 것은 하나뿐입니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, i = min(2, floor(t / 4.5)), u = t - i * 4.5, pick = LOOKUPS[i], level = u < 0.5 ? 0 : u < 1.5 ? 1 : u < 2.5 ? 2 : 3, parts = [PROJECTS[pick[0]][0], PROJECTS[pick[0]][1][pick[1]], `Table ${pick[2] + 1}`].map((s) => s.toLowerCase().replace(' ', '_')), fs = M ? 15 : 19;
    g.ctx.font = `600 ${fs}px ${MONO}`; const cw = g.ctx.measureText('0').width; let x = (W - cw * parts.join('.').length) / 2; box(x - 16, 8, cw * parts.join('.').length + 32, 36, C.sheet, C.line, 1.25, 6);
    parts.forEach((s, q) => { const on = level > q; if (on) box(x - 3, 13, cw * s.length + 6, 26, alpha([C.cool, C.ochre, C.rust][q], 0.28), null, 0, 4); code(s, x, 32, fs, on ? C.ink : C.faint, 600); if (q < 2) code('.', x + cw * s.length, 32, fs, C.muted); x += cw * (s.length + 1); });
    PROJECTS.forEach(([p, sets], a) => {
      const pw = M ? 384 : 344, ph = M ? 212 : 252, px = M ? 8 : 10 + a * 356, py = M ? 60 + a * 220 : 60, inP = pick[0] === a, pa = level > 0 && !inP ? 0.3 : 1; g.ctx.globalAlpha = pa; box(px, py, pw, ph, alpha(C.cool, level > 0 && inP ? 0.16 : 0.06), level > 0 && inP ? C.cool : C.line, level > 0 && inP ? 2.25 : 1.25, 8); text(p, px + 14, py + 23, 15, C.ink, { w: 600 });
      sets.forEach((d, b) => {
        const dw = (pw - 36) / 2, dx = px + 12 + b * (dw + 12), dy = py + 36, dh = ph - 48, inD = inP && pick[1] === b; g.ctx.globalAlpha = level > 1 && !inD ? 0.3 : pa; box(dx, dy, dw, dh, alpha(C.ochre, level > 1 && inD ? 0.22 : 0.07), level > 1 && inD ? C.ochre : C.line, level > 1 && inD ? 2.25 : 1.25, 6); text(d, dx + 12, dy + 21, 14, C.ink, { w: 600 });
        for (let k = 0; k < 2; k++) { const th = (dh - 46) / 2, ty = dy + 32 + k * (th + 6), hit = inD && pick[2] === k && level > 2; g.ctx.globalAlpha = level > 2 && !hit ? 0.3 : level > 1 && !inD ? 0.3 : pa; box(dx + 10, ty, dw - 20, th, hit ? alpha(C.rust, 0.28) : C.sheet, hit ? C.rust : C.line, hit ? 2.25 : 1, 4); text(`Table ${k + 1}`, dx + dw / 2, ty + th / 2 + 5, 14, C.ink, { al: 'center', w: hit ? 700 : 400 }); }
      }); g.ctx.globalAlpha = 1;
    });
  },
};

/* ---------- IAM: a role applies to everything below the place where it is granted ---------- */
const GRANTS = [[2, 1], [1, 1], [3, 2]]; // level (0 organization … 3 table), and index within the level
export const iamHierarchy = {
  size: [[720, 316], [400, 346]],
  dur: 13.5, still: 2.9,
  steps: [
    [0, 'A role is granted at one place in the hierarchy, here on a dataset. It applies to everything below.', 'Role은 계층의 한 곳에 부여합니다. 여기서는 dataset입니다. 그 아래의 모든 것에 적용됩니다.'],
    [4.5, 'Granted on a project, the same role covers all datasets and tables in it.', '같은 role을 project에 부여하면 그 안의 dataset과 테이블 전체에 적용됩니다.'],
    [9, 'It can also be granted on a single table or view. Everything else stays closed.', '테이블이나 view 하나에만 부여할 수도 있습니다. 나머지는 접근할 수 없습니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, i = min(2, floor(t / 4.5)), u = t - i * 4.5, [lv, ix] = GRANTS[i], l = 8, bw = [M ? 150 : 170, M ? 150 : 170, M ? 84 : 118, M ? 44 : 64], bh = M ? 38 : 40, y0 = 14, dy = (H - 66 - bh) / 3, X = (v, q) => l + ((q + 0.5) * (W - l - 8)) / 2 ** v, Y = (v) => y0 + v * dy;
    const reach = (v, q) => (v < lv ? 0 : floor(q / 2 ** (v - lv)) === ix ? S(u, 1.2 + (v - lv) * 0.6, 1.6 + (v - lv) * 0.6) * (1 - S(u, 4.2, 4.5) * (i < 2)) : 0);
    for (let v = 1; v < 4; v++) for (let q = 0; q < 2 ** v; q++) { const p = floor(q / 2), k = reach(v, q) * (v > lv), xa = X(v - 1, p), xb = X(v, q), ya = Y(v - 1) + bh, yb = Y(v), ym = (ya + yb) / 2, col = k > 0.1 ? C.moss : C.line, lw = 1.25 + k; line(xa, ya, xa, ym, col, lw); line(xa, ym, xb, ym, col, lw); line(xb, ym, xb, yb, col, lw); }
    for (let v = 0; v < 4; v++) for (let q = 0; q < 2 ** v; q++) { const k = reach(v, q), s = v === 0 ? 'Organization' : v === 1 ? `Project ${q + 1}` : v === 2 ? `Dataset ${'ABCD'[q]}` : q % 2 ? 'view' : 'table'; box(X(v, q) - bw[v] / 2, Y(v), bw[v], bh, C.sheet, null, 0, 6); box(X(v, q) - bw[v] / 2, Y(v), bw[v], bh, alpha(C.moss, 0.3 * k), k > 0.1 ? C.moss : C.line, 1.25 + k, 6); text(s, X(v, q), Y(v) + bh / 2 + 5, M && v > 1 ? 12.5 : 14, C.ink, { al: 'center', w: v < 3 ? 600 : 400 }); if (k > 0.5 && v === 3) text('✓', X(v, q), Y(v) + bh + 15, 14, C.moss, { al: 'center', w: 700 }); }
    const f = S(u, 0.2, 1.1), px = lerp(66, X(lv, ix), f), py = lerp(H - 34, Y(lv) - 4, f); if (u < 4.3) packet([px, py], { text: ['role: data viewer', 'role: data viewer'], col: 'rust' });
    const open = [...Array(8).keys()].filter((q) => reach(3, q) > 0.5).length; text(tr(`the user can read ${open} of 8 tables and views`, `이 user가 읽을 수 있는 테이블과 view: 8개 중 ${open}개`), W - 10, H - 12, 14, C.ink, { al: 'right', w: 600 });
  },
};

/* ---------- where a dataset lives ---------- */
const PLACES = [ // the project and slot of a dataset, and the location it is placed in
  { p: 0, i: 0, to: 0, s: 0.5 }, { p: 0, i: 1, to: 1, s: 1.3 }, { p: 0, i: 2, to: 2, s: 2.1 }, { p: 1, i: 0, to: 1, s: 2.9 }, { p: 1, i: 1, to: 0, s: 3.7 },
];
const LOCATIONS = [['asia-northeast3', ['regional: one region', 'regional: region 하나'], 1], ['EU', ['multi-regional: a large area', 'multi-regional: 넓은 지역'], 3], ['US', ['multi-regional: a large area', 'multi-regional: 넓은 지역'], 3]];
export const datasetLocations = {
  size: [[720, 362], [400, 470]],
  dur: 13.5, still: 11,
  steps: [
    [0, 'Every dataset gets a location when it is created. It does not depend on the project.', 'Dataset을 만들 때 위치를 정합니다. 위치는 project와 상관없이 dataset마다 고릅니다.'],
    [4.8, 'A regional dataset is in one region. A multi-regional one is in a large area with several regions.', 'Regional dataset은 region 하나에 있습니다. Multi-regional dataset은 여러 region을 포함하는 넓은 지역에 있습니다.'],
    [8, 'A query runs where the data is. A team far away gets the result over the network, which is egress traffic.', 'Query는 데이터가 있는 곳에서 실행됩니다. 멀리 있는 팀은 네트워크로 결과를 받으며, 이때 egress traffic이 생깁니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, lw = M ? 122 : 224, L0 = (q) => (M ? [8 + q * 131, 196] : [8 + q * 240, 158]), lh = M ? 150 : 130, slot = (d) => (M ? [58 + d.i * 108 + 24, 58 + d.p * 78] : [150 + d.i * 190, 34 + d.p * 62]);
    ['Project 1', 'Project 2'].forEach((s, p) => { const y = M ? 12 + p * 78 : 10 + p * 62; box(8, y, W - 16, M ? 66 : 52, null, alpha(C.ochre, 0.8), 1.25, 8); text(s, 18, y + (M ? 17 : 31), 14, C.ink, { w: 600 }); });
    LOCATIONS.forEach(([name, kind, n], q) => {
      const [x, y] = L0(q); box(x, y, lw, lh, alpha(C.cool, 0.07), C.cool, 1.5, 8); text(name, x + 10, y + 20, M ? 12.5 : 15, C.ink, { w: 600 }); wrap(tr(...kind), lw - 16, M ? 12 : 13).forEach((r, k) => text(r, x + 10, y + (M ? 37 : 39) + k * 15, M ? 12 : 13, C.muted));
      for (let k = 0; k < n; k++) { const w = (lw - 20 - (n - 1) * 6) / n; box(x + 10 + k * (w + 6), y + lh - 26, w, 17, alpha(C.cool, 0.2), alpha(C.cool, 0.8), 1, 3); if (!M || n === 1) text('region', x + 10 + k * (w + 6) + w / 2, y + lh - 13.5, 12, C.ink, { al: 'center' }); }
    });
    const seat = (d) => { const [x, y] = L0(d.to), same = PLACES.filter((e) => e.to === d.to), k = same.indexOf(d); return [x + (M ? 32 + k * 58 : 64 + k * 96), y + (M ? 104 : 76)]; };
    for (const d of PLACES) { const [x0, y0] = slot(d), [x1, y1] = seat(d), f = S(t, d.s, d.s + 1), s = M ? `P${d.p + 1}.${'ABC'[d.i]}` : `dataset ${'ABC'[d.i]}`, w = M ? 52 : 90, x = lerp(x0, x1, f), y = lerp(y0, y1, f); if (f > 0) { box(x0 - w / 2, y0 - 12, w, 24, null, alpha(d.p ? C.plum : C.ochre, 0.5), 1, 5); text(s, x0, y0 + 4.5, M ? 12.5 : 13.5, C.faint, { al: 'center' }); } box(x - w / 2, y - 12, w, 24, C.sheet, null, 0, 5); box(x - w / 2, y - 12, w, 24, alpha(d.p ? C.plum : C.ochre, 0.3), d.p ? C.plum : C.ochre, 1.25, 5); text(s, x, y + 4.5, M ? 12.5 : 13.5, C.ink, { al: 'center', w: 600 }); }
    // two teams read the dataset in Asia
    const a = S(t, 8, 8.5), ty = M ? 412 : 336, [near, far] = [L0(0)[0] + lw / 2, L0(1)[0] + lw / 2]; if (a > 0) {
      for (const [x, s] of [[near, ['team in Asia', '아시아의 팀']], [far, ['team in Europe', '유럽의 팀']]]) { g.ctx.globalAlpha = a; box(x - (M ? 56 : 66), ty - 14, M ? 112 : 132, 28, C.sheet, C.ink, 1.25, 14); text(tr(...s), x, ty + 5, M ? 12.5 : 13.5, C.ink, { al: 'center', w: 600 }); g.ctx.globalAlpha = 1; }
      const base = L0(0)[1] + lh, p1 = [[near, base + 2], [near, ty - 16]], p2 = [[near + (M ? 52 : 92), base + 2], [near + (M ? 52 : 92), base + 22], [far, ty - 16]]; polyline(p1, alpha(C.moss, a), 1.75); if (!M) p2.splice(0, 3, [near + lw / 2 + 2, base - 40], [far - lw / 2 - 6, base - 40], [far - lw / 2 - 6, ty], [far - 68, ty]); polyline(p2, alpha(C.rust, a), 1.75, { dash: 1 });
      for (let q = 0; q < 6; q++) { const f = ((t - 8.6) * 0.55 + q / 3) % 1; if (t > 8.6) packet(along(q < 3 ? p1 : p2, f), { col: q < 3 ? 'moss' : 'rust' }); } text('egress', M ? far : far + 78, M ? ty + 34 : ty + 5, 13.5, alpha(C.rust, a), { w: 600, al: M ? 'center' : 'left' });
    }
  },
};

/* ---------- who gets to the data, and what is written down ---------- */
const TRIES = [['user A', 1, 1], ['service 1', 1, 1], ['user B', 1, 0]]; // name, known account, role on the dataset
export const accessPath = flow({
  size: [[720, 330], [400, 470]],
  dur: 14.5, still: 5.2,
  steps: [
    [0, 'First authentication: the caller proves which user account or service account it is.', '먼저 authentication입니다. 호출한 쪽이 어떤 user account 또는 service account인지 증명합니다.'],
    [1.7, 'Then access control: Cloud IAM checks whether this account has a role on the data.', '다음은 access control입니다. Cloud IAM이 이 계정에 데이터에 대한 role이 있는지 확인합니다.'],
    [3, 'The storage is always encrypted, with a key managed by Google or by the customer.', 'Storage는 항상 암호화되어 있습니다. Key는 Google이 관리하거나 고객이 직접 관리합니다.'],
    [9.6, 'User B has no role and is refused. Allowed or not, every attempt is written to the audit log.', 'User B는 role이 없어서 거부됩니다. 허용되든 거부되든 모든 시도는 audit log에 남습니다.'],
  ],
  nodes: {
    who: { at: [[76, 60, 128, 52], [200, 28, 180, 40]], label: ['Caller', '호출한 쪽'], sub: ['user or service', 'user 또는 service'] }, auth: { at: [[258, 60, 144, 52], [200, 96, 180, 40]], label: 'Authentication', col: 'ochre' }, iam: { at: [[444, 60, 144, 52], [200, 164, 180, 44]], label: 'Access control', sub: 'Cloud IAM', col: 'rust' }, data: { at: [[630, 60, 144, 80], [196, 248, 168, 70]], label: 'BigQuery storage', sub: ['encrypted', '암호화됨'], kind: 'store', col: 'cool' },
    key: { at: [[630, 184, 144, 56], [348, 248, 80, 70]], label: ['Encryption key', '암호화 key'], sub: ['Google or customer', 'Google 또는 고객'], col: 'plum' },
  },
  edges: { 'who>auth': {}, 'auth>iam': {}, 'iam>data': {}, 'key>data': { dash: 1 } },
  runs: TRIES.flatMap(([s, , ok], i) => { const a = 0.4 + i * 4.6; return [['who>auth', a, a + 0.8, { text: s }], ['auth>iam', a + 1.3, a + 2.1, { text: s }], ...(ok ? [['iam>data', a + 2.7, a + 3.4, { text: s, col: 'moss' }], ['key>data', a + 2.9, a + 3.5, { col: 'plum' }]] : [])]; }),
  over(t) {
    const { C, W, M } = g, [x, y, w, h] = M ? [8, 306, 384, 156] : [10, 134, 508, 186]; box(x, y, w, h, C.sheet, C.line, 1, 6); text(tr('Cloud Audit Logs: entries are only added, never changed', 'Cloud Audit Logs: 추가만 되고 수정되지 않습니다'), x + 14, y + 24, M ? 12.5 : 14, C.ink, { w: 600 });
    TRIES.forEach(([s, , ok], i) => { const at = 0.4 + i * 4.6 + 2.7, k = S(t, at, at + 0.35), yy = y + (M ? 54 : 60) + i * (M ? 36 : 42) - 8 * (1 - k); if (k <= 0) return; box(x + 10, yy - 19, w - 20, M ? 30 : 32, alpha(ok ? C.moss : C.rust, 0.16 * k), alpha(ok ? C.moss : C.rust, 0.7 * k), 1, 4); text(s, x + 22, yy + 1.5, 13.5, alpha(C.ink, k), { w: 600 }); text(tr('data access: dataset D', 'data access: dataset D'), x + (M ? 100 : 130), yy + 1.5, 13, alpha(C.muted, k)); text(ok ? tr('✓ allowed', '✓ 허용') : tr('✗ denied', '✗ 거부'), x + w - 22, yy + 1.5, 13.5, alpha(ok ? C.moss : C.rust, k), { al: 'right', w: 700 }); });
    const no = pulse(t, 0.4 + 2 * 4.6 + 2.3, 14); if (no > 0) text('✗', M ? 306 : 527, M ? 170 : 38, 22, alpha(C.rust, no), { al: 'center', w: 700 });
  },
});

/* ---------- a view shows part of a table ---------- */
const PLAYERS = [['Kim', 7, 1948], ['Lee', 12, 1957], ['Park', 3, 1961], ['Choi', 21, 1949], ['Jung', 9, 1972]];
export const viewAccess = {
  size: [[720, 350], [400, 520]],
  dur: 14, still: 9.4,
  steps: [
    [0, 'A view is a virtual table defined by a query. It stores the query, not the rows.', 'View는 query로 정의한 가상의 테이블입니다. 행이 아니라 query를 저장합니다.'],
    [2, 'When someone reads the view, the query runs on the table. It keeps the rows with year > 1950 and only two of the columns.', 'View를 읽으면 테이블에 대해 query가 실행됩니다. year > 1950인 행에서 두 열만 남깁니다.'],
    [8, 'A user with access to the view alone sees this part. The table itself stays closed.', 'View에만 권한이 있는 user는 이 부분만 봅니다. 테이블 자체에는 접근할 수 없습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, fs = M ? 14 : 15, rh = M ? 27 : 30, sql = M ? ['CREATE VIEW dsB.myview AS', 'SELECT name, number', 'FROM dsB.mytable WHERE year > 1950'] : ['CREATE VIEW dsB.myview AS', 'SELECT name, number FROM dsB.mytable WHERE year > 1950'];
    box(8, 8, W - 16, sql.length * 21 + 14, C.sheet, C.line, 1, 6); sql.forEach((s, i) => code(s, 20, 29 + i * 21, M ? 13.5 : 14.5, C.ink));
    const x1 = 8, y1 = M ? 128 : 116, w1 = M ? 300 : 300, x2 = M ? 146 : 452, y2 = M ? 332 : 116, w2 = M ? 246 : 260, cols = [['name', 16], ['number', 100], ['year', 208]], sel = clamp((t - 2.4) / 5) * 5, kept = PLAYERS.map((p, i) => [p, i]).filter(([p]) => p[2] > 1950);
    text('dsB.mytable', x1 + 4, y1 - 9, 14, C.ink, { w: 600 }); text('dsB.myview', x2 + 4, y2 - 9, 14, C.ink, { w: 600 });
    box(x1, y1, w1, rh * 6, C.sheet, C.plum, 1.5, 5); box(x1 + 1, y1 + 1, w1 - 2, rh - 1, alpha(C.plum, 0.18)); if (t > 2) box(x1 + 6, y1 + 3, 182, rh * 6 - 6, alpha(C.moss, 0.1), alpha(C.moss, 0.8), 1.25, 4);
    cols.forEach(([s, dx]) => text(s, x1 + dx, y1 + rh / 2 + 5, fs, C.ink, { w: 600 }));
    PLAYERS.forEach((p, i) => { const y = y1 + (i + 1.5) * rh, now = sel > i && sel < i + 1 && t > 2.4, past = sel >= i + 0.5, ok = p[2] > 1950; if (now) box(x1 + 2, y - rh / 2 + 1, w1 - 4, rh - 2, alpha(C.ochre, 0.35), null, 0, 3); const a = past && !ok ? 0.35 : 1; text(p[0], x1 + 16, y + 5, fs, alpha(C.ink, a)); text(`${p[1]}`, x1 + 100, y + 5, fs, alpha(C.ink, a)); text(`${p[2]}`, x1 + 208, y + 5, fs, alpha(C.ink, a)); if (past) text(ok ? '✓' : '✗', x1 + w1 - 22, y + 5, 15, ok ? C.moss : C.rust, { al: 'center', w: 700 }); });
    box(x2, y2, w2, rh * 4, null, C.moss, 1.5, 5); box(x2 + 1, y2 + 1, w2 - 2, rh - 1, alpha(C.moss, 0.2)); text('name', x2 + 16, y2 + rh / 2 + 5, fs, C.ink, { w: 600 }); text('number', x2 + 120, y2 + rh / 2 + 5, fs, C.ink, { w: 600 });
    kept.forEach(([p, i], k) => { const f = S(sel, i + 0.55, i + 1.05); if (f <= 0) return; const y = lerp(y1 + (i + 1.5) * rh, y2 + (k + 1.5) * rh, f); text(p[0], lerp(x1 + 16, x2 + 16, f), y + 5, fs, C.ink, { w: 600 }); text(`${p[1]}`, lerp(x1 + 100, x2 + 120, f), y + 5, fs, C.ink, { w: 600 }); });
    // the user
    const uy = M ? 494 : 328, ux = M ? 200 : 560, a = S(t, 7.8, 8.2); box(ux - 118, uy - 16, 236, 32, C.sheet, C.ink, 1.25, 16); text(tr('user with access to the view', 'view에만 권한이 있는 user'), ux, uy + 5, 13.5, C.ink, { al: 'center', w: 600 });
    const vx = x2 + 130, tx = x1 + (M ? 60 : 150), vb = [[vx, uy - 18], [vx, y2 + rh * 4 + 4]], route1 = [[ux - 120, uy], [tx, uy], [tx, y1 + rh * 6 + 4]];
    polyline(vb, alpha(C.moss, a), 2); polyline(route1, alpha(C.rust, a), 2, { dash: 1 }); if (a > 0) { const p = along(route1, 0.7); disc(p[0], p[1], 11, alpha(C.bg, a)); text('✗', p[0], p[1] + 7, 19, alpha(C.rust, a), { al: 'center', w: 700 }); for (let q = 0; q < 2; q++) { const f = ((t - 8.2) * 0.6 + q / 2) % 1; if (t > 8.2) packet(along(vb, 1 - f), { col: 'moss' }); } }
  },
};

/* ---------- materialized views ---------- */
const TEAMS = [['Tulsa', 'Hurricane'], ['Arizona State', 'Devil'], ['Drexel', 'Dragon'], ['Bradley', 'Gargoyle'], ['Illinois-Chicago', 'Dragon'], ['Green Bay', 'Phoenix'], ['Mississippi Valley State', 'Devil'], ['Elon', 'Phoenix'], ['Wake Forest', 'Demon']];
const counts = (n) => { const m = new Map(); TEAMS.slice(0, n).forEach(([, s]) => m.set(s, (m.get(s) || 0) + 1)); return m; };
const MASCOTS = [...counts(9).keys()].filter((s) => counts(9).get(s) > 1).concat([...counts(9).keys()].filter((s) => counts(9).get(s) === 1)).slice(0, 6);
export const materializedView = {
  size: [[720, 350], [400, 594]],
  dur: 15, still: 12.4,
  steps: [
    [0, 'The materialized view is built once: BigQuery counts the rows per mascot and stores the result.', 'Materialized view를 한 번 만듭니다. BigQuery가 mascot별로 행을 세어 결과를 저장합니다.'],
    [5.2, 'A new row arrives in the base table. The next automatic refresh brings the stored result up to date.', 'Base table에 새 행이 들어옵니다. 다음 자동 refresh 때 저장된 결과도 갱신됩니다.'],
    [8.6, 'A query that asks for these counts is sent to the view. It reads a few rows and does not scan the table.', '이 개수를 묻는 query는 view로 보내집니다. 테이블 전체를 읽지 않고 몇 행만 읽습니다.'],
    [11.8, 'Other queries still go to the base table.', '다른 query는 그대로 base table로 갑니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, rh = 25, fs = 13.5, x1 = 8, y1 = 32, w1 = M ? 296 : 330, x2 = M ? 192 : 500, y2 = M ? 344 : 58, w2 = M ? 200 : 212, scan = clamp((t - 0.6) / 4) * 8, fresh = t > 7.6 ? 9 : 0, rows = t > 5.4 ? 9 : 8, have = counts(fresh || floor(scan + 0.3)), hue = (v) => (v ? C.moss : C.faint);
    text('base table', x1 + 4, 21, 14, C.ink, { w: 600 }); text('materialized view', x2 + 4, y2 - 11, 14, C.ink, { w: 600 }); box(x1, y1, w1, rh * 10 + 2, C.sheet, C.plum, 1.5, 5); box(x1 + 1, y1 + 1, w1 - 2, rh - 1, alpha(C.plum, 0.18)); text('market', x1 + 12, y1 + 17.5, fs, C.ink, { w: 600 }); text('mascot', x1 + w1 - 108, y1 + 17.5, fs, C.ink, { w: 600 });
    TEAMS.slice(0, rows).forEach(([a, b], i) => { const y = y1 + (i + 1) * rh, k = i === 8 ? S(t, 5.4, 5.8) : 1, now = (scan > i && scan < i + 1 && t < 5) || (i === 8 && t > 6.6 && t < 7.8); if (now) box(x1 + 2, y + 1, w1 - 4, rh - 2, alpha(C.ochre, 0.4), null, 0, 3); else if (i === 8) box(x1 + 2, y + 1, w1 - 4, rh - 2, alpha(C.rust, 0.18 * k), null, 0, 3); text(a, x1 + 12, y + 17.5, fs, alpha(C.muted, k)); text(b, x1 + w1 - 108, y + 17.5, fs, alpha(C.ink, k), { w: 600 }); });
    box(x2, y2, w2, rh * 7 + 2, C.sheet, C.moss, 1.5, 5); box(x2 + 1, y2 + 1, w2 - 2, rh - 1, alpha(C.moss, 0.2)); text('mascot', x2 + 12, y2 + 17.5, fs, C.ink, { w: 600 }); text('count', x2 + w2 - 12, y2 + 17.5, fs, C.ink, { al: 'right', w: 600 });
    MASCOTS.forEach((s, i) => { const y = y2 + (i + 1) * rh, n = have.get(s); if (!n) return; const last = TEAMS[8][1] === s && t > 7.6 && t < 9.4; if (last) box(x2 + 2, y + 1, w2 - 4, rh - 2, alpha(C.rust, 0.18), null, 0, 3); text(s, x2 + 12, y + 17.5, fs, C.ink); text(`${n}`, x2 + w2 - 12, y + 17.5, fs, C.ink, { al: 'right', w: 700 }); });
    const go = M ? [[x2 + 134, y1 + 6 * rh], [x2 + 134, y2 - 26]] : [[x1 + w1 + 4, y2 + 70], [x2 - 4, y2 + 70]]; if (M) go[0] = [x2 + 134, y1 + rh * 5], go.unshift([x1 + w1 + 4, y1 + rh * 5]); polyline(go, C.muted, 1.5); text(tr('refresh', 'refresh'), M ? 336 : (x1 + w1 + x2) / 2, M ? y1 + rh * 5 - 16 : y2 + 50, 13, C.muted, { al: 'center' });
    for (let i = 0; i < 9; i++) { const s = i < 8 ? 0.6 + i * 0.5 + 0.25 : 7, f = S(t, s, s + 0.55); if (f > 0 && f < 1) packet(along(go, f), { text: TEAMS[i][1], col: i < 8 ? 'plum' : 'rust' }); }
    // queries
    const qy = M ? 572 : 328, q1 = [M ? 292 : 606, qy], q2 = [M ? 98 : 173, qy], a = S(t, 8.6, 9), b = S(t, 11.8, 12.2), up1 = [[q1[0], qy - 16], [q1[0], y2 + rh * 7 + 6]], up2 = [[q2[0], qy - 16], [q2[0], y1 + rh * 10 + 6]];
    for (const [q, s, k, up, col] of [[q1, ['count per mascot', 'mascot별 개수'], a, up1, C.moss], [q2, ['mascot of Drexel', 'Drexel의 mascot'], b, up2, C.plum]]) { const w = M ? 168 : 190; g.ctx.globalAlpha = lerp(0.25, 1, k); box(q[0] - w / 2, qy - 14, w, 28, C.sheet, col, 1.5, 14); text(tr(...s), q[0], qy + 5, 13.5, C.ink, { al: 'center', w: 600 }); polyline(up, col, 1.5, { both: 1 }); g.ctx.globalAlpha = 1; const u = k >= 1 ? ((t - (q === q1 ? 9 : 12.2)) / 1.6) : -1; if (u > 0 && u < 1) packet(along(up, u < 0.5 ? u * 2 : 2 - u * 2), { col: q === q1 ? 'moss' : 'plum' }); }
  },
};

/* ---------- life of a query ---------- */
export const lifeOfQuery = flow({
  size: [[720, 330], [400, 500]],
  dur: 13, still: 5.4,
  steps: [
    [0, 'The client sends SQL, and BigQuery starts a job for it.', 'Client가 SQL을 보내면 BigQuery가 job을 시작합니다.'],
    [2.6, 'The job reads what the query needs: tables in BigQuery storage, or data that stays outside, such as Cloud Storage.', 'Job은 query에 필요한 데이터를 읽습니다. BigQuery storage의 테이블일 수도 있고, Cloud Storage처럼 바깥에 있는 데이터일 수도 있습니다.'],
    [6.6, 'The result is written to a table, a temporary one by default, and the client reads it from there.', '결과는 테이블에 저장됩니다. 기본값은 temporary table이며, client는 여기에서 결과를 읽습니다.'],
  ],
  nodes: {
    client: { at: [[444, 40, 150, 48], [104, 34, 180, 44]], label: 'Client' }, job: { at: [[444, 176, 150, 60], [110, 156, 192, 56]], label: 'Job', sub: ['runs the SQL', 'SQL 실행'], col: 'ochre' }, res: { at: [[640, 176, 140, 76], [306, 156, 160, 70]], label: ['Result table', '결과 테이블'], sub: ['temporary or permanent', 'temporary 또는 permanent'], col: 'moss' },
    bq: { at: [[122, 64, 220, 84], [96, 296, 164, 84]], label: 'BigQuery storage', sub: ['tables of a dataset', 'dataset의 테이블'], kind: 'store', col: 'cool' }, gcs: { at: [[122, 176, 220, 84], [304, 296, 164, 84]], label: 'Cloud Storage', sub: 'bucket', kind: 'store', col: 'plum' }, ext: { at: [[122, 284, 220, 72], [200, 430, 220, 80]], label: 'External storage', sub: ['for example Google Drive', '예: Google Drive'], kind: 'store', col: 'plum' },
  },
  edges: { 'client>job': { label: 'SQL' }, 'job>bq': { both: 1, via: [[[340, 162], [340, 64]], undefined] }, 'job>gcs': { both: 1, via: [undefined, [[200, 224], [304, 224]]] }, 'job>ext': { both: 1, via: [[[340, 190], [340, 284]], [[188, 210], [188, 400]]] }, 'job>res': {}, 'res>client': { via: [[[640, 40]], [[306, 34]]] } },
  runs: [['client>job', 0.5, 1.5, { text: 'SQL', col: 'ochre' }], ['job>bq', 2.6, 3.2, { col: 'ochre' }], ...[0, 0.3, 0.6].map((d) => ['job>bq', 3.5 + d, 4.3 + d, { back: 1, col: 'cool' }]), ['job>gcs', 3, 3.6, { col: 'ochre' }], ...[0, 0.3, 0.6].map((d) => ['job>gcs', 4 + d, 4.8 + d, { back: 1, col: 'plum' }]), ['job>res', 6.8, 7.6, { col: 'moss' }], ['job>res', 7.1, 7.9, { col: 'moss' }], ['res>client', 8.8, 10.2, { text: ['result', '결과'], col: 'moss' }]],
});

/* ---------- storage is paid by the project that holds the data, a query by the project that runs it ---------- */
const BILLS = [['a', 1.2], ['b', 5.4], ['a', 9]]; // which project runs a query, and when
export const storageAndQueryCost = flow({
  size: [[720, 330], [400, 420]],
  dur: 14, still: 4.3,
  steps: [
    [0, 'Dataset D is stored in Project B, so Project B pays for the storage, all the time.', 'Dataset D는 Project B에 저장되어 있습니다. 저장 비용은 Project B가 계속 냅니다.'],
    [1.2, 'User 1 has been given access and queries the same dataset from Project A. This query is billed to Project A.', '접근 권한을 받은 User 1이 Project A에서 같은 dataset을 query합니다. 이 query 비용은 Project A가 냅니다.'],
    [5.4, 'User 2 runs the same query from Project B, and Project B pays for it.', 'User 2가 Project B에서 같은 query를 실행하면 비용은 Project B가 냅니다.'],
    [9, 'So the cost of storing data and the cost of querying it can be paid by different projects.', '이렇게 데이터를 저장하는 비용과 query하는 비용을 서로 다른 project가 나누어 낼 수 있습니다.'],
  ],
  frames: [{ at: [[10, 10, 340, 310], [6, 6, 190, 408]], label: 'Project A' }, { at: [[370, 10, 340, 310], [204, 6, 190, 408]], label: 'Project B' }],
  nodes: {
    data: { at: [[540, 78, 190, 74], [299, 78, 160, 76]], label: 'Dataset D', kind: 'store', col: 'cool' }, a: { at: [[180, 186, 190, 54], [101, 200, 160, 56]], label: ['Query of User 1', 'User 1의 query'], col: 'rust' }, b: { at: [[540, 186, 190, 54], [299, 200, 160, 56]], label: ['Query of User 2', 'User 2의 query'], col: 'ochre' },
  },
  edges: { 'data>a': { via: [[[180, 78]], [[101, 78]]] }, 'data>b': {} },
  runs: BILLS.flatMap(([k, s]) => [0, 0.35, 0.7, 1.05].map((d) => [`data>${k}`, s + d, s + d + 1.1, { col: k === 'a' ? 'rust' : 'ochre' }])),
  over(t) { // the meters: a bar grows with the bytes read, or with the time stored
    const { C, M } = g, used = (k) => BILLS.filter((b) => b[0] === k).reduce((a, b) => a + S(t, b[1] + 0.9, b[1] + 2.2), 0), W2 = M ? 160 : 300; [['a', M ? 21 : 30, 0], ['b', M ? 219 : 390, 1]].forEach(([k, x, own]) => { const y = M ? 268 : 236; text(tr('bill', '청구서'), x, y, 14, C.ink, { w: 600 }); [[tr('storage', 'storage'), own ? t / 14 : 0, C.cool], [tr('queries', 'query'), used(k) / 2.4, k === 'a' ? C.rust : C.ochre]].forEach(([s, v, col], i) => { const yy = y + (M ? 26 + i * 48 : 24 + i * 28), bx = M ? x : x + 74, bw = M ? W2 : W2 - 74; text(s, x, yy + (M ? 0 : 4), 13.5, C.muted); box(bx, M ? yy + 8 : yy - 7, bw, 14, alpha(col, 0.12), C.line, 1, 3); if (v > 0) box(bx, M ? yy + 8 : yy - 7, bw * clamp(v), 14, col, null, 0, 3); }); });
  },
});

/* ---------- Google Cloud services along the data lifecycle ---------- */
const STAGES = [
  [['Ingest', '수집'], 'faint', ['App Engine', 'Compute Engine', 'Kubernetes Engine', 'Cloud Functions', 'Cloud Run', 'Pub/Sub', 'Logging', 'Storage Transfer Service', 'BigQuery Data Transfer', 'Transfer Appliance']],
  [['Store', '저장'], 'cool', ['Cloud Storage', 'Cloud SQL', 'Datastore', 'Cloud Bigtable', 'BigQuery', 'Storage for Firebase', 'Cloud Firestore', 'Cloud Spanner']],
  [['Process and analyze', '처리와 분석'], 'ochre', ['Dataflow', 'Dataproc', 'Cloud Composer', 'BigQuery', 'AI Platform', 'Cloud Vision API', 'Cloud Speech API', 'Translate API', 'Natural Language API', 'Dataprep', 'Video Intelligence API']],
  [['Explore and visualize', '탐색과 시각화'], 'moss', ['Looker', 'Datalab', 'Looker Studio', 'BigQuery BI Engine', 'Sheets', 'Data Catalog']],
];
const PIPES = [[5, 4, 3, 2], [0, 0, 0, 1], [7, 0, 1, 0]]; // one service per stage
export const dataLifecycle = {
  size: [[720, 404], [400, 594]],
  dur: 13.5, still: 3.9,
  steps: [
    [0, 'Example 1: events come in through Pub/Sub, are stored and analyzed in BigQuery, and shown in Looker Studio.', '예시 1: Pub/Sub으로 이벤트를 받아 BigQuery에 저장하고 분석한 뒤, Looker Studio로 보여 줍니다.'],
    [4.5, 'Example 2: an App Engine application writes files to Cloud Storage, Dataflow processes them, and Datalab explores the result.', '예시 2: App Engine application이 Cloud Storage에 파일을 쓰고, Dataflow가 처리하고, Datalab에서 결과를 탐색합니다.'],
    [9, 'Example 3: Storage Transfer Service copies existing files to Cloud Storage, a Dataproc cluster processes them, and Looker shows them.', '예시 3: Storage Transfer Service가 기존 파일을 Cloud Storage로 옮기고, Dataproc cluster가 처리하고, Looker로 보여 줍니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, k = min(2, floor(t / 4.5)), u = t - k * 4.5, cw = M ? 190 : 174, pad = M ? 6 : 4, rh = M ? 23.5 : 32, ch = M ? 21 : 28, X = (s) => (M ? 6 + (s % 2) * 198 : 8 + s * 178), Y = (s) => (M ? (s < 2 ? 6 : 296) : 6), at = (s, i) => [X(s) + cw / 2, Y(s) + (M ? 28 : 34) + (i + 0.5) * rh];
    STAGES.forEach(([name, col, list], s) => { const n = M ? [10, 10, 11, 11][s] : 11; box(X(s), Y(s), cw, (M ? 34 : 40) + n * rh, alpha(C[col], 0.09), alpha(C[col], 0.55), 1.25, 7); text(tr(...name), X(s) + 10, Y(s) + 21, M ? 13 : 14, C.ink, { w: 600 }); list.forEach((v, i) => { const [cx, cy] = at(s, i), on = PIPES[k][s] === i ? S(u, 0.3 + s * 0.8, 0.6 + s * 0.8) * (k < 2 ? 1 - S(u, 4.2, 4.5) : 1) : 0; box(X(s) + pad, cy - ch / 2, cw - pad * 2, ch, C.sheet, null, 0, 4); box(X(s) + pad, cy - ch / 2, cw - pad * 2, ch, alpha(C.rust, 0.25 * on), on > 0.1 ? C.rust : C.line, 1 + on, 4); text(v, X(s) + (M ? 13 : 11), cy + 4.5, M ? 12.5 : v.length > 21 ? 13 : 13.5, C.ink, { w: on <= 0.5 ? 400 : v.length > 21 ? 500 : 600 }); }); });
    for (let s = 0; s < 3; s++) { const a = at(s, PIPES[k][s]), b = at(s + 1, PIPES[k][s + 1]), f = S(u, 0.6 + s * 0.8, 1.1 + s * 0.8), fade = k < 2 ? 1 - S(u, 4.2, 4.5) : 1; if (f <= 0 || !fade) continue; const wrapRow = M && s === 1, p = wrapRow ? [[X(1) + 6, a[1]], [200, a[1]], [200, b[1]], [X(2) + cw - 6, b[1]]] : [[a[0] + cw / 2 - 6, a[1]], [b[0] - cw / 2 + 6, b[1]]]; if (f >= 1) polyline(p, alpha(C.rust, fade), 2.25); packet(along(p, u > 3.1 ? clamp((u - 3.1) * 1.2) : f), {}); }
  },
};
