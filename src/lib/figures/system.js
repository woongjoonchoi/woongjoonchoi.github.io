/** Figures for the posts on operating systems, Docker, a Flask app, Optuna and profiling with Nsight. */
import { g, PI, S, abs, alpha, arrow, box, clamp, disc, floor, hash, hypot, lerp, line, max, min, round, text, tr } from './kit.js';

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

/* ---------- operating system: applications reach the hardware only through it ---------- */
const trip = (start, d, path, o, wait = 0.35) => { const go = chain(start, d, 0.15, path, o), end = go.at(-1)[2] + wait; return [...go, ...chain(end, d, 0.15, [...path].reverse(), { ...o, back: 1 })]; };
export const osLayers = flow({
  size: [[720, 306], [400, 330]],
  dur: 13, still: 3.2,
  steps: [
    [0, 'Three applications run on one machine. None of them touches the hardware directly.', '한 기계에서 application 세 개가 실행됩니다. 어느 것도 hardware에 직접 접근하지 않습니다.'],
    [2.2, 'Every request goes to the operating system. It passes the request to the hardware and brings back the result.', '모든 요청은 operating system으로 갑니다. OS가 hardware에 요청을 전달하고 결과를 돌려줍니다.'],
    [7, 'So the OS can share the hardware out among all of them. The users see only their applications.', '그래서 OS는 hardware를 여러 application에 나누어 줄 수 있습니다. User에게는 application만 보입니다.'],
  ],
  frames: [{ at: [[10, 232, 700, 66], [6, 234, 388, 88]], label: 'Hardware', lx: [10, 100] }],
  nodes: {
    ua: { at: [[245, 24, 100, 30], [130, 22, 84, 28]], label: ['User A', 'User A'], kind: 'pill' }, ub: { at: [[590, 24, 100, 30], [330, 22, 84, 28]], label: ['User B', 'User B'], kind: 'pill' },
    a1: { at: [[130, 104, 130, 48], [68, 96, 108, 44]], label: 'App 1', col: 'rust' }, a2: { at: [[360, 104, 130, 48], [200, 96, 108, 44]], label: 'App 2', col: 'ochre' }, a3: { at: [[590, 104, 130, 48], [332, 96, 108, 44]], label: 'App 3', col: 'plum' },
    os: { at: [[360, 184, 700, 46], [200, 180, 388, 46]], label: 'Operating System', col: 'teal' },
    disk: { at: [[200, 268, 130, 38], [68, 284, 108, 38]], label: 'Disk' }, cpu: { at: [[400, 268, 130, 38], [200, 284, 108, 38]], label: 'CPU' }, mem: { at: [[590, 268, 130, 38], [332, 284, 108, 38]], label: 'Memory' },
  },
  edges: { 'ua>a1': {}, 'ua>a2': {}, 'ub>a3': {}, 'a1>os': {}, 'a2>os': {}, 'a3>os': {}, 'os>disk': {}, 'os>cpu': {}, 'os>mem': {} },
  runs: [...trip(0.4, 0.6, ['ua>a1', 'a1>os', 'os>disk'], { text: '1' }), ...trip(1.4, 0.6, ['ub>a3', 'a3>os', 'os>mem'], { text: '3', col: 'plum' }), ...trip(3, 0.6, ['ua>a2', 'a2>os', 'os>cpu'], { text: '2', col: 'ochre' }), ...trip(6.6, 0.6, ['ub>a3', 'a3>os', 'os>cpu'], { text: '3', col: 'plum' }), ...trip(7.4, 0.6, ['ua>a1', 'a1>os', 'os>mem'], { text: '1' })],
});

/* ---------- the same picture with the parts of the operating system ---------- */
const HW = ['Disk', 'Processors', 'Address Translation', 'Graphics Processor', 'Network'];
export const osModes = flow({
  size: [[720, 460], [400, 560]],
  dur: 15, still: 3.4,
  steps: [
    [0, 'An application reads a file. It calls the system library, the part of the OS that is linked into every application.', 'Application이 파일을 읽습니다. 먼저 application에 link된 OS의 일부인 system library를 호출합니다.'],
    [2, 'The call crosses into kernel mode. The file system finds the data, and a device driver talks to the disk.', '호출은 kernel mode로 넘어갑니다. File system이 데이터의 위치를 찾고, device driver가 disk와 통신합니다.'],
    [4.4, 'The data comes back the same way.', '데이터는 같은 길로 돌아옵니다.'],
    [7.8, 'Another application sends data over the network. It uses other parts of the kernel, but the same layers.', '다른 application이 네트워크로 데이터를 보냅니다. Kernel의 다른 부분을 쓰지만 거치는 층은 같습니다.'],
  ],
  frames: [
    { at: [[130, 54, 580, 104], [6, 46, 388, 124]], label: '' }, { at: [[130, 172, 580, 174], [6, 188, 388, 196]], col: 'teal' }, { at: [[130, 360, 580, 92], [6, 402, 388, 150]], label: '' },
  ],
  nodes: {
    ua: { at: [[230, 26, 100, 30], [110, 20, 84, 28]], label: 'User A', kind: 'pill' }, ub: { at: [[610, 26, 100, 30], [290, 20, 84, 28]], label: 'User B', kind: 'pill' },
    ...Object.fromEntries([1, 2, 3].flatMap((i) => [[`app${i}`, { at: [[230 + (i - 1) * 190, 83, 150, 38], [68 + (i - 1) * 132, 90, 116, 36]], label: `App ${i}`, col: 'rust' }], [`lib${i}`, { at: [[230 + (i - 1) * 190, 131, 150, 34], [68 + (i - 1) * 132, 142, 116, 34]], label: 'System Library', col: 'teal' }]])),
    fs: { at: [[204, 218, 122, 38], [68, 236, 116, 36]], label: 'File System', col: 'teal' }, vm: { at: [[342, 218, 130, 38], [200, 236, 124, 36]], label: 'Virtual Memory', col: 'teal' }, sch: { at: [[474, 218, 110, 38], [200, 282, 124, 36]], label: 'Scheduling', col: 'teal' }, tcp: { at: [[622, 218, 156, 38], [332, 236, 116, 40]], label: 'TCP/IP Networking', col: 'teal' },
    drv: { at: [[420, 312, 540, 44], [200, 354, 372, 40]], label: 'Hardware-Specific Software and Device Drivers', col: 'teal' },
    ...Object.fromEntries(HW.map((h, i) => [h, { at: [[194 + i * 113, 406, 106, 60], i ? [i % 2 ? 174 : 310, i < 3 ? 444 : 512, i % 2 ? 132 : 124, 46] : [54, 478, 84, 112]], label: h, kind: i ? 'box' : 'store' }])),
  },
  edges: { 'ua>app1': {}, 'ub>app3': {}, 'app1>lib1': {}, 'app3>lib3': {}, 'lib1>fs': {}, 'lib3>tcp': {}, 'fs>drv': {}, 'tcp>drv': {}, 'drv>Disk': {}, 'drv>Network': { via: [undefined, [[391, 354], [391, 512]]] } },
  runs: [...trip(0.4, 0.55, ['ua>app1', 'app1>lib1', 'lib1>fs', 'fs>drv', 'drv>Disk'], { text: 'read' }), ...trip(7.9, 0.55, ['ub>app3', 'app3>lib3', 'lib3>tcp', 'tcp>drv', 'drv>Network'], { text: 'send' })],
  over() {
    const { C, M } = g; (M ? [['User mode', 12, 64], ['Hardware', 112, 417]] : [['Users', 10, 30], ['User mode', 10, 106], ['Kernel mode', 10, 262], ['Hardware', 10, 410]]).forEach(([s, x, y]) => text(s, x, y, M ? 12.5 : 15, C.ink, { w: 600 }));
    text(M ? 'Kernel-user interface' : 'Kernel-user interface (abstract virtual machine)', M ? 200 : 412, M ? 205 : 190, M ? 12 : 13, C.muted, { al: 'center', w: M ? 400 : 600 });
    const y = M ? 318 : 268, w = M ? 98 : 104, c = M ? 200 : 420; line(M ? 8 : 132, y, c - w, y, C.line, 1.25); line(c + w, y, M ? 392 : 708, y, C.line, 1.25); text('Hardware Abstraction Layer', c, y + 4.5, M ? 12.5 : 13.5, C.muted, { al: 'center' });
  },
});

