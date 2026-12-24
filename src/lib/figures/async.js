/** Figures for the posts on blocking and asynchronous I/O and on loading data in PyTorch. */
import { g, PI, S, alpha, arrow, box, clamp, disc, floor, lerp, line, max, min, text, tr } from './kit.js';

const mid = (s, x, y, size, col = g.C.ink, o = {}) => text(s, x, y, size, col, { al: 'center', bl: 'middle', ...o });
const say = (v) => (Array.isArray(v) ? tr(...v) : v);

/* ---------- sequence diagrams: time runs downwards ---------- */
/** Diagonal lines: this process is stopped. */
function hatch(x, y, w, h, col) {
  if (h <= 0) return; const { ctx } = g; ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); for (let q = -w; q < h; q += 6) { ctx.moveTo(x, y + q + w); ctx.lineTo(x + w, y + q); } ctx.stroke(); ctx.restore(); box(x, y, w, h, null, col, 1.25);
}
/* What a lane is doing: run (own work), other (useful work while the call is pending), wait (blocked), serve (called process or kernel), io (device). */
const LOOK = { run: 'teal', other: 'moss', wait: 'rust', serve: 'plum', io: 'ochre' };
/**
 * lanes: x of each lane; segs: [lane, from, to, kind, label?]; msgs: [from, to, lane a, lane b, label, data?].
 * Times are in units; Y maps them to pixels, `now` is the current one. Labels of segments go to the left of the first lane.
 */
function sequence({ lanes, heads, segs, msgs, Y, now, end, labelX, size, bar = 12, headW }) {
  const { C } = g, top = Y(0) - 14;
  heads.forEach((h, i) => { box(lanes[i] - headW / 2, top - 28, headW, 28, C.sheet, C.line, 1.25, 7); mid(say(h), lanes[i], top - 14, size + 0.5, C.ink, { w: 600 }); line(lanes[i], top, lanes[i], Y(end) + 6, C.line, 1.5); });
  for (const [lane, a, b, kind, label] of segs) {
    if (now <= a) continue; const col = C[LOOK[kind]], y = Y(a), h = Y(min(b, now)) - y, x = lanes[lane] - bar / 2;
    box(x, y, bar, h, C.sheet); if (kind === 'wait') hatch(x, y, bar, h, col); else box(x, y, bar, h, alpha(col, kind === 'other' ? 0.85 : 0.6), col, 1.25);
    if (label) { const k = S(now, a, a + 0.4), rows = say(label).split('\n'), yy = Y((a + b) / 2) - ((rows.length - 1) * (size + 3)) / 2; rows.forEach((r, i) => text(r, labelX, yy + i * (size + 3), size, alpha(kind === 'wait' ? C.rust : C.ink, k), { al: 'right', bl: 'middle', w: kind === 'wait' ? 600 : 400 })); }
  }
  for (const [a, b, p, q, label, data] of msgs) {
    const k = clamp((now - a) / (b - a)); if (k <= 0) continue; const d = lanes[q] > lanes[p] ? 1 : -1, x1 = lanes[p] + d * (bar / 2 + 1), x2 = lanes[q] - d * (bar / 2 + 1), col = data ? C.ochre : C.ink;
    arrow(x1, Y(a), x2, Y(b), col, data ? 2.25 : 1.5, k);
    if (label) say(label).split('\n').forEach((r, i, all) => mid(r, (x1 + x2) / 2, Y((a + b) / 2) - 13 - (all.length - 1 - i) * (size + 2), size, alpha(C.ink, S(now, a, a + 0.25))));
    if (data && k < 1) for (let i = 0; i < 3; i++) { const f = clamp(k * 1.3 - i * 0.12); if (f > 0) box(lerp(x1, x2, f) - 5, lerp(Y(a), Y(b), f) - 5, 10, 10, C.ochre, C.sheet, 1.25, 2); }
  }
  if (now < end) { line(lanes[0] - bar - 4, Y(now), lanes.at(-1) + bar + 4, Y(now), alpha(C.ink, 0.45), 1, [3, 3]); }
}

