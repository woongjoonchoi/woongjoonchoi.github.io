/**
 * Figures for the posts on git and CI.
 *
 * `graph()` draws a commit graph that changes while commands run. Commits point to their parents, and
 * pointers (branches rust, remote-tracking branches teal, HEAD ochre) point to commits. A spec lists
 * where each commit sits and when it is made, and where each pointer goes and when; all the rest is derived.
 */
import { g, S, PI, abs, alpha, arrow, box, clamp, disc, floor, hash, lerp, line, max, min, sin, text, tr } from './kit.js';

const MONO = "'JetBrains Mono Variable', ui-monospace, Consolas, 'Pretendard Variable', monospace";
/** Fixed-width text for commands, hashes and pointer names: one character is 0.6 of the size. */
function mono(s, x, y, size, col = g.C.ink, o = {}) {
  const { ctx } = g;
  ctx.font = `${o.w || 500} ${size}px ${MONO}`; ctx.textAlign = o.al || 'left'; ctx.textBaseline = o.bl || 'alphabetic'; ctx.fillStyle = col; ctx.fillText(s, x, y);
}
const mid = { al: 'center', bl: 'middle' };
const fade = (a, f) => { const { ctx } = g, old = ctx.globalAlpha; ctx.globalAlpha = old * clamp(a); f(); ctx.globalAlpha = old; };
/** A box that only gets an outline of dashes: something that does not exist yet. */
const ghost = (x, y, w, h, col, r = 8) => { g.ctx.setLineDash([5, 4]); box(x, y, w, h, null, col, 1.25, r); g.ctx.setLineDash([]); };

/** Splits a command over lines of n characters. */
const wrap = (s, n) => s.split(' ').reduce((out, w) => { const l = out.at(-1); if (l && l.length + 1 + w.length <= n) out[out.length - 1] = `${l} ${w}`; else out.push(w); return out; }, []);
const perLine = 48;
/** The terminal: the last command given, typed in 0.8 s. */
function terminal(t, cmds, x, y, w, h) {
  const { C, M } = g, fs = M ? 12 : 14, cmd = cmds.findLast((c) => t >= c[0]);
  box(x, y, w, h, C.soft, null, 0, 6);
  const s = cmd ? cmd[1].slice(0, floor(clamp((t - cmd[0]) / 0.8) * cmd[1].length)) : '', full = cmd ? wrap(cmd[1], perLine) : [''], rows = M ? full : [s];
  let left = s.length, cx = x + 10 + fs * 1.2, cy = y + (M ? 14 : h / 2);
  mono('$', x + 10, cy, fs, C.faint, { bl: 'middle' });
  rows.forEach((r, i) => { const part = M ? r.slice(0, max(0, left)) : r; if (part || !i) { cy = y + (M ? 14 + i * 16 : h / 2); mono(part, x + 10 + fs * 1.2, cy, fs, C.ink, { bl: 'middle' }); cx = x + 10 + fs * (1.2 + 0.6 * part.length); } left -= r.length + 1; });
  if (t % 1 < 0.55) box(cx + 2, cy - fs * 0.55, fs * 0.5, fs * 1.1, alpha(C.muted, 0.7));
}

/* ---------- commit graphs ---------- */
const GEO = [{ m: 12, lh: 28, lg: 20, ch: 36, lane: 66, fs: 15, ls: 14, strip: 34, pad: 14 }, { m: 8, lh: 24, lg: 16, ch: 30, lane: 54, fs: 13, ls: 12.5, strip: 28, pad: 8 }];
/** Places the panes (one per repository) and the terminal, which sits above the last pane. */
function layout(spec, M) {
  const G = GEO[+M], W = M ? 400 : 720, panes = spec.panes ?? [{ id: '', ...spec }], last = panes.at(-1), total = max(...panes.map((p) => p.cols));
  const rows = spec.side && !M ? [panes.slice(0, -1), [last]] : panes.map((p) => [p]), out = { P: {}, strip: null };
  const stripH = M && spec.cmds.some((c) => c[1].length > perLine) ? G.strip + 16 : G.strip;
  let y = G.m;
  rows.forEach((row, i) => {
    if (i === rows.length - 1) { out.strip = [G.m, y, W - 2 * G.m, stripH]; y += stripH + 12; }
    const pads = row.map((p) => (p.title ? G.pad : 0) * 2 + (row.length > 1 ? 24 : 0)), n = row.length > 1 ? row.reduce((s, p) => s + p.cols - (p.c0 ?? 0), 0) : total;
    const pitch = min(M ? 104 : 160, (W - 2 * G.m - 14 * (row.length - 1) - pads.reduce((a, b) => a + b)) / n);
    let x = G.m, h = 0;
    row.forEach((p, k) => {
      const cols = row.length > 1 ? p.cols - p.c0 : n, w = row.length > 1 ? cols * pitch + pads[k] : W - 2 * G.m, step = G.lh + G.lg, top = p.title ? (M ? 26 : 32) : 0;
      h = max(h, top + p.up * step + G.ch + ((p.lanes ?? 1) - 1) * G.lane + (p.down ?? 0) * step + (p.below?.[+M] ?? 0) + (p.title ? G.pad : 4));
      const x0 = row.length > 1 ? x + pads[k] - G.pad - p.c0 * pitch : x + (w - cols * pitch) / 2;
      out.P[p.id] = { p, x, y, w, pitch, x0, y0: y + top + p.up * step + G.ch / 2, hw: min(M ? 34 : 48, pitch / 2 - (M ? 10 : 18)) };
      x += w + 14;
    });
    row.forEach((p) => { out.P[p.id].h = h; });
    y += h + 12;
  });
  out.H = y - 12 + G.m;
  return out;
}
const paneOf = (key) => (key.includes(':') ? key.split(':')[0] : ''), nameOf = (key) => key.split(':').at(-1);

/**
 * spec.commits: id: [column, row, 'parents', time made, { from, to: [time, column, row], d }]. `from` is another commit
 *   (a copy that travels) or an offset [x, y]; without it a new commit grows out of its parent.
 * spec.refs: name: [[time, target, side (1 above, -1 below), level, dx], …]; the target is a commit or another pointer.
 * spec.gone: name: time. spec.cmds: [[time, command], …]. spec.extra(t, api) draws what only this figure has.
 */
