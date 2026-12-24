/** Figures for the posts on trees, recursion and graph search. Every run (traversal, threads, moves, counts) is computed here, once. */
import { g, PI, S, abs, alpha, arrow, box, clamp, disc, floor, lerp, line, max, min, sin, text, tr } from './kit.js';

/* ---------- binary trees ---------- */
/** Builds a tree from [name, left, right] and gives every node its inorder position x and its depth y. */
function grow(spec) {
  const nodes = {}, list = [], walk = (s, y, up) => { if (s == null) return null; const [id, l, r] = [].concat(s).length > 1 ? s : [[].concat(s)[0]], n = { id, y, up }; nodes[id] = n; n.l = walk(l, y + 1, id); n.x = list.length; list.push(id); n.r = walk(r, y + 1, id); return id; };
  return { root: walk(spec, 0, null), nodes, list, w: list.length - 1, h: max(...Object.values(nodes).map((n) => n.y)) };
}
/** Maps the nodes of a tree into a rectangle. */
const place = (T, x, y, w, h) => (id) => { const n = T.nodes[id]; return [x + (T.w ? n.x / T.w : 0.5) * w, y + (T.h ? n.y / T.h : 0) * h]; };
function edge(a, b, r, col, w = 1.75, k = 1) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d; line(a[0] + ux * r, a[1] + uy * r, lerp(a[0] + ux * r, b[0] - ux * r, k), lerp(a[1] + uy * r, b[1] - uy * r, k), col, w); }
/** A node: `on` fills it, `ring` marks the current one. */
function node([x, y], s, r, col, on = 0, ring = 0) {
  const { C } = g; disc(x, y, r, C.sheet); disc(x, y, r, alpha(col, 0.32 * on)); const { ctx } = g; ctx.beginPath(); ctx.arc(x, y, r, 0, PI * 2); ctx.strokeStyle = on > 0.5 ? col : C.faint; ctx.lineWidth = 1.5; ctx.stroke();
  if (ring) { ctx.beginPath(); ctx.arc(x, y, r + 4.5, 0, PI * 2); ctx.strokeStyle = alpha(C.rust, ring); ctx.lineWidth = 2.5; ctx.stroke(); }
  text(s, x, y + 0.5, r > 14 ? 16 : 13.5, C.ink, { al: 'center', bl: 'middle', w: 600 });
}
const edges = (T, P, r, col) => { for (const n of Object.values(T.nodes)) if (n.up != null) edge(P(n.up), P(n.id), r, col); };
/** A thread: a dashed curve from the empty link of one node (side −1 left, 1 right) up to another node. */
function thread(a, b, side, r, col, k = 1) {
  if (k <= 0) return; const { ctx } = g, s = [a[0] + side * r * 0.75, a[1] + r * 0.7], e = [b[0] - side * r * 0.3, b[1] + r + 5], q = [a[0] + side * max(r * 1.6, abs(b[0] - a[0]) * 0.75), a[1] + r * 1.7], c = [e[0], lerp(e[1], a[1], 0.55)];
  const at = (t) => [0, 1].map((i) => (1 - t) ** 3 * s[i] + 3 * (1 - t) ** 2 * t * q[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * e[i]);
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(...s); for (let i = 1; i <= 24; i++) ctx.lineTo(...at((i / 24) * k)); ctx.stroke(); ctx.setLineDash([]);
  if (k > 0.95) arrow(...at(0.93), ...e, col, 2); return at;
}
/** The visited nodes in order, as a row of cells. */
function output(label, list, total, x, y, w, col) {
  const { C, M } = g, lw = M ? 0 : 62, c = min(M ? 36 : 40, (w - lw) / total), y0 = M ? y + 8 : y; text(label, x, M ? y : y + 20, 14, C.muted);
  for (let i = 0; i < total; i++) { box(x + lw + i * c, y0, c - 4, 28, i < list.length ? alpha(col, 0.25) : null, i < list.length ? col : C.line, 1.25, 4); if (i < list.length) text(`${list[i]}`, x + lw + i * c + (c - 4) / 2, y0 + 15, 15, C.ink, { al: 'center', bl: 'middle', w: 600 }); }
}
/** Which event of a run is on at time t, and how far it is. */
const at = (n, t, t0, dt) => { const i = clamp(floor((t - t0) / dt), 0, n - 1); return [i, clamp((t - t0) / dt - i)]; };

/* ---------- recursion: every open call keeps a frame ---------- */
function traverse(T) {
  const ev = [], stack = [], seen = [], put = (kind, id) => ev.push({ kind, id, stack: [...stack], seen: [...seen] });
  const go = (id) => { if (id == null) return; const n = T.nodes[id]; stack.push(id); put('call', id); go(n.l); seen.push(id); put('visit', id); go(n.r); stack.pop(); put('return', id); };
  go(T.root); return ev;
}
const frames = (spec, dur, steps) => {
  const T = grow(spec), ev = traverse(T), n = T.list.length, top = max(...ev.map((e) => e.stack.length)), dt = (dur - 2.6) / ev.length;
  return {
    size: [[720, 330], [400, 380]], dur, still: dt * ev.findIndex((e) => e.stack.length === top) + 1.2, steps,
    draw(t) {
      const { C, W, H, M } = g, [i, f] = at(ev.length, t, 0.6, dt), e = t < 0.6 ? { stack: [], seen: [] } : ev[i], end = t > 0.6 + dt * ev.length, r = M ? 13 : 16, sw = M ? 118 : 190, sx = W - sw - (M ? 8 : 24), base = H - (M ? 74 : 62), hh = min(M ? 28 : 32, (base - 40) / top), high = max(0, ...ev.slice(0, t < 0.6 ? 0 : i + 1).map((v) => v.stack.length));
      const P = place(T, M ? 22 : 48, 34, sx - (M ? 60 : 130), H - (M ? 150 : 146));
      edges(T, P, r, C.line); T.list.forEach((id) => node(P(id), id, r, e.stack.includes(id) ? C.ochre : C.teal, e.stack.includes(id) || e.seen.includes(id) ? 1 : 0, !end && e.id === id ? 1 : 0));
      // the stack grows upwards; a frame drops in on a call and lifts off on a return
      text(tr('call stack', '호출 stack'), sx, 22, 14, C.muted); text(tr(`highest: ${high}`, `최대 ${high}개`), sx + sw, M ? base + 19 : 22, 14, C.ochre, { al: 'right', w: 600 });
      line(sx, base, sx + sw, base, C.ink, 1.5);
      const put = (id, j, k, dy) => { const y = base - (j + 1) * hh - dy; box(sx + 2, y + 2, sw - 4, hh - 4, alpha(C.ochre, 0.28 * k), alpha(C.ochre, k), 1.25, 4); text(`inorder(${id})`, sx + sw / 2, y + hh / 2 + 0.5, min(15, hh * 0.62), alpha(C.ink, k), { al: 'center', bl: 'middle' }); };
      e.stack.forEach((id, j) => { const k = e.kind === 'call' && j === e.stack.length - 1 ? S(f, 0, 0.7) : 1; put(id, j, k, (1 - k) * 18); });
      if (e.kind === 'return' && f < 0.7) { const k = 1 - S(f, 0, 0.7); put(e.id, e.stack.length, k, (1 - k) * 18); }
      output(tr('visited', '방문 순서'), e.seen, n, M ? 14 : 24, H - 42, M ? W - 20 : 480, C.teal);
    },
  };
};
export const perfectTree = frames([4, [2, 1, 3], [6, 5, 7]], 15, [
  [0, 'Every recursive call opens a stack frame, and the frame stays until the call returns.', '재귀 호출마다 stack frame이 하나 생기고, 호출이 끝날 때까지 남아 있습니다.'],
  [6, 'In a perfect tree with 7 nodes, at most 3 frames for nodes are open at once: the height, O(log n).', '노드가 7개인 perfect binary tree에서는 노드의 frame이 동시에 최대 3개입니다. 트리의 높이, 즉 O(log n)입니다.'],
]);
export const skewedTree = frames([3, null, [4, null, [6, null, [7, null, [9, null, [10, null, [11, null, [12, null, 14]]]]]]]], 16, [
  [0, 'In a skewed tree every node has only a right child, so each call makes the next one before it returns.', '치우친 트리에서는 모든 노드에 오른쪽 자식만 있으므로, 호출이 끝나기 전에 다음 호출이 이어집니다.'],
  [8.6, 'All 9 frames are open at once. The stack grows with the number of nodes: O(n).', '9개의 frame이 동시에 열려 있습니다. Stack이 노드 개수만큼 커지므로 O(n)입니다.'],
]);

/* ---------- a threaded binary tree ---------- */
const TB = grow(['F', ['B', 'A', ['D', 'C', 'E']], ['G', null, ['I', 'H', null]]]);
const THREADS = TB.list.flatMap((id, i) => { const n = TB.nodes[id], out = []; if (n.l == null && i) out.push([id, TB.list[i - 1], -1]); if (n.r == null && i < TB.list.length - 1) out.push([id, TB.list[i + 1], 1]); return out; });
/** Inorder without a stack: along a thread straight to the successor, else right once and then left as far as real links go. */
const HOPS = (() => { const N = TB.nodes, hops = []; let c = 'F'; while (N[c].l != null) { hops.push([c, N[c].l, 0]); c = N[c].l; } const seen = [c]; hops.at(-1).push(c); for (;;) { const n = N[c]; if (n.r == null) { const th = THREADS.find((q) => q[0] === c && q[2] === 1); if (!th) break; hops.push([c, th[1], 1, th[1]]); c = th[1]; } else { hops.push([c, n.r, 0]); c = n.r; while (N[c].l != null) { hops.push([c, N[c].l, 0]); c = N[c].l; } hops.at(-1).push(c); } seen.push(c); } return hops; })();
export const threadedTree = {
  size: [[720, 380], [400, 390]],
  dur: 18, still: 15,
  steps: [
    [0, 'Nine nodes have ten empty links.', '노드 9개에는 빈 link가 10개 있습니다.'],
    [1.6, 'An empty left link now points to the inorder predecessor, an empty right link to the successor. Only the two outermost stay empty.', '빈 왼쪽 link는 inorder 순서로 바로 앞 노드를, 빈 오른쪽 link는 바로 다음 노드를 가리킵니다. 양 끝의 둘만 비어 있습니다.'],
    [6.6, 'The traversal needs no stack: where the right link is a thread, it leads straight to the next node.', '이제 stack 없이 순회할 수 있습니다. 오른쪽 link가 thread이면 그대로 다음 노드로 갑니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, r = M ? 15 : 18, P = place(TB, M ? 24 : 70, 28, W - (M ? 48 : 140), H - (M ? 156 : 146)), [i, f] = at(HOPS.length, t, 7.2, 0.72), go = t >= 7.2, seen = go ? HOPS.slice(0, i + (f > 0.8 ? 1 : 0)).flatMap((h) => h.slice(3)) : [], h = HOPS[i];
    edges(TB, P, r, C.faint);
    // empty links: a short stub with a bar, until a thread replaces it
    for (const id of TB.list) for (const [side, v] of [[-1, TB.nodes[id].l], [1, TB.nodes[id].r]]) if (v == null) { const q = THREADS.findIndex((h2) => h2[0] === id && h2[2] === side), k = q < 0 ? 1 : 1 - S(t, 1.8 + q * 0.5, 2 + q * 0.5), [x, y] = P(id); if (k > 0) { const X = x + side * r * 1.05, Y = y + r * 1.45; line(x + side * r * 0.65, y + r * 0.78, X, Y, alpha(C.rust, k), 1.75); line(X - 5, Y, X + 5, Y, alpha(C.rust, k), 2.5); } }
    let path = null; THREADS.forEach(([a, b, side], q) => { const on = go && h[2] && h[0] === a && side === 1 && f < 1, fn = thread(P(a), P(b), side, r, on ? C.rust : alpha(side > 0 ? C.teal : C.plum, 0.9), S(t, 1.8 + q * 0.5, 2.5 + q * 0.5)); if (on) path = fn; });
    TB.list.forEach((id) => node(P(id), id, r, C.teal, seen.includes(id) ? 1 : 0, go && (f >= 1 || i >= HOPS.length ? h[1] === id : f < 0.05 && h[0] === id) ? 1 : 0));
    if (go && f < 1) { const k = S(f, 0, 0.8), p = path ? path(k) : [0, 1].map((q) => lerp(P(h[0])[q], P(h[1])[q], k)); if (k > 0.1 && k < 0.9) { disc(...p, 7, C.sheet); disc(...p, 5.5, C.rust); } }
    const ly = H - (M ? 74 : 62); output(tr('visited', '방문 순서'), seen, 9, M ? 14 : 24, H - 42, M ? W - 16 : 430, C.teal);
    if (!M) { line(484, ly + 18, 514, ly + 18, C.plum, 2, [5, 4]); text(tr('to predecessor', '바로 앞 노드로'), 522, ly + 23, 13.5, C.muted); line(484, ly + 40, 514, ly + 40, C.teal, 2, [5, 4]); text(tr('to successor', '바로 다음 노드로'), 522, ly + 45, 13.5, C.muted); }
    else { line(14, ly - 14, 38, ly - 14, C.plum, 2, [5, 4]); text(tr('to predecessor', '바로 앞 노드로'), 44, ly - 9, 13, C.muted); line(196, ly - 14, 220, ly - 14, C.teal, 2, [5, 4]); text(tr('to successor', '바로 다음 노드로'), 226, ly - 9, 13, C.muted); }
  },
};

/* ---------- Morris traversal: the algorithm itself, recorded step by step ---------- */
const MT = grow([6, [2, 1, [4, 3, 5]], [7, null, [9, 8, null]]]);
const MORRIS = (() => {
  const right = Object.fromEntries(MT.list.map((id) => [id, MT.nodes[id].r])), left = (id) => MT.nodes[id].l, ev = [], seen = []; let cur = MT.root;
  const threads = () => MT.list.filter((id) => right[id] !== MT.nodes[id].r).map((id) => [id, right[id]]), put = (kind, o = {}) => ev.push({ kind, cur, seen: [...seen], threads: threads(), ...o });
  while (cur != null) {
    if (left(cur) == null) { seen.push(cur); put('visit'); const to = right[cur], via = to !== MT.nodes[cur].r; put('go', { to, via }); cur = to; continue; }
    let p = left(cur); const path = [cur, p]; while (right[p] != null && right[p] !== cur) { p = right[p]; path.push(p); }
    put('search', { path });
    if (right[p] == null) { right[p] = cur; put('link', { path, th: p }); const to = left(cur); put('go', { to }); cur = to; } else { right[p] = MT.nodes[p].r; put('cut', { path, th: p }); seen.push(cur); put('visit'); const to = right[cur]; put('go', { to }); cur = to; }
  }
  put('end'); return ev;
})();
const SAY = { visit: ['visit', '방문'], link: ['add thread', 'thread 연결'], cut: ['remove thread', 'thread 제거'], search: ['find predecessor', '바로 앞 노드 찾기'], go: ['move', '이동'], end: ['cur = NULL', 'cur = NULL'] };
const MD = 15.4 / MORRIS.length;
export const morrisTraversal = {
  size: [[720, 370], [400, 390]],
  dur: 18, still: 0.6 + MD * (MORRIS.findIndex((e) => e.seen.length === 3 && e.kind === 'visit') + 0.6),
  steps: [
    [0, 'cur has a left child: find the last node of the left subtree and thread its empty right link back to cur. Then go left.', 'cur에 왼쪽 자식이 있으면 왼쪽 subtree의 마지막 노드를 찾아 빈 오른쪽 link를 cur로 잇습니다. 그다음 왼쪽으로 갑니다.'],
    [0.6 + MD * MORRIS.findIndex((e) => e.kind === 'visit'), 'No left child: visit cur and follow the right link, which may be a thread back up. When the search meets an existing thread, the left subtree is done: remove the thread, visit cur, go right.', '왼쪽 자식이 없으면 cur를 방문하고 오른쪽 link를 따라갑니다. Thread라면 위로 돌아갑니다. 이미 있는 thread를 만나면 왼쪽 subtree가 끝난 것이므로 thread를 지우고 cur를 방문한 뒤 오른쪽으로 갑니다.'],
    [0.6 + MD * MORRIS.length, 'Every node was visited in order, and the tree is back to its original shape.', '모든 노드를 순서대로 방문했고, 트리도 원래 모양으로 돌아왔습니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, r = M ? 15 : 18, P = place(MT, M ? 26 : 70, M ? 36 : 40, W - (M ? 52 : 140), H - (M ? 158 : 160)), [i, f] = at(MORRIS.length, t, 0.6, MD), e = MORRIS[i], before = i ? MORRIS[i - 1].seen : [];
    edges(MT, P, r, C.faint); const seen = e.kind === 'visit' && f < 0.3 ? before : e.seen, pos = [0, 1].map((q) => { if (e.kind !== 'go' || e.to == null) return P(e.cur ?? 9)[q]; return 0; });
    let p = pos; const curves = {}; for (const [a, b] of e.threads) curves[a] = thread(P(a), P(b), 1, r, e.via && e.cur === a ? C.rust : C.teal, e.kind === 'link' && e.th === a ? S(f, 0, 0.8) : 1);
    if (e.kind === 'cut' && f < 0.8) thread(P(e.th), P(e.cur), 1, r, alpha(C.rust, 1 - S(f, 0.3, 0.8)), 1 - S(f, 0.2, 0.8));
    if (e.kind === 'go' && e.to != null) p = e.via && curves[e.cur] ? curves[e.cur](S(f, 0, 0.9)) : [0, 1].map((q) => lerp(P(e.cur)[q], P(e.to)[q], S(f, 0, 0.9)));
    MT.list.forEach((id) => node(P(id), id, r, C.teal, seen.includes(id) ? 1 : 0, e.kind === 'visit' && e.cur === id ? 1 : 0));
    // the search for the predecessor: one step left, then right as far as possible
    if (e.path && e.kind !== 'cut') { const k = e.kind === 'search' ? S(f, 0, 0.95) * (e.path.length - 1) : e.path.length - 1, j = min(e.path.length - 2, floor(k)), q = [0, 1].map((d) => lerp(P(e.path[j])[d], P(e.path[j + 1])[d], k - j)); const { ctx } = g; ctx.beginPath(); ctx.arc(...q, r + 4, 0, PI * 2); ctx.strokeStyle = C.plum; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]); }
    if (e.kind !== 'end') { const q = [p[0], p[1] - r - 6]; const { ctx } = g; ctx.beginPath(); ctx.arc(...p, r + 4.5, 0, PI * 2); ctx.strokeStyle = C.rust; ctx.lineWidth = 2.5; ctx.stroke(); text('cur', q[0], q[1] - 3, 15, C.rust, { al: 'center', w: 600 }); }
    const s = tr(...SAY[e.kind]), col = e.kind === 'cut' ? C.rust : e.kind === 'search' ? C.plum : C.teal; output(tr('visited', '방문 순서'), seen, 9, M ? 14 : 24, H - 42, M ? W - 16 : 430, C.teal); M ? text(s, W - 14, H - 42, 14.5, col, { al: 'right', w: 600 }) : text(s, W - 24, H - 22, 17, col, { al: 'right', w: 600 });
  },
};

/* ---------- a binary search tree: build, insert, delete ---------- */
const KEYS = [8, 3, 10, 1, 6, 14, 4, 7, 13], BT = grow([8, [3, 1, [6, 4, 7]], [10, null, [14, 13, 15]]]);
const route = (key) => { const p = [BT.root]; while (p.at(-1) !== key) { const n = BT.nodes[p.at(-1)]; p.push(key < n.id ? n.l : n.r); } return p; };
const JOBS = (() => { let t = 0.4; return [...KEYS.map((k) => ['add', k]), ['add', 15], ['del', 13]].map(([op, k], i) => { const p = route(k), d = i < 9 ? 0.35 + 0.19 * p.length : 0.6 + 0.6 * p.length, t0 = i === 9 ? t + 0.6 : i === 10 ? t + 0.5 : t; t = t0 + d; return { op, k, p, t0, d }; }); })();
const [INS, DEL] = JOBS.slice(9), BEND = +(DEL.t0 + DEL.d).toFixed(1);
export const bstOperations = {
  size: [[720, 370], [400, 380]],
  dur: BEND + 2, still: INS.t0 + INS.d * 0.8,
  steps: [
    [0, 'The keys arrive as 8, 3, 10, 1, 6, 14, 4, 7, 13. A smaller key goes left, a larger one goes right, down to an empty place.', '키가 8, 3, 10, 1, 6, 14, 4, 7, 13 순서로 들어옵니다. 작으면 왼쪽, 크면 오른쪽으로 내려가 빈자리에 놓입니다.'],
    [INS.t0, 'Insert 15: larger than 8, 10 and 14, so it becomes the right child of 14.', '15를 삽입합니다. 8, 10, 14보다 크므로 14의 오른쪽 자식이 됩니다.'],
    [DEL.t0, 'Delete 13: the search finds a leaf, so the left link of 14 is set to None.', '13을 삭제합니다. 찾아간 노드가 leaf이므로 14의 왼쪽 link를 None으로 바꾸면 됩니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, r = M ? 16 : 20, P = place(BT, M ? 24 : 80, M ? 74 : 78, W - (M ? 48 : 160), H - (M ? 142 : 136)), done = (j) => t >= j.t0 + j.d, job = JOBS.find((j) => t < j.t0 + j.d && t >= j.t0), gone = S(t, BEND - 0.7, BEND - 0.1);
    const here = (id) => JOBS.some((j) => j.op === 'add' && j.k === id && done(j)) && !(id === 13 && gone >= 1);
    KEYS.forEach((k, i) => { const c = M ? 38 : 44, x = W / 2 + (i - 4) * c, now = job === JOBS[i], past = done(JOBS[i]); box(x - c / 2 + 2, 8, c - 4, 30, now ? alpha(C.rust, 0.25) : null, now ? C.rust : C.line, 1.25, 4); text(`${k}`, x, 23.5, 15, now ? C.ink : past ? C.faint : C.muted, { al: 'center', bl: 'middle', w: now ? 700 : 400 }); });
    for (const id of BT.list) { const n = BT.nodes[id]; if (n.up != null && here(id)) edge(P(n.up), P(id), r, id === 13 ? alpha(C.faint, 1 - gone) : C.faint); }
    if (gone > 0) { const [x, y] = P(14), X = x - r * 1.25, Y = y + r * 1.9, k = S(t, BEND - 0.3, BEND); line(x - r * 0.55, y + r * 0.85, X, Y, alpha(C.rust, k), 2); line(X - 6, Y, X + 6, Y, alpha(C.rust, k), 3); text('None', X - 2, Y + 18, 14, alpha(C.rust, k), { al: 'center' }); }
    for (const id of BT.list) if (here(id)) { const a = id === 13 ? 1 - gone : 1; if (a > 0) { g.ctx.globalAlpha = a; node(P(id), id, r, C.teal, 1, 0); g.ctx.globalAlpha = 1; } }
    if (job) {
      const steps = job.p.length - 1, f = clamp((t - job.t0) / (job.d - (job.op === 'del' ? 1 : 0.15))) * (steps + 0.6), j = min(steps, floor(f)), k = S(f - j, 0.35, 0.95), a = P(job.p[j]), b = P(job.p[min(steps, j + 1)]), x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), v = job.p[j];
      if (job.op === 'add') { const off = j < steps ? -r - 16 : lerp(-r - 16, 0, S(f - j, 0, 0.5)) * (steps ? 1 : 0), ox = lerp(0, 0, k); for (let q = 0; q < j; q++) edge(P(job.p[q]), P(job.p[q + 1]), r, alpha(C.rust, 0.8), 2.5); const Y = y + (j === steps - 1 ? lerp(off, 0, k) : j === steps ? 0 : off); disc(x + ox, Y, r - 2, C.rust); text(`${job.k}`, x, Y + 0.5, 15, C.bg, { al: 'center', bl: 'middle', w: 700 }); } else if (gone < 1) { for (let q = 0; q < j; q++) edge(P(job.p[q]), P(job.p[q + 1]), r, alpha(C.rust, 0.8), 2.5); const { ctx } = g; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, PI * 2); ctx.strokeStyle = alpha(C.rust, 1 - gone); ctx.lineWidth = 2.5; ctx.stroke(); }
      const s = j < steps ? `${job.k} ${job.k < v ? '<' : '>'} ${v}  →  ${job.k < v ? tr('left', '왼쪽') : tr('right', '오른쪽')}` : job.op === 'del' ? tr('found: remove the leaf', '찾음: leaf 제거') : tr('empty place', '빈자리'); text(s, W / 2, H - 14, 17, C.rust, { al: 'center', w: 600 });
    }
  },
};