/* ---------- synchronous and asynchronous calls side by side ---------- */
const SYNC = { segs: [[0, 0, 1.6, 'run', ['works', '작업']], [0, 1.6, 7.4, 'wait', ['waits', '대기']], [1, 2, 7, 'serve'], [0, 7.4, 10, 'run', ['uses\nresult', '결과\n사용']]] };
const ASYNC = { segs: [[0, 0, 1.6, 'run', ['works', '작업']], [0, 1.6, 7.4, 'other', ['keeps\nworking', '자기\n작업']], [1, 2, 7, 'serve'], [0, 7.4, 10, 'run', ['uses\nresult', '결과\n사용']]] };
export const syncVsAsync = {
  size: [[720, 350], [400, 350]],
  dur: 13, still: 6.2,
  steps: [
    [0, 'In both cases process A (the client) asks process B (the server) to do something.', '두 경우 모두 process A(client)가 process B(server)에 작업을 요청합니다.'],
    [2.8, 'Synchronous: A cares about the result of B and waits for it. Asynchronous: A goes on with its own work.', 'Synchronous에서는 A가 B의 처리 결과를 기다립니다. Asynchronous에서는 A가 자기 작업을 계속합니다.'],
    [8.6, 'B needs the same time in both cases. What differs is what A did in the meantime.', 'B가 걸린 시간은 같습니다. 그동안 A가 무엇을 했는지가 다릅니다.'],
  ],
  draw(t) {
    const { C, H, M } = g, now = clamp((t - 0.5) / 10) * 10, size = M ? 12 : 14, y0 = 82, Y = (u) => y0 + (u / 10) * (H - y0 - 14);
    [[SYNC, 'Synchronous', 0], [ASYNC, 'Asynchronous', 1]].forEach(([spec, name, i]) => {
      const x = i * (M ? 200 : 360), lanes = M ? [x + 82, x + 166] : [x + 124, x + 292]; mid(name, x + (M ? 100 : 190), 16, M ? 14.5 : 17, C.ink, { w: 600 });
      sequence({ lanes, heads: M ? ['A', 'B'] : ['A (client)', 'B (server)'], ...spec, msgs: [[1.6, 2, 0, 1, ['request', '요청']], [7, 7.4, 1, 0, ['response', '응답'], true]], Y, now, end: 10, labelX: lanes[0] - 14, size, headW: M ? 44 : 100 });
    });
    line(g.W / 2 - (M ? 4 : 0), 30, g.W / 2 - (M ? 4 : 0), H - 10, C.line, 1);
  },
};