function graph(spec) {
  const L = [layout(spec, false), layout(spec, true)], { commits, refs = {}, gone = {}, cmds } = spec;
  const order = Object.keys(commits).sort((a, b) => (commits[b][3] ?? 0) - (commits[a][3] ?? 0));
  const parents = (id) => (commits[id][2] ? commits[id][2].split(' ').map((p) => (paneOf(id) ? `${paneOf(id)}:${p}` : p)) : []);
  return {
    size: [[720, L[0].H], [400, L[1].H]], dur: spec.dur, still: spec.still, steps: spec.steps,
    draw(t) {
      const { C, W, M } = g, G = GEO[+M], lay = L[+M], step = G.lh + G.lg;
      const at = (id, col, row) => { const p = lay.P[paneOf(id)]; return [p.x0 + (col + 0.5) * p.pitch, p.y0 + row * G.lane]; };
      /** Where a commit is now, and how far it has come (k). */
      const pos = (id) => {
        const [col, row, , born = 0, o = {}] = commits[id], m = o.to ? S(t, o.to[0], o.to[0] + 0.9) : 0;
        let [x, y] = at(id, o.to ? lerp(col, o.to[1], m) : col, o.to ? lerp(row, o.to[2], m) : row); const k = born ? S(t, born, born + (o.d ?? 0.8)) : 1;
        if (k < 1) { const s = typeof o.from === 'string' ? pos(o.from) : o.from ? { x: x + o.from[0], y: y + o.from[1] } : pos(parents(id)[0]); x = lerp(s.x, x, k); y = lerp(s.y, y, k); }
        return { x, y, k, on: t >= born, hw: lay.P[paneOf(id)].hw };
      };
      const width = (key) => nameOf(key).length * G.ls * 0.6 + (M ? 11 : 20);
      const ref = (key) => {
        const ks = refs[key], i = ks.findLastIndex((q) => t >= q[0]); if (i < 0 || t > (gone[key] ?? 1e9) + 0.5) return null;
        const place = ([, target, side = 1, level = 1, dx = 0]) => {
          const id = commits[target] ? target : null;
          if (!id) { const q = ref(target); return { ...q, y: q.y - q.side * step, tx: q.x, ty: q.y - q.side * G.lh * 0.5 }; }
          const p = pos(id), d = dx * (M ? 34 : 44); return { x: p.x + d, y: p.y - side * (G.ch / 2 + G.lg + G.lh / 2 + (level - 1) * step), tx: p.x + d * 0.3, ty: p.y - (side * G.ch) / 2, side };
        };
        const b = place(ks[i]), mv = i ? 0.9 : 0.7, k = ks[i][0] ? S(t, ks[i][0], ks[i][0] + mv) : 1, dead = gone[key] ? S(t, gone[key], gone[key] + 0.5) : 0;
        if (k === 1) return { ...b, k: 1, a: 1 - dead };
        const src = spec.born?.[key], a = i ? place(ks[i - 1]) : src ? { ...b, x: ref(src).x, y: ref(src).y } : { ...b, y: b.ty + (b.side * G.ch) / 2 };
        // changing sides, the pointer swings out to the left of the commit
        const out = a.side !== b.side ? sin(PI * k) * (G.ch + width(key) * 0.9) : 0, q = { side: b.side, k: i ? 1 : k, a: 1 - dead, fresh: !i && !src };
        for (const n of ['x', 'y', 'tx', 'ty']) q[n] = lerp(a[n], b[n], k) - (n === 'x' ? out : n === 'tx' ? out * 0.4 : 0);
        return q;
      };
      const tag = (key, q) => { const p = lay.P[paneOf(key)], w = width(key), n = nameOf(key), col = n === 'HEAD' ? C.ochre : n.includes('/') ? C.teal : C.rust, x = clamp(q.x, p.x + w / 2 + 3, p.x + p.w - w / 2 - 3); fade(q.a, () => { box(x - w / 2, q.y - G.lh / 2, w, G.lh, C.sheet, null, 0, 4); box(x - w / 2, q.y - G.lh / 2, w, G.lh, alpha(col, 0.2), col, 1.5, 4); mono(n, x, q.y + 0.5, G.ls, C.ink, { ...mid, w: 600 }); }); };
      const commit = (id, p = pos(id)) => { const fresh = commits[id][3] ? 1 - S(t, commits[id][3] + 1.6, commits[id][3] + 2.4) : 0, a = Array.isArray(commits[id][4]?.from) ? p.k : 1; fade(a, () => { box(p.x - p.hw, p.y - G.ch / 2, 2 * p.hw, G.ch, C.sheet, fresh > 0 ? C.ink : alpha(C.muted, 0.75), 1.25 + fresh, 8); mono(nameOf(id), p.x, p.y + 0.5, G.fs, C.ink, mid); }); };
      /** From the border of box a towards the centre of box b, up to its border. */
      const edge = (a, b, col, w, k) => {
        const dx = b.x - a.x, dy = b.y - a.y, cut = (hw) => min(hw / max(1e-6, abs(dx)), (G.ch / 2) / max(1e-6, abs(dy))), i = cut(a.hw + 1), j = 1 - cut(b.hw + 3);
        if (j > i) arrow(a.x + dx * i, a.y + dy * i, a.x + dx * j, a.y + dy * j, col, w, k);
      };
      const api = { pos, ref, G, lay, edge, commit, flying: (id) => pos(id).k < 1 };

      for (const { p, x, y, w, h } of Object.values(lay.P)) if (p.title) {
        const on = p.on ? S(t, p.on, p.on + 0.6) : 1, title = p.title();
        box(x, y, w, h, alpha(C.sheet, 0.6), C.line, 1.25, 8);
        const tw = p.alias && on > 0 ? (fade(on * 2 - 1, () => mono(p.alias, x + 10, y + (M ? 18 : 22), M ? 13 : 15, C.teal, { w: 700 })), p.alias.length * (M ? 7.8 : 9) + 10) * on : 0;
        text(title, x + 10 + tw, y + (M ? 18 : 22), M ? 12 : 14, C.muted, { w: 500 });
      }
      for (const id of order) {
        const p = pos(id); if (!p.on) continue;
        const [, , , born = 0, o = {}] = commits[id], travels = o.from !== undefined;
        parents(id).forEach((q) => { if (pos(q).on) edge(p, pos(q), C.muted, M ? 1.4 : 1.75, travels ? S(t, born + (o.d ?? 0.8), born + (o.d ?? 0.8) + 0.4) : 1); });
        if (o.more) { line(p.x - p.hw - 12, p.y, p.x - p.hw - 2, p.y, C.muted, 1.5, [2, 2]); arrow(p.x - p.hw - 12, p.y, p.x - p.hw - 19, p.y, C.muted, 1.2); }
      }
      if (spec.snaps) for (const [id, s] of Object.entries(spec.snaps)) { const p = pos(id); if (!p.on) continue; const y = p.y + G.ch / 2 + 26, w = min(p.hw * 2 + 22, 110); fade(p.k, () => { arrow(p.x, p.y + G.ch / 2, p.x, y - 2, C.muted, 1.5); box(p.x - w / 2, y, w, G.ch - 4, alpha(C.moss, 0.18), C.moss, 1.25, 4); text(`Snapshot ${s}`, p.x, y + G.ch / 2 - 1.5, M ? 13 : 14.5, C.ink, mid); }); }
      const names = Object.keys(refs), R = Object.fromEntries(names.map((n) => [n, ref(n)]));
      for (const n of names) { const q = R[n]; if (q && q.k > 0.35) { const x = clamp(q.x, q.tx - 60, q.tx + 60); fade(q.a, () => arrow(x, q.y + q.side * G.lh * 0.5, q.tx, q.ty - q.side * 2, C.muted, M ? 1.4 : 1.75)); } }
      for (const n of names) if (R[n]?.fresh) tag(n, R[n]);
      const flies = (id) => typeof commits[id][4]?.from === 'string' && pos(id).k < 1;
      for (const id of order) if (pos(id).on && !flies(id)) commit(id);
      // pointers that stack: the one nearest to its commit is drawn last
      for (const n of names.slice().reverse()) if (R[n] && !R[n].fresh) tag(n, R[n]);
      terminal(t, cmds, ...lay.strip);
      for (const id of order) if (pos(id).on && flies(id)) commit(id);
      for (const n of names) if (spec.born?.[n] && R[n] && t < refs[n][0][0] + 0.7) tag(n, R[n]);
      spec.extra?.(t, api);
    },
  };
}
/** A dot that visits the points one after another; `times` are the arrival times. */
const walk = (t, pts, times, col, r) => { for (let i = 1; i < pts.length; i++) if (t >= times[i - 1] && t < times[i]) { const k = S(t, times[i - 1], times[i]); disc(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k), r, col); } };
const ring = (p, G, col, a = 1, grow = 4) => a > 0 && box(p.x - p.hw - grow, p.y - G.ch / 2 - grow, 2 * p.hw + 2 * grow, G.ch + 2 * grow, null, alpha(col, a), 2.5, 8 + grow);

/* ---------- commits and branches ---------- */
const THREE = { '98ca9': [0, 0], '34ac2': [1, 0, '98ca9'], f30ab: [2, 0, '34ac2'] };

export const branchPointers = graph({
  cols: 3, up: 2, below: [64, 60], dur: 13, still: 11,
  snaps: { '98ca9': 'A', '34ac2': 'B', f30ab: 'C' },
  commits: { '98ca9': [0, 0], '34ac2': [1, 0, '98ca9', 2.1], f30ab: [2, 0, '34ac2', 5.1] },
  refs: { master: [[0, '98ca9'], [2.9, '34ac2'], [5.9, 'f30ab'], [8.8, 'f30ab', 1, 1, 1]], 'v1.0': [[9.1, 'f30ab', 1, 1, -1]], HEAD: [[0, 'master']] },
  cmds: [[1, "git commit -m 'Fixed bug #1328'"], [4, "git commit -m 'add feature #32'"], [7.8, 'git branch v1.0']],
  steps: [
    [0, 'A branch is a pointer to one commit. Here master points to the first commit.', '브랜치는 커밋 하나를 가리키는 포인터입니다. 지금 master는 첫 커밋을 가리킵니다.'],
    [2, 'Each new commit points back to its parent, and master moves on to the new commit.', '새 커밋은 이전 커밋을 가리키고, master는 새 커밋으로 옮겨 갑니다.'],
    [7.8, 'v1.0 is one more pointer to the same commit. No file is copied.', 'v1.0은 같은 커밋을 가리키는 포인터가 하나 더 생긴 것입니다. 파일은 복사되지 않습니다.'],
  ],
});

export const newBranch = graph({
  cols: 3, up: 1, down: 1, dur: 8, still: 6, commits: THREE,
  refs: { master: [[0, 'f30ab']], testing: [[3, 'f30ab', -1]] },
  cmds: [[1.4, 'git branch testing']],
  steps: [
    [0, 'master points to the latest commit, f30ab.', 'master가 가장 최근 커밋 f30ab을 가리키고 있습니다.'],
    [2.4, 'git branch testing makes a new pointer to that same commit. The commits do not change.', 'git branch testing은 같은 커밋을 가리키는 포인터를 새로 만듭니다. 커밋은 그대로입니다.'],
  ],
});

const LOG = [['f30ab', ' (HEAD -> master, testing)', ' add feature #32'], ['34ac2', '', ' Fixed bug #1328'], ['98ca9', '', ' The initial commit of my project']];
export const headPointer = graph({
  cols: 3, up: 2, down: 1, below: [86, 74], dur: 12, still: 10, commits: THREE,
  refs: { master: [[0, 'f30ab']], testing: [[0, 'f30ab', -1]], HEAD: [[0, 'master']] },
  cmds: [[1, 'git log --oneline --decorate']],
  steps: [
    [0, 'Two branches point to f30ab. HEAD points to master, so master is the current branch.', '두 브랜치가 모두 f30ab을 가리킵니다. HEAD가 master를 가리키므로 현재 브랜치는 master입니다.'],
    [2.4, 'git log starts at HEAD and follows the pointers to a commit.', 'git log는 HEAD에서 출발해 포인터를 따라 커밋에 도착합니다.'],
    [4.4, 'From there it follows each commit to its parent and prints one line per commit.', '거기서부터 이전 커밋을 차례로 따라가며 커밋마다 한 줄씩 출력합니다.'],
  ],
  extra(t, { pos, ref, G }) {
    const { C, W, H, M } = g, a = ref('HEAD'), b = ref('master'), ids = ['f30ab', '34ac2', '98ca9'], p = ids.map(pos), times = [2.4, 3.2, 4.2, 5.8, 7.4], fs = M ? 12 : 14, lh = M ? 20 : 24, y = H - 8 - 3 * lh;
    ids.forEach((_, i) => ring(p[i], G, C.plum, 0.9 * S(t, times[i + 2] - 0.1, times[i + 2] + 0.2)));
    walk(t, [[a.x, a.y], [b.x, b.y], ...p.map((q) => [q.x, q.y])], times, C.plum, M ? 6 : 7);
    LOG.forEach(([id, deco, msg], i) => { if (t < times[i + 2]) return; const x = M ? 12 : 24, yy = y + (i + 0.6) * lh, u = fs * 0.6; mono(id, x, yy, fs, C.plum, { w: 600 }); mono(deco, x + 5 * u, yy, fs, C.ink, { w: 600 }); mono(msg, x + (5 + deco.length) * u, yy, fs, C.muted); });
  },
});

export const checkoutTesting = graph({
  cols: 3, up: 2, down: 2, dur: 8, still: 6, commits: THREE,
  refs: { master: [[0, 'f30ab']], testing: [[0, 'f30ab', -1]], HEAD: [[0, 'master'], [2.9, 'testing']] },
  cmds: [[1.4, 'git checkout testing']],
  steps: [
    [0, 'HEAD points to master, the branch being worked on.', 'HEAD는 지금 작업 중인 브랜치 master를 가리킵니다.'],
    [2.6, 'git checkout testing moves HEAD to testing. Both branches stay where they are.', 'git checkout testing은 HEAD를 testing으로 옮깁니다. 두 브랜치는 제자리에 있습니다.'],
  ],
});

export const commitOnTesting = graph({
  cols: 4, up: 1, down: 2, dur: 10, still: 8,
  commits: { ...THREE, '87ab2': [3, 0, 'f30ab', 4.6] },
  refs: { master: [[0, 'f30ab']], testing: [[0, 'f30ab', -1], [5.5, '87ab2', -1]], HEAD: [[0, 'testing']] },
  cmds: [[0.8, 'vim test.rb'], [3, "git commit -a -m 'made a change'"]],
  steps: [
    [0, 'test.rb is edited while HEAD points to testing.', 'HEAD가 testing을 가리키는 상태에서 test.rb를 수정합니다.'],
    [3, 'The new commit 87ab2 gets f30ab as its parent.', '새 커밋 87ab2는 f30ab을 이전 커밋으로 가리킵니다.'],
    [5.4, 'The branch that HEAD points to moves forward. master stays at f30ab.', 'HEAD가 가리키는 브랜치만 앞으로 갑니다. master는 f30ab에 그대로 있습니다.'],
  ],
});