/* ---------- virtual machines: a guest operating system runs like an application ---------- */
export const virtualMachine = flow({
  size: [[720, 320], [400, 344]],
  dur: 14, still: 10.4,
  steps: [
    [0, 'A guest operating system runs on the host like any other application.', 'Guest operating system은 host 위에서 다른 application처럼 실행됩니다.'],
    [1.6, 'An application inside it asks the guest OS, and the guest OS asks the host. This lets an old application run on a new host.', '그 안의 application은 guest OS에 요청하고, guest OS는 host에 요청합니다. 그래서 오래된 application도 새 host에서 실행할 수 있습니다.'],
    [7.6, 'A guest OS can also be stopped at a breakpoint and stepped line by line. Everything else keeps running.', 'Guest OS를 breakpoint에서 멈추고 한 줄씩 실행할 수도 있습니다. 나머지는 계속 실행됩니다.'],
  ],
  nodes: {
    o1: { at: [[492, 40, 112, 50], [238, 34, 88, 46]], label: ['Old app', '옛 app'], col: 'rust' }, o2: { at: [[632, 40, 112, 50], [340, 34, 88, 46]], label: ['Old app', '옛 app'], col: 'rust' },
    app: { at: [[74, 136, 128, 72], [44, 136, 76, 76]], label: 'App', col: 'rust' }, g1: { at: [[270, 136, 230, 72], [140, 136, 104, 76]], label: 'Guest Operating System', col: 'ochre' }, g2: { at: [[562, 136, 276, 72], [296, 136, 196, 76]], label: 'Guest Operating System', sub: ['old version', '예전 버전'], col: 'ochre' },
    os: { at: [[360, 224, 700, 48], [200, 232, 388, 46]], label: 'Operating System (host)', col: 'teal' }, hw: { at: [[360, 294, 700, 40], [200, 310, 388, 40]], label: 'Hardware' },
  },
  edges: { 'o1>g2': {}, 'o2>g2': {}, 'app>os': {}, 'g1>os': {}, 'g2>os': {}, 'os>hw': {} },
  runs: [...trip(0.4, 0.5, ['app>os', 'os>hw']), ...trip(1.8, 0.6, ['o1>g2', 'g2>os', 'os>hw']), ...trip(5, 0.5, ['g1>os']), ...trip(8, 0.5, ['app>os']), ...trip(9.4, 0.6, ['o2>g2', 'g2>os', 'os>hw'])],
  over(t) { // the program counter of the first guest
    const { C, M } = g, [x, y] = M ? [92, 163] : [173, 157], n = M ? 7 : 14, pc = t < 7.6 ? floor(t * 3.2) : floor(7.6 * 3.2) + floor((t - 7.6) / 1.4), stop = t >= 7.6; for (let i = 0; i < n; i++) box(x + i * 14, y, 11, 7, pc % n === i ? (stop ? C.rust : C.ink) : alpha(C.ochre, 0.4), null, 0, 2); if (stop) text(tr('stepping', '한 줄씩 실행'), M ? 140 : 270, 92, 12.5, C.rust, { al: 'center', w: 600 });
  },
});

/* ---------- containers: a container lives as long as its process ---------- */
const LIVES = [['A', 0.6, 99], ['B', 1.3, 6.2], ['C', 2, 8.4], ['D', 2.7, 4.9], ['E', 3.4, 99], ['F', 4.1, 7.4], ['D', 9.2, 99]];
export const containers = {
  size: [[720, 330], [400, 420]],
  dur: 13.5, still: 5.6,
  steps: [
    [0, 'All containers share one host operating system. Docker starts them, and there is no guest OS inside.', '모든 container는 host operating system 하나를 함께 씁니다. Docker가 container를 띄우며, 그 안에 guest OS는 없습니다.'],
    [2.6, 'Each container is a group of isolated processes. They see only what is in their own namespace.', 'Container는 격리된 process 묶음입니다. 자기 namespace 안에 있는 것만 볼 수 있습니다.'],
    [5, 'When the process has done its work and exits, the container ends with it.', 'Process가 할 일을 마치고 끝나면 container도 함께 종료됩니다.'],
    [9.2, 'A new container can be started at any time.', '새 container는 언제든 다시 띄울 수 있습니다.'],
  ],
  draw(t) {
    const { C, W, H, M, ctx } = { ...g }, bh = 34, base = H - 3 * (bh + 6) - 2; [['Docker', 'cool'], ['Host Operating System', 'faint'], ['Infrastructure', 'moss']].forEach(([s, col], i) => { const y = base + i * (bh + 6); box(10, y, W - 20, bh, alpha(C[col], 0.18), C[col], 1.25, 5); text(s, W / 2, y + bh / 2 + 5, 15, C.ink, { al: 'center', w: 600 }); });
    const cols = M ? 3 : 6, gap = 8, w = (W - 20 - gap * (cols - 1)) / cols, h = M ? 126 : 164, top = 28; text(tr('containerized applications', 'containerized applications'), 12, 17, 13.5, C.muted);
    for (let i = 0; i < 6; i++) box(10 + (i % cols) * (w + gap), top + floor(i / cols) * (h + 8), w, h, null, alpha(C.line, 0.7), 1, 6);
    for (const [name, a, b] of LIVES) {
      if (t < a || t > b + 1.4) continue; const i = 'ABCDEF'.indexOf(name), x = 10 + (i % cols) * (w + gap), y = top + floor(i / cols) * (h + 8), up = S(t, a, a + 0.5), ended = t > b, out = S(t, b + 0.6, b + 1.3), cx = x + w / 2, cy = y + (M ? 62 : 74);
      ctx.globalAlpha = up * (1 - out); const dy = (1 - up) * 24; box(x, y + dy, w, h, alpha(C.cool, 0.14), C.cool, 1.5, 6); text(`App ${name}`, cx, y + 22 + dy, 14.5, C.ink, { al: 'center', w: 600 });
      ctx.lineWidth = 4; ctx.strokeStyle = alpha(C.rust, 0.25); ctx.beginPath(); ctx.arc(cx, cy + dy, 17, 0, PI * 2); ctx.stroke(); ctx.strokeStyle = ended ? C.moss : C.rust; ctx.beginPath(); ended ? ctx.arc(cx, cy + dy, 17, 0, PI * 2) : ctx.arc(cx, cy + dy, 17, t * 4, t * 4 + 2); ctx.stroke(); if (ended) text('✓', cx, cy + 5 + dy, 15, C.moss, { al: 'center', w: 700 });
      text(ended ? tr('exited', '종료') : 'process', cx, cy + (M ? 36 : 40) + dy, 13, C.muted, { al: 'center' }); if (!M) { box(x + 10, y + h - 34 + dy, w - 20, 24, alpha(C.plum, 0.16), alpha(C.plum, 0.7), 1, 4); text(tr('own libraries', '자체 library'), cx, y + h - 17.5 + dy, 12.5, C.ink, { al: 'center' }); } ctx.globalAlpha = 1;
    }
  },
};