/* ---------- the four I/O models ---------- */
const SWITCH = (call) => [`${call}\nsystem call`, `${call}\nsystem call`], COPY = ['data moves from kernel\nspace to user space', 'data가 kernel space에서\nuser space로 이동'], AGAIN = 'EAGAIN / EWOULDBLOCK';
const io = (a, b) => [[2, a, b, 'io']], start = (a) => [a, a + 0.3, 1, 2, ['start read', 'read 시작']], answer = (a) => [a, a + 0.3, 2, 1, ['response', '응답'], true];
const model = (spec, still, steps) => ({
  size: [[720, 440], [400, 440]],
  dur: 14.5, still, steps,
  draw(t) {
    const { C, W, H, M } = g, now = clamp((t - 0.5) / 12) * 10, size = M ? 12 : 13.5, y0 = 48, Y = (u) => y0 + (u / 10) * (H - y0 - 44), lanes = M ? [88, 258, 356] : [150, 440, 640];
    sequence({ lanes, heads: ['Application', 'Kernel', 'Device'], ...spec, Y, now, end: 10, labelX: lanes[0] - 13, size, headW: M ? 78 : 106 });
    // totals so far, summed over the bars
    const sum = (kind) => spec.segs.reduce((v, [lane, a, b, k]) => v + (lane === 0 && k === kind ? max(0, min(b, now) - a) : 0), 0), pct = (v) => (now ? Math.round((v / now) * 100) : 0), calls = spec.calls.filter((c) => now >= c).length;
    const parts = [[`system calls: ${calls}`, C.ink], [`blocked ${pct(sum('wait'))} %`, C.rust], [tr(`other work ${pct(sum('other'))} %`, `다른 작업 ${pct(sum('other'))} %`), C.moss]];
    parts.forEach(([s, col], i) => { const x = M ? [8, 136, 264][i] : [90, 300, 510][i], sy = H - 13; i === 1 ? (box(x, sy - 10, 11, 11, C.sheet), hatch(x, sy - 10, 11, 11, col)) : box(x, sy - 10, 11, 11, alpha(col, i ? 0.85 : 0.15), col, 1.25); text(s, x + 17, sy, size, C.ink, { w: 600 }); });
  },
});
export const blockingRead = model({
  calls: [1.4],
  segs: [[0, 0, 1.4, 'run', ['works', '작업']], [1, 1.9, 2.5, 'serve'], ...io(2.8, 6.6), [1, 6.9, 7.5, 'serve'], [0, 1.4, 8.1, 'wait', ['blocked\nin read()', 'read()에서\nblocked']], [0, 8.1, 10, 'run', ['uses\ndata', 'data\n사용']]],
  msgs: [[1.4, 1.9, 0, 1, SWITCH('read()')], start(2.5), answer(6.6), [7.5, 8.1, 1, 0, COPY, true]],
}, 11.4, [
  [0, 'The application calls read(). The context switches to the kernel, which starts the read on the device.', 'application이 read()를 호출합니다. context가 kernel로 전환되고, kernel은 device에 read를 시작시킵니다.'],
  [3.8, 'Until the data is there the application is blocked. It uses no CPU, but it does nothing else either.', 'data가 준비될 때까지 application은 block됩니다. CPU를 쓰지 않지만 다른 일도 하지 못합니다.'],
  [9.2, 'The kernel copies the data to user space, read() returns and the application goes on.', 'kernel이 data를 user space로 복사하면 read()가 return하고 application이 계속 실행됩니다.'],
]);
export const nonblockingRead = model({
  calls: [0.8, 3.3, 6.8],
  segs: [[0, 0, 0.8, 'run', 'read()'], [1, 1.2, 1.7, 'serve'], ...io(2, 5.3), [0, 2.1, 3.3, 'run', ['asks again', '다시 요청']], [1, 3.7, 4.1, 'serve'], [0, 4.5, 6.8, 'run', ['asks again', '다시 요청']], [1, 5.6, 5.9, 'serve'], [1, 7.2, 8, 'serve'], [0, 8.6, 10, 'run', ['uses\ndata', 'data\n사용']]],
  msgs: [[0.8, 1.2, 0, 1, 'read()'], start(1.7), [1.7, 2.1, 1, 0, AGAIN], [3.3, 3.7, 0, 1, 'read()'], [4.1, 4.5, 1, 0, AGAIN], answer(5.3), [6.8, 7.2, 0, 1, 'read()'], [8, 8.6, 1, 0, COPY, true]],
}, 8.4, [
  [0, 'With O_NONBLOCK, read() returns at once. If there is no data yet it returns the error EAGAIN.', 'O_NONBLOCK이면 read()가 바로 return합니다. data가 아직 없으면 EAGAIN error를 돌려줍니다.'],
  [3.6, 'The application needs the data, so it has to call read() again and again. Real programs may do this very often.', 'application은 data가 필요하므로 read()를 계속 다시 호출해야 합니다. 실제로는 훨씬 많이 반복될 수 있습니다.'],
  [6.9, 'The data is ready in the kernel, but the application only learns this at its next call. That adds latency.', 'data는 kernel에 준비되었지만 application은 다음 호출에서야 알게 됩니다. 그만큼 latency가 늘어납니다.'],
  [10, 'This time read() finds the data and copies it to user space.', '이번에는 read()가 data를 찾아 user space로 복사합니다.'],
]);
export const selectRead = model({
  calls: [0.7, 2.6, 6.9],
  segs: [[0, 0, 0.7, 'run', 'read()'], [1, 1.1, 1.6, 'serve'], ...io(1.9, 5.2), [0, 2, 2.6, 'run'], [1, 3, 3.4, 'serve'], [1, 5.5, 5.9, 'serve'], [0, 2.6, 6.3, 'wait', ['blocked\nin select()', 'select()에서\nblocked']], [0, 6.3, 6.9, 'run', 'read()'], [1, 7.3, 8.3, 'serve'], [0, 8.9, 10, 'run', ['uses data', 'data 사용']]],
  msgs: [[0.7, 1.1, 0, 1, 'read()'], start(1.6), [1.6, 2, 1, 0, AGAIN], [2.6, 3, 0, 1, 'select()'], answer(5.2), [5.9, 6.3, 1, 0, ['readable', '읽기 가능']], [6.9, 7.3, 0, 1, 'read()'], [8.3, 8.9, 1, 0, COPY, true]],
}, 6.6, [
  [0, 'read() itself does not block here: without data it returns EAGAIN.', '여기서 read() 자체는 block하지 않습니다. data가 없으면 EAGAIN을 돌려줍니다.'],
  [3.6, 'The application then calls select(), which blocks it until a file descriptor is readable.', 'application은 이어서 select()를 호출하고, file descriptor를 읽을 수 있을 때까지 block됩니다.'],
  [7.8, 'select() can watch many descriptors at once, but the application still waits, and it needs one more read().', 'select()는 여러 descriptor를 한 번에 지켜볼 수 있지만, application은 여전히 기다렸고 read()도 한 번 더 필요합니다.'],
]);
export const aioRead = model({
  calls: [1],
  segs: [[0, 0, 1, 'run', 'aio_read()'], [1, 1.4, 2, 'serve'], ...io(2.3, 6.4), [0, 2.4, 7.7, 'other', ['other\nwork', '다른\n작업']], [1, 6.7, 7.1, 'serve'], [0, 7.7, 10, 'run', ['handles\nthe data', 'I/O\n처리']]],
  msgs: [[1, 1.4, 0, 1, 'aio_read()'], start(2), [2, 2.4, 1, 0, ['returns at once', '즉시 return']], answer(6.4), [7.1, 7.7, 1, 0, ['data moves to user space,\nsignal or callback', 'data가 user space로 이동,\nsignal 또는 callback'], true]],
}, 7.8, [
  [0, 'aio_read() only hands over the request and returns at once.', 'aio_read()는 요청만 넘기고 즉시 return합니다.'],
  [3.4, 'Computation and I/O now overlap: the application works while the device reads in the background.', '이제 계산과 I/O가 겹칩니다. device가 background에서 읽는 동안 application은 다른 작업을 합니다.'],
  [8.4, 'When the data has arrived, a signal or a callback tells the application. It was never blocked.', 'data가 도착하면 signal이나 callback이 application에 알립니다. application은 한 번도 block되지 않았습니다.'],
]);