/** The working directory: which commit's version of test.rb it holds. `from` and `to` are commits, copied at time at. */
function workdir(t, { pos }, from, to, at, y) {
  const { C, M } = g, w = M ? 178 : 280, h = M ? 58 : 66, x = M ? 8 : 24, k = S(t, at, at + 0.9), now = t > at + 0.9 ? to : from, fs = M ? 12.5 : 14;
  box(x, y, w, h, alpha(C.moss, 0.12), C.moss, 1.25, 6);
  text(tr('Working directory', '워킹 디렉토리'), x + 10, y + (M ? 21 : 24), M ? 13 : 14.5, C.ink, { w: 600 });
  mono(tr(`test.rb of ${now}`, `test.rb (${now})`), x + 10, y + (M ? 43 : 49), fs, C.muted);
  if (k > 0 && k < 1) { const p = pos(to); mono('test.rb', lerp(p.x, x + 40, k), lerp(p.y + 28, y + h / 2, k), fs, C.moss, { ...mid, w: 700 }); }
}
export const checkoutMaster = graph({
  cols: 4, up: 2, down: 2, dur: 10, still: 8,
  commits: { ...THREE, '87ab2': [3, 0, 'f30ab'] },
  refs: { master: [[0, 'f30ab']], testing: [[0, '87ab2', -1]], HEAD: [[0, 'testing'], [2.8, 'master']] },
  cmds: [[1.2, 'git checkout master']],
  steps: [
    [0, 'HEAD points to testing, and the working directory holds the files of 87ab2.', 'HEAD는 testing을 가리키고, 워킹 디렉토리에는 87ab2의 파일이 있습니다.'],
    [2.6, 'git checkout master does two things. First, HEAD moves back to master.', 'git checkout master는 두 가지 일을 합니다. 먼저 HEAD가 master로 돌아갑니다.'],
    [4.4, 'Second, the files go back to the version of f30ab, the commit that master points to.', '그리고 파일을 master가 가리키는 커밋 f30ab의 버전으로 되돌립니다.'],
  ],
  extra: (t, api) => workdir(t, api, '87ab2', 'f30ab', 4.6, g.H - (g.M ? 74 : 86)),
});

export const divergedHistory = graph({
  cols: 4, up: 2, down: 1, lanes: 2, dur: 11, still: 9,
  commits: { '98ca9': [0, 0.5], '34ac2': [1, 0.5, '98ca9'], f30ab: [2, 0.5, '34ac2'], '87ab2': [3, 0.5, 'f30ab', 0, { to: [4.4, 3, 1] }], c2b9e: [3, 0, 'f30ab', 4.8] },
  refs: { master: [[0, 'f30ab'], [5.8, 'c2b9e']], testing: [[0, '87ab2', -1]], HEAD: [[0, 'master']] },
  cmds: [[0.8, 'vim test.rb'], [3, "git commit -a -m 'made other changes'"]],
  steps: [
    [0, 'HEAD points to master, which is one commit behind testing.', 'HEAD는 master를 가리키고, master는 testing보다 커밋 하나 뒤에 있습니다.'],
    [3, 'A commit made now also has f30ab as its parent, so the history splits in two.', '이때 만든 커밋도 f30ab을 이전 커밋으로 가리키므로 히스토리가 둘로 갈라집니다.'],
    [7, 'c2b9e and 87ab2 do not affect each other. Changing branches means following another pointer.', 'c2b9e와 87ab2는 서로 영향을 주지 않습니다. 브랜치 이동은 다른 포인터를 따라가는 일입니다.'],
  ],
});

/* ---------- merging ---------- */
const BASE = { C0: [0, 0], C1: [1, 0, 'C0'], C2: [2, 0, 'C1'] };

export const linearHistory = graph({
  cols: 3, up: 2, dur: 9, still: 7,
  commits: { C0: [0, 0], C1: [1, 0, 'C0', 1.8], C2: [2, 0, 'C1', 4.6] },
  refs: { master: [[0, 'C0'], [2.6, 'C1'], [5.4, 'C2']], HEAD: [[0, 'master']] },
  cmds: [[0.7, 'git commit'], [3.5, 'git commit']],
  steps: [
    [0, 'Work goes on in master. Every commit points to the one before it.', 'master에서 작업을 진행합니다. 모든 커밋은 바로 이전 커밋을 가리킵니다.'],
    [6.4, 'This is the starting point: three commits, and master at the latest one, C2.', '여기가 출발점입니다. 커밋이 세 개 있고 master는 가장 최근 커밋 C2를 가리킵니다.'],
  ],
});

export const issueBranch = graph({
  cols: 3, up: 2, down: 2, dur: 9, still: 7, commits: BASE,
  refs: { master: [[0, 'C2']], iss53: [[2.7, 'C2', -1]], HEAD: [[0, 'master'], [4.2, 'iss53']] },
  cmds: [[1.2, 'git checkout -b iss53']],
  steps: [
    [0, 'An issue comes up while master is at C2.', 'master가 C2에 있을 때 issue가 생겼습니다.'],
    [2.6, 'git checkout -b does two steps in one command. First it makes the branch iss53 at C2.', 'git checkout -b는 두 단계를 한 번에 합니다. 먼저 C2에 iss53 브랜치를 만듭니다.'],
    [4.1, 'Then it moves HEAD there. New commits will now go to iss53.', '이어서 HEAD를 iss53으로 옮깁니다. 이제 새 커밋은 iss53에 쌓입니다.'],
  ],
});

export const hotfixBranch = graph({
  cols: 4, up: 3, down: 2, lanes: 2, dur: 16, still: 14,
  commits: { ...BASE, C3: [3, 1, 'C2', 1.7], C4: [3, 0, 'C2', 11] },
  refs: { master: [[0, 'C2']], iss53: [[0, 'C2', -1], [2.6, 'C3', -1]], hotfix: [[7.9, 'C2', 1, 2], [11.8, 'C4']], HEAD: [[0, 'iss53'], [5.1, 'master'], [8.7, 'hotfix']] },
  cmds: [[0.6, 'git commit -a'], [3.9, 'git checkout master'], [6.8, 'git checkout -b hotfix'], [9.8, "git commit -a -m 'fixed the broken email address'"]],
  steps: [
    [0, 'Work on the issue has started: C3 is on iss53.', 'issue 작업이 시작되어 iss53에 C3가 생깁니다.'],
    [3.9, 'A bug needs a quick fix. Back to master, so the unfinished work on iss53 stays out of it.', '급히 고칠 버그가 생겼습니다. 끝나지 않은 iss53의 작업이 섞이지 않도록 master로 돌아갑니다.'],
    [6.8, 'A new branch hotfix starts from C2, and the fix becomes C4.', 'C2에서 hotfix 브랜치를 새로 만들고, 수정한 내용은 C4가 됩니다.'],
  ],
});

const FORK = { ...BASE, C3: [3, 1, 'C2'], C4: [3, 0, 'C2'] };
export const fastForward = graph({
  cols: 4, up: 3, down: 1, lanes: 2, dur: 12, still: 10, commits: FORK,
  refs: { master: [[0, 'C2'], [7, 'C4', 1, 2]], hotfix: [[0, 'C4']], iss53: [[0, 'C3', -1]], HEAD: [[0, 'hotfix'], [2.2, 'master']] },
  cmds: [[0.9, 'git checkout master'], [3.8, 'git merge hotfix']],
  steps: [
    [0, 'The fix is done. Merging starts from the branch that should receive it, master.', '수정이 끝났습니다. 변경을 받을 master로 먼저 이동합니다.'],
    [4.7, 'Going back from C4 along the parents leads to C2, so hotfix is directly ahead of master.', 'C4에서 이전 커밋을 따라가면 C2가 나옵니다. hotfix가 master보다 곧바로 앞서 있다는 뜻입니다.'],
    [6.9, 'There is nothing to combine. Git only moves master forward to C4: a fast-forward.', '합칠 내용이 따로 없으므로 master를 C4로 옮기기만 합니다. 이것이 fast-forward입니다.'],
  ],
  extra(t, { pos, G }) {
    const { C, M } = g, a = pos('C4'), b = pos('C2'), f = 1 - S(t, 7.6, 8.2);
    ring(a, G, C.plum, f * S(t, 4.8, 5)); walk(t, [[a.x, a.y], [b.x, b.y]], [5.1, 6.2], C.plum, M ? 6 : 7); ring(b, G, C.plum, f * S(t, 6.1, 6.3));
  },
});

export const issueContinues = graph({
  cols: 5, up: 3, down: 2, lanes: 2, dur: 13, still: 11,
  commits: { ...FORK, C5: [4, 1, 'C3', 9] },
  refs: { hotfix: [[0, 'C4']], master: [[0, 'C4', 1, 2], [2.6, 'C4']], iss53: [[0, 'C3', -1], [9.9, 'C5', -1]], HEAD: [[0, 'master'], [5.3, 'iss53']] },
  gone: { hotfix: 2 },
  cmds: [[0.8, 'git branch -d hotfix'], [4, 'git checkout iss53'], [7.3, "git commit -a -m 'finished the new footer'"]],
  steps: [
    [0, 'hotfix is no longer needed. Deleting it removes only the pointer; C4 stays.', 'hotfix는 이제 필요 없습니다. 삭제해도 포인터만 없어지고 C4는 남습니다.'],
    [4, 'Work on the issue continues on iss53.', '다시 iss53으로 돌아가 issue 작업을 이어 갑니다.'],
    [7.3, 'C5 follows C3. The fix in C4 is not part of iss53 yet.', 'C5가 C3 뒤에 생깁니다. C4의 수정은 아직 iss53에 들어 있지 않습니다.'],
  ],
});