/* ---------- docker images form a tree; a branch of it is enough ---------- */
const TREE = { scratch: [[212, 290], [200, 274]], busybox: [[212, 216], [200, 206]], sshd: [[130, 144], [130, 138]], perl: [[312, 144], [290, 138]], app: [[62, 72], [62, 68]], app2: [[198, 72], [196, 68]] };
const PARENT = { busybox: 'scratch', sshd: 'busybox', perl: 'busybox', app: 'sshd', app2: 'sshd' };
const tree = ({ pull, build, ...scene }) => ({
  size: [[720, 330], [400, 490]],
  dur: 12.5, ...scene,
  draw(t) {
    const { C, W, M } = g, at = (n) => P(TREE[n]), r = M ? 27 : 30, stack = M ? [40, 326, 320, 36] : [446, 266, 250, 44], slot = (i) => [stack[0], stack[1] + (M ? 118 : 0) - i * (stack[3] + 4)], all = [...pull, ...(build ? [build] : [])], pulled = (i) => 1.6 + i * 1.15, made = pulled(pull.length) + 0.8, pushed = made + 1.7;
    text('registry', 12, 20, 14, C.muted, { w: 600 }); text(build ? tr('another host', '다른 host') : 'Docker host', M ? 12 : 446, M ? 318 : 20, 14, C.muted, { w: 600 }); if (M) line(10, 302, W - 10, 302, C.line, 1); else line(410, 12, 410, 318, C.line, 1);
    const there = (n) => (n === build ? S(t, pushed + 0.7, pushed + 1) : n === 'app2' ? 0 : 1), hot = (n) => (pull.includes(n) ? S(t, 0.7 + pull.indexOf(n) * 0.12, 1 + pull.indexOf(n) * 0.12) : 0);
    for (const [c, p] of Object.entries(PARENT)) { const k = there(c); if (!k) continue; const [x1, y1] = at(p), [x2, y2] = at(c), d = hypot(x2 - x1, y2 - y1); line(x1 + ((x2 - x1) * r) / d, y1 + ((y2 - y1) * r) / d, x2 - ((x2 - x1) * r) / d, y2 - ((y2 - y1) * r) / d, hot(c) > 0.5 ? C.rust : alpha(C.ink, 0.5 * k), hot(c) > 0.5 ? 2.5 : 1.5); }
    for (const n of Object.keys(TREE)) { const k = there(n), [x, y] = at(n), on = hot(n), col = n === build ? C.moss : C.rust; if (!k) continue; g.ctx.globalAlpha = k; disc(x, y, r, on || n === build ? alpha(col, 0.2) : C.sheet); g.ctx.beginPath(); g.ctx.arc(x, y, r, 0, PI * 2); g.ctx.strokeStyle = on || n === build ? col : C.muted; g.ctx.lineWidth = on ? 2 : 1.25; g.ctx.stroke(); text(n, x, y + 4.5, M ? 12.5 : 13, C.ink, { al: 'center', w: 600 }); g.ctx.globalAlpha = 1; }
    const layer = (n, i, a, note) => { const [x, y] = slot(i), col = n === build ? C.moss : C.rust; box(x, y, stack[2], stack[3], alpha(col, 0.16 * a), alpha(col, a), 1.5, 5); text(n, x + 14, y + stack[3] / 2 + 5, 14.5, alpha(C.ink, a), { w: 600 }); text(note, x + stack[2] - 14, y + stack[3] / 2 + 5, 13, alpha(C.muted, a), { al: 'right' }); };
    all.forEach((n, i) => {
      const s = n === build ? made : pulled(i), f = S(t, s, s + 0.8), [x, y] = slot(i), note = n === 'scratch' ? tr('empty base', '빈 base') : n === build ? tr('new layer', '새 layer') : tr('one layer', 'layer 하나'); if (f <= 0) return; if (f >= 1 || n === build) { layer(n, i, f, note); return; }
      const [x0, y0] = at(n), X = lerp(x0, x + stack[2] / 2, f), Y = lerp(y0, y + stack[3] / 2, f); box(X - 36, Y - 14, 72, 28, C.sheet, C.rust, 1.75, 6); text(n, X, Y + 5, 13.5, C.ink, { al: 'center', w: 600 });
    });
    if (build) { const f = S(t, pushed, pushed + 0.8), [x, y] = slot(all.length - 1), [x1, y1] = at(build); if (f > 0 && f < 1) { const X = lerp(x + 60, x1, f), Y = lerp(y + stack[3] / 2, y1, f); box(X - 36, Y - 14, 72, 28, C.sheet, C.moss, 1.75, 6); text(build, X, Y + 5, 13.5, C.ink, { al: 'center', w: 600 }); } }
    else { const k = S(t, pulled(4) + 0.6, pulled(4) + 1), [x, y] = slot(4); if (k) { box(x, y + (M ? 6 : 4), stack[2], stack[3] - 4, alpha(C.cool, 0.16 * k), alpha(C.cool, k), 1.5, 5); const a = (t * 4) % (PI * 2); g.ctx.beginPath(); g.ctx.arc(x + 22, y + stack[3] / 2 + 3, 8, a, a + 4.4); g.ctx.lineWidth = 2.5; g.ctx.strokeStyle = alpha(C.cool, k); g.ctx.stroke(); text(tr('running container', '실행 중인 container'), x + 42, y + stack[3] / 2 + 7, 14, alpha(C.ink, k), { w: 600 }); } }
  },
});
export const imageTree = tree({
  pull: ['scratch', 'busybox', 'sshd', 'app'], still: 9.4,
  steps: [
    [0, 'Every image is built on top of another one. Together they form a tree that starts at scratch.', '모든 image는 다른 image 위에 쌓여 있습니다. 전체는 scratch에서 시작하는 tree입니다.'],
    [1.4, 'To run app, only its branch is pulled. The perl image stays where it is.', 'App을 실행하려면 app까지의 branch만 pull하면 됩니다. Perl image는 가져오지 않습니다.'],
    [6.8, 'With the whole branch in place, the container starts.', 'Branch가 모두 준비되면 container가 시작됩니다.'],
  ],
});
export const imageTreeShare = tree({
  pull: ['scratch', 'busybox', 'sshd'], build: 'app2', still: 6.6,
  steps: [
    [0, 'Another host wants to build its own app2 on the same base.', '다른 host가 같은 base 위에 자기만의 app2를 만들려고 합니다.'],
    [1.4, 'It pulls the branch only up to sshd, the part that app and app2 share.', 'App과 app2가 공유하는 부분인 sshd까지만 branch를 pull합니다.'],
    [5.5, 'It adds one new layer on top, app2, and pushes only this difference.', '그 위에 새 layer인 app2 하나만 쌓고, 달라진 이 부분만 push합니다.'],
    [8.4, 'The tree now has a new branch. If sshd has a weak point, the tree shows at once that both app and app2 are affected.', 'Tree에 새 branch가 생겼습니다. sshd에 취약점이 있으면 app과 app2가 모두 영향을 받는다는 것을 tree에서 바로 알 수 있습니다.'],
  ],
});