/* ---------- pageable and pinned host memory ---------- */
const CHUNKS = 4;
export const pageableVsPinned = {
  size: [[720, 330], [400, 330]],
  dur: 12, still: 3.4,
  steps: [
    [0, 'The GPU can only fetch data from pinned (page-locked) memory. Pageable data is first copied to a pinned buffer.', 'GPU는 pinned(page-locked) memory에서만 data를 가져갈 수 있습니다. pageable data는 먼저 pinned buffer로 복사됩니다.'],
    [4.4, 'If the data is in pinned memory from the start, that first copy is not needed.', 'data가 처음부터 pinned memory에 있으면 이 첫 번째 복사가 필요 없습니다.'],
    [9, 'Both transfers are complete. The pageable one copied every chunk twice.', '두 전송이 모두 끝났습니다. pageable 쪽은 모든 chunk를 두 번 복사했습니다.'],
  ],
  draw(t) {
    const { C, H, M } = g, pw = M ? 190 : 330, fs = M ? 12.5 : 14, bw = M ? 78 : 134, bh = 78, c = M ? 14 : 18, dy = 44, hy = 196, hh = 118, HOP = 0.95;
    const at = (x, y, i) => [x + (i % 2 ? 1 : -1) * (c / 2 + 2), y + 12 + (i < 2 ? -1 : 1) * (c / 2 + 2)];
    [0, 1].forEach((pinned) => {
      const x0 = pinned ? (M ? 206 : 380) : M ? 4 : 10, xr = x0 + pw - bw / 2 - (M ? 8 : 12), xl = x0 + bw / 2 + (M ? 8 : 12), dram = [xr, dy + 62], pin = [xr, hy + 68], page = [xl, hy + 68];
      mid(pinned ? tr('Pinned transfer', 'Pinned 전송') : tr('Pageable transfer', 'Pageable 전송'), x0 + pw / 2, 16, M ? 14 : 17, C.ink, { w: 600 });
      box(x0, dy, pw, 112, null, C.faint, 1.25, 8); text('Device', x0 + 10, dy + 19, fs, C.muted); box(x0, hy, pw, hh, null, C.faint, 1.25, 8); text('Host', x0 + 10, hy + 19, fs, C.muted);
      const store = ([x, y], name, col) => { box(x - bw / 2, y - bh / 2, bw, bh, C.sheet); box(x - bw / 2, y - bh / 2, bw, bh, alpha(col, 0.12), col, 1.25, 5); mid(name, x, y - bh / 2 + 14, fs, C.ink, { w: 600 }); };
      store(dram, 'DRAM', C.moss); store(pin, M ? 'Pinned' : 'Pinned memory', C.ochre); if (!pinned) store(page, M ? 'Pageable' : 'Pageable memory', C.plum);
      if (!pinned) arrow(page[0] + bw / 2 + 2, page[1] + 12, pin[0] - bw / 2 - 2, pin[1] + 12, C.faint, 1.75); arrow(xr, pin[1] - bh / 2 - 2, xr, dram[1] + bh / 2 + 2, C.faint, 1.75); text('PCIe', xr - 9, hy - 14, 13, C.muted, { al: 'right' });
      // every chunk makes its hops; the next chunk starts when the last one has left the bus
      let copies = 0; const hops = pinned ? [pin, dram] : [page, pin, dram], per = (hops.length - 1) * HOP;
      for (let i = 0; i < CHUNKS; i++) { const u = clamp((t - 0.7 - i * per) / HOP, 0, hops.length - 1), j = min(hops.length - 2, floor(u)), k = S(u - j, 0.1, 0.9); copies += floor(u + 1e-9); const [ax, ay] = at(...hops[j], i), [bx, by] = at(...hops[j + 1], i), x = lerp(ax, bx, k), y = lerp(ay, by, k); for (let q = 0; q <= j; q++) { const [gx, gy] = at(...hops[q], i); box(gx - c / 2, gy - c / 2, c, c, null, alpha(C.rust, 0.35), 1, 2); } box(x - c / 2, y - c / 2, c, c, C.rust, C.sheet, 1.25, 2); }
      text(tr(`copies: ${copies}`, `복사 ${copies}회`), x0 + (M ? 10 : 24), dy + 66, M ? 15 : 20, C.ink, { w: 600 }); if (copies === CHUNKS * (hops.length - 1)) text(tr('done', '완료'), x0 + (M ? 10 : 24), dy + 88, fs, C.moss, { w: 600 });
    });
  },
};

