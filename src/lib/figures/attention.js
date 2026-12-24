/** Figures for the post on efficient attention. */
import { g, S, abs, alpha, arrow, box, clamp, disc, floor, grid, lerp, line, min, round, sin, sym, text, tr } from './kit.js';

/* ---------- attention: every output looks at the whole input again ---------- */
const ALPHA = [[0.62, 0.2, 0.09, 0.05, 0.04], [0.12, 0.17, 0.58, 0.08, 0.05], [0.06, 0.6, 0.18, 0.1, 0.06], [0.03, 0.05, 0.1, 0.24, 0.58]]; // made-up weights; each row sums to 1
export const attention = {
  size: [[720, 400], [400, 380]],
  dur: 17, still: 7.6,
  steps: [
    [0, 'The encoder reads the sequence in both directions, and every position keeps its own vector.', '인코더가 시퀀스를 양방향으로 읽고, 위치마다 자기 벡터를 남깁니다.'],
    [3, 'For each output, every input gets a weight. The weights sum to 1, and the weighted sum goes to the decoder.', '출력마다 모든 입력에 가중치를 줍니다. 가중치의 합은 1이고, 가중합이 디코더로 들어갑니다.'],
    [6.5, 'The next output computes new weights, so no single fixed vector has to hold the whole sequence.', '다음 출력에서는 가중치를 새로 계산합니다. 고정된 벡터 하나에 시퀀스 전체를 담지 않아도 됩니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, n = 5, x0 = M ? 42 : 110, gap = (W - 2 * x0) / (n - 1), bw = M ? 46 : 62, bh = 30, y2 = H - 72, y1 = y2 - 42, sy = 46, my = 128, mx = W / 2;
    const step = clamp(floor((t - 3) / 3.5), 0, 3), k = t < 3 ? 0 : (t - 3) % 3.5, wIn = S(k, 0, 0.7), out = S(k, 1.7, 2.6), fs = M ? 15 : 18, dx = (i) => W / 2 + (i - 1.5) * (M ? 88 : 130);
    // decoder states
    for (let i = 0; i < 4; i++) {
      const done = t >= 3 && (i < step || (i === step && out >= 1)), now = t >= 3 && i === step;
      if (i) arrow(dx(i - 1) + bw / 2, sy + 15, dx(i) - bw / 2 - 2, sy + 15, C.line, 1.5);
      box(dx(i) - bw / 2, sy, bw, bh, done ? alpha(C.rust, 0.2) : C.sheet, now ? C.rust : C.line, now ? 2 : 1, 4);
      sym('s', `${i + 1}`, dx(i), sy + 20, fs); if (done) sym('y', `${i + 1}`, dx(i), sy - 10, fs, C.rust);
    }
    // weights
    for (let i = 0; i < n; i++) {
      const x = x0 + gap * i, a0 = step ? ALPHA[step - 1][i] : 0, a = t < 3 ? 0 : lerp(a0, ALPHA[step][i], wIn);
      line(x, y1 - 8, mx, my + 11, alpha(C.rust, t < 3 ? 0 : 0.18 + a), 0.75 + a * 11);
      if (t >= 3) {
        for (let q = 0; q < 3; q++) { const f = (k - 0.7 - q * 0.22) / 0.9; if (f > 0 && f < 1) disc(lerp(x, mx, f), lerp(y1 - 8, my + 11, f), 1.5 + a * 6, C.rust); }
        const ly = y1 - 34, lx = lerp(x, mx, (y1 - 8 - ly) / (y1 - 19 - my)); box(lx - 17, ly - 12, 34, 17, C.bg, null, 0, 3); text(a.toFixed(2), lx, ly + 1, M ? 12 : 13, C.muted, { al: 'center', w: a > 0.4 ? 700 : 400 });
      }
    }
    if (t >= 3) { arrow(mx, my - 11, dx(step), sy + bh + 3, alpha(C.rust, 0.35), 2); if (k > 1.6) arrow(mx, my - 11, dx(step), sy + bh + 3, C.rust, 3, out); }
    box(mx - 11, my - 11, 22, 22, C.sheet, C.ink, 1.5, 11); line(mx - 6, my, mx + 6, my, C.ink, 1.5); line(mx, my - 6, mx, my + 6, C.ink, 1.5);
    // encoder: forward and backward states
    for (let i = 0; i < n; i++) {
      const x = x0 + gap * i, f = S(t, 0.2 + i * 0.35, 0.7 + i * 0.35), b = S(t, 0.2 + (n - 1 - i) * 0.35, 0.7 + (n - 1 - i) * 0.35);
      box(x - bw / 2 - 5, y1 - 6, bw + 10, 84, null, C.line, 1, 6);
      box(x - bw / 2, y1, bw, bh, alpha(C.teal, 0.06 + 0.26 * f), C.teal, 1, 4); box(x - bw / 2, y2, bw, bh, alpha(C.ochre, 0.06 + 0.26 * b), C.ochre, 1, 4);
      sym('h', `${i + 1}`, x, y1 + 20, fs); sym('h', `${i + 1}`, x, y2 + 20, fs);
      arrow(x - 7, y1 + 5, x + 7, y1 + 5, C.ink, 0.9); arrow(x + 7, y2 + 5, x - 7, y2 + 5, C.ink, 0.9);
      if (i < n - 1) { arrow(x + bw / 2, y1 + 15, x + gap - bw / 2 - 1, y1 + 15, C.teal, 1.3); arrow(x + gap - bw / 2, y2 + 15, x + bw / 2 + 1, y2 + 15, C.ochre, 1.3); }
      sym('x', `${i + 1}`, x, H - 14, fs + 1);
    }
  },
};

/* ---------- word vectors: the same relation is the same offset ---------- */
export const wordVectors = {
  size: [[720, 290], [400, 500]],
  dur: 12, still: 11,
  steps: [
    [0, 'The step from MAN to WOMAN is a vector.', 'MAN에서 WOMAN으로 가는 차이는 하나의 벡터입니다.'],
    [2.2, 'Nearly the same vector leads from UNCLE to AUNT and from KING to QUEEN.', '거의 같은 벡터가 UNCLE에서 AUNT로, KING에서 QUEEN으로 이어집니다.'],
    [6.4, 'Singular to plural is another direction, and it too carries over from KING to QUEEN.', '단수에서 복수로 가는 관계는 다른 방향이고, KING에서도 QUEEN에서도 같습니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, pw = M ? 376 : 344, ph = M ? 238 : 266, fs = 15;
    const panel = (px, py, fn) => { box(px, py, pw, ph, C.sheet, C.line, 1, 6); const P = (u, v) => [px + u * pw, py + v * ph]; fn(P); };
    const word = (s, [x, y], k = 1) => { disc(x, y, 3.5, alpha(C.ink, k)); text(s, x, y + 20, fs, alpha(C.ink, k), { al: 'center', w: 600 }); };
    const above = (s, [x, y], k = 1) => { disc(x, y, 3.5, alpha(C.ink, k)); text(s, x, y - 11, fs, alpha(C.ink, k), { al: 'center', w: 600 }); };
    const side = (s, [x, y]) => { disc(x, y, 3.5, C.ink); text(s, x + 10, y + 5, fs, C.ink, { w: 600 }); };
    const step = (a, b, col, k) => arrow(a[0], a[1], lerp(a[0], b[0], 0.96), lerp(a[1], b[1], 0.96), col, 3, k);
    const slide = (a, b, d, col, k) => { if (k > 0 && k < 1) arrow(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[0], b[0], k) + d[0], lerp(a[1], b[1], k) + d[1], alpha(col, 0.55), 3); };
    const v = [0.25 * pw, -0.17 * ph], add = (a, d) => [a[0] + d[0], a[1] + d[1]], u = [-0.19 * pw, -0.42 * ph];
    panel(M ? 12 : 8, 12, (P) => {
      const man = P(0.12, 0.34), uncle = P(0.58, 0.44), king = P(0.3, 0.86);
      slide(man, uncle, v, C.teal, S(t, 2.2, 3.5)); slide(man, king, v, C.teal, S(t, 4, 5.3));
      step(man, add(man, v), C.teal, S(t, 0.5, 1.7)); if (t > 3.5) step(uncle, add(uncle, v), C.teal, 1); if (t > 5.3) step(king, add(king, v), C.teal, 1);
      word('MAN', man); above('WOMAN', add(man, v)); word('UNCLE', uncle); above('AUNT', add(uncle, v)); word('KING', king); side('QUEEN', add(king, v));
    });
    const f = S(t, 6, 6.6);
    panel(M ? 12 : W - pw - 8, M ? 254 : 12, (P) => {
      const king = P(0.42, 0.8), queen = add(king, v);
      step(king, queen, C.teal, 1); slide(king, queen, u, C.rust, S(t, 8.2, 9.5));
      step(king, add(king, u), C.rust, S(t, 6.6, 7.8)); if (t > 9.5) step(queen, add(queen, u), C.rust, 1);
      word('KING', king); side('QUEEN', queen); above('KINGS', add(king, u), 0.25 + 0.75 * f); above('QUEENS', add(queen, u), 0.25 + 0.75 * f);
    });
  },
};

/* ---------- shifted windows ---------- */
export const shiftedWindow = {
  size: [[720, 370], [400, 230]],
  dur: 14, still: 11,
  steps: [
    [0, 'Layer l: a patch attends only to the 16 patches in its own 4 × 4 window.', 'l층: 패치는 자기가 속한 4 × 4 윈도 안의 패치 16개만 봅니다.'],
    [6.5, 'Layer l + 1: the windows move by half a window, so one window mixes patches from four earlier windows.', 'l + 1층: 윈도를 절반만큼 옮겨서, 한 윈도에 앞 층의 네 윈도에 있던 패치가 섞입니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, s = M ? 176 : 312, c = s / 8, y = M ? 38 : 44, xs = M ? [14, 210] : [28, 380], tint = [C.teal, C.ochre, C.plum, C.moss], second = S(t, 6.2, 7);
    const own = (i, j) => (i < 4 ? 0 : 1) + (j < 4 ? 0 : 2);
    const layer = (x, on, win, q) => {
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const inW = i >= win[0] && i < win[0] + win[2] && j >= win[1] && j < win[1] + win[3]; box(x + i * c, y + j * c, c, c, alpha(tint[own(i, j)], inW ? lerp(0.16, 0.62, on) : 0.1 + 0.1 * on), C.bg, 1); }
      const cx = x + (q[0] + 0.5) * c, cy = y + (q[1] + 0.5) * c;
      for (let j = win[1]; j < win[1] + win[3]; j++) for (let i = win[0]; i < win[0] + win[2]; i++) line(cx, cy, x + (i + 0.5) * c, y + (j + 0.5) * c, alpha(C.ink, 0.55 * on), 1);
      for (let j = win[1]; j < win[1] + win[3]; j++) for (let i = win[0]; i < win[0] + win[2]; i++) { const f = (t * 0.8 + (i * 3 + j * 5) * 0.07) % 1; if (on > 0.5) disc(lerp(x + (i + 0.5) * c, cx, f), lerp(y + (j + 0.5) * c, cy, f), M ? 1.6 : 2.4, C.ink); }
      disc(cx, cy, M ? 4.5 : 7, C.ink);
    };
    text(tr('Layer l', 'l층'), xs[0], y - 14, M ? 14 : 16, C.ink, { w: 600 }); text(tr('Layer l + 1', 'l + 1층'), xs[1], y - 14, M ? 14 : 16, C.ink, { w: 600 });
    const w = min(3, floor(t / 1.6)), wins = [[0, 0], [4, 0], [4, 4], [0, 4]], at = t < 6.4 ? wins[w] : [0, 0];
    layer(xs[0], 1 - 0.6 * second, [at[0], at[1], 4, 4], [at[0] ? 4 : 3, at[1] ? 4 : 3]);
    for (const a of [0, 4]) for (const b of [0, 4]) box(xs[0] + a * c, y + b * c, 4 * c, 4 * c, null, C.rust, 2);
    layer(xs[1], second, [2, 2, 4, 4], [3, 3]);
    const slide = 4 - 2 * S(t, 6.5, 8); // the cut lines move from 4 to 2 and 6
    for (const p of [slide, slide + 4]) if (p < 8) { line(xs[1] + p * c, y, xs[1] + p * c, y + s, C.rust, 2); line(xs[1], y + p * c, xs[1] + s, y + p * c, C.rust, 2); }
    box(xs[1], y, s, s, null, C.rust, 2);
  },
};

/* ---------- linear attention: the order of two matrix products ---------- */
export const linearAttention = {
  size: [[720, 390], [400, 400]],
  dur: 15, still: 13,
  steps: [
    [0, 'Softmax attention needs Q Kᵀ first: an n × n matrix.', 'Softmax attention은 Q Kᵀ를 먼저 계산해야 해서 n × n 행렬이 생깁니다.'],
    [3.6, 'With ReLU in place of softmax, the product can be regrouped. Kᵀ V comes first and is only d × d.', 'softmax 대신 ReLU를 쓰면 곱하는 순서를 바꿀 수 있습니다. 먼저 구하는 Kᵀ V는 d × d뿐입니다.'],
    [7.2, 'As the sequence gets longer, the upper cost grows with n², the lower one only with n.', '시퀀스가 길어지면 위쪽 비용은 n²으로, 아래쪽 비용은 n으로 커집니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, d = 8, n = round(lerp(16, 40, S(t, 7.4, 12))), u = M ? 2.3 : 2.9, D = d * u, N = n * u, maxN = 40 * u, fs = M ? 14 : 15;
    const mat = (x, cy, w, h, col, label, dim, on) => { box(x, cy - h / 2, w, h, alpha(col, 0.1 + 0.34 * on), alpha(col, 0.35 + 0.65 * on), 1.5); grid(x, cy - h / 2, w, h, round(w / u / 4), round(h / u / 4), alpha(col, 0.3 * on)); text(label, x + w / 2, cy - h / 2 - 7, fs, alpha(C.ink, 0.35 + 0.65 * on), { al: 'center', it: 1 }); if (dim) text(dim, x + w / 2, cy + h / 2 + 17, 12.5, C.muted, { al: 'center' }); };
    const row = (cy, items, t0) => { const gaps = M ? [6, 26, 15, 26] : [10, 52, 10, 52], total = items.reduce((s, m) => s + m[0], 0) + gaps.reduce((a, b) => a + b); let x = (M ? 200 : 250) - total / 2; items.forEach(([w, h, col, label, dim, order], i) => { mat(x, cy, w, h, col, label, dim, 0.12 + 0.88 * S(t, t0 + order * 0.9, t0 + order * 0.9 + 0.6)); x += w; if (i < 4) { if (i % 2) arrow(x + 5, cy, x + gaps[i] - 5, cy, C.faint, 1.4); x += gaps[i]; } }); };
    const y1 = M ? 82 : 92, y2 = M ? 274 : 278, q = C.teal, k = C.ochre, v = C.plum, o = C.moss, hot = C.rust;
    row(y1, [[D, N, q, 'Q', '', 0], [N, D, k, 'Kᵀ', '', 0], [N, N, hot, 'Q Kᵀ', M ? '' : `${n} × ${n}`, 1], [D, N, v, 'V', '', 2], [D, N, o, '', '', 3]], 0);
    row(y2, [[N, D, k, 'Kᵀ', '', 0], [D, N, v, 'V', '', 0], [D, D, hot, 'Kᵀ V', `${d} × ${d}`, 1], [D, N, q, 'Q', '', 2], [D, N, o, '', '', 3]], 3.6);
    // multiplications in the two products, to scale
    const cost = (y, val, on, label) => { const full = 2 * 40 * 40 * d, L = M ? 210 : 140, x = M ? 20 : 512; text(label, x, y, 13, alpha(C.muted, on)); const by = y + 9; box(x, by, (L * val) / full, 13, alpha(C.rust, 0.85 * on), null, 0, 2); text(val.toLocaleString('en-US'), x + (L * val) / full + 7, by + 11, 13, alpha(C.ink, on), { w: 600 }); };
    const lab = tr('multiplications', '곱셈 횟수');
    cost(M ? 156 : y1 - 14, 2 * n * n * d, S(t, 2.6, 3.4), `2 n² d ${lab}`); cost(M ? 346 : y2 - 14, 2 * n * d * d, S(t, 6.2, 7), `2 n d² ${lab}`);
    text(`n = ${n},  d = ${d}`, M ? 380 : 512, M ? 386 : 194, 15, C.ink, { al: M ? 'right' : 'left', w: 600 });
  },
};