/* ---------- docker client, host and registry ---------- */
export const dockerArchitecture = flow({
  size: [[720, 316], [400, 500]],
  dur: 15, still: 9,
  steps: [
    [0, 'The client only sends commands. The Docker daemon on the host does the work. docker build creates an image.', 'Client는 명령만 보냅니다. 실제 일은 host의 Docker daemon이 합니다. docker build는 image를 만듭니다.'],
    [4.4, 'docker pull: the daemon fetches an image from the registry into the image cache of the host.', 'docker pull을 하면 daemon이 registry에서 image를 받아 host의 image cache에 넣습니다.'],
    [9.4, 'docker run: the daemon starts a container from an image that is already on the host.', 'docker run을 하면 daemon이 host에 있는 image로 container를 띄웁니다.'],
  ],
  frames: [{ at: [[10, 10, 156, 226], [6, 6, 190, 178]], label: 'Client' }, { at: [[200, 10, 350, 296], [6, 204, 388, 288]], label: 'Docker host', col: 'teal', lx: [10, 270] }, { at: [[584, 10, 126, 226], [214, 6, 180, 178]], label: 'Registry' }],
  nodes: {
    build: { at: [[88, 62, 128, 38], [101, 54, 160, 36]], label: 'docker build', col: 'rust' }, pull: { at: [[88, 122, 128, 38], [101, 100, 160, 36]], label: 'docker pull', col: 'rust' }, run: { at: [[88, 182, 128, 38], [101, 146, 160, 36]], label: 'docker run', col: 'rust' },
    daemon: { at: [[375, 66, 310, 42], [200, 256, 364, 42]], label: 'Docker daemon', col: 'teal' }, i1: { at: [[472, 172, 112, 44], [310, 370, 128, 44]], label: 'app', sub: 'image', col: 'plum', born: 2.6 }, i2: { at: [[472, 250, 112, 44], [310, 444, 128, 44]], label: 'redis', sub: 'image', col: 'plum', born: 8.6 },
    c1: { at: [[284, 172, 116, 44], [90, 370, 128, 44]], label: 'container', sub: 'app', col: 'cool', born: 12.6 }, c2: { at: [[284, 250, 116, 44], [90, 444, 128, 44]], label: 'container', sub: 'redis', col: 'cool', born: 13.2 },
    r1: { at: [[647, 62, 100, 36], [304, 54, 150, 34]], label: 'ubuntu', col: 'plum' }, r2: { at: [[647, 122, 100, 36], [304, 100, 150, 34]], label: 'redis', col: 'plum' }, r3: { at: [[647, 182, 100, 36], [304, 146, 150, 34]], label: 'nginx', col: 'plum' },
  },
  edges: { 'build>daemon': { via: [undefined, [[14, 54], [14, 220], [60, 220]]] }, 'pull>daemon': { via: [undefined, [[190, 100], [190, 192]]] }, 'run>daemon': {}, 'daemon>i1': {}, 'daemon>r2': { via: [[[574, 66], [574, 114]], [[214, 220], [214, 100]]] }, 'r2>i2': { via: [[[560, 130], [560, 250]], [[386, 100], [386, 444]]] }, 'i1>c1': {}, 'i2>c2': {} },
  runs: [...chain(0.6, 0.8, 0.3, ['build>daemon', 'daemon>i1']), ...chain(4.6, 0.8, 0.3, ['pull>daemon', 'daemon>r2']), ['r2>i2', 7.1, 8.4, { text: 'redis', col: 'plum' }], ['run>daemon', 9.7, 10.5], ['daemon>i1', 10.8, 11.4], ['i1>c1', 11.8, 12.5, { col: 'cool' }], ['i2>c2', 12.4, 13.1, { col: 'cool' }]],
});

/* ---------- a Flask app: a URL is routed to a function ---------- */
export const flaskApp = flow({
  size: [[720, 230], [400, 350]],
  dur: 10, still: 4.9,
  steps: [
    [0, 'The browser opens ip/predict and passes the sentence in the URL.', '브라우저가 ip/predict를 열면서 URL에 문장을 담아 보냅니다.'],
    [2, 'The app looks up the path. /predict belongs to the function predict(), so Flask calls it.', 'App은 경로를 찾습니다. /predict에는 predict() 함수가 연결되어 있으므로 Flask가 이 함수를 실행합니다.'],
    [5, 'Whatever the function returns is sent back as the response.', '함수가 return한 값이 그대로 response로 돌아갑니다.'],
  ],
  frames: [{ at: [[330, 10, 380, 210], [6, 144, 388, 200]], label: 'Flask app', col: 'teal' }],
  nodes: {
    page: { at: [[134, 115, 248, 96], [200, 72, 330, 84]], label: '' }, route: { at: [[520, 76, 330, 48], [200, 200, 330, 46]], label: '@app.route("/predict")', col: 'teal' }, fn: { at: [[520, 172, 330, 58], [200, 296, 330, 58]], label: 'predict()', col: 'rust' },
  },
  edges: { 'page>route': { off: 0 }, 'route>fn': {}, 'fn>page': { via: [[[290, 172], [290, 140]], [[384, 296], [384, 72]]] } },
  runs: [['page>route', 0.9, 2, { text: ['request', 'request'] }], ['route>fn', 2.6, 3.4], ['fn>page', 5, 6.4, { text: 'JSON', col: 'moss' }]],
  over(t) {
    const { C, M } = g, [x, y, w] = M ? [44, 40, 312] : [20, 78, 228], got = S(t, 6.4, 6.8), fs = 13; text(tr('browser', '브라우저'), M ? 44 : 14, M ? 20 : 60, 13, C.muted); box(x, y, w, 24, C.sheet, C.line, 1, 12); text('ip/predict?sentence=i love ai', x + 12, y + 16.5, fs, C.ink);
    text('positive  0.9994', x + 12, y + 46, 14, alpha(C.ink, got), { w: 600 }); text('negative  0.0006', x + (M ? 160 : 12), y + (M ? 46 : 66), 14, alpha(C.muted, got)); if (t > 3.4 && t < 5) { const a = t * 5; g.ctx.beginPath(); g.ctx.arc(M ? 330 : 650, M ? 296 : 172, 9, a, a + 4.4); g.ctx.lineWidth = 3; g.ctx.strokeStyle = C.rust; g.ctx.stroke(); }
  },
});

/* ---------- a value on its way through a pipeline; each stage shows what it hands on ----------
   stages: [name, [value lines], colour]; cols: stages per row in the wide layout (every other row runs backwards) */