/* ---------- copy engines and the kernel engine of a GPU over time ---------- */
/** One version: name, then for each engine a list of [start, length, chunk, direction]. Units are the time of one chunk. */
const each = (f) => [1, 2, 3, 4].map(f);
const timelines = (engines, versions, still, steps) => ({
  size: [[720, 52 + versions.length * (engines.length * 27 + 42)], [400, (engines.length === 2 ? 72 : 52) + versions.length * (engines.length * 27 + 42)]],
  dur: 15, still, steps,
  draw(t) {
    const { C, W, H, M } = g, x0 = M ? 62 : 128, unit = (W - x0 - (M ? 8 : 16)) / 12, rh = 27, block = engines.length * rh + 42, now = clamp((t - 0.7) / 12) * 12, X = (u) => x0 + u * unit, col = [C.plum, C.rust, C.ochre, C.moss, C.teal];
    versions.forEach(([name, rows], v) => {
      const y = 28 + v * block, all = rows.flat(), end = max(...all.map(([s, d]) => s + d)), busy = rows.filter((r) => r.some(([s, d]) => now >= s && now < s + d)).length;
      text(say(name), M ? 8 : 14, y - 8, M ? 13.5 : 15, C.ink, { w: 600 }); const done = now >= end - 1e-9;
      text(done ? tr(`done at ${end}`, `${end}에서 끝`) : busy > 1 ? tr(`${busy} engines at once`, `engine ${busy}개 동시 작동`) : '', W - (M ? 8 : 16), y - 8, M ? 13 : 14, done ? C.ink : C.teal, { al: 'right', w: 600 });
      rows.forEach((r, i) => {
        const Y = y + i * rh; text(M ? engines[i].replace(' engine', '') : engines[i], M ? 8 : 14, Y + 17, M ? 12.5 : 13.5, C.muted); box(x0, Y, 12 * unit, rh - 3, alpha(C.line, 0.28));
        for (const [s, d, n, dir] of r) { const f = clamp((now - s) / d), w = d * unit, label = !dir ? `${n}` : M && d === 1 ? `${dir === 'H2D' ? '↓' : '↑'}${n}` : `${dir} ${n}`; box(X(s) + 0.75, Y + 1, w - 1.5, rh - 5, C.sheet, alpha(col[n], 0.55), 1, 2); if (f > 0) box(X(s) + 0.75, Y + 1, (w - 1.5) * f, rh - 5, alpha(col[n], f < 1 ? 0.6 : 0.4), null, 0, 2); if (f > 0) box(X(s) + 0.75, Y + 1, w - 1.5, rh - 5, null, col[n], f < 1 ? 2 : 1.25, 2); mid(label, X(s) + w / 2, Y + rh / 2 - 1, M ? 12 : 13, f > 0 ? C.ink : C.faint, { w: f > 0 ? 600 : 400 }); }
      });
    });
    const legend = M && engines.length === 2, yb = H - (legend ? 52 : 32); if (now < 12) versions.forEach((_, v) => line(X(now), 25 + v * block, X(now), 28 + v * block + engines.length * rh, C.ink, 1.5)); disc(X(now), yb, 3.5, C.ink); if (legend) mid('↓ H2D (host → device)   ↑ D2H (device → host)', W / 2, H - 10, 12.5, C.muted); arrow(x0, yb, X(12), yb, C.muted, 1.25); for (let u = 0; u <= 12; u += 2) mid(`${u}`, X(u), yb + 14, 12.5, C.muted); text(tr('time', '시간'), M ? 8 : 14, yb + 18, 13, C.muted);
  },
});
const COPY1 = ['Copy engine', 'Kernel engine'], COPY2 = ['H2D engine', 'Kernel engine', 'D2H engine'];
const SEQ = ['Sequential version', 'Sequential version'], V1 = 'Asynchronous version 1', V2 = 'Asynchronous version 2';
export const oneCopyEngine = timelines(COPY1, [
  [SEQ, [[[0, 4, 0, 'H2D'], [8, 4, 0, 'D2H']], [[4, 4, 0]]]],
  [V1, [each((n) => [[3 * n - 3, 1, n, 'H2D'], [3 * n - 1, 1, n, 'D2H']]).flat(), each((n) => [3 * n - 2, 1, n])]],
  [V2, [[...each((n) => [n - 1, 1, n, 'H2D']), ...each((n) => [n + 3, 1, n, 'D2H'])], each((n) => [n, 1, n])]],
], 4.2, [
  [0, 'H2D copies from host to device, D2H copies back. The sequential version moves all data, then computes, then copies back.', 'H2D는 host에서 device로, D2H는 device에서 host로 가는 전송입니다. Sequential version은 전체를 옮기고, 계산하고, 다시 옮깁니다.'],
  [4.8, 'The data is cut into 4 chunks. Version 1 still finishes a chunk before the next, so on one copy engine nothing overlaps.', 'data를 chunk 4개로 나눕니다. Version 1은 chunk를 하나씩 끝내므로, copy engine이 하나면 겹치는 부분이 없습니다.'],
  [9, 'Version 2 issues all H2D copies first. While one chunk is computed the next one is copied, and it ends at 8 instead of 12.', 'Version 2는 H2D를 먼저 모두 보냅니다. 한 chunk를 계산하는 동안 다음 chunk를 복사하므로 12가 아니라 8에서 끝납니다.'],
]);
export const twoCopyEngines = timelines(COPY2, [
  [SEQ, [[[0, 4, 0]], [[4, 4, 0]], [[8, 4, 0]]]],
  [V1, [each((n) => [n - 1, 1, n]), each((n) => [n, 1, n]), each((n) => [n + 1, 1, n])]],
  [V2, [each((n) => [n - 1, 1, n]), each((n) => [n, 1, n]), each((n) => [n + 4, 1, n])]],
], 3.9, [
  [0, 'This GPU has a separate copy engine for each direction. The sequential version still uses one engine at a time.', '이 GPU는 방향마다 copy engine이 따로 있습니다. Sequential version은 여전히 한 번에 engine 하나만 씁니다.'],
  [2.7, 'In version 1, between 2 and 3, chunk 3 is copied in, chunk 2 is computed and chunk 1 is copied out, all at once.', 'Version 1에서는 시간 2와 3 사이에 chunk 3을 들여오고, chunk 2를 계산하고, chunk 1을 내보내는 일이 동시에 일어납니다.'],
  [6.8, 'In version 2 the copies back start only after all kernels, so it ends at 9 and version 1 at 6.', 'Version 2에서는 kernel이 모두 끝난 뒤에 D2H가 시작되므로 9에서 끝나고, version 1은 6에서 끝납니다.'],
]);

