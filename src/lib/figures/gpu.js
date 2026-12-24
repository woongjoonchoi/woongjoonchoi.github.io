/** Figures for the post on tiling matrix multiplication for a GPU. A is plum, B is ochre, C is moss. */
import { g, S, alpha, arrow, box, clamp, disc, floor, grid, hash, lerp, line, max, min, round, text, tr } from './kit.js';

/* ---------- memory hierarchy (sizes: NVIDIA A100) ---------- */
export const memoryHierarchy = {
  size: [[720, 400], [400, 380]],
  dur: 15, still: 9,
  steps: [
    [0, 'Data starts in global memory (DRAM), the largest and the slowest level.', '데이터는 가장 크고 가장 느린 global memory(DRAM)에 있습니다.'],
    [2.5, 'To be used, it moves through the L2 cache and L1/shared memory into the registers of an SM.', '계산에 쓰려면 L2 cache와 L1/shared memory를 거쳐 SM의 register까지 올라와야 합니다.'],
    [8, 'Reusing data that is already close avoids the long trip. That is what tiling is for.', '이미 가까이 있는 데이터를 다시 쓰면 먼 길을 반복하지 않아도 됩니다. Tiling이 하는 일입니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, m = M ? 10 : 20, smW = M ? 118 : 206, smH = M ? 150 : 166, gap = (W - 2 * m - 3 * smW) / 2, fs = M ? 12 : 14.5, small = M ? 11 : 12.5;
    const l2y = H - 128, dy = H - 62, busY = l2y - 26, regY = 40, l1Y = M ? 104 : 112, bh = M ? 40 : 44, names = ['SM-0', 'SM-1', 'SM-(N−1)'];
    const label = (a, b, x, y, w, h, col) => { box(x, y, w, h, alpha(col, 0.16), col, 1.25, 4); text(a, x + w / 2, y + h / 2 - 3, fs, C.ink, { al: 'center', w: 600 }); text(b, x + w / 2, y + h / 2 + 13, small, C.muted, { al: 'center' }); };
    for (let i = 0; i < 3; i++) {
      const x = m + i * (smW + gap), cx = x + smW / 2; box(x, 10, smW, smH, C.sheet, C.line, 1, 6); text(names[i], cx, 30, fs, C.ink, { al: 'center', w: 600 });
      label(tr('Registers', 'Registers'), '256 KB', x + 8, regY, smW - 16, bh, C.rust); label(M ? 'L1 / SMEM' : 'L1 / shared memory', '192 KB', x + 8, l1Y - (M ? 4 : 0), smW - 16, bh, C.ochre);
      line(cx, l1Y + bh - (M ? 4 : 0), cx, busY, C.line, 1.5); line(cx, regY + bh, cx, l1Y - (M ? 4 : 0), C.line, 1.5);
    }
    line(m + smW / 2, busY, W - m - smW / 2, busY, C.line, 1.5); line(W / 2, busY, W / 2, l2y, C.line, 1.5); line(W / 2, l2y + 46, W / 2, dy, C.line, 1.5);
    const wide = (a, b, y, col) => { box(m, y, W - 2 * m, 46, alpha(col, 0.16), col, 1.25, 4); const w = text(a, m + 14, y + 28, fs + 1, C.ink, { w: 600 }); text(b, m + 26 + w, y + 28, small + 0.5, C.muted); };
    wide('L2 cache', '40 MB', l2y, C.teal); wide(tr('Global memory (DRAM)', 'Global memory (DRAM)'), '40 GB', dy, C.plum);
    // blocks of data on their way up
    const sq = (x, y, k = 1) => box(x - 5, y - 5, 10, 10, alpha(C.rust, k), C.bg, 1, 2);
    const ways = [0, 1, 2].map((i) => { const cx = m + i * (smW + gap) + smW / 2; return [[W / 2, dy + 22, 0], [W / 2, l2y + 24, 2], [W / 2, busY, 2.5], [cx, busY, 3.1], [cx, l1Y + bh - 14, 3.7], [cx, regY + bh - 12, 4.2]]; });
    const pos = (w, k) => { for (let i = 1; i < w.length; i++) if (k <= w[i][2]) { const f = (k - w[i - 1][2]) / (w[i][2] - w[i - 1][2]); return [lerp(w[i - 1][0], w[i][0], f), lerp(w[i - 1][1], w[i][1], f)]; } return w.at(-1); };
    for (let q = 0; q < 6; q++) { const k = t - 0.8 - q * 0.5; if (k < 0) { sq(W - m - 24 - q * 15, dy + 23, 0.9); continue; } const p = pos(ways[q % 3], k); if (k < 4.2) sq(p[0] + (M ? 38 : 44) * S(k, 3.1, 3.6), p[1]); }
    for (let i = 0; i < 3; i++) { const cx = m + i * (smW + gap) + smW / 2, k = t - 8 - i * 0.12; if (k > 0) for (let q = 0; q < 2; q++) { const f = (k * 1.1 + q / 2) % 1; sq(cx + (q ? 1 : -1) * (M ? 38 : 44), lerp(l1Y + bh - 14, regY + bh - 12, f < 0.5 ? S(f, 0, 0.5) : 1 - S(f, 0.5, 1)), S(t, 8, 8.5) * (1 - S(t, 14.3, 15))); } }
  },
};

/* ---------- the same 10 MB at three speeds (numbers: FlashAttention paper, Figure 1) ---------- */
const LEVELS = [['GPU SRAM', 19e12, '19 TB/s', '20 MB', 'rust'], ['GPU HBM', 1.5e12, '1.5 TB/s', '40 GB', 'moss'], ['CPU DRAM', 12.8e9, '12.8 GB/s', '> 1 TB', 'teal']];
export const memoryBandwidth = {
  size: [[720, 250], [400, 290]],
  dur: 12, still: 10,
  steps: [[0, 'Moving the same 10 MB from each level, slowed down about a million times.', '같은 10 MB를 각 층에서 옮길 때 걸리는 시간입니다. 약 백만 배 느리게 보여 줍니다.'], [8.2, 'By the time HBM is done, CPU DRAM has moved less than 1 %. It would need about 781 µs.', 'HBM이 다 옮긴 순간 CPU DRAM은 1%도 옮기지 못했습니다. 끝나려면 약 781 µs가 필요합니다.']],
  draw(t) {
    const { C, W, H, M } = g, us = clamp((t - 0.8) / 7.2) * 7.2, x = M ? 14 : 190, L = W - x - (M ? 14 : 24), rowH = M ? 78 : 66;
    LEVELS.forEach(([name, bw, speed, size, col], i) => {
      const y = 12 + i * rowH, need = (10e6 / bw) * 1e6, f = clamp(us / need), by = M ? y + 30 : y + 8;
      text(name, 14, y + 18, 16, C.ink, { w: 600 }); M ? text(`${speed} · ${size}`, W - 14, y + 18, 13.5, C.muted, { al: 'right' }) : text(`${speed} · ${size}`, 14, y + 38, 13.5, C.muted);
      box(x, by, L, 28, alpha(C[col], 0.12), C.line, 1, 4); if (f > 0) box(x, by, max(2, L * f), 28, C[col], null, 0, 4);
      const s = f >= 1 ? `${need.toFixed(1)} µs` : `${(f * 100).toFixed(f < 0.01 ? 2 : 0)} %`, inside = f > 0.3; text(s, inside ? x + 12 : x + L * f + 10, by + 19, 14, inside ? C.bg : C.ink, { w: 600 });
    });
    text(`${us.toFixed(1)} µs`, W - (M ? 14 : 24), H - 14, 20, C.ink, { al: 'right', w: 600 });
  },
};

/* ---------- coalescing: which cells the threads of a warp ask for ---------- */
const threads = (addr, loads, steps) => ({
  size: [[720, 320], [400, 290]],
  dur: 13, still: 6.2, steps,
  draw(t) {
    const { C, W, H, M } = g, m = M ? 14 : 32, c = (W - 2 * m) / 16, ty = M ? 44 : 46, my = H - 96, bh = M ? 24 : 34, fs = M ? 11 : 14, warp = t < 6.5 ? 0 : 1, k = t < 6.5 ? t : t - 6.5, col = [C.plum, C.ochre];
    for (let w = 0; w < 2; w++) { const on = w === warp ? 1 : 0.35; box(m + w * 8 * c + 2, ty - 26, 8 * c - 4, bh + 34, alpha(col[w], 0.08 * on), alpha(col[w], on), 1.5, 8); text(`warp ${w}`, m + w * 8 * c + 12, ty - 9, M ? 12.5 : 14, alpha(C.ink, 0.4 + 0.6 * on), { w: 600 }); }
    for (let i = 0; i < 16; i++) { const on = floor(i / 8) === warp; box(m + i * c + 3, ty, c - 6, bh, C.sheet, on ? col[warp] : C.line, 1.25, 3); text(`${i}`, m + (i + 0.5) * c, ty + bh / 2, fs, on ? C.ink : C.faint, { al: 'center', bl: 'middle' }); }
    const groups = [...new Set(Array.from({ length: 8 }, (_, i) => floor(addr(warp * 8 + i) / 4)))].sort((a, b) => a - b), dt = 0.75, done = clamp(floor((k - 2) / dt) + 1, 0, groups.length);
    for (let i = 0; i < 16; i++) { const wanted = [...Array(8).keys()].some((q) => addr(warp * 8 + q) === i); box(m + i * c, my, c, bh, wanted ? alpha(col[warp], 0.12 + 0.3 * S(k, 0.9, 1.4)) : C.sheet, C.line, 1); text(`${i}`, m + (i + 0.5) * c, my + bh / 2, fs, wanted && k > 1 ? C.ink : C.faint, { al: 'center', bl: 'middle' }); }
    for (let i = 0; i < 8; i++) { const id = warp * 8 + i, a = addr(id), x1 = m + (id + 0.5) * c, x2 = m + (a + 0.5) * c, got = groups.indexOf(floor(a / 4)), kk = clamp((k - 2 - got * dt) / 0.6); arrow(x1, ty + bh + 10, x2, my - 5, alpha(col[warp], 0.75), 1.5, S(k, 0.3, 1.1)); if (kk > 0 && kk < 1) disc(lerp(x2, x1, kk), lerp(my - 5, ty + bh + 8, kk), M ? 3.2 : 4.5, C.rust); if (kk >= 1) box(m + id * c + 3, ty, c - 6, bh, alpha(C.rust, 0.28), C.rust, 1.5, 3); }
    groups.slice(0, done).forEach((q, j) => { box(m + q * 4 * c + 3, my + bh + 7, 4 * c - 6, 9, alpha(C.rust, j === done - 1 ? 1 : 0.55), null, 0, 3); });
    text(tr('memory', '메모리'), m, my + bh + 38, M ? 13 : 15, C.muted); text(tr(`${done} of ${loads} loads`, `load ${done} / ${loads}회`), W - m, my + bh + 38, M ? 14 : 16, C.rust, { al: 'right', w: 600 });
  },
});
export const coalesced = threads((i) => i, 2, [
  [0, 'The threads of a warp run one load instruction together. Here they ask for neighbouring addresses.', '한 warp의 thread들이 load 명령 하나를 함께 실행합니다. 여기서는 이웃한 주소를 요청합니다.'],
  [2, 'Four neighbouring cells arrive in one load, so 8 threads need only 2.', '이웃한 네 칸이 load 한 번에 들어오므로, thread 8개에 2번이면 됩니다.'],
  [6.5, 'The next warp works the same way on its own cells.', '다음 warp도 자기 칸을 같은 방식으로 읽습니다.'],
]);
export const uncoalesced = threads((i) => (i % 4) * 4 + floor(i / 4), 4, [
  [0, 'Now the threads of a warp ask for addresses far from each other.', '이번에는 한 warp의 thread들이 서로 떨어진 주소를 요청합니다.'],
  [2, 'The same 8 values need 4 loads, and half of every load is not used by this warp.', '값은 똑같이 8개인데 load가 4번 필요하고, 매번 절반은 이 warp가 쓰지 않습니다.'],
  [6.5, 'The next warp loads the same four groups again.', '다음 warp는 같은 네 묶음을 처음부터 다시 읽습니다.'],
]);

/* ---------- three threads of a warp in C = A B ---------- */
const kernel = (naive, steps) => ({
  size: [[720, 330], [400, 250]],
  dur: 14, still: 6, steps,
  draw(t) {
    const { C, W, H, M } = g, n = 8, s = M ? 112 : 196, y = M ? 32 : 36, gap = (W - 3 * s - (M ? 20 : 40)) / 2, X = [0, 1, 2].map((i) => (M ? 10 : 20) + i * (s + gap)), c = s / n, i = min(n - 1, floor((t % 7) / 0.8)), f = clamp((t % 7) / 6.4), col = [C.rust, C.ochre, C.teal], r = 3, q = 4;
    ['A', 'B', 'C'].forEach((name, k) => { box(X[k], y, s, s, C.sheet, C.ink, 1.25); grid(X[k], y, s, s, n, n, C.line); text(name, X[k], y - 9, M ? 16 : 19, C.ink, { it: 1 }); });
    text('×', X[1] - gap / 2, y + s / 2, M ? 16 : 22, C.muted, { al: 'center', bl: 'middle' }); text('=', X[2] - gap / 2, y + s / 2, M ? 16 : 22, C.muted, { al: 'center', bl: 'middle' });
    for (let k = 0; k < 3; k++) {
      const row = naive ? r - 1 + k : r, cc = naive ? q : q - 1 + k, sh = k / 3;
      // shared cells are striped by thread
      naive ? box(X[0], y + row * c, s, c, alpha(col[k], 0.18)) : box(X[0], y + (row + sh) * c, s, c / 3, alpha(col[k], 0.25));
      naive ? box(X[1] + (cc + sh) * c, y, c / 3, s, alpha(col[k], 0.25)) : box(X[1] + cc * c, y, c, s, alpha(col[k], 0.18));
      naive ? box(X[0] + i * c, y + row * c, c, c, col[k], C.bg, 1) : box(X[0] + i * c, y + (row + sh) * c, c, c / 3, col[k]);
      naive ? box(X[1] + (cc + sh) * c, y + i * c, c / 3, c, col[k]) : box(X[1] + cc * c, y + i * c, c, c, col[k], C.bg, 1);
      box(X[2] + cc * c, y + row * c, c, c, alpha(col[k], 0.12 + 0.88 * f), C.bg, 1);
    }
    // the matrix that differs between threads, as it lies in memory
    const my = y + s + (M ? 46 : 52), mx = M ? 10 : 20, cw = (W - 2 * mx) / 64;
    text(naive ? tr('A in memory, row after row', '메모리에 놓인 A (행 순서)') : tr('B in memory, row after row', '메모리에 놓인 B (행 순서)'), mx, my - 9, M ? 13 : 14, C.muted);
    box(mx, my, 64 * cw, M ? 18 : 22, C.sheet, C.line, 1);
    for (let k = 1; k < 8; k++) line(mx + k * 8 * cw, my, mx + k * 8 * cw, my + (M ? 18 : 22), C.line, 1);
    const cells = [0, 1, 2].map((k) => (naive ? (r - 1 + k) * n + i : i * n + q - 1 + k));
    cells.forEach((a, k) => box(mx + a * cw, my, cw, M ? 18 : 22, col[k], C.bg, 0.5));
    if (naive) for (let k = 0; k < 2; k++) text(tr('8 apart', '8칸 차이'), mx + (cells[k] + 4.5) * cw, my + (M ? 32 : 40), M ? 11 : 13, C.muted, { al: 'center' });
    else text(tr('next to each other: one load', '바로 옆 칸: load 한 번'), clamp(mx + (cells[1] + 0.5) * cw, 110, W - 110), my + (M ? 32 : 40), M ? 12 : 13, C.muted, { al: 'center' });
  },
});
export const naiveKernel = kernel(true, [
  [0, 'Three threads of one warp, one colour each. They compute cells of C that lie below each other.', '한 warp의 thread 세 개를 색으로 구분했습니다. C에서 위아래로 붙은 칸을 계산합니다.'],
  [3.5, 'At every step they share one value of B, but their values of A are a whole row apart in memory.', '매 단계에서 B의 값은 함께 쓰지만, A의 값은 메모리에서 한 행씩 떨어져 있습니다.'],
]);
export const coalescingKernel = kernel(false, [
  [0, 'Now the threads of the warp compute cells of C that lie side by side.', '이번에는 한 warp의 thread들이 C에서 좌우로 붙은 칸을 계산합니다.'],
  [3.5, 'They share one value of A, and their values of B are neighbours in memory, so the loads coalesce.', 'A의 값은 함께 쓰고, B의 값은 메모리에서 이웃하므로 load가 coalescing됩니다.'],
]);

/* ---------- block tiling ---------- */
export const blockTiling = {
  size: [[720, 520], [400, 400]],
  dur: 21.6, still: 11.2,
  steps: [
    [0, 'One block of C is the sum of block products along K. Each step loads one block of A and one of B into shared memory.', 'C의 블록 하나는 K 방향으로 블록 곱을 더한 값입니다. 단계마다 A와 B의 블록을 하나씩 shared memory에 올립니다.'],
    [7.2, 'Next block of C. The blocks run one after another here; on a GPU, many of them run at once.', '다음 C 블록으로 넘어갑니다. 그림은 차례로 보여 주지만, GPU에서는 여러 블록을 동시에 계산합니다.'],
    [14.4, 'A block of A is loaded once for each block column of C: 3 times here, not once per element of N.', 'A의 블록은 C의 블록 열마다 한 번씩, 여기서는 3번만 올라옵니다. N의 원소마다 읽지 않아도 됩니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, bs = M ? 48 : 60, K = 4, m = M ? 24 : 52, ax = m, kw = bs * K * (M ? 0.78 : 1), kb = kw / K, cx = ax + kw + (M ? 34 : 66), by = M ? 26 : 34, cy = by + kw + (M ? 34 : 50), cs = (M ? 0.98 : 1.5) * bs, rs = M ? 42 : 56;
    const i = min(35, floor(t / 0.6)), f = (t / 0.6) % 1, bm = floor(i / 12), bn = floor(i / 4) % 3, bk = i % 4, sz = M ? 15 : 18;
    const name = (s, x, y) => text(s, x, y - 8, sz, C.ink, { it: 1 });
    box(ax, cy, kw, rs * 3, C.sheet, C.ink, 1.25); box(cx, by, cs * 3, kw, C.sheet, C.ink, 1.25); box(cx, cy, cs * 3, rs * 3, C.sheet, C.ink, 1.25);
    box(ax, cy + bm * rs, kw, rs, alpha(C.plum, 0.12)); box(cx + bn * cs, by, cs, kw, alpha(C.ochre, 0.12));
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const o = a * 3 + b, now = bm * 3 + bn, v = o < now ? 1 : o > now ? 0 : (bk + S(f, 0.55, 0.95)) / 4; if (v) box(cx + b * cs, cy + a * rs, cs, rs, alpha(C.moss, 0.65 * v)); }
    grid(ax, cy, kw, rs * 3, K, 3, C.line, 1); grid(cx, by, cs * 3, kw, 3, K, C.line, 1); grid(cx, cy, cs * 3, rs * 3, 3, 3, C.line, 1);
    const A = [ax + bk * kb, cy + bm * rs, kb, rs], B = [cx + bn * cs, by + bk * kb, cs, kb], Cc = [cx + bn * cs, cy + bm * rs, cs, rs];
    box(...A, alpha(C.plum, 0.75), C.plum, 2); box(...B, alpha(C.ochre, 0.75), C.ochre, 2); box(...Cc, null, C.moss, 3);
    name('A', ax, cy); name('B', cx, by); name('C', cx, cy);
    text('K', ax + kw / 2, cy + rs * 3 + 18, 14, C.muted, { al: 'center', it: 1 }); text('M', ax - 13, cy + rs * 1.5, 14, C.muted, { al: 'center', it: 1 }); text('K', cx - 13, by + kw / 2, 14, C.muted, { al: 'center', it: 1 }); text('N', cx + cs * 3 + 14, by + kw / 2, 14, C.muted, { al: 'center', it: 1 });
    // shared memory holds only the blocks in use
    const sx = M ? 8 : 20, sy = by - 6, sw = M ? kw + 20 : kw + 34, sh = kw - (M ? 6 : 20), k = S(f, 0, 0.45); box(sx, sy, sw, sh, alpha(C.teal, 0.08), C.teal, 1.25, 8); text('Shared memory', sx + 12, sy + (M ? 19 : 24), M ? 13 : 15, C.ink, { w: 600 });
    const h = sy + sh * 0.6, z = M ? 0.72 : 0.8, slots = [[sx + sw * 0.17, h], [sx + sw * (M ? 0.48 : 0.47), h], [sx + sw * 0.82, h]];
    const put = (r, slot, col, kk) => { const w = lerp(r[2], r[2] * z, kk), hh = lerp(r[3], r[3] * z, kk), x = lerp(r[0] + r[2] / 2, slot[0], kk), y = lerp(r[1] + r[3] / 2, slot[1], kk); box(x - w / 2, y - hh / 2, w, hh, alpha(col, 0.8), C.bg, 1); };
    put(A, slots[0], C.plum, k); put(B, slots[1], C.ochre, k); { const [x, y] = slots[2], w = cs * z, hh = rs * z, v = (bk + S(f, 0.55, 0.95)) / 4; box(x - w / 2, y - hh / 2, w, hh, alpha(C.moss, 0.1 + 0.7 * v), C.moss, 1.5); }
    if (!M) { text('×', (slots[0][0] + slots[1][0]) / 2 - 6, h, 17, C.muted, { al: 'center', bl: 'middle' }); text('+=', (slots[1][0] + slots[2][0]) / 2, h, 15, C.muted, { al: 'center', bl: 'middle' }); }
    text(tr(`this block of A: load ${bn + 1} of 3`, `이 A 블록: load ${bn + 1} / 3회`), sx + 12, sy + sh - (M ? 9 : 14), M ? 12 : 14, C.muted);
  },
};

/* ---------- warp tiling: outer products in registers ---------- */
const RA = (i, k) => 0.25 + 0.75 * hash(i * 9 + k), RB = (k, j) => 0.25 + 0.75 * hash(400 + k * 11 + j);
export const warpTiling = {
  size: [[720, 440], [400, 390]],
  dur: 16, still: 9.5,
  steps: [
    [0, 'The block is split among 8 warps. Each warp owns one tile of the result, kept in registers.', '블록을 warp 8개가 나눠 맡습니다. warp마다 결과 타일 하나를 register에 들고 있습니다.'],
    [2.4, 'One column piece of A and one row piece of B go into registers, and their outer product updates the whole tile.', 'A의 열 조각과 B의 행 조각을 register에 올리면, 둘의 outer product가 타일 전체를 한 번에 갱신합니다.'],
    [8, 'Then those pieces are finished with. The next column and row follow, and the tile adds them up.', '한 번 쓴 조각은 다시 읽지 않습니다. 다음 열과 행이 이어지고, 타일에 결과가 쌓입니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, s = M ? 150 : 248, bx = M ? 46 : 80, by = M ? 64 : 82, tw = M ? 24 : 42, K = 8, kc = tw / K, wx = s / 4, wy = s / 2, c = M ? 14 : 20, zx = W - 8 * c - (M ? 12 : 48), zy = M ? 108 : 78, fs = M ? 12.5 : 15;
    const at = clamp((t - 2.4) / 1.6, 0, 7.999), k = floor(at), f = t < 2.4 ? 0 : t > 15.2 ? 1 : at - k;
    box(bx - tw - 8, by, tw, s, alpha(C.plum, 0.14), C.ink, 1.25); grid(bx - tw - 8, by, tw, s, K, 1, alpha(C.plum, 0.4)); box(bx, by - tw - 8, s, tw, alpha(C.ochre, 0.14), C.ink, 1.25); grid(bx, by - tw - 8, s, tw, 1, K, alpha(C.ochre, 0.4));
    text(tr('A tile', 'A 타일'), bx - tw - 8, by + s + 18, fs, C.ink); text(tr('B tile (shared memory)', 'B 타일 (shared memory)'), bx, by - tw - 16, fs, C.ink);
    box(bx, by, s, s, C.sheet, C.ink, 1.5); box(bx + 3 * wx, by, wx, wy, alpha(C.moss, 0.35)); grid(bx, by, s, s, 4, 2, C.line, 1); text('warp', bx + 3.5 * wx, by + wy / 2, fs, C.ink, { al: 'center', bl: 'middle' }); text(tr('Block, 8 warps', '블록, warp 8개'), bx + s, by + s + 18, fs, C.ink, { al: 'right' });
    line(bx + s, by, zx, zy, C.faint, 1, [3, 4]); line(bx + s, by + wy, zx, zy + 16 * c, C.faint, 1, [3, 4]);
    let top = 0; const val = Array.from({ length: 128 }, (_, q) => { const i = floor(q / 8), j = q % 8; let v = 0, all = 0; for (let p = 0; p < 8; p++) { const x = RA(i, p) * RB(p, j); all += x; if (t >= 2.4) v += p < k ? x : p === k ? x * S(f, 0.5, 0.85) : 0; } top = max(top, all); return v; });
    box(zx, zy, 8 * c, 16 * c, C.sheet); val.forEach((v, q) => box(zx + (q % 8) * c, zy + floor(q / 8) * c, c, c, alpha(C.moss, (0.95 * v) / top))); grid(zx, zy, 8 * c, 16 * c, 8, 16, C.line, 0.75); box(zx, zy, 8 * c, 16 * c, null, C.ink, 1.5);
    text(tr('Warp tile (registers)', 'Warp 타일 (register)'), M ? W - 12 : zx + 4 * c, zy + 16 * c + 19, fs, C.ink, { al: M ? 'right' : 'center' });
    // fragments travel from shared memory to registers
    const fly = t < 2.4 ? 0 : S(f, 0, 0.4), ax = bx - tw - 8 + k * kc, rowY = by - tw - 8 + k * kc, fx = zx - c - 7, fy = zy - c - 7, L = (a, b) => lerp(a, b, fly);
    box(ax, by, kc, wy, C.plum); box(bx + 3 * wx, rowY, wx, kc, C.ochre);
    if (t >= 2.4) {
      const aw = L(kc, c), ah = L(wy, 16 * c), X = L(ax, fx), Y = L(by, zy), bw = L(wx, 8 * c), bh = L(kc, c), X2 = L(bx + 3 * wx, zx), Y2 = L(rowY, fy);
      for (let i = 0; i < 16; i++) box(X, Y + (ah * i) / 16, aw, ah / 16, alpha(C.plum, 0.25 + 0.7 * RA(i, k)), C.bg, 0.5); for (let j = 0; j < 8; j++) box(X2 + (bw * j) / 8, Y2, bw / 8, bh, alpha(C.ochre, 0.25 + 0.7 * RB(k, j)), C.bg, 0.5);
      text(`k = ${k + 1} / 8`, zx + 8 * c, fy - 9, fs, C.muted, { al: 'right' });
    }
  },
};

/* ---------- thread tiling: a thread loads only its own part ---------- */
export const threadTiling = {
  size: [[720, 440], [400, 390]],
  dur: 16, still: 7,
  steps: [
    [0, 'Inside the warp, 32 threads share the tile. One thread owns four small 4 × 4 pieces, shown in colour.', 'warp 안에서는 thread 32개가 타일을 나눠 맡습니다. 색칠한 네 조각(각 4 × 4)이 한 thread의 몫입니다.'],
    [4, 'It loads only the parts of the A and B pieces that it needs: 8 values of each, not all 64 and 32.', '이 thread는 A와 B 조각에서 자기에게 필요한 값만 올립니다. 64개와 32개 전부가 아니라 8개씩입니다.'],
    [8, 'All 32 threads do this at the same time on different pieces. Together they cover the whole tile.', 'thread 32개가 서로 다른 조각에서 동시에 이 일을 하고, 합치면 타일 전체가 채워집니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, c = M ? 17 : 22, wx = M ? 44 : 84, wy = M ? 66 : 62, tw = 8 * c, th = 16 * c, u = M ? 17 : 26, gp = M ? 6 : 10, px = W - 8 * u - gp - (M ? 10 : 34), py = M ? 116 : 120, fs = M ? 12.5 : 15;
    const seq = [[1, 1], [1, 1], [2, 5], [0, 7], [3, 2], [1, 4], [3, 6], [2, 0]], n = min(7, floor(t / 2)), [tc, tr0] = seq[n], f = n < 2 ? t / 4 : (t % 2) / 2, load = S(f, 0.1, 0.45), all = S(t, 8, 9);
    box(wx, wy, tw, th, C.sheet); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) box(wx + i * 4 * c, wy + j * 8 * c, 4 * c, 8 * c, alpha(C.moss, 0.06 + 0.12 * all)); grid(wx, wy, tw, th, 8, 16, C.line); line(wx + 4 * c, wy, wx + 4 * c, wy + th, C.ink, 1.25); line(wx, wy + 8 * c, wx + tw, wy + 8 * c, C.ink, 1.25); box(wx, wy, tw, th, null, C.ink, 1.5);
    const ax = wx - c - 8, by = wy - c - 8; box(ax, wy, c, th, C.sheet, C.ink, 1.25); box(wx, by, tw, c, C.sheet, C.ink, 1.25);
    for (let q = 0; q < 2; q++) { box(ax, wy + (tr0 + q * 8) * c, c, c, C.plum); box(wx + (tc + q * 4) * c, by, c, c, C.ochre); for (let p = 0; p < 2; p++) box(wx + (tc + q * 4) * c, wy + (tr0 + p * 8) * c, c, c, C.moss); }
    grid(ax, wy, c, th, 1, 16, C.line); grid(wx, by, tw, c, 8, 1, C.line);
    text(M ? 'A' : tr('A piece', 'A 조각'), ax + c, wy + th + 18, fs, C.ink, { al: 'right' }); text(tr('B piece', 'B 조각'), wx, by - 8, fs, C.ink); text(tr('Warp tile', 'Warp 타일'), wx + tw, wy + th + 18, fs, C.ink, { al: 'right' });
    text(`thread ${tr0 * 4 + tc}`, px + 8 * u + gp, py - u - (M ? 42 : 48), M ? 14 : 16, C.ink, { al: 'right', w: 600 });
    const X = (i) => px + i * u + (i > 3 ? gp : 0), Y = (i) => py + i * u + (i > 3 ? gp : 0), a = (i) => 0.3 + 0.7 * hash(i * 3 + n * 17), b = (i) => 0.3 + 0.7 * hash(i * 5 + n * 23 + 90);
    for (let q = 0; q < 2; q++) { line(ax + c, wy + (tr0 + q * 8 + 0.5) * c, px - u - 10, Y(q * 4 + 2), alpha(C.plum, 0.6), 1, [3, 4]); line(wx + (tc + q * 4 + 0.5) * c, by, X(q * 4 + 2), py - u - 10, alpha(C.ochre, 0.7), 1, [3, 4]); }
    for (let i = 0; i < 8; i++) { const q = i > 3 ? 1 : 0, r = i % 4, sx = ax, sy = wy + (tr0 + q * 8 + r / 4) * c, tx = px - u - 8, x2 = wx + (tc + q * 4 + r / 4) * c;
      const w = lerp(c, u, load), h = lerp(c / 4, u, load); box(lerp(sx, tx, load), lerp(sy, Y(i), load), w, h, alpha(C.plum, a(i)), C.bg, 0.75); box(lerp(x2, X(i), load), lerp(by, py - u - 8, load), h, w, alpha(C.ochre, b(i)), C.bg, 0.75); }
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) box(X(i), Y(j), u, u, alpha(C.moss, a(j) * b(i) * S(f, 0.55, 0.85)), C.line, 0.75);
    text(tr('Thread tile, 8 × 8', 'Thread 타일, 8 × 8'), px + 8 * u + gp, Y(7) + u + 20, fs, C.ink, { al: 'right' });
  },
};