const pipeline = ({ stages, cols, first = 0.5, gap = 1.7, ...scene }) => ({
  ...scene, dur: first + stages.length * gap + 2.4,
  draw(t) {
    const { C, W, H, M } = g, n = stages.length, rows = M ? n : Math.ceil(n / cols), rh = (H - (M ? 8 : 16)) / rows, cw = M ? 158 : (W - 20 - (cols - 1) * 22) / cols, bh = M ? 38 : 42, spot = (i) => { const r = M ? i : floor(i / cols), c = M ? 0 : r % 2 ? cols - 1 - (i % cols) : i % cols; return [M ? 8 : 10 + c * (cw + 22), 8 + r * rh]; };
    stages.forEach(([name, value, col], i) => {
      const [x, y] = spot(i), s = first + i * gap, lit = pulse(t, s, s + gap - 0.5), known = S(t, s + 0.35, s + 0.8);
      if (i) { const [px, py] = spot(i - 1), same = py === y, from = same ? [px < x ? px + cw : px, py + bh / 2] : [px + (M ? 24 : px === x ? cw / 2 : 0), py + bh], to = same ? [px < x ? x : x + cw, y + bh / 2] : [x + (M ? 24 : cw / 2), y]; if (!same && !M) { from[0] = px + 18; to[0] = x + 18; } const f = S(t, s - 0.55, s); arrow(from[0], from[1] + (same ? 0 : 3), to[0], to[1] - (same ? 0 : 3), alpha(C.ink, 0.4 + 0.5 * (f > 0 && f < 1)), 1.5 + 0.5 * (f > 0 && f < 1)); if (f > 0 && f < 1) packet([lerp(from[0], to[0], f), lerp(from[1], to[1], f)], {}); }
      box(x, y, cw, bh, alpha(C[col], 0.13 + 0.25 * lit), C[col], 1.25 + lit, 6); const names = wrap(Array.isArray(name) ? P(name) : name, cw - 10, M ? 12.5 : 14, 600), fs = M ? 12.5 : 14; names.forEach((r, q) => text(r, x + cw / 2, y + bh / 2 + 5 + (q - (names.length - 1) / 2) * 15, fs, C.ink, { al: 'center', w: 600 }));
      value.forEach((v, q) => text(L(v), M ? x + cw + 14 : x + 6 + (rows > 1 && i === cols - 1 ? 24 : 0), M ? y + 15 + q * 16.5 : y + bh + 20 + q * 17.5, M ? 12.5 : 13.5, alpha(q ? C.muted : C.ink, known), { w: q ? 400 : 600 }));
    });
  },
});
export const predictRoute = pipeline({
  size: [[720, 144], [400, 330]], cols: 5, still: 9.4,
  steps: [
    [0, 'The request arrives at /predict with the sentence in the URL.', 'URL에 문장이 담긴 request가 /predict에 도착합니다.'],
    [2, 'The function reads the sentence and hands it to the model.', '함수가 문장을 읽어서 모델에 넘깁니다.'],
    [5.4, 'The model returns one number, the probability of positive. Negative is one minus that.', '모델은 positive일 확률 하나를 돌려줍니다. Negative는 1에서 그 값을 뺀 것입니다.'],
    [7.3, 'The dict is turned into JSON and sent back to the page.', 'Dict를 JSON으로 바꿔 페이지로 돌려보냅니다.'],
  ],
  stages: [['ip/predict', ['?sentence=', 'i love ai'], 'ochre'], ['request.args .get("sentence")', ['"i love ai"'], 'ochre'], [['sentence_ prediction()', 'sentence_prediction()'], ['0.99944526'], 'cool'], ['response dict', ['positive 0.9994', 'negative 0.0006', 'sentence i love ai'], 'ochre'], ['flask.jsonify()', ['{"response": …}', ['back to the page', '페이지로 전달']], 'ochre']],
});
export const sentencePrediction = pipeline({
  size: [[720, 270], [400, 420]], cols: 3, still: 11.5,
  steps: [
    [0, 'The tokenizer cuts the sentence into tokens and looks up their ids. 101 and 102 mark the start and the end, and 0 is padding.', 'Tokenizer가 문장을 token으로 나누고 id를 찾습니다. 101과 102는 시작과 끝을 나타내고, 0은 padding입니다.'],
    [3.6, 'The three lists become tensors with a batch dimension, and move to the GPU where the model is.', '세 list를 batch 차원이 있는 tensor로 바꾸고, 모델이 있는 GPU로 옮깁니다.'],
    [5.3, 'The model returns one number per sentence. The sigmoid turns it into a probability.', '모델은 문장마다 숫자 하나를 내놓고, sigmoid가 이를 확률로 바꿉니다.'],
    [8.8, 'The result moves back to the CPU, leaves the graph and becomes a plain number.', '결과를 CPU로 옮기고 graph에서 떼어 내면 보통의 숫자가 됩니다.'],
  ],
  stages: [
    ['sentence', ['"i love ai"'], 'ochre'], ['tokenizer', ['ids 101 1045 2293 9932 102 0 …', 'mask 1 1 1 1 1 0 …', 'token_type_ids 0 0 0 0 0 0 …'], 'ochre'], ['to tensor', ['3 tensors (1, MAX_LEN)', ['on the GPU', 'GPU로 이동']], 'ochre'],
    ['model (BERT)', ['output 7.50'], 'cool'], ['sigmoid', ['σ(7.50) = 0.9994'], 'rust'], ['cpu, detach, numpy', ['outputs[0][0]', '= 0.99944526'], 'ochre'],
  ],
});