const SPLIT = { ...FORK, C5: [4, 1, 'C3'] };
/** The three commits that a three-way merge reads, with their roles. */
function roles(k, { pos, G }) {
  const { C, M } = g, fs = M ? 12 : 14, put = (rows, x, y) => rows.forEach((s, i) => text(s, x, y + (i - (rows.length - 1) / 2) * fs * 1.25, fs, alpha(C.ink, k), { ...mid, w: 600 })), a = pos('C2'), b = pos('C4'), c = pos('C5'), dx = c.x - b.x;
  for (const p of [a, b, c]) ring(p, G, C.plum, k);
  put(tr(['Common', 'ancestor'], ['공통', '조상']), a.x, a.y - G.ch / 2 - (M ? 22 : 26));
  put(M ? tr(['Snapshot', 'to merge', 'into'], ['받는 쪽', '스냅샷']) : tr(['Snapshot to', 'merge into'], ['받는 쪽', '스냅샷']), b.x + dx, b.y - (M ? 4 : 0));
  put(M ? tr(['Snapshot', 'to merge', 'in'], ['가져올', '스냅샷']) : tr(['Snapshot to', 'merge in'], ['가져올', '스냅샷']), c.x + dx, c.y);
}
export const mergeBase = graph({
  cols: 6, up: 2, down: 2, lanes: 2, dur: 14, still: 12, commits: SPLIT,
  refs: { master: [[0, 'C4']], iss53: [[0, 'C5', -1]], HEAD: [[0, 'iss53'], [2, 'master']] },
  cmds: [[0.8, 'git checkout master'], [3.4, 'git merge iss53']],
  steps: [
    [0, 'The issue is finished. HEAD goes to master, which will receive iss53.', 'issue 작업이 끝났습니다. iss53을 받을 master로 HEAD를 옮깁니다.'],
    [4.5, 'C5 does not come after C4, so a fast-forward is impossible. Git goes back from both ends.', 'C5는 C4 이후의 커밋이 아니므로 fast-forward를 할 수 없습니다. Git은 양쪽 끝에서 거슬러 올라갑니다.'],
    [8.2, 'The nearest commit reached from both sides is C2. The merge uses these three commits.', '양쪽에서 모두 닿는 가장 가까운 커밋은 C2입니다. 이 세 커밋으로 merge를 합니다.'],
  ],
  extra(t, api) {
    const { C, M } = g, xy = (id) => { const p = api.pos(id); return [p.x, p.y]; }, r = M ? 6 : 7, f = 1 - S(t, 8.4, 9);
    for (const [id, at] of [['C4', 4.7], ['C5', 4.7], ['C3', 6]]) ring(api.pos(id), api.G, C.plum, 0.5 * f * S(t, at, at + 0.2));
    walk(t, [xy('C4'), xy('C2')], [5, 6], C.plum, r); walk(t, [xy('C5'), xy('C3'), xy('C2')], [5, 6, 7.4], C.plum, r); ring(api.pos('C2'), api.G, C.plum, f * S(t, 5.9, 6.1) * (t < 7.4 ? 0.5 : 1));
    roles(S(t, 8.4, 9), api);
  },
});

export const mergeCommit = graph({
  cols: 6, up: 2, down: 1, lanes: 2, dur: 15, still: 13,
  commits: { ...SPLIT, C6: [5, 0, 'C4 C5', 10.6, { from: [0, 0], d: 0.5 }] },
  refs: { master: [[0, 'C4'], [11.6, 'C6']], iss53: [[0, 'C5', -1]], HEAD: [[0, 'master']] },
  cmds: [[0.5, 'git merge iss53'], [6.6, 'git add index.html'], [9.2, 'git commit']],
  steps: [
    [0, 'Git combines the changes that C4 and C5 made since their common ancestor C2.', 'Git은 공통 조상 C2 이후에 C4와 C5가 각각 바꾼 내용을 합칩니다.'],
    [3.6, 'If both changed the same part of index.html, Git cannot choose. It stops and reports a conflict.', '둘 다 index.html의 같은 부분을 바꿨다면 Git이 고를 수 없습니다. 멈추고 conflict를 알립니다.'],
    [6.6, 'Edit the file, mark it as resolved with git add, and commit.', '파일을 고친 뒤 git add로 해결되었음을 표시하고 commit합니다.'],
    [10.4, 'The merge commit C6 has two parents, C4 and C5. master moves to it.', 'Merge commit인 C6는 C4와 C5 두 커밋을 가리킵니다. master가 C6로 옮겨 갑니다.'],
  ],
  extra(t, { pos, G, lay }) {
    const { C, M } = g, p = pos('C6'), P = lay.P[''], x = P.x0 + 5.5 * P.pitch, r = M ? 6 : 7, w = max(2 * P.hw, 62);
    ['C2', 'C4', 'C5'].forEach((id) => { const q = pos(id); ring(q, G, C.plum, S(t, 1.5, 1.8) * (1 - S(t, 3.4, 4))); walk(t, [[q.x, q.y], [x, P.y0]], [1.8, 3.4], C.plum, r); });
    if (t > 1.6 && t < 10.6) ghost(x - w / 2, P.y0 - G.ch / 2, w, G.ch, C.muted);
    if (t > 3.6 && t < 10.6) { const ok = t > 7.8; text(ok ? tr('resolved', '해결됨') : 'conflict', x, P.y0, M ? 12 : 14, C.ink, { ...mid, w: 700 }); }
    if (p.on && t < 13) ring(p, G, C.plum, 1 - S(t, 12.2, 13));
  },
});

/* ---------- remotes ---------- */
const home = () => tr('My computer', '내 컴퓨터');
const remote = (list, o = {}) => Object.fromEntries(list.map(([id, col, par, at, x]) => [id, [col, 0, par, at, x ?? o]]));

export const cloneRepository = graph({
  panes: [{ id: 'R', title: () => 'git.ourcompany.com', cols: 4, up: 1 }, { id: 'L', title: home, cols: 4, up: 1, down: 1 }], dur: 12, still: 10,
  commits: {
    ...remote([['R:0b743', 0], ['R:a6b4c', 1, '0b743'], ['R:f4265', 2, 'a6b4c']]),
    ...remote([['L:0b743', 0, '', 2.2, { from: 'R:0b743', d: 1.1 }], ['L:a6b4c', 1, '0b743', 2.6, { from: 'R:a6b4c', d: 1.1 }], ['L:f4265', 2, 'a6b4c', 3, { from: 'R:f4265', d: 1.1 }]]),
  },
  refs: { 'R:master': [[0, 'R:f4265']], 'L:origin/master': [[5, 'L:f4265']], 'L:master': [[7.4, 'L:f4265', -1]] }, born: { 'L:origin/master': 'R:master' },
  cmds: [[0.8, 'git clone git@git.ourcompany.com:project.git']],
  steps: [
    [0, 'The repository on the server has three commits and the branch master.', '서버의 저장소에는 커밋 세 개와 master 브랜치가 있습니다.'],
    [2.2, 'git clone copies all commits to my computer.', 'git clone은 모든 커밋을 내 컴퓨터로 복사합니다.'],
    [4.9, 'The position of the server\'s master is kept as origin/master, a remote-tracking branch.', '서버의 master 위치는 origin/master라는 리모트 트래킹 브랜치로 기록됩니다.'],
    [7.3, 'A local branch master is made at the same commit, ready for my own work.', '같은 커밋에 내가 작업할 로컬 브랜치 master도 만들어집니다.'],
  ],
  extra(t, { ref, G }) {
    const { C, M } = g, fs = M ? 12 : 14, note = (key, at, rows) => { const q = ref(key); if (!q) return; const x = q.x + (nameOf(key).length * G.ls * 0.6) / 2 + (M ? 12 : 22), k = S(t, at, at + 0.4); rows.forEach((s, i) => text(s, x, q.y + (i - (rows.length - 1) / 2) * 15, fs, alpha(C.muted, k), { bl: 'middle' })); };
    note('L:origin/master', 5.9, M ? tr(['remote-', 'tracking'], ['리모트', '트래킹 브랜치']) : tr(['remote-tracking branch'], ['리모트 트래킹 브랜치'])); note('L:master', 8.1, tr(['local branch'], ['로컬 브랜치']));
  },
});

const TRUNK = (p) => remote([[`${p}:0b743`, 0], [`${p}:a6b4c`, 1, '0b743'], [`${p}:f4265`, 2, 'a6b4c']]);
export const divergedFromRemote = graph({
  panes: [{ id: 'R', title: () => 'git.ourcompany.com', cols: 5, up: 1 }, { id: 'L', title: home, cols: 5, up: 1, down: 1 }], dur: 14, still: 12,
  commits: {
    ...TRUNK('R'), ...TRUNK('L'), 'L:a38de': [3, 0, 'f4265', 1.7], 'L:893cf': [4, 0, 'a38de', 4.2],
    'R:31b8e': [3, 0, 'f4265', 7.6, { from: [250, 0], d: 1 }], 'R:190a3': [4, 0, '31b8e', 8, { from: [250, 0], d: 1 }],
  },
  refs: { 'R:master': [[0, 'R:f4265'], [9.4, 'R:190a3']], 'L:origin/master': [[0, 'L:f4265']], 'L:master': [[0, 'L:f4265', -1], [2.5, 'L:a38de', -1], [5, 'L:893cf', -1]] },
  cmds: [[0.7, 'git commit'], [3.2, 'git commit']],
  steps: [
    [0, 'I commit twice on my computer. My master moves; nothing reaches the server.', '내 컴퓨터에서 두 번 커밋합니다. 내 master만 움직이고 서버에는 아무 일도 없습니다.'],
    [7, 'Meanwhile someone else pushes two other commits to the server.', '그사이 다른 팀원이 서버에 다른 커밋 두 개를 push합니다.'],
    [10.2, 'The two repositories now differ. origin/master still shows the state at my last contact.', '이제 두 저장소의 상태가 다릅니다. origin/master는 마지막으로 연결했던 시점에 머물러 있습니다.'],
  ],
  extra(t, { lay }) { const { C, M } = g, p = lay.P.R; text(tr('someone else: git push', '다른 팀원: git push'), p.x + p.w - 10, p.y + (M ? 18 : 22), M ? 12 : 14, alpha(C.ink, S(t, 7, 7.4)), { al: 'right', w: 600 }); },
});

export const fetchOrigin = graph({
  panes: [{ id: 'R', title: () => 'git.ourcompany.com', cols: 5, up: 1 }, { id: 'L', title: home, cols: 5, up: 1, down: 1, lanes: 2 }], dur: 12, still: 10,
  commits: {
    ...TRUNK('R'), 'R:31b8e': [3, 0, 'f4265'], 'R:190a3': [4, 0, '31b8e'], ...TRUNK('L'),
    'L:a38de': [3, 0, 'f4265', 0, { to: [2.2, 3, 1] }], 'L:893cf': [4, 0, 'a38de', 0, { to: [2.2, 4, 1] }],
    'L:31b8e': [3, 0, 'f4265', 3, { from: 'R:31b8e', d: 1.2 }], 'L:190a3': [4, 0, '31b8e', 3.5, { from: 'R:190a3', d: 1.2 }],
  },
  refs: { 'R:master': [[0, 'R:190a3']], 'L:origin/master': [[0, 'L:f4265'], [6.2, 'L:190a3']], 'L:master': [[0, 'L:893cf', -1]] },
  cmds: [[1, 'git fetch origin']],
  steps: [
    [0, 'The server has 31b8e and 190a3, which my computer does not have.', '서버에는 내 컴퓨터에 없는 커밋 31b8e와 190a3가 있습니다.'],
    [2.6, 'git fetch origin downloads the two missing commits. Both follow f4265.', 'git fetch origin은 없는 커밋 두 개만 내려받습니다. 둘 다 f4265 뒤에 이어집니다.'],
    [6.1, 'origin/master moves to where master is on the server. My own master does not move.', 'origin/master가 서버의 master 위치로 이동합니다. 내 master는 움직이지 않습니다.'],
  ],
});