/* ---------- DataLoader: workers, pinned memory, prefetching ---------- */
/**
 * Two workers load batches in turn. Batch n may start once batch n − 2 · prefetch has gone to the GPU, and a worker loads
 * one batch at a time. `gpu` is the time of the first transfer (Infinity: none), `t0` the start of loading.
 */
const READ = 2.2, PIN = 0.7, SHIP = 0.9;
function schedule({ prefetch, t0, gpu, step, count }) {
  const out = [], free = [t0, t0 + 0.35];
  for (let n = 0; n < count; n++) {
    const w = n % 2, freed = n < 2 * prefetch ? -Infinity : out[n - 2 * prefetch].ship, begin = max(free[w], freed); if (begin === Infinity) break;
    const ready = begin + READ + PIN; free[w] = begin + READ;
    out.push({ w, slot: floor(n / 2) % prefetch, begin, ready, ship: gpu === Infinity ? Infinity : max(ready, gpu + n * step) });
  }
  return out;
}
const loader = (plan, dur, still, steps) => {
  const batches = schedule(plan), { prefetch, step } = plan;
  return {
    size: [[720, 350], [400, 470]], dur, still, steps,
    draw(t) {
      const { C, ctx, M } = g, fs = M ? 13 : 14.5, col = [C.teal, C.plum], bw = M ? 104 : 112, bh = 32;
      const disk = M ? [200, 28] : [54, 138], host = M ? [6, 62, 388, 268] : [120, 10, 404, 330], wk = M ? [[104, 122], [296, 122]] : [[232, 74], [412, 74]], pin = M ? [24, 184, 352, 112] : [142, 168, 360, 122], gpu = M ? [6, 372, 388, 92] : [560, 90, 150, 172], onGpu = M ? [100, 424] : [635, 158];
      const slot = (b) => [wk[b.w][0], pin[1] + (prefetch === 1 ? 70 : 50 + b.slot * 42)];
      box(...host, null, C.faint, 1.25, 10); text('Host (CPU)', host[0] + 12, host[1] + 20, fs, C.muted); box(...gpu, alpha(C.moss, 0.07), C.moss, 1.25, 10); text('GPU', gpu[0] + 12, gpu[1] + 22, fs, C.ink, { w: 600 });
      box(...pin, alpha(C.ochre, 0.08), C.ochre, 1.25, 8); text('Pinned memory', pin[0] + 12, pin[1] + 20, fs, C.ink, { w: 600 });
      mid(`num_workers=2, prefetch_factor=${prefetch}`, host[0] + host[2] / 2, host[1] + host[3] - (M ? 16 : 26), M ? 12.5 : 14, C.muted);
      for (const s of new Set(batches.map((b) => b.w * 9 + b.slot))) { const [x, y] = slot({ w: floor(s / 9), slot: s % 9 }); ctx.setLineDash([4, 4]); box(x - bw / 2, y - bh / 2, bw, bh, null, C.line, 1.25, 5); ctx.setLineDash([]); }
      const feed = wk.map((p) => (M ? [disk, p, p] : [disk, [p[0], disk[1]], p])); feed.forEach(([a, b, c]) => { line(...a, ...b, C.line, 1.5); line(...b, ...c, C.line, 1.5); });
      const card = (n, x, y, a = 1) => { ctx.save(); ctx.globalAlpha = clamp(a); box(x - bw / 2, y - bh / 2, bw, bh, C.sheet, null, 0, 5); box(x - bw / 2, y - bh / 2, bw, bh, alpha(col[n % 2], 0.28), col[n % 2], 1.5, 5); mid(`batch ${n + 1}`, x, y + 0.5, fs, C.ink, { w: 600 }); ctx.restore(); };
      const ring = ([x, y], r, k, c) => { ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, -PI / 2, -PI / 2 + 2 * PI * k); ctx.stroke(); };
      // workers: a ring shows how much of the batch has been read; samples travel from the disk
      const job = [0, 1].map((w) => batches.findIndex((b) => b.w === w && t >= b.begin && t < b.begin + READ));
      job.forEach((n, w) => { if (n < 0) return; const b = batches[n]; for (let q = 0; q < 4; q++) { const k = (t - b.begin - q * 0.45) / 0.8; if (k > 0 && k < 1) { const [a, b, c] = feed[w], leg = M ? 1 : 0.8 - 0.12 * (1 - w), [p, r, f] = k < leg ? [a, b, k / leg] : [b, c, (k - leg) / (1 - leg)], x = lerp(p[0], r[0], f), y = lerp(p[1], r[1], f); box(x - 6, y - 6, 12, 12, col[w], C.sheet, 1.25, 2); } } });
      box(disk[0] - 38, disk[1] - 20, 76, 40, C.sheet, C.line, 1.25, 6); mid('Disk', ...disk, fs, C.ink, { w: 600 });
      wk.forEach(([x, y], w) => { const n = job[w], r = 32; disc(x, y, r, C.sheet); ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * PI); ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.stroke(); mid(`worker ${w + 1}`, x, n < 0 ? y : y - 7, 12.5, C.ink, { w: 600 }); if (n >= 0) { ring([x, y], r, (t - batches[n].begin) / READ, col[w]); mid(`${n + 1}`, x, y + 11, 13, C.ink); } });
      let training = -1, coming = -1;
      // a batch on its way to the GPU is drawn on top
      [...batches.keys()].sort((a, b) => (t >= batches[a].ship) - (t >= batches[b].ship)).forEach((n) => {
        const b = batches[n], u = t - b.begin - READ, [sx, sy] = slot(b); if (u < 0) return;
        const next = batches[n + 1]?.ship ?? Infinity, gone = min(next + SHIP, b.ship + SHIP + step); if (t >= gone) return;
        if (u < PIN) { const k = S(u, 0, PIN); card(n, lerp(wk[b.w][0], sx, k), lerp(wk[b.w][1], sy, k), u * 5); } else if (t < b.ship) card(n, sx, sy);
        else { const k = S(t, b.ship, b.ship + SHIP); card(n, lerp(sx, onGpu[0], k), lerp(sy, onGpu[1], k), 1 - S(t, next + SHIP - 0.35, next + SHIP - 0.05)); if (k === 1 && t < b.ship + step) training = n; if (k < 1) coming = n; }
      });
      const busy = training >= 0, p = M ? [270, 424] : [635, 214], k = busy ? clamp((t - batches[training].ship - SHIP) / (step - SHIP)) : 0; if (M) p[0] = 214; box(p[0] - (M ? 0 : 50), p[1] + (M ? 4 : 12), 100, 7, alpha(C.line, 0.5), null, 0, 3); if (busy) box(p[0] - (M ? 0 : 50), p[1] + (M ? 4 : 12), 100 * k, 7, C.moss, null, 0, 3);
      text(busy ? tr(`trains on ${training + 1}`, `batch ${training + 1} 학습`) : coming >= 0 ? tr(`receives ${coming + 1}`, `batch ${coming + 1} 수신`) : tr('no batch yet', 'batch 없음'), p[0], p[1] - (M ? 6 : 0), fs, busy ? C.ink : C.muted, { al: M ? 'left' : 'center' });
    },
  };
};
export const loaderWorkers = loader({ prefetch: 1, t0: 0.6, gpu: Infinity, step: 4, count: 2 }, 8, 4.2, [
  [0, 'Two worker processes read samples from the disk in parallel, one batch each.', 'worker process 두 개가 각각 batch 하나씩, 병렬로 disk에서 sample을 읽습니다.'],
  [3, 'With pin_memory=True the finished batches are copied into pinned memory. A thread of the main process does this.', 'pin_memory=True이면 완성된 batch가 pinned memory로 복사됩니다. main process의 thread가 이 일을 합니다.'],
  [4.4, 'Two batches are waiting, one per worker, before the GPU has asked for anything.', 'GPU가 요청하기 전에 worker마다 하나씩, batch 두 개가 준비되어 있습니다.'],
]);
export const loaderNextBatch = loader({ prefetch: 1, t0: -6, gpu: 1, step: 4.2, count: 5 }, 13.2, 6, [
  [0, 'Batch 1 goes to the GPU. The transfer is asynchronous, so the host does not wait for it.', 'batch 1이 GPU로 전송됩니다. 전송은 asynchronous이므로 host는 기다리지 않습니다.'],
  [1.9, 'While the GPU trains on batch 1, worker 1 already loads batch 3 into the free place.', 'GPU가 batch 1로 학습하는 동안 worker 1은 이미 batch 3을 빈자리에 로딩합니다.'],
  [5.2, 'Batch 2 is next and worker 2 loads batch 4. Loading stays ahead of training.', '다음은 batch 2이고 worker 2가 batch 4를 로딩합니다. 로딩이 학습보다 앞서 있습니다.'],
]);
export const loaderPrefetch = loader({ prefetch: 2, t0: 0.4, gpu: 6.6, step: 3.2, count: 7 }, 15.5, 6.3, [
  [0, 'With prefetch_factor=2 each worker keeps loading until two of its batches are ready.', 'prefetch_factor=2이면 각 worker는 자기 batch 두 개가 준비될 때까지 계속 로딩합니다.'],
  [5.4, 'Now 2 workers × 2 = 4 batches wait in memory. This helps when loading is slower for a while.', '이제 worker 2개 × 2 = 4개의 batch가 memory에서 기다립니다. 로딩이 잠시 느려져도 버틸 수 있습니다.'],
  [6.6, 'Each time a batch leaves for the GPU, its worker loads the next one, as before.', 'batch 하나가 GPU로 나갈 때마다 해당 worker가 다음 batch를 로딩합니다. 나머지 과정은 앞과 같습니다.'],
]);