/* ---------- unique BSTs: choose a root, multiply the counts of the two sides ---------- */
/** Every BST with the keys a…b, as [root, left, right]. */
const shapes = (a, b) => { if (a > b) return [null]; const out = []; for (let i = a; i <= b; i++) for (const l of shapes(a, i - 1)) for (const r of shapes(i + 1, b)) out.push([i, l, r]); return out; };
const NB = 4, CASES = Array.from({ length: NB }, (_, k) => { const i = k + 1, L = shapes(1, i - 1), R = shapes(i + 1, NB); return { i, L, R, from: 0, pairs: L.flatMap((l, a) => R.map((r, b) => [a, b, [i, l, r]])) }; });
CASES.reduce((s, c) => { c.from = s; return s + c.pairs.length; }, 0);
const TOTAL = CASES.at(-1).from + CASES.at(-1).pairs.length, CT = 3.5;
/** A small tree; keys lo…lo + n − 1 spread over the width w. */
function mini(tree, x, y, w, lo, n, dy, col, rootCol, keys = 1) {
  if (!tree) return; const px = (k) => x + (k - lo + 0.5) * (w / n), r = keys ? 9 : min(4.5, w / n / 2.2), walk = ([k, a, b], d) => { for (const c of [a, b]) if (c) { line(px(k), y + d * dy, px(c[0]), y + (d + 1) * dy, g.C.faint, 1.25); walk(c, d + 1); } disc(px(k), y + d * dy, r, g.C.sheet); disc(px(k), y + d * dy, r, d ? alpha(col(k), keys ? 0.4 : 1) : rootCol); if (keys) text(`${k}`, px(k), y + d * dy + 0.5, 12, g.C.ink, { al: 'center', bl: 'middle', w: 600 }); };
  walk(tree, 0);
}
export const uniqueBst = {
  size: [[720, 400], [400, 500]],
  dur: NB * CT + 2.4, still: CT * 2.8,
  steps: [
    [0, 'Pick key i as the root. The i − 1 smaller keys must go to the left subtree, the n − i larger ones to the right.', 'i를 root로 고릅니다. 더 작은 i − 1개는 왼쪽 subtree로, 더 큰 n − i개는 오른쪽 subtree로 갑니다.'],
    [CT, 'Any left shape can be combined with any right shape, so the counts are multiplied: F(i, n) = G(i − 1) × G(n − i).', '왼쪽 모양과 오른쪽 모양은 자유롭게 짝지을 수 있으므로 개수를 곱합니다. F(i, n) = G(i − 1) × G(n − i)입니다.'],
    [NB * CT, 'The sum over all roots is G(4) = 5 + 2 + 2 + 5 = 14.', '모든 root에 대해 더하면 G(4) = 5 + 2 + 2 + 5 = 14입니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, q = min(NB - 1, floor(t / CT)), k = t >= NB * CT ? CT : t - q * CT, { i, L, R, pairs, from } = CASES[q], end = t >= NB * CT, gap = M ? 62 : 92, X = (n) => W / 2 + (n - (NB + 1) / 2) * gap, y = 34, side = (n) => (n < i ? C.teal : n > i ? C.moss : C.rust);
    const made = clamp(floor((k - 1.3) / (1.7 / pairs.length)) + 1, 0, pairs.length), now = made > 0 && k < 3.1 ? pairs[made - 1] : null, a = S(k, 0.2, 0.7);
    // the keys, split by the root
    for (const [lo, hi, col] of [[1, i - 1, C.teal], [i + 1, NB, C.moss]]) if (lo <= hi) box(X(lo) - 27, y - 24, X(hi) - X(lo) + 54, 48, alpha(col, 0.14 * a), alpha(col, a), 1.25, 10);
    for (let n = 1; n <= NB; n++) node([X(n), y], n, 17, side(n), a, 0); if (a > 0) { const { ctx } = g; ctx.beginPath(); ctx.arc(X(i), y, 22, 0, PI * 2); ctx.strokeStyle = alpha(C.rust, a); ctx.lineWidth = 2.5; ctx.stroke(); }
    text(`root i = ${i}`, X(i), y + 42, 15, C.rust, { al: 'center', w: 600 });
    // all shapes of both sides
    const zone = (list, x0, w, lo, n, col, label, hit) => { text(label, x0 + w / 2, 106, M ? 14 : 15.5, C.ink, { al: 'center', w: 600 }); const cw = min(n > 2 ? (M ? 38 : 62) : M ? 50 : 72, w / list.length); list.forEach((s, j) => { const x = x0 + w / 2 + (j - list.length / 2) * cw; if (now && hit === j) box(x + 1, 116, cw - 2, 76, alpha(C.ochre, 0.25), C.ochre, 1.25, 5); if (s) mini(s, x + 3, 130, cw - 6, lo, n, 23, () => col, alpha(col, 0.4), !(M && n > 2)); else text('∅', x + cw / 2, 158, 18, C.muted, { al: 'center', bl: 'middle' }); }); };
    const half = M ? W / 2 - 6 : W / 2 - 20, wl = i === 1 && M ? 170 : i === NB && M ? 220 : half; zone(L, 4, wl, 1, i - 1, C.teal, `G(${i - 1}) = ${L.length}`, now?.[0]); zone(R, wl + 8 + (M ? 0 : 32), W - wl - 12 - (M ? 0 : 32), i + 1, NB - i, C.moss, `G(${NB - i}) = ${R.length}`, now?.[1]); text('×', wl + (M ? 6 : 20), 106, 18, C.muted, { al: 'center' });
    const ey = 226; text(end ? `G(4) = 5 + 2 + 2 + 5 = ${TOTAL}` : `F(${i}, ${NB}) = G(${i - 1}) × G(${NB - i}) = ${L.length} × ${R.length} = ${pairs.length}`, W / 2, ey, M ? 17 : 19, C.ink, { al: 'center', w: 600 });
    // the trees built so far
    const cols = M ? 7 : TOTAL, cw = (W - (M ? 12 : 24)) / cols, rows = M ? 2 : 1, ty = M ? 272 : 272, count = from + made; line(M ? 8 : 14, ty - 22, W - (M ? 8 : 14), ty - 22, C.line, 1);
    CASES.forEach((c, n) => c.pairs.forEach(([, , tree], j) => { const id = c.from + j; if (id >= count) return; const x = (M ? 6 : 12) + (id % cols) * cw, yy = ty + floor(id / cols) * 100, fresh = n === q && j === made - 1 && now; if (fresh) box(x + 1, yy - 12, cw - 2, 84, alpha(C.ochre, 0.25), C.ochre, 1.25, 5); mini(tree, x + 3, yy, cw - 6, 1, NB, 19, (key) => (key < c.i ? C.teal : C.moss), C.rust, 0); }));
    if (!M) CASES.forEach((c, n) => { if (count < c.from + c.pairs.length) return; const x1 = 12 + c.from * cw + 6, x2 = 12 + (c.from + c.pairs.length) * cw - 6; line(x1, 352, x2, 352, C.rust, 1.5); text(tr(`root ${c.i}: ${c.pairs.length}`, `root ${c.i}: ${c.pairs.length}개`), (x1 + x2) / 2, 372, 14, C.rust, { al: 'center', w: 600 }); });
    text(tr(`${count} trees`, `${count}개`), W - (M ? 10 : 14), H - (M ? 14 : 6), 15, C.muted, { al: 'right', w: 600 });
  },
};

/* ---------- a search tree explored depth first ---------- */
const GT = ['A', ['B', ['F', '11', '12', '9', '7'], ['G', '15'], ['H', '13'], ['I', '17']], ['C', ['J', ['N', '10', '?', '?', '?'], 'O', 'P', 'Q'], 'K', 'L', 'M'], 'D', 'E'];
const SEARCH = (() => { // x of a node is the middle of its children
  const list = []; let col = 0; const walk = (s, y, up) => { const [id, ...kids] = [].concat(s), n = { id, y, up, leaf: /\d|\?/.test(id) }; list.push(n); if (kids.length) { const c = kids.map((q) => walk(q, y + 1, n)); n.x = (c[0].x + c.at(-1).x) / 2; } else { n.x = col; col++; } return n; };
  walk(GT, 0, null); const w = max(...list.map((n) => n.x)); list.forEach((n) => { n.x /= w; });
  const order = list.slice(0, 1 + list.findIndex((n) => n.id === '10')), path = []; // depth first, up to the leaf 10: down and back up again
  order.forEach((n, i) => { if (!i) return; let p = order[i - 1]; while (p !== n.up) { path.push([p, p.up, 0]); p = p.up; } path.push([n.up, n, 1]); }); return { list, path, order };
})();
export const searchTree = {
  size: [[720, 330], [400, 330]],
  dur: 17, still: 15.5,
  steps: [
    [0, 'The search goes down to a leaf first, then steps back and tries the next branch.', '탐색은 먼저 leaf까지 내려간 다음, 한 단계 되돌아와 다음 가지를 시도합니다.'],
    [7.5, 'Each node opens several new branches, and every one of them has to be followed.', '노드마다 새로운 가지가 여러 개 생기고, 그 가지를 모두 따라가야 합니다.'],
    [14.6, 'Leaves marked ? are still to come. With 6 branches at every level, n levels end in 6ⁿ leaves.', '?로 표시한 leaf는 아직 보지 않은 곳입니다. 층마다 가지가 6개라면 n층 아래의 leaf는 6ⁿ개입니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, { list, path, order } = SEARCH, r = M ? 10 : 15, m = M ? 14 : 34, P = (n) => [m + n.x * (W - 2 * m), 26 + n.y * ((H - (M ? 78 : 76)) / 4)], [i, f] = at(path.length, t, 0.8, 13.6 / path.length), k = t < 0.8 ? 0 : S(f, 0, 0.9), [a, b, down] = path[i];
    const seen = new Set([order[0], ...path.slice(0, i + (k > 0.8 ? 1 : 0)).filter((p) => p[2]).map((p) => p[1])]), open = new Set(); let c = k > 0.5 ? b : a; while (c) { open.add(c); c = c.up; }
    for (const n of list) if (n.up) { const on = seen.has(n), here = open.has(n); edge(P(n.up), P(n), n.leaf ? r * 0.8 : r, here ? C.rust : on ? C.teal : C.line, here ? 3 : 1.5); }
    for (const n of list) { const p = P(n), on = seen.has(n); if (n.leaf) text(n.id, p[0], p[1] + 1, M ? 13 : 15, on ? C.ink : C.faint, { al: 'center', bl: 'middle', w: on ? 700 : 400 }); else node(p, n.id, r, open.has(n) ? C.rust : C.teal, on ? 1 : 0, 0); }
    if (k > 0.15 && k < 0.85) { const [p, q] = [P(a), P(b)]; disc(lerp(p[0], q[0], k), lerp(p[1], q[1], k), 7, C.sheet); disc(lerp(p[0], q[0], k), lerp(p[1], q[1], k), 5.5, down ? C.rust : C.ochre); }
    text(tr(`visited: ${seen.size} of ${list.length}`, `방문 ${seen.size} / ${list.length}`), W - 12, H - 10, 15, C.ink, { al: 'right', w: 600 });
    text(t < 0.8 || t > 14.4 ? '' : down ? tr('go down', '내려가기') : tr('step back', '되돌아가기'), 12, H - 10, 15, down ? C.rust : C.ochre, { w: 600 });
  },
};

/* ---------- topological order: the two cases for an edge (u, v) ---------- */
const topo = (first, steps) => {
  // call and return times of the DFS, in ticks: first case u calls v, second case v is finished before u is called
  const span = first ? { S: [0, 5], U: [1, 4], V: [2, 3] } : { S: [0, 3], V: [1, 2], U: [4, 5] }, fin = Object.keys(span).sort((a, b) => span[a][1] - span[b][1]), t0 = 1, dt = 1.35, T = (q) => t0 + q * dt, end = T(5) + 0.6;
  return {
    size: [[720, 290], [400, 430]], dur: 14.5, still: 13, steps: steps.map(([q, ...s]) => [q < 0 ? end : q && T(q), ...s]),
    draw(t) {
      const { C, W, H, M } = g, r = M ? 20 : 23, G = first ? { S: [40, 50], U: [150, 104], V: [264, 104] } : { S: [40, 76], V: [186, 128], U: [264, 40] }, ox = M ? 34 : 6, now = (t - t0) / dt, open = (n) => now >= span[n][0] && now < span[n][1], over = (n) => now >= span[n][1], cur = ['V', 'U', 'S'].filter(open).sort((a, b) => span[b][0] - span[a][0])[0];
      const P = (n) => [G[n][0] + ox, G[n][1] + (M ? 0 : 50)], seg = (a, b, k, dash) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], p = [a[0] + u[0] * r, a[1] + u[1] * r], e = [b[0] - u[0] * (dash === 2 ? 0 : r + 2), b[1] - u[1] * (dash === 2 ? 0 : r + 2)]; dash ? line(...p, ...e, C.faint, 2, [2, 6]) : arrow(...p, ...e, C.ink, 2); if (k > 0 && k < 1) { disc(lerp(p[0], e[0], k), lerp(p[1], e[1], k), 7, C.sheet); disc(lerp(p[0], e[0], k), lerp(p[1], e[1], k), 5.5, C.rust); } };
      const pass = (q) => clamp((now - q + 0.45) / 0.45), back = (q) => 1 - clamp((now - q) / 0.45), hop = (q1, q2) => (now < q1 ? pass(q1) : back(q2));
      if (first) { seg(P('S'), P('U'), hop(1, 4), 1); seg(P('U'), P('V'), hop(2, 3)); seg(P('V'), [P('V')[0] + 62, P('V')[1] + 38], 0, 2); } else { seg(P('S'), P('V'), hop(1, 2), 1); const k = clamp((now - 4.15) / 0.7), look = k < 0.5 ? k * 2 : 2 - k * 2; seg(P('U'), P('V'), look); if (k > 0) text(tr('v already visited', 'v는 이미 방문'), P('V')[0], P('V')[1] + r + 22, 14, alpha(C.rust, S(k, 0.4, 0.6)), { al: 'center' }); }
      for (const n of 'SUV') { const c = open(n) ? C.ochre : C.teal, [x, y] = P(n); node([x, y], n.toLowerCase(), r, c, open(n) || over(n) ? 1 : 0, cur === n ? 1 : 0); }
      // the open time of every call
      const bx = M ? 74 : 412, bw = W - bx - (M ? 14 : 20), by = M ? 214 : 38, rh = 38, u = bw / 5.2; text(tr('time →', '시간 →'), bx, by - 12, 13.5, C.muted);
      ['S', 'U', 'V'].forEach((n, i) => { const y = by + i * rh, [a, b] = span[n], x = bx + a * u; text(`DFS(${n.toLowerCase()})`, bx - 8, y + 18, 14, C.ink, { al: 'right' }); line(bx, y + 13, bx + bw, y + 13, C.line, 1); const e = clamp(now, a, b); if (now > a) box(x, y, max(3, (e - a) * u), 26, alpha(over(n) ? C.teal : C.ochre, 0.4), over(n) ? C.teal : C.ochre, 1.25, 4); if (over(n)) text(`${fin.indexOf(n) + 1}`, bx + b * u + (b === 5 ? -10 : 10), y + 18, 14, C.ink, { al: 'center', w: 700 }); });
      // finish order, then the same list reversed
      const ly = M ? 364 : 214, flip = S(t, end + 0.6, end + 2.6), lx = M ? 74 : 412, cw = 74; const [tx, ty, al] = M ? [14, ly - 12, 'left'] : [lx - 8, ly + 26, 'right']; text('finish order', tx, ty, 14, alpha(C.muted, 1 - flip * 2), { al }); text(tr('reversed', '뒤집은 순서'), tx, ty, 14, alpha(C.rust, flip * 2 - 1), { al, w: 600 });
      const slot = (n) => lx + 26 + lerp(fin.indexOf(n), 2 - fin.indexOf(n), flip) * cw; fin.forEach((n) => { if (!over(n)) return; const lift = sin(PI * flip) * (fin.indexOf(n) - 1) * 26; node([slot(n), ly + 20 + lift], n.toLowerCase(), 19, C.teal, 1, 0); });
      if (flip >= 1) { const k = S(t, end + 2.7, end + 3.4), a = slot('U'), b = slot('V'), { ctx } = g, y = ly + 42; ctx.globalAlpha = k; ctx.strokeStyle = C.rust; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a, y); ctx.quadraticCurveTo((a + b) / 2, y + 34, b - 5, y + 5); ctx.stroke(); { const w = Math.hypot((b - a) / 2, 32); arrow(b - (12 * (b - a)) / 2 / w, y + 2 + (12 * 32) / w, b, y + 2, C.rust, 2); } ctx.globalAlpha = 1; text('f(u) < f(v)', lx + 26 + cw * 2 + 36, ly + 26, M ? 15 : 16, alpha(C.rust, k), { w: 600 }); }
    },
  };
};
export const dfsUFirst = topo(true, [
  [0, 'The search reaches u first. v has not been visited yet.', '탐색이 u에 먼저 도착합니다. v는 아직 방문하지 않았습니다.'],
  [2, 'DFS(u) calls DFS(v), so DFS(v) must finish before DFS(u) can.', 'DFS(u)가 DFS(v)를 호출하므로 DFS(v)가 끝나야 DFS(u)가 끝날 수 있습니다.'],
  [-1, 'In the finish order v comes before u. Reversed, u comes before v.', 'Finish order에서는 v가 u보다 먼저 나옵니다. 뒤집으면 u가 v보다 앞에 옵니다.'],
]);
export const dfsVFirst = topo(false, [
  [0, 'The search reaches v first, by a path that does not pass through u.', '탐색이 u를 거치지 않는 경로로 v에 먼저 도착합니다.'],
  [2, 'DFS(v) finishes before DFS(u) is even called. Later u finds v already visited.', 'DFS(u)를 호출하기도 전에 DFS(v)가 끝납니다. 나중에 u에서 보면 v는 이미 방문한 상태입니다.'],
  [-1, 'Again v finishes before u, and the reversed order puts u before v.', '이번에도 v가 u보다 먼저 끝나고, 뒤집은 순서에서는 u가 v보다 앞에 옵니다.'],
]);