/* ---------- the goal: request-based architecture ---------- */
const JOBS = [['A', 1, 0.5, 'rust'], ['B', 2, 1.7, 'ochre'], ['C', 3, 2.9, 'plum'], ['D', 1, 7, 'moss']];
export const requestArchitecture = flow({
  size: [[720, 350], [400, 400]],
  dur: 14, still: 5.4,
  steps: [
    [0, 'Requests arrive at the orchestrator. It gives each one to a request processor and keeps track of its state.', 'Request가 orchestrator에 들어옵니다. Orchestrator는 각각을 request processor에 맡기고 상태를 관리합니다.'],
    [3.4, 'The processors work at the same time and all talk to one database.', 'Processor들은 동시에 일하면서 하나의 database와 통신합니다.'],
    [6.6, 'Finished results go back through the orchestrator. A free processor takes the next request.', '끝난 결과는 orchestrator를 거쳐 돌아갑니다. 비어 있는 processor가 다음 request를 맡습니다.'],
  ],
  nodes: {
    req: { at: [[62, 46, 100, 54], [200, 26, 130, 38]], label: 'Request', col: 'moss' }, orch: { at: [[442, 46, 540, 60], [200, 120, 388, 68]], label: '', col: 'cool' },
    ...Object.fromEntries([1, 2, 3].map((i) => [`p${i}`, { at: [[245 + (i - 1) * 195, 176, 156, 84], [68 + (i - 1) * 132, 238, 120, 82]], label: 'Request processor', col: 'cool' }])), db: { at: [[442, 306, 170, 66], [200, 360, 170, 62]], label: 'Database', kind: 'store', col: 'teal' },
  },
  edges: { 'req>orch': { both: 1 }, 'orch>p1': { both: 1 }, 'orch>p2': { both: 1 }, 'orch>p3': { both: 1 }, 'p1>db': { via: 'vh', both: 1 }, 'p2>db': { both: 1 }, 'p3>db': { via: 'vh', both: 1 } },
  runs: JOBS.flatMap(([s, p, a, col]) => [...chain(a, 0.6, 0.35, ['req>orch', `orch>p${p}`, `p${p}>db`], { text: s, col }), ...chain(a + 3.4, 0.6, 0.35, [`p${p}>db`, `orch>p${p}`, 'req>orch'], { text: s, col, back: 1 })]),
  over(t) {
    const { C, M } = g; text('Request orchestrator', M ? 200 : 200, M ? 108 : 51, M ? 14 : 15, C.ink, { w: 600, al: M ? 'center' : 'left' }); const where = (u) => (u < 0.6 || u > 5.3 ? null : u < 1.5 ? tr('assigned', '배정') : u < 2.5 ? tr('running', '처리') : u < 3.9 ? tr('reading', 'DB 조회') : tr('done', '완료'));
    JOBS.map(([s, , a, col]) => [s, where(t - a), col]).filter((v) => v[1]).forEach(([s, state, col], i) => { const x = M ? 14 + i * 126 : 372 + i * 112, y = M ? 118 : 34, w = M ? 120 : 106; box(x, y, w, 24, C.sheet, C[col], 1.25, 12); text(`${s}: ${state}`, x + w / 2, y + 16.5, 12.5, C.ink, { al: 'center' }); });
    for (let i = 1; i < 4; i++) { const [cx, cy] = M ? [68 + (i - 1) * 132, 238] : [245 + (i - 1) * 195, 176]; for (const [q, dx] of [[0, -1], [1, 1]]) box(cx + dx * (M ? 27 : 38) - (M ? 24 : 34), cy + (M ? 26 : 20), M ? 48 : 68, 8, alpha(C.cool, JOBS.some(([, p, a]) => p === i && pulse(t, a + 1.6 + q * 0.4, a + 2.2 + q * 1.8) > 0.4) ? 0.9 : 0.25), null, 0, 3); }
  },
});

/* ---------- Optuna: a study runs the objective again and again ---------- */
const TRIALS = (() => { // a made-up objective of two integers; the first trials are random, the later ones stay near the best
  const f = (a, b, k) => 0.3 + 0.035 * (a - 4) ** 2 + 0.028 * (b - 2) ** 2 + 0.02 * hash(k + 0.3), out = []; let best = null;
  for (let k = 0; k < 10; k++) { const a = k < 4 ? 1 + floor(hash(k * 5 + 1) * 5) : clamp(best.a + floor(hash(k * 5 + 2) * 3) - 1, 1, 5), b = k < 4 ? 1 + floor(hash(k * 5 + 3) * 5) : clamp(best.b + floor(hash(k * 5 + 4) * 3) - 1, 1, 5), v = { a, b, y: f(a, b, k) }; if (!best || v.y < best.y) best = v; out.push({ ...v, best: best.y }); }
  let at = 1.4; out.forEach((v, k) => { v.t = at; v.d = k ? (k < 3 ? 1.5 : 0.95) : 3.2; at += v.d; }); return Object.assign(out, { end: at });
})();
export const optunaPipeline = flow({
  size: [[720, 350], [400, 470]],
  dur: round((TRIALS.end + 2.2) * 10) / 10, still: TRIALS[7].t + 0.6,
  steps: [
    [0, 'create_study starts a study. One trial runs the whole objective: build a model with the suggested values, train it, evaluate it.', 'create_study로 study를 시작합니다. Trial 하나가 objective 전체를 실행합니다. 제안된 값으로 모델을 만들고, 학습하고, 평가합니다.'],
    [4.6, 'The score goes back to the study, which suggests the values for the next trial.', '점수는 study로 돌아가고, study는 다음 trial의 값을 제안합니다.'],
    [TRIALS[4].t, 'With more trials the search spends its time near the best values so far.', 'Trial이 쌓일수록 지금까지 가장 좋았던 값 근처를 더 찾게 됩니다.'],
  ],
  frames: [{ at: [[132, 8, 454, 96], [6, 70, 388, 130]], label: 'objective(trial)', col: 'moss', lx: [10, 100] }],
  nodes: {
    study: { at: [[62, 62, 108, 46], [70, 32, 124, 40]], label: 'create_study', col: 'rust' }, data: { at: [[188, 62, 92, 46], [62, 122, 94, 42]], label: 'dataset', col: 'cool' }, model: { at: [[302, 62, 92, 46], [200, 122, 94, 42]], label: 'model', col: 'cool' }, train: { at: [[416, 62, 92, 46], [338, 122, 94, 42]], label: 'train', col: 'cool' }, evaluate: { at: [[530, 62, 92, 46], [338, 176, 94, 36]], label: 'evaluate', col: 'cool' }, opt: { at: [[656, 62, 104, 50], [260, 238, 220, 38]], label: 'optimize objective', col: 'plum' },
  },
  edges: { 'study>data': {}, 'data>model': {}, 'model>train': {}, 'train>evaluate': {}, 'evaluate>opt': {}, 'opt>data': { via: [[[656, 126], [188, 126]], [[62, 238]]], label: ['next trial', '다음 trial'], move: [[0, 26], [0, 10]] } },
  runs: [['study>data', 0.5, 1.2], ...TRIALS.flatMap((v) => { const d = v.d / 6; return [...['data>model', 'model>train', 'train>evaluate', 'evaluate>opt'].map((k, i) => [k, v.t + i * d, v.t + (i + 0.85) * d]), ['opt>data', v.t + 4.1 * d, v.t + 5.8 * d, { col: 'plum' }]]; })],
  over(t) {
    const { C, M } = g, [x, y, w, h] = M ? [10, 272, 380, 190] : [10, 166, 700, 176], k = TRIALS.findLastIndex((v) => t >= v.t), v = TRIALS[max(0, k)], n = TRIALS.filter((q) => t > q.t + q.d * 0.65).length, l = x + (M ? 48 : 262), X = (i) => l + 12 + (i / 9) * (x + w - l - 34), Y = (q) => y + 34 + ((0.72 - clamp(q, 0.28, 0.72)) / 0.44) * (h - 66);
    box(x, y, w, h, C.sheet, C.line, 1, 6);
    // the values this trial tries
    const px = x + 14, py = y + 24; text(`trial ${max(0, k) + 1}`, px, py, 14, C.ink, { w: 600 }); [['n_layers_1', v.a], ['n_layers_2', v.b]].forEach(([s, q], i) => { const cx = M ? x + 92 + i * 146 : px, cy = M ? py : py + 34 + i * 44; text(s, cx, cy, 13, C.muted); if (M) text(`${q}`, cx + 74, cy, 14, C.rust, { w: 700 }); else for (let j = 1; j <= 5; j++) { box(cx + (j - 1) * 30, cy + 7, 26, 20, j === q ? alpha(C.rust, 0.3) : null, j === q ? C.rust : C.line, 1.25, 4); text(`${j}`, cx + (j - 1) * 30 + 13, cy + 21.5, 13, j === q ? C.ink : C.faint, { al: 'center', w: j === q ? 700 : 400 }); } });
    for (const q of [0.3, 0.5, 0.7]) { const yy = Y(q) + (M ? 10 : 0); line(l, yy, x + w - 12, yy, C.soft, 1); text(q.toFixed(1), l - 7, yy + 4, 12, C.muted, { al: 'right' }); } const o = M ? 10 : 0; if (!M) text(tr('test loss of each trial (made up); the line is the best so far', 'trial별 test loss (가상의 값), 선은 지금까지의 최솟값'), l, y + 20, 12.5, C.muted); text(M ? tr('trial (loss values are made up; line: best so far)', 'trial (loss는 가상의 값, 선: 최솟값)') : 'trial', M ? x + w / 2 : x + w - 14, y + h - 7, 12, C.muted, { al: M ? 'center' : 'right' });
    for (let i = 1; i < n; i++) { line(X(i - 1), Y(TRIALS[i - 1].best) + o, X(i), Y(TRIALS[i - 1].best) + o, C.plum, 2); line(X(i), Y(TRIALS[i - 1].best) + o, X(i), Y(TRIALS[i].best) + o, C.plum, 2); }
    for (let i = 0; i < n; i++) disc(X(i), Y(TRIALS[i].y) + o, 5, TRIALS[i].y === TRIALS[n - 1].best ? C.rust : alpha(C.faint, 0.8));
  },
});