const SERVERS = [{ id: 'R', alias: 'origin', title: () => 'git.ourcompany.com', c0: 2, cols: 5, up: 1 }, { id: 'T', alias: 'teamone', title: () => 'git.team1.ourcompany.com', c0: 2, cols: 4, up: 1 }];
const FETCHED = {
  'R:f4265': [2, 0, '', 0, { more: 1 }], 'R:31b8e': [3, 0, 'f4265'], 'R:190a3': [4, 0, '31b8e'], 'T:f4265': [2, 0, '', 0, { more: 1 }], 'T:31b8e': [3, 0, 'f4265'],
  ...TRUNK('L'), 'L:31b8e': [3, 0, 'f4265'], 'L:190a3': [4, 0, '31b8e'], 'L:a38de': [3, 1, 'f4265'], 'L:893cf': [4, 1, 'a38de'],
};
/** The names of the remotes, as kept in .git/config. */
function config(t, { lay, G }, at) {
  const { C, M } = g, p = lay.P.L, x = p.x + 10, h = M ? 66 : 84, y = p.y + p.h - h - 10, fs = M ? 12 : 14, k = S(t, at, at + 0.6);
  box(x, y, M ? 222 : 290, h, C.sheet, C.line, 1.25, 6); mono('.git/config', x + 10, y + (M ? 18 : 23), M ? 12 : 13.5, C.muted);
  [['origin', 'git.ourcompany.com', 1], ['teamone', 'git.team1.ourcompany.com', k]].forEach(([n, u, a], i) => { const yy = y + (M ? 37 : 47) + i * (M ? 18 : 23); if (a > 0) fade(a, () => { mono(n, x + 10, yy, fs, C.teal, { w: 700 }); text(u, x + (M ? 65 : 80), yy, fs, C.ink); }); });
}
export const addRemote = graph({
  side: true, panes: [SERVERS[0], { ...SERVERS[1], on: 4.2 }, { id: 'L', title: home, cols: 5, up: 1, down: 1, lanes: 2 }], dur: 10, still: 8, commits: FETCHED,
  refs: { 'R:master': [[0, 'R:190a3']], 'T:master': [[0, 'T:31b8e']], 'L:origin/master': [[0, 'L:190a3']], 'L:master': [[0, 'L:893cf', -1]] },
  cmds: [[1.2, 'git remote add teamone git://git.team1.ourcompany.com']],
  steps: [
    [0, 'My repository knows one server, under the name origin. A second team has its own server.', '내 저장소는 origin이라는 이름으로 서버 하나를 알고 있습니다. 다른 팀에는 별도의 서버가 있습니다.'],
    [2.6, 'git remote add saves the address of the second server under the name teamone.', 'git remote add는 두 번째 서버의 주소를 teamone이라는 이름으로 저장합니다.'],
    [5.4, 'Only a name and an address were added. No commit has been downloaded yet.', '이름과 주소만 추가되었습니다. 아직 커밋을 내려받지는 않았습니다.'],
  ],
  extra: (t, api) => config(t, api, 3),
});
export const fetchTeamone = graph({
  side: true, panes: [...SERVERS, { id: 'L', title: home, cols: 5, up: 1, down: 1, lanes: 2 }], dur: 11, still: 9, commits: FETCHED,
  refs: { 'R:master': [[0, 'R:190a3']], 'T:master': [[0, 'T:31b8e']], 'L:origin/master': [[0, 'L:190a3']], 'L:teamone/master': [[5.2, 'L:31b8e', 1, 1, -1.6]], 'L:master': [[0, 'L:893cf', -1]] }, born: { 'L:teamone/master': 'T:master' },
  cmds: [[0.9, 'git fetch teamone']],
  steps: [
    [0, 'teamone is a second remote. Its master is at 31b8e.', 'teamone은 두 번째 리모트입니다. 그 서버의 master는 31b8e에 있습니다.'],
    [2.2, 'git fetch teamone asks for commits I do not have. 31b8e already came from origin, so nothing is downloaded.', 'git fetch teamone은 내게 없는 커밋을 찾습니다. 31b8e는 origin에서 이미 받았으므로 내려받을 것이 없습니다.'],
    [5.1, 'Only one pointer is added: teamone/master, at 31b8e.', '31b8e를 가리키는 teamone/master 포인터 하나만 추가됩니다.'],
  ],
  extra(t, { pos, G }) { const { C, M } = g, a = pos('T:31b8e'), b = pos('L:31b8e'), f = 1 - S(t, 5, 5.6); ring(a, G, C.plum, f * S(t, 2.2, 2.5)); walk(t, [[a.x, a.y], [b.x, b.y]], [2.6, 4], C.plum, M ? 6 : 7); ring(b, G, C.plum, f * S(t, 3.9, 4.1)); },
});

/* ---------- what is a VCS: one repository with the commits of a whole team ---------- */
export const teamRepository = graph({
  panes: [{ id: '', title: () => tr("Developer A's repository", 'Developer A의 저장소'), cols: 4, up: 2, down: 2, lanes: 2 }], dur: 15, still: 13,
  commits: { C0: [0, 0.5], C1: [1, 0.5, 'C0'], C2: [2, 1, 'C1'], C3: [3, 1, 'C2'], C4: [2, 0, 'C1', 1.8, { from: [0, -120], d: 1 }], C5: [3, 0, 'C4', 10.4] },
  refs: { 'dev-c/master': [[2.9, 'C4']], 'origin/master': [[3.3, 'C4', 1, 2]], 'dev-d/main': [[3.7, 'C1']], 'dev-a/main': [[4.1, 'C2', -1]], 'dev-b/main': [[4.5, 'C2', -1, 2]], main: [[0, 'C3', -1]], HEAD: [[0, 'main'], [7.4, 'C4', 1, 1, 2.2], [11.2, 'C5']] },
  cmds: [[0.6, 'git fetch --all'], [6.1, 'git checkout C4'], [9.4, 'git commit']],
  steps: [
    [0, 'The repository of Developer A holds the commits of teammates too, after git fetch.', 'git fetch를 하면 Developer A의 저장소에 다른 팀원의 커밋도 들어옵니다.'],
    [2.9, 'A name such as dev-c/master records where a branch of that teammate is.', 'dev-c/master 같은 이름은 그 팀원의 브랜치가 어디에 있는지를 기록합니다.'],
    [6.1, 'When a problem comes up, HEAD can move to any earlier version, here C4.', '문제가 생기면 HEAD를 이전의 어느 버전으로든 옮길 수 있습니다. 여기서는 C4입니다.'],
    [9.4, 'HEAD now points to a commit, not to a branch, so a new commit moves only HEAD.', '지금 HEAD는 브랜치가 아니라 커밋을 직접 가리키므로, 새 커밋을 만들면 HEAD만 움직입니다.'],
  ],
});

/* ---------- what a commit stores ---------- */
/** A hash that is being computed: the characters settle from left to right. */
const hashing = (id, t, at) => [...id].map((c, i) => (t > at + 0.4 + i * 0.12 ? c : '0123456789abcdef'[floor(hash(floor(t * 14) * 7 + i * 3.1) * 16)])).join('');
/** A small label that travels from a to b while k goes from 0 to 1. */
const fly = (s, a, b, k, fs, col) => { if (k <= 0 || k >= 1) return; const x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), w = s.length * fs * 0.6 + 12; box(x - 6, y - fs * 0.75, w, fs * 1.5, g.C.sheet, col, 1.5, 4); mono(s, x, y, fs, g.C.ink, { bl: 'middle', w: 600 }); };