/* ---------- fact(4): frames pushed down to the base case and popped with their values ---------- */
const FN = 4, FACT = [1, 1, 2, 6, 24]; for (let i = 1; i <= FN; i++) FACT[i] = i * (FACT[i - 1] || 1);
const FC = 1.05, FR = 1.35, F0 = 0.8, FBASE = F0 + FN * FC + 0.8; // time of a call, of a return, and of the first return
export const factorialFrames = {
  size: [[720, 236], [400, 470]],
  dur: 14, still: FBASE + 1.7 * FR,
  steps: [
    [0, 'Every call of fact opens a new frame with its own n. The caller waits.', 'fact를 호출할 때마다 자기만의 n을 가진 새 frame이 생깁니다. 호출한 쪽은 기다립니다.'],
    [F0 + 3 * FC, 'n = 1 is the base case. It returns 1 without another call.', 'n = 1은 base case입니다. 더 호출하지 않고 1을 반환합니다.'],
    [FBASE, 'Each frame is removed when it returns, and its value goes back to the caller: 1, 2, 6, 24.', 'Frame은 값을 반환하면서 사라지고, 그 값은 호출한 쪽으로 돌아갑니다. 1, 2, 6, 24 순서입니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, n = FN + 1, bw = M ? 372 : 130, gap = M ? 12 : (W - 24 - n * bw) / (n - 1), bh = M ? 74 : 186, y0 = 40;
    // wide: frames from left to right; narrow: the newest frame on top
    const at2 = (i) => (M ? [14, H - 10 - (i + 1) * (bh + gap) + gap] : [12 + i * (bw + gap), y0]);
    for (let i = 0; i < n; i++) {
      const v = FN + 1 - i, [x, y] = at2(i), open = i ? S(t, F0 + (i - 1) * FC, F0 + (i - 1) * FC + 0.55) : 1, ret = FBASE + (FN - i) * FR, shut = i ? S(t, ret + 0.35, ret + 0.95) : 0, a = open * (1 - shut), got = i < FN && t > ret - FR + 0.95, active = open >= 1 && !shut && (i === FN || t < F0 + i * FC || got), base = i === FN;
      if (a > 0) {
        const dx = M ? 0 : (1 - open) * -30, dy = M ? (1 - open) * -12 : 0; box(x + dx, y + dy, bw, bh, alpha(i ? C.ochre : C.teal, 0.14 * a), alpha(i ? C.ochre : C.teal, (active ? 1 : 0.55) * a), active ? 2.25 : 1.25, 6);
        text(i ? `fact(${v})` : 'Global scope', x + 11 + dx, y + 25 + dy, 16, alpha(C.ink, a), { w: 600 });
        const nx = M ? x + 150 : x + 11, ny = M ? y + 10 + dy : y + 46; text(i ? 'n' : 'fact', nx + dx, ny + 21, 16, alpha(C.muted, a)); const cx = nx + (i ? 20 : 40) + dx; box(cx, ny, i ? 40 : M ? 76 : 70, 31, alpha(C.sheet, a), alpha(C.faint, a), 1, 4); text(i ? `${v}` : tr('code', '코드'), cx + (i ? 20 : M ? 38 : 35), ny + 21, i ? 18 : 14.5, alpha(C.ink, a), { al: 'center', w: i ? 600 : 400 });
        // the expression, before and after the value arrives
        const ex = x + 11 + dx, ey = M ? y + 60 + dy : y + 108, s0 = i ? (base ? 'return 1' : `return ${v} * fact(${v - 1})`) : 'print(fact(4))', s1 = i ? `return ${v} * ${FACT[v - 1]}` : `print(${FACT[FN]})`, k = got ? S(t, ret - FR + 0.95, ret - FR + 1.25) : 0;
        text(s0, ex, ey, M ? 15 : 14, alpha(C.ink, a * (M && k > 0 ? 1 - k : k > 0 ? 0.45 : 1))); if (k > 0) text(s1, ex, M ? ey : ey + 28, 16, alpha(C.rust, a * k), { w: 600 }); if (base) text('base case', M ? x + bw - 12 : ex, M ? ey : ey + 28, 15, alpha(C.rust, a), { w: 600, al: M ? 'right' : 'left' });
      }
      if (i && shut > 0) box(x, y, bw, bh, null, alpha(C.line, shut), 1, 6);
      // the call on its way down, the value on its way back
      const [px, py] = at2(i ? i - 1 : 0), call = clamp((t - (F0 + (i - 1) * FC) + 0.35) / 0.6), back = clamp((t - ret) / 0.95);
      if (i && back > 0 && back < 1) { const k = back * back * (3 - 2 * back), X = M ? x + bw - 60 : lerp(x + 40, px + 90, k), Y = M ? lerp(y + 30, py + 52, k) : y + bh - 34 - sin(PI * k) * 14; box(X - 20, Y - 16, 40, 32, C.rust, null, 0, 16); text(`${FACT[v]}`, X, Y + 1, 17, C.bg, { al: 'center', bl: 'middle', w: 700 }); }
      if (i && call > 0 && call < 1) M ? arrow(x + bw - 60, py + 4, x + bw - 60, y + bh - 8, C.ochre, 2.5, call) : arrow(px + bw - 22, y0 + bh - 22, x + 12, y0 + bh - 22, C.ochre, 2.5, call);
    }
    const depth = clamp(floor((t - F0) / FC) + 1, 0, FN) - clamp(floor((t - FBASE - 0.6) / FR) + 1, 0, FN); text(tr(`frames of fact: ${depth}`, `fact의 frame: ${depth}개`), M ? 14 : 12, M ? 22 : 26, 15, C.ochre, { w: 600 }); if (!M) text(tr('stack grows this way →', 'stack이 커지는 방향 →'), W - 12, 26, 14, C.muted, { al: 'right' });
  },
};

/* ---------- the Tower of Hanoi, moved by the program of the post ---------- */
const HN = 4, MOVES = []; { const towers = (n, fr, to, spare, top) => { if (n === 1) MOVES.push([fr, to, top]); else { towers(n - 1, fr, spare, to, top ?? 0); towers(1, fr, to, spare, top ?? 1); towers(n - 1, spare, to, fr, top ?? 2); } }; towers(HN, 0, 1, 2); }
/** The pegs before every move, disks from the bottom up. */
const PEGS = MOVES.reduce((all, [a, b]) => { const p = all.at(-1).map((q) => [...q]); p[b].push(p[a].pop()); all.push(p); return all; }, [[[4, 3, 2, 1], [], []]]);
const HD = 0.88, HT = (i) => 0.8 + i * HD;
export const hanoi = {
  size: [[720, 292], [400, 340]],
  dur: 16.2, still: HT(7) + 0.45,
  steps: [
    [0, 'Towers(4, A, B, C): first solve the same problem for the upper 3 disks, from A to the spare peg C.', 'Towers(4, A, B, C)입니다. 먼저 위의 원판 3개에 대해 같은 문제를 풀어 A에서 여분의 기둥 C로 옮깁니다.'],
    [HT(7), 'The largest disk makes its only move, from A to B. Then the 3 disks move from C to B: the smaller problem again.', '가장 큰 원판을 A에서 B로 한 번 옮깁니다. 그다음 원판 3개를 C에서 B로 옮깁니다. 이것도 더 작은 같은 문제입니다.'],
    [HT(MOVES.length), 'That is 7 + 1 + 7 = 15 moves, and no disk was ever put on a smaller one.', '7 + 1 + 7 = 15번 옮겼고, 큰 원판을 작은 원판 위에 놓은 적은 없습니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, [i, f] = at(MOVES.length, t, HT(0), HD), [a, b, part] = MOVES[i], live = t >= HT(0), pegs = PEGS[f >= 1 ? i + 1 : i], X = (p) => W / 2 + (p - 1) * (M ? 132 : 226), base = H - (M ? 76 : 54), dh = M ? 26 : 30, top = base - dh * HN - 34, cols = [C.rust, C.ochre, C.teal, C.plum], w = (d) => (M ? 28 : 46) + d * (M ? 23 : 36);
    line(M ? 8 : 20, base, W - (M ? 8 : 20), base, C.ink, 2); for (let p = 0; p < 3; p++) { box(X(p) - 3, top + 14, 6, base - top - 14, C.faint, null, 0, 3); text('ABC'[p], X(p), base + 24, 17, C.ink, { al: 'center', w: 600 }); }
    const disk = (d, x, y) => { box(x - w(d) / 2, y + 1.5, w(d), dh - 3, C.sheet, null, 0, 7); box(x - w(d) / 2, y + 1.5, w(d), dh - 3, alpha(cols[d - 1], 0.75), cols[d - 1], 1.25, 7); text(`${d}`, x, y + dh / 2 + 0.5, 15, C.ink, { al: 'center', bl: 'middle', w: 600 }); };
    pegs.forEach((q, p) => q.forEach((d, j) => { if (live && f < 1 && p === a && j === q.length - 1) return; disk(d, X(p), base - (j + 1) * dh); }));
    if (live && f < 1) { const d = pegs[a].at(-1), y1 = base - pegs[a].length * dh, y2 = base - (pegs[b].length + 1) * dh, up = top - dh + 8, x = lerp(X(a), X(b), S(f, 0.25, 0.68)); disk(d, x, f < 0.45 ? lerp(y1, up, S(f, 0, 0.3)) : lerp(up, y2, S(f, 0.64, 0.95))); }
    // the three calls made by Towers(4, …)
    const calls = ['Towers(3, A, C, B)', 'Towers(1, A, B, C)', 'Towers(3, C, B, A)'], end = t >= HT(MOVES.length), on = !live ? -1 : end ? 3 : part, cw = M ? 0 : (W - 24) / 3;
    calls.forEach((s, q) => { const x = M ? 12 : 12 + q * cw, y = M ? 6 + q * 28 : 8, ww = M ? 250 : cw - 10, done = q < on; box(x, y, ww, M ? 25 : 32, q === on ? alpha(C.rust, 0.16) : null, q === on ? C.rust : C.line, q === on ? 1.75 : 1, 5); text(`${q + 1}  ${s}`, x + 10, y + (M ? 17.5 : 21), 15, q === on || done ? C.ink : C.faint, { w: q === on ? 600 : 400 }); text(done ? '✓' : '', x + ww - 10, y + (M ? 18 : 21), 15, C.moss, { al: 'right', w: 700 }); });
    const made = live ? i + (f >= 0.95 ? 1 : 0) : 0; text(tr(`move ${made} of ${MOVES.length}`, `${made} / ${MOVES.length}번 이동`), W - (M ? 10 : 20), M ? H - 14 : base + 24, 15, C.muted, { al: 'right', w: 600 });
  },
};