/* ---------- Nsight Compute in layers ---------- */
export const nsightLayers = flow({
  size: [[720, 390], [400, 520]],
  dur: 15.5, still: 7.3,
  steps: [
    [0, 'The user starts Nsight Compute, and Nsight Compute starts the application.', 'User가 Nsight Compute를 실행하면, Nsight Compute가 application을 실행합니다.'],
    [3.2, 'The application calls CUDA as usual. An injected library sits in front of the driver and sees every call.', 'Application은 평소처럼 CUDA를 호출합니다. 주입된 library가 driver 앞에서 모든 호출을 봅니다.'],
    [6.4, 'For each kernel it asks CUPTI for measurements and gets them back.', 'Kernel마다 CUPTI에 측정을 요청하고 결과를 받습니다.'],
    [10.4, 'The measurements reach Nsight Compute, and the user reads them as a report.', '측정값은 Nsight Compute에 모이고, user는 이를 report로 봅니다.'],
  ],
  frames: [
    { at: [[10, 8, 700, 58], [6, 6, 388, 58]], label: 'User level' }, { at: [[10, 84, 700, 186], [6, 80, 388, 304]], label: 'NVIDIA high level', col: 'moss' }, { at: [[10, 322, 700, 60], [6, 446, 388, 68]], label: '', col: 'plum' },
    { at: [[20, 112, 168, 148], [14, 106, 372, 88]], label: 'host', col: 'cool' }, { at: [[206, 112, 494, 148], [14, 204, 372, 172]], label: 'application process', col: 'cool', lx: [10, 190] },
  ],
  nodes: {
    user: { at: [[158, 37, 110, 34], [200, 35, 110, 34]], label: 'User' }, nc: { at: [[104, 196, 140, 56], [200, 156, 260, 46]], label: 'Nsight Compute', col: 'moss' }, app: { at: [[274, 196, 112, 56], [84, 256, 120, 48]], label: 'Application' }, rt: { at: [[406, 150, 112, 40], [296, 256, 160, 48]], label: 'CUDA Runtime', col: 'teal' },
    inj: { at: [[532, 196, 124, 60], [84, 338, 120, 60]], label: 'Nsight Compute Injection', col: 'moss' }, drv: { at: [[653, 196, 78, 56], [296, 338, 160, 48]], label: 'CUDA Driver', col: 'teal' }, cupti: { at: [[360, 352, 660, 40], [200, 480, 364, 44]], label: 'CUPTI', col: 'plum' },
  },
  edges: {
    'user>nc': { dash: 1, both: 1 }, 'nc>app': { dash: 1, both: 1 }, 'app>rt': { dash: 1, both: 1, via: [[[274, 150]], undefined] }, 'rt>inj': { dash: 1, both: 1, via: [[[532, 150]], [[296, 304], [84, 304]]] }, 'app>inj': { dash: 1, both: 1, off: 14, via: undefined }, 'inj>drv': { dash: 1, both: 1 },
    'nc>cupti': { dash: 1, both: 1, via: [undefined, [[30, 156], [30, 458]]] }, 'inj>cupti': { dash: 1, both: 1, label: ['request, response', '요청, 응답'], move: [[0, 20], [0, 22]] },
  },
  runs: [...chain(0.5, 0.8, 0.4, ['user>nc', 'nc>app']), ...[3.2, 7.6].flatMap((s) => [...chain(s, 0.6, 0.25, ['app>rt', 'rt>inj']), ['inj>cupti', s + 1.8, s + 2.4, { text: ['request', '요청'], col: 'plum' }], ['inj>drv', s + 2.5, s + 3, { text: 'kernel' }], ['inj>cupti', s + 3.2, s + 3.9, { back: 1, text: ['metrics', '측정값'], col: 'moss' }]]), ['nc>cupti', 11.7, 12.3, { text: ['request', '요청'], col: 'plum' }], ['nc>cupti', 12.5, 13.2, { back: 1, text: ['metrics', '측정값'], col: 'moss' }], ['user>nc', 13.4, 14, { back: 1, text: 'report', col: 'moss' }]],
  over() { const { C, M } = g; text('NVIDIA low level', M ? 270 : 260, M ? 440 : 312, M ? 12 : 13, C.muted, { w: 600 }); },
});