const BLOBS = [['5b1d3', 'README', '== Testing library', 2.2], ['911e7', 'LICENSE', 'The MIT License', 2.8], ['cba0a', 'test.rb', "require 'logger'", 3.4]];
export const commitObjects = {
  size: [[720, 370], [400, 438]], dur: 15, still: 13,
  steps: [
    [0, 'Three files are in the working directory. Git has not stored them yet.', '워킹 디렉토리에 파일 세 개가 있습니다. 아직 git에 저장되지 않았습니다.'],
    [2, 'git add stores the content of each file as a blob, named by the checksum of the content.', 'git add는 각 파일의 내용을 blob으로 저장합니다. blob의 이름은 내용의 체크섬입니다.'],
    [6.3, 'git commit writes a tree: the list of file names with the blob of each.', 'git commit은 먼저 트리 개체를 만듭니다. 파일 이름마다 어떤 blob인지 적은 목록입니다.'],
    [10, 'Then it writes the commit, which points to the tree. That makes five new objects.', '이어서 트리를 가리키는 커밋 개체를 만듭니다. 새로 생긴 개체는 모두 다섯 개입니다.'],
  ],
  draw(t) {
    const { C, M } = g, fs = M ? 12 : 14, m = M ? 8 : 12, lh = M ? 18 : 22;
    terminal(t, [[0.7, 'git add README test.rb LICENSE'], [5, "git commit -m 'The initial commit of my project'"]], m, m, g.W - 2 * m, M ? 28 : 34);
    const B = BLOBS.map((_, i) => (M ? [8 + i * 131, 74, 122, 84] : [494, 80 + i * 97, 214, 72])), T = M ? [70, 206, 260, 84] : [266, 160, 196, 108], K = M ? [55, 340, 290, 90] : [12, 156, 216, 116];
    const name = (s, b, col) => mono(s, b[0] + b[2] / 2, b[1] - 8, fs, col, { al: 'center', w: 600 });
    const row = (i, b) => [b[0] + 12, b[1] + (M ? 32 : 42) + i * lh];
    BLOBS.forEach(([id, file, body, at], i) => {
      const b = B[i], done = S(t, at + 0.9, at + 1.2), on = t > at; box(...b, on ? alpha(C.ochre, 0.18) : null, null, 0, 6); done === 1 ? box(...b, null, C.ochre, 1.5, 6) : ghost(...b, on ? C.ochre : C.faint, 6);
      mono(on ? 'blob' : tr('file', '파일'), b[0] + 10, b[1] + 21, fs, on ? C.ink : C.muted, { w: 700 }); if (!on || t < 6.4) mono(file, b[0] + b[2] - 10, b[1] + 21, fs, C.muted, { al: 'right' });
      const rows = M ? wrap(body, 14) : [body]; rows.forEach((s, j) => mono(s, b[0] + 10, b[1] + (M ? 44 : 48) + j * 17, M ? 12 : 13.5, C.muted));
      if (on) name(hashing(id, t, at), b, C.ink);
      const k = S(t, 6.6 + i * 0.5, 7.5 + i * 0.5), to = row(i, T); fly(id, [b[0] + b[2] / 2 - 18, b[1] - 12], [to[0] + 5 * fs * 0.6, to[1]], k, fs, C.ochre);
      arrow(...(M ? [T[0] + T[2] / 2 + (i - 1) * 70, T[1] - 24, b[0] + b[2] / 2, b[1] + b[3] + 3] : [T[0] + T[2] + 2, T[1] + T[3] / 2 + (i - 1) * 26, b[0] - 4, b[1] + b[3] / 2]), C.muted, 1.6, S(t, 9.2, 9.7));
    });
    if (t > 6.4) {
      box(...T, alpha(C.moss, 0.16), C.moss, 1.5, 6); mono('tree', T[0] + 12, T[1] + (M ? 17 : 22), fs, C.ink, { w: 700, bl: 'middle' });
      BLOBS.forEach(([id, file], i) => { const p = row(i, T); if (t > 7.5 + i * 0.5) { mono('blob', p[0], p[1], fs, C.muted, { bl: 'middle' }); mono(id, p[0] + 5 * fs * 0.6, p[1], fs, C.ink, { bl: 'middle', w: 600 }); mono(file, p[0] + 11 * fs * 0.6, p[1], fs, C.muted, { bl: 'middle' }); } });
      if (t > 8.6) name(hashing('92ec2', t, 8.6), T, C.ink);
    }
    if (t > 10.1) {
      box(...K, C.sheet, C.muted, 1.5, 6); mono('commit', K[0] + 12, K[1] + (M ? 17 : 22), fs, C.ink, { w: 700, bl: 'middle' });
      const r = [0, 1, 2].map((i) => row(i, K)), u = fs * 0.6, a = [T[0] + T[2] / 2 - 18, T[1] - 12], b = [r[0][0] + 7 * u, r[0][1]];
      mono('tree', ...r[0], fs, C.muted, { bl: 'middle' }); if (t > 11.2) mono('92ec2', ...b, fs, C.ink, { bl: 'middle', w: 600 }); fly('92ec2', a, b, S(t, 10.3, 11.2), fs, C.moss);
      mono('author Developer A', ...r[1], fs, C.muted, { bl: 'middle' }); text('The initial commit of my project', ...r[2], 13, C.muted, { bl: 'middle' });
      if (t > 11.5) name(hashing('98ca9', t, 11.5), K, C.ink);
      M ? arrow(K[0] + K[2] / 2, K[1] - 24, K[0] + K[2] / 2, T[1] + T[3] + 3, C.muted, 1.6, S(t, 11.3, 11.8)) : arrow(K[0] + K[2] + 2, K[1] + K[3] / 2, T[0] - 4, T[1] + T[3] / 2, C.muted, 1.6, S(t, 11.3, 11.8));
    }
  },
};

const CHAIN = [['98ca9', '92ec2', '', ['The initial commit of', 'my project'], 'A'], ['34ac2', '184ca', '98ca9', ['Fixed bug #1328 -', 'stack overflow under', 'certain conditions'], 'B'], ['f30ab', '0de24', '34ac2', ['add feature #32 - ability to', 'add new formats to the', 'central interface'], 'C']];
export const commitChain = {
  size: [[720, 286], [400, 408]], dur: 13, still: 11,
  steps: [
    [0, 'Every commit points to the tree of its snapshot. The first commit has no parent.', '모든 커밋은 자기 스냅샷의 트리를 가리킵니다. 최초 커밋에는 이전 커밋이 없습니다.'],
    [3, 'The next commit also stores the checksum of the commit before it, as its parent.', '다음 커밋은 바로 이전 커밋의 체크섬도 parent로 저장합니다.'],
    [7, 'Repeating this links the commits into a chain that can be followed back to the start.', '이를 반복하면 처음까지 거슬러 올라갈 수 있는 커밋의 연결이 됩니다.'],
  ],
  draw(t) {
    const { C, M } = g, fs = M ? 12.5 : 14, u = fs * 0.6, w = M ? 256 : 214, h = M ? 96 : 162, lh = M ? 17 : 22;
    const card = (i) => (M ? [8, 28 + (2 - i) * 130] : [12 + i * 241, 32]), snap = (i) => { const [x, y] = card(i); return M ? [x + w + 34, y + h / 2 - 19, 94, 38] : [x + w / 2 - 62, y + h + 38, 124, 40]; };
    CHAIN.forEach(([id, tree, parent, msg, L], i) => {
      const at = -0.5 + i * 3.8, [x, y] = card(i), [sx, sy, sw, sh] = snap(i), c = [x + 12 + 10 * u, y + (M ? 35 : 45)], p = [c[0], c[1] + lh]; if (t < at) return;
      const k = S(t, at, at + 0.4), show = (s, X, Y, col, o) => mono(s, X, Y, fs, col, { bl: 'middle', ...o });
      fade(k, () => {
        box(sx, sy, sw, sh, alpha(C.moss, 0.18), C.moss, 1.25, 5); text(`Snapshot ${L}`, sx + sw / 2, sy + sh / 2, M ? 13 : 15, C.ink, mid);
        box(x, y, w, h, C.sheet, C.muted, 1.5, 6); show('commit', x + 12, y + (M ? 16 : 22), C.ink, { w: 700 }); show('tree', x + 12, c[1], C.muted); show('parent', x + 12, p[1], C.muted); show('author', x + 12, p[1] + lh, C.muted); show('Developer A', c[0], p[1] + lh, C.ink);
        (M ? [msg.join(' ').split(' - ')[0]] : msg).forEach((s, j) => text(s, x + 12, y + (M ? 85 : 113) + j * 17, 13, C.muted, { bl: 'middle' }));
      });
      const t1 = at + 0.5, t2 = at + 1.5; fly(tree, [sx + 20, sy + sh / 2], c, S(t, t1, t1 + 0.8), fs, C.moss); if (t > t1 + 0.8) show(tree, ...c, C.ink, { w: 600 });
      M ? arrow(x + w + 2, y + h / 2, sx - 3, y + h / 2, C.muted, 1.6, S(t, t1 + 0.8, t1 + 1.2)) : arrow(x + w / 2, y + h + 2, x + w / 2, sy - 3, C.muted, 1.6, S(t, t1 + 0.8, t1 + 1.2));
      if (i) { const [qx, qy] = card(i - 1); fly(parent, [qx + w / 2 - 18, qy - 12], p, S(t, t2, t2 + 0.9), fs, C.muted); if (t > t2 + 0.9) show(parent, ...p, C.ink, { w: 600 }); const q = S(t, t2 + 0.9, t2 + 1.3); M ? arrow(x + 40, y + h + 2, x + 40, qy - 4, C.muted, 1.8, q) : arrow(x - 2, y + 67, qx + w + 3, y + 67, C.muted, 1.8, q); }
      else if (t > t2) show(tr('none', '없음'), ...p, C.faint);
      if (t > at + 0.4) mono(hashing(id, t, at + 1.8 + (i ? 0.7 : 0)), x + w / 2, y - 9, fs, t > at + 1.8 ? C.ink : alpha(C.ink, 0), { al: 'center', w: 700 });
    });
  },
};