/* ---------- nvtx ranges set by hooks around every module ---------- */
const SPANS = [['layers.0', 1, 12.2, 0], ['layers.0.norm1', 1.7, 3.3, 1], ['layers.0.attn', 3.9, 7.4, 1], ['layers.0.norm2', 8, 9.3, 1], ['layers.0.mlp', 9.9, 11.6, 1]];
export const nsightPytorch = {
  size: [[720, 440], [400, 654]],
  dur: 15, still: 6,
  steps: [
    [0, 'Before a module runs, its pre-forward hook pushes a range with the name of the module.', 'Module이 실행되기 직전에 pre-forward hook이 module 이름으로 range를 push합니다.'],
    [3.4, 'After the module, the forward hook pops it. Nested modules give nested ranges, like a stack.', 'Module이 끝나면 forward hook이 range를 pop합니다. Module이 중첩되면 range도 stack처럼 중첩됩니다.'],
    [7.6, 'Nsight Systems covers the whole path from host to device. Nsight Compute looks only at the memory inside the GPU.', 'Nsight Systems는 host에서 device까지 전체를 봅니다. Nsight Compute는 GPU 안의 메모리만 자세히 봅니다.'],
    [12.4, 'The ranges appear on the timeline, so the slow module can be found by name.', 'Range가 timeline에 표시되므로, 느린 module을 이름으로 찾을 수 있습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, open = SPANS.filter(([, a, b]) => t >= a && t < b), fs = M ? 12.5 : 13.5;
    // the encoder layer; the token of the forward pass moves up through it
    const ex = M ? 10 : 10, ew = M ? 176 : 176, eh = 288, cx = ex + ew / 2, mods = [['Embedded Patches', 298, 'faint'], ['Norm', 234, 'ochre'], ['Multi-Head Attention', 184, 'moss'], ['Norm', 116, 'ochre'], ['MLP', 66, 'cool']], ys = [296, 234, 184, 150, 116, 66, 26];
    box(ex, 14, ew, 252, alpha(C.faint, open.length ? 0.14 : 0.06), open.length ? C.ink : C.line, open.length ? 1.75 : 1.25, 8);
    line(cx, 285, cx, 6, C.muted, 1.5); arrow(cx, 14, cx, 2, C.muted, 1.5); for (const [a, b] of [[262, 150], [142, 34]]) { line(cx, a, ex + ew - 10, a, C.muted, 1.25); line(ex + ew - 10, a, ex + ew - 10, b, C.muted, 1.25); arrow(ex + ew - 10, b, cx + 9, b, C.muted, 1.25); disc(cx, b, 8, C.sheet); g.ctx.beginPath(); g.ctx.arc(cx, b, 8, 0, PI * 2); g.ctx.strokeStyle = C.ink; g.ctx.lineWidth = 1.25; g.ctx.stroke(); text('+', cx, b + 5, 15, C.ink, { al: 'center' }); }
    mods.forEach(([s, y, col], i) => { const on = i && open.some((o) => o[0] === SPANS[i][0]), h = i === 2 ? 40 : i ? 30 : 36, w = 132; box(cx - w / 2, y - h / 2, w, h, C.sheet, null, 0, 5); box(cx - w / 2, y - h / 2, w, h, alpha(C[col], on ? 0.45 : 0.14), C[col], on ? 2.25 : 1.25, 5); const r = wrap(s, w - 8, fs, 600); r.forEach((v, q) => text(v, cx, y + 4.5 + (q - (r.length - 1) / 2) * 15, fs, C.ink, { al: 'center', w: 600 })); });
    const stops = [[0, 296], [0.8, 276], [1.7, 249], [3.3, 219], [3.9, 206], [7.4, 162], [8, 132], [9.3, 100], [9.9, 82], [11.6, 50], [12.2, 12], [13, 4]], j = max(0, stops.findLastIndex((s) => t >= s[0])), nx = stops[min(stops.length - 1, j + 1)], ty = lerp(stops[j][1], nx[1], clamp((t - stops[j][0]) / (nx[0] - stops[j][0] || 1))); if (t < 13) box(cx - 5.5, ty - 5.5, 11, 11, C.rust, C.bg, 1.25, 2.5);
    // the stack of open ranges
    const sx = M ? 200 : 212, sw = M ? 190 : 222, sy = 214; text(tr('range stack', 'range stack'), sx, 24, 14, C.ink, { w: 600 }); for (const [name, a, b, depth] of SPANS) { const inn = S(t, a, a + 0.25), out = S(t, b, b + 0.25); if (inn <= 0 || out >= 1) continue; const y = sy - 34 - depth * 38 - 30 * (1 - inn) - 30 * out; g.ctx.globalAlpha = inn * (1 - out); box(sx, y, sw, 32, alpha(C.rust, depth ? 0.3 : 0.16), C.rust, 1.5, 5); text(name, sx + 12, y + 21, fs + 0.5, C.ink, { w: 600 }); g.ctx.globalAlpha = 1; } line(sx, sy, sx + sw, sy, C.ink, 1.5);
    const ev = SPANS.flatMap(([n, a, b]) => [[a, `range_push("${n}")`], [b, 'range_pop()']]).filter((e) => t >= e[0] - 0.05).sort((a, b) => b[0] - a[0])[0]; if (ev && t - ev[0] < 1.3) text(ev[1], sx, sy + 26, M ? 12 : 13.5, alpha(C.rust, 1 - S(t, ev[0] + 0.9, ev[0] + 1.3)), { w: 600 });
    // where each tool can look
    const mx = M ? 10 : 456, mw = M ? 380 : 254, my = M ? 326 : 10, focus = S(t, 7.6, 8.1), bx = mx + 18, bw = mw - 36, rows = [[62, 'L1 cache'], [104, 'L2 cache'], [146, 'Device memory'], [240, 'Host memory']].map(([y, s]) => [M ? y * 0.75 + 8 : y, s]), rh = M ? 27 : 34;
    box(mx, my, mw, M ? 228 : 292, alpha(C.moss, 0.06 + 0.06 * focus), C.moss, 1.5, 8); text('Nsight Systems', mx + 12, my + (M ? 219 : 282), 13, C.moss, { w: 700 }); box(mx + 9, my + 9, mw - 18, M ? 142 : 180, alpha(C.cool, 0.08 + 0.1 * focus), C.cool, 1.5, 7); text('Nsight Compute', mx + 20, my + (M ? 27 : 30), 13, C.cool, { w: 700 });
    rows.forEach(([y, s], i) => { if (!i) for (let q = 0; q < 6; q++) box(bx + (q * bw) / 6 + 1, my + y - rh / 2, bw / 6 - 3, rh, C.sheet, C.muted, 1, 3), text('L1', bx + ((q + 0.5) * bw) / 6 - 0.5, my + y + 4.5, 13, C.ink, { al: 'center', w: 600 }); else box(bx, my + y - rh / 2, bw, rh, C.sheet, C.muted, 1, 4); }); rows.slice(1).forEach(([y, s]) => text(s, bx + 12, my + y + 4.5, 13, C.ink, { w: 600 }));
    const px = bx + bw - 26, pa = my + rows[3][0] - rh / 2, pb = my + rows[2][0] + rh / 2; arrow(px, pa, px, pb, C.muted, 1.5); text('PCIe', px - 8, (pa + pb) / 2 + 9, 12.5, C.muted, { al: 'right' });
    for (const [, a, b, depth] of SPANS) if (depth) for (let q = 0; q < 3; q++) { const f = (t - a - q * 0.16) / (b - a - 0.4); if (f <= 0 || f >= 1) continue; const path = [rows[3][0], rows[2][0], rows[1][0], rows[0][0]], u = f * 3, i = min(2, floor(u)); box(px - 5, my + lerp(path[i], path[i + 1], S(u - i, 0.1, 0.9)) - 5, 10, 10, C.rust, C.bg, 1, 2.5); }
    // the timeline
    const tx = 10, tw = W - 20, yy = M ? 576 : 340, X = (v) => tx + ((v - 0.6) / 12) * tw; text(tr('timeline: how long each range was open', 'timeline: 각 range가 열려 있던 시간'), tx, yy - 8, 13, C.muted); line(tx, yy + (M ? 70 : 82), tx + tw, yy + (M ? 70 : 82), C.line, 1); const lh = M ? 30 : 34;
    for (const [name, a, b, depth] of SPANS) { const e = min(t, b); if (e <= a) continue; const y = yy + 4 + depth * (lh + 4), w = X(e) - X(a), long = name.endsWith('attn') && t > 12.4; box(X(a), y, w, lh, alpha(C.rust, depth ? (long ? 0.55 : 0.26) : 0.12), C.rust, long ? 2.5 : 1.25, 3); g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(X(a), y, w - 2, lh); g.ctx.clip(); text(depth ? name.replace('layers.0.', '') : name, X(a) + (M ? 3 : 7), y + lh / 2 + 4.5, M ? 12 : 13, C.ink, { w: 600 }); g.ctx.restore(); }
  },
};