/* ---------- the states of a file ---------- */
const STATES = [['Untracked', 'muted'], ['Unmodified', 'teal'], ['Modified', 'ochre'], ['Staged', 'rust']];
// from, to, row, start, end, what, command
const MOVES = [[0, 3, 0, 1.4, 2.8, ['Add the file', '파일 추가'], 'git add'], [3, 1, 4, 3.8, 5, ['Commit', '커밋'], 'git commit'], [1, 2, 1, 6.2, 7.2, ['Edit the file', '파일 수정'], ''], [2, 3, 2, 8, 9, ['Stage the file', '파일 stage'], 'git add'], [3, 1, 4, 10, 11.2, ['Commit', '커밋'], 'git commit'], [1, 0, 3, 12.4, 13.4, ['Remove the file', '파일 제거'], 'git rm --cached']];
export const fileStates = {
  size: [[720, 380], [400, 380]], dur: 16, still: 15,
  steps: [
    [0, 'README is new. Git does not manage it yet, so it is untracked. git add makes it tracked and staged.', 'README는 새 파일입니다. 아직 git이 관리하지 않아 Untracked이고, git add를 하면 Staged가 됩니다.'],
    [3.6, 'After git commit the file is the same as the latest version: unmodified.', 'git commit을 하면 파일이 가장 최신 버전과 같아져 Unmodified가 됩니다.'],
    [6, 'Editing makes it modified. git add stages the new content, and the next commit closes the circle.', '파일을 수정하면 Modified가 됩니다. 다시 git add로 stage하고 commit하면 제자리로 돌아옵니다.'],
    [12.2, 'Removing the file from Git makes it untracked again.', 'git에서 파일을 제거하면 다시 Untracked가 됩니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, m = M ? 4 : 12, cw = (W - 2 * m) / 4, X = (i) => m + (i + 0.5) * cw, y0 = 34, hh = M ? 30 : 36, Y = (r) => y0 + hh + 44 + r * 56, bw = M ? 88 : 128;
    const cur = MOVES.findLastIndex((v) => t >= v[3]), now = cur < 0 ? 0 : t >= MOVES[cur][4] ? MOVES[cur][1] : -1;
    line(X(1) - bw / 2, 24, X(3) + bw / 2, 24, C.muted, 1.25); for (const x of [X(1) - bw / 2, X(3) + bw / 2]) line(x, 24, x, 30, C.muted, 1.25); text(tr('Tracked by Git', 'git이 관리하는 파일 (Tracked)'), X(2), 17, M ? 13 : 14, C.muted, { al: 'center', w: 600 });
    STATES.forEach(([s, c], i) => { line(X(i), y0 + hh, X(i), H - 8, C.line, 1.5); box(X(i) - bw / 2, y0, bw, hh, alpha(C[c], now === i ? 0.4 : 0.14), C[c], now === i ? 2.5 : 1.25, 5); text(s, X(i), y0 + hh / 2, M ? 13 : 15, C.ink, { ...mid, w: 600 }); });
    MOVES.forEach(([a, b, r, s, e, what, cmd], i) => {
      if (i === 1 && t >= MOVES[4][3]) return; // the same arrow is used twice
      if (i === 4 && t < s) return;
      const on = i === cur && t < e + 0.8, dir = b > a ? 1 : -1, y = Y(r), k = S(t, s, e), x1 = X(a) + dir * 3, x2 = X(b) - dir * 4, tx = r === 4 ? X(1.5) : (X(a) + X(b)) / 2, seen = i === 4 ? 1 : k;
      arrow(x1, y, x2, y, C.line, 2.5); arrow(x1, y, x2, y, on ? C.ink : C.muted, on ? 3 : 2.5, i === 4 && k < 1 && !on ? 1 : seen);
      text(tr(...what), tx, y - 9, M ? 12.5 : 14.5, on ? C.ink : C.muted, { al: 'center', w: on ? 600 : 500 }); (M ? wrap(cmd, 12) : [cmd]).forEach((c, j) => mono(c, tx, y + (M ? 18 : 21) + j * 14, M ? 12 : 13, on ? C.ink : C.muted, { al: 'center' }));
    });
    // the file: down its lifeline to the next arrow, then along it
    let x = X(0), y = Y(0); if (cur >= 0) { const [a, b, r, s, e] = MOVES[cur], nx = MOVES[cur + 1]; x = lerp(X(a), X(b), S(t, s, e)); y = lerp(Y(r), Y(nx ? nx[2] : 4), S(t, e + 0.2, nx ? nx[3] - 0.1 : e + 1)); }
    const w = M ? 58 : 74, h = M ? 22 : 26; box(x - w / 2, y - h / 2, w, h, C.ink, null, 0, h / 2); mono('README', x, y + 0.5, M ? 12 : 14, C.bg, { ...mid, w: 700 });
  },
};

/* ---------- a team around one main branch ---------- */
// time, from, to (M is the main branch), commits carried. Developers A, B on the left; C, D on the right.
const EXCHANGE = [[0.8, 'D', 'M', [0]], [2, 'C', 'M', [1]], [3.2, 'B', 'M', [2]], [4.4, 'A', 'M', [3]], [5.6, 'B', 'M', [4]], [7.6, 'A', 'B', [3]], [8.4, 'A', 'C', [3]], [9.2, 'D', 'B', [0]], [11.2, 'M', 'C', [0, 2, 4]], [11.2, 'M', 'D', [1, 2, 3, 4]]];
const AUTHOR = ['D', 'C', 'B', 'A', 'B'], TINT = { A: 'rust', B: 'ochre', C: 'teal', D: 'plum' };
export const teamFlow = {
  size: [[720, 380], [400, 380]], dur: 16, still: 14.5,
  steps: [
    [0, 'Each developer works in a local branch and sends finished work to main as commits.', '각자 local branch에서 작업하고, 끝난 작업을 main branch에 commit으로 반영합니다.'],
    [7.3, 'Developers can also take commits directly from each other.', '개발자끼리 서로의 commit을 직접 가져올 수도 있습니다.'],
    [10.9, 'Those who pull from main receive the commits that they do not have yet.', 'main에서 가져오면 아직 없는 commit을 받게 됩니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, cx = W / 2, aw = M ? 34 : 50, r = M ? 16 : 19, bw = M ? 116 : 190, bh = 84, y = (i) => H - 44 - i * 60, dt = 1;
    const B = { A: [8, 62], B: [8, 236], C: [W - 8 - bw, 62], D: [W - 8 - bw, 236] }, mark = (i, x, yy, R) => { disc(x, yy, R, C.sheet); disc(x, yy, R, alpha(C[TINT[AUTHOR[i]]], 0.25)); g.ctx.strokeStyle = C[TINT[AUTHOR[i]]]; g.ctx.lineWidth = 2; g.ctx.beginPath(); g.ctx.arc(x, yy, R, 0, PI * 2); g.ctx.stroke(); mono(AUTHOR[i], x, yy + 0.5, R * 0.95 < 12 ? 12 : R * 0.95, C.ink, { ...mid, w: 700 }); };
    const { ctx } = g; ctx.beginPath(); ctx.moveTo(cx - aw, H - 6); ctx.lineTo(cx - aw, 50); ctx.lineTo(cx - aw * 1.7, 50); ctx.lineTo(cx, 6); ctx.lineTo(cx + aw * 1.7, 50); ctx.lineTo(cx + aw, 50); ctx.lineTo(cx + aw, H - 6); ctx.closePath(); ctx.fillStyle = alpha(C.muted, 0.1); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.25; ctx.stroke();
    text('main', cx, 42, M ? 14 : 16, C.ink, { al: 'center', w: 600 });
    const spot = (who, i, other) => { if (who === 'M') return [cx, y(i)]; const [x, yy] = B[who], left = x < cx; return other === 'M' || (other === 'A' || other === 'B') !== left ? [left ? x + bw : x, yy + bh / 2] : [x + bw / 2, other > who ? yy + bh : yy]; };
    const has = (who, i) => (AUTHOR[i] === who && t >= EXCHANGE[i][0] - 0.5) || EXCHANGE.some(([at, , to, list]) => to === who && list.includes(i) && t >= at + dt + list.indexOf(i) * 0.2);
    // the routes used so far stay visible as thin lines
    EXCHANGE.forEach(([at, a, b, list]) => { if (t < at) return; const i = list.at(-1), p = spot(a, i, b), q = spot(b, i, a), k = S(t, at, at + dt); arrow(...p, ...q, alpha(C.muted, t < at + dt + 1 ? 0.9 : 0.4), 1.5, k); });
    for (let i = 0; i < 5; i++) if (has('M', i)) mark(i, cx, y(i), r); else { ctx.setLineDash([4, 4]); ctx.strokeStyle = C.line; ctx.beginPath(); ctx.arc(cx, y(i), r, 0, PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    for (const [who, [x, yy]] of Object.entries(B)) {
      box(x, yy, bw, bh, C.sheet, C[TINT[who]], 1.5, 8); text(`Developer ${who}`, x + bw / 2, yy + 26, M ? 14 : 16, C.ink, { al: 'center', w: 600 });
      const mine = [0, 1, 2, 3, 4].filter((i) => has(who, i)), d = M ? 21 : 27; mine.forEach((i, j) => mark(i, x + bw / 2 + (j - (mine.length - 1) / 2) * d, yy + 56, M ? 9.5 : 11.5));
    }
    EXCHANGE.forEach(([at, a, b, list]) => list.forEach((i, j) => { const k = S(t, at + j * 0.2, at + dt + j * 0.2); if (k > 0 && k < 1) { const p = spot(a, i, b), q = spot(b, i, a); mark(i, lerp(p[0], q[0], k), lerp(p[1], q[1], k), M ? 11 : 14); } }));
  },
};

/* ---------- version databases ---------- */
const PATCH = [['+ x = 1', '+ y = 2'], ['+ z = 3'], ['- y = 2', '+ y = 5']];
/** The file after applying the first n patches. */
const applied = (n) => PATCH.slice(0, n).flat().reduce((f, p) => { const [v] = p.slice(2).split(' '); return p[0] === '+' ? [...f, p.slice(2)].sort() : f.filter((l) => !l.startsWith(v)); }, []);
export const localVersions = {
  size: [[720, 320], [400, 330]], dur: 15, still: 13.5,
  steps: [
    [0, 'The file is edited here. A database on the same computer records its versions.', '파일을 수정하면, 같은 컴퓨터에 있는 데이터베이스가 버전을 기록합니다.'],
    [2, 'For each version, only the patch is stored: the lines that changed.', '버전마다 바뀐 부분인 patch만 저장합니다.'],
    [8, 'To go back to version 2, the patches 1 and 2 are applied one after the other.', '버전 2로 돌아가려면 patch 1과 2를 차례로 적용합니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, fs = M ? 13 : 15, F = M ? [14, 84, 118, 150] : [40, 84, 210, 168], D = M ? [146, 44, 242, 276] : [340, 44, 360, 264], vh = M ? 64 : 60, V = (i) => [D[0] + 12, D[1] + 40 + (2 - i) * (vh + 12), D[2] - 24, vh];
    box(4, 4, W - 8, H - 8, alpha(C.muted, 0.06), C.line, 1.25, 10); text(tr('Local computer', '내 컴퓨터 (local)'), M ? 14 : 20, 30, M ? 14 : 16, C.ink, { w: 600 });
    box(...D, C.sheet, C.line, 1.25, 8); text(tr('Version database', '버전 데이터베이스'), D[0] + D[2] / 2, D[1] + 26, M ? 13.5 : 15, C.muted, { al: 'center', w: 600 });
    // edits happen at 2.3 and 5, patches are stored a moment later; from 8.6 the file is rebuilt
    const n = t < 2.3 ? 1 : t < 5 ? 2 : t < 8.6 ? 3 : t < 9.8 ? 0 : t < 11.4 ? 1 : 2, stored = t < 4 ? 1 : t < 6.7 ? 2 : 3, lines = applied(n), last = n ? PATCH[n - 1].filter((p) => p[0] === '+').map((p) => p.slice(2)) : [], glow = 1 - S(t, [0, 2.3, 5, 9.8, 11.4].findLast((q) => t >= q) + 0.6, [0, 2.3, 5, 9.8, 11.4].findLast((q) => t >= q) + 1.6);
    text('Checkout', F[0] + F[2] / 2, F[1] - 10, M ? 13.5 : 15, C.muted, { al: 'center', w: 600 }); box(...F, C.sheet, C.teal, 1.5, 8); text(tr('File', '파일'), F[0] + 14, F[1] + 26, fs, C.ink, { w: 600 });
    if (n) text(`v${n}`, F[0] + F[2] - 14, F[1] + 26, fs, C.teal, { al: 'right', w: 700 });
    lines.forEach((l, i) => { const y = F[1] + 58 + i * (M ? 28 : 32); if (t > 0.5 && last.includes(l)) box(F[0] + 8, y - (M ? 13 : 14), F[2] - 16, M ? 24 : 27, alpha(C.moss, 0.35 * glow), null, 0, 4); mono(l, F[0] + 16, y, fs, C.ink, { bl: 'middle' }); });
    for (let i = 0; i < stored; i++) {
      const [x, y, w, h] = V(i), used = t > 8 && i < 2 ? S(t, 8.4 + i * 1.6, 8.7 + i * 1.6) : 0; if (i) line(x + w / 2, y + h, x + w / 2, y + h + 12, C.muted, 1.5);
      box(x, y, w, h, alpha(C.soft, 0.9), C.muted, 1.25, 8); if (used) box(x, y, w, h, alpha(C.moss, 0.16 * used), C.moss, 2, 8); text(tr(`Version ${i + 1}`, `버전 ${i + 1}`), x + 12, y + (M ? 20 : h / 2), M ? 13.5 : 15, C.ink, { w: 600, bl: 'middle' });
      PATCH[i].forEach((p, j) => mono(p, M ? x + 12 + j * 92 : x + w - 190 + j * 95, y + (M ? 44 : h / 2), fs - 0.5, p[0] === '-' ? C.rust : C.ink, { bl: 'middle', w: 600 }));
    }
    const chip = (i, a, b, s) => { const k = S(t, s, s + 1); if (k <= 0 || k >= 1) return; const x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), w = M ? 72 : 84; box(x - w / 2, y - 13, w, 26, C.sheet, C.moss, 2, 6); text(`patch ${i + 1}`, x, y, M ? 13 : 14.5, C.ink, { ...mid, w: 600 }); };
    const f = [F[0] + F[2] / 2, F[1] + F[3] / 2], v = (i) => { const [x, y, , h] = V(i); return [x + 44, y + h / 2]; };
    chip(1, f, v(1), 3); chip(2, f, v(2), 5.7); chip(0, v(0), f, 8.8); chip(1, v(1), f, 10.4);
  },
};

export const distributedVersions = {
  size: [[720, 366], [400, 350]], dur: 16, still: 14.5,
  steps: [
    [0, 'Computer A clones the repository. It receives every version, not only the latest one.', 'Computer A가 저장소를 clone합니다. 마지막 버전만이 아니라 모든 버전을 받습니다.'],
    [3.2, 'A copy is a full repository, so Computer B can clone from A just as well.', '복제본도 온전한 저장소이므로 Computer B는 A에서 clone해도 됩니다.'],
    [6.4, 'Now the disk of the server fails, and its database is lost.', '이제 서버의 디스크가 고장 나 데이터베이스가 사라집니다.'],
    [8.8, 'Any copy can restore it, with the whole history.', '어느 복제본으로든 모든 history를 그대로 되살릴 수 있습니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, bw = M ? 174 : 310, pw = M ? 46 : 84, ph = M ? 28 : 30, fs = M ? 13 : 14, sh = 112, ch = M ? 156 : 164, S0 = [(W - bw) / 2, 4], P = { S: S0, A: [4, H - ch - 4], B: [W - bw - 4, H - ch - 4] };
    const pill = (who, i) => { const [x, y] = P[who]; return [x + bw / 2 + (i - 1) * (pw + (M ? 8 : 14)), y + (who === 'S' ? 84 : ch - 28)]; };
    const lost = S(t, 6.8, 7.4), copies = [['S', 'A', 0.8], ['A', 'B', 3.6], ['B', 'S', 9.4]], got = { S: 1 - lost, A: 0, B: 0 };
    const mv = (at, i) => S(t, at + i * 0.35, at + 1.3 + i * 0.35), arrived = (who, i) => copies.some(([, b, at]) => b === who && mv(at, i) >= 1);
    const link = (a, b, use) => { const on = use && t >= use && t < use + 2.2; arrow(...a, ...b, on ? C.ink : C.line, on ? 2.5 : 1.75); arrow(...b, ...a, on ? C.ink : C.line, on ? 2.5 : 1.75); };
    const y1 = S0[1] + sh + 5, y2 = P.A[1] - 5; link([W / 2 - bw * 0.3, y1], [P.A[0] + bw * 0.55, y2], 0.8); link([W / 2 + bw * 0.3, y1], [P.B[0] + bw * 0.45, y2], 9.4); link([P.A[0] + bw + 3, H - ch / 2], [P.B[0] - 3, H - ch / 2], 3.6);
    for (const who of 'SAB') {
      const [x, y] = P[who], h = who === 'S' ? sh : ch, dy = y + h - 74, bad = who === 'S' && lost > 0 && !arrived('S', 2), db = [x + 8, dy, bw - 16, 66];
      box(x, y, bw, h, alpha(C.muted, 0.07), C.line, 1.25, 8); text(who === 'S' ? tr('Server', '서버') : `Computer ${who}`, x + bw / 2, y + 23, M ? 14.5 : 16, C.ink, { al: 'center', w: 600 });
      box(...db, C.sheet, bad ? null : C.line, 1.25, 6); if (bad) ghost(...db, C.rust, 6); text(bad && t < 9.4 ? tr('disk failure', '디스크 고장') : tr('Version database', '버전 데이터베이스'), x + bw / 2, dy + 19, M ? 12.5 : 13.5, bad ? C.rust : C.muted, { al: 'center', w: 600 });
      for (let i = 0; i < 3; i++) { const [px, py] = pill(who, i), a = max(got[who], arrived(who, i) ? 1 : 0); if (a <= 0) continue; fade(a, () => { if (i < 2 && (got[who] > 0 || arrived(who, i + 1))) line(px + pw / 2, py, px + pw / 2 + (M ? 8 : 14), py, C.muted, 1.5); box(px - pw / 2, py - ph / 2, pw, ph, C.soft, C.muted, 1.25, ph / 2); text(M ? `v${i + 1}` : tr(`Version ${i + 1}`, `버전 ${i + 1}`), px, py, fs, C.ink, mid); }); }
      if (who !== 'S') { const k = S(t, who === 'A' ? 2.9 : 5.7, who === 'A' ? 3.4 : 6.2), fy = lerp(dy + 20, y + 48, k); if (k > 0) fade(k, () => { arrow(x + bw / 2, dy, x + bw / 2, y + 63, C.muted, 1.5, k); box(x + bw / 2 - 48, fy - 14, 96, 27, alpha(C.teal, 0.22), C.teal, 1.5, 13); text(tr('File', '파일') + ' (v3)', x + bw / 2, fy, fs, C.ink, { ...mid, w: 600 }); }); }
    }
    for (const [a, b, at] of copies) for (let i = 0; i < 3; i++) { const k = mv(at, i); if (k <= 0 || k >= 1) continue; const p = pill(a, i), q = pill(b, i), x = lerp(p[0], q[0], k), y = lerp(p[1], q[1], k); box(x - pw / 2, y - ph / 2, pw, ph, C.sheet, C.ink, 2, ph / 2); text(M ? `v${i + 1}` : tr(`Version ${i + 1}`, `버전 ${i + 1}`), x, y, fs, C.ink, { ...mid, w: 600 }); }
  },
};

/* ---------- GitHub Actions: workflow > job > step > action ---------- */
const YAML = ['name: Example workflow', 'on: push', 'jobs:', '  build:', '    runs-on: ubuntu-latest', '    steps:', '      - uses: actions/checkout@v2', '      ...'];
// name, colour, first line, last line, indent, time, definition
const LEVEL = [['Workflow', 'teal', 0, 7, 0, 2.6, ['a YAML file made of jobs', 'job으로 이루어진 YAML 파일']], ['Job', 'plum', 2, 7, 0, 4.8, ['steps that run on a runner', 'runner에서 실행되는 step의 조합']], ['Step', 'ochre', 5, 7, 4, 7, ['runs an action or a shell command', 'action이나 shell command를 실행']], ['Action', 'moss', 6, 6, 6, 9.2, ['the smallest unit, used by a step', 'step이 쓰는 가장 작은 단위']]];
export const workflowNesting = {
  size: [[720, 330], [400, 370]], dur: 14, still: 12,
  steps: [
    [0, 'A push happens. The key on tells GitHub which event starts this workflow.', 'push가 일어납니다. on에 적힌 event가 이 workflow를 시작합니다.'],
    [2.6, 'The workflow is the whole file. It contains jobs, and each job runs on a runner.', 'Workflow는 파일 전체입니다. 그 안에 job이 있고, 각 job은 runner에서 실행됩니다.'],
    [7, 'A job is a list of steps. A step can use an action, such as actions/checkout.', 'Job은 step의 목록입니다. Step은 actions/checkout 같은 action을 사용할 수 있습니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, fs = M ? 13 : 15, lh = M ? 30 : 34, x0 = M ? 26 : 34, y0 = M ? 28 : 30, bw = M ? 384 : 392, u = fs * 0.6, now = LEVEL.findLastIndex((l) => t >= l[5]);
    LEVEL.forEach(([, col, a, b, ind, at], i) => {
      const x = (M ? 8 : 12) + (i ? 9 : 0) + ind * u, y = y0 + a * lh - lh / 2 + (i ? 1 : -4) + (i === 3 ? 2 : 0), w = bw - (i ? 18 : 0) - (i > 1 ? (i - 1) * 9 : 0) - ind * u, h = (b - a + 1) * lh + [22, 11, 4, -5][i], k = S(t, at, at + 0.9), per = 2 * (w + h);
      box(x, y, w, h, alpha(C[col], 0.1 * k), null, 0, 6); g.ctx.setLineDash([per * k, per]); if (k > 0) box(x, y, w, h, null, C[col], i === now ? 3 : 2, 6); g.ctx.setLineDash([]);
    });
    const hit = S(t, 1.5, 1.8) * (1 - S(t, 2.6, 3.2)); if (hit > 0) box(x0 - 6, y0 + lh - 13, 8 * u + 12, 26, alpha(C.rust, 0.25 * hit), alpha(C.rust, hit), 1.5, 5);
    YAML.forEach((s, i) => mono(s, x0, y0 + i * lh, fs, now >= 0 && i >= LEVEL[now][2] && i <= LEVEL[now][3] ? C.ink : C.muted, { bl: 'middle' }));
    { const k = S(t, 0.7, 1.6), x = lerp(W - 90, x0 + 9.5 * u + 34, k), y = y0 + lh; fade(S(t, 0.2, 0.5) * (1 - S(t, 2.4, 2.9)), () => { box(x - 34, y - 14, 98, 28, C.sheet, C.rust, 2, 14); mono('git push', x + 15, y, M ? 13 : 14, C.ink, { ...mid, w: 700 }); }); }
    LEVEL.forEach(([name, col, , , , at, def], i) => {
      const k = S(t, at + 0.3, at + 0.9), on = i === now;
      if (M) { const w = 78, x = 8 + i * 102, y = H - 62; box(x, y, w, 40, alpha(C[col], 0.06 + 0.14 * k), k ? C[col] : C.line, on ? 2.5 : 1.25, 6); text(name, x + w / 2, y + 20, 14, k ? C.ink : C.faint, { ...mid, w: 600 }); if (i) arrow(x - 22, y + 20, x - 3, y + 20, C.muted, 1.5, S(t, at, at + 0.5)); }
      else { const x = 424, w = 284, y = 12 + i * 79; box(x, y, w, 58, alpha(C[col], 0.06 + 0.14 * k), k ? C[col] : C.line, on ? 2.5 : 1.25, 6); text(name, x + 14, y + 24, 16.5, k ? C.ink : C.faint, { w: 600 }); text(tr(...def), x + 14, y + 45, 14, alpha(C.muted, k)); if (i) arrow(x + w / 2, y - 20, x + w / 2, y - 3, C.muted, 1.75, S(t, at, at + 0.5)); }
    });
  },
};
