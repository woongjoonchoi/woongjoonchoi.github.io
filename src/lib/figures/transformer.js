/** Figures for the posts on encoder-decoder models, attention and BERT. Encoder side is teal, decoder side is rust. */
import { g, S, abs, alpha, arrow, box, clamp, disc, floor, grid, hash, hypot, lerp, line, max, min, PI, round, sin, sym, text, tr } from './kit.js';

/* ---------- shared parts ---------- */
/** A labelled box centred on x, y. `on` (0…1) lights it up; \n breaks the label. */
const node = (x, y, w, h, s, col, on = 0, fs = g.M ? 12.5 : 14) => {
  const { C } = g, rows = s.split('\n'); box(x - w / 2, y - h / 2, w, h, C.sheet, null, 0, 5); box(x - w / 2, y - h / 2, w, h, alpha(col, 0.1 + 0.32 * on), alpha(col, 0.5 + 0.5 * on), 1 + on, 5);
  rows.forEach((r, i) => text(r, x, y + 1 + (i - (rows.length - 1) / 2) * fs * 1.2, fs, C.ink, { al: 'center', bl: 'middle', w: 500 }));
};
/** A polyline with round corners, and an arrowhead on its last piece. */
const wire = (p, col, w = 1.4, head = true, dash) => {
  const { ctx } = g, a = p.at(-2), b = p.at(-1), d = hypot(b[0] - a[0], b[1] - a[1]) || 1, s = head ? 6 : 0; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(...p[0]);
  for (let i = 1; i < p.length - 1; i++) ctx.arcTo(...p[i], ...p[i + 1], min(7, hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / 2, hypot(p[i][0] - p[i + 1][0], p[i][1] - p[i + 1][1]) / 2));
  ctx.lineTo(b[0] - ((b[0] - a[0]) / d) * s, b[1] - ((b[1] - a[1]) / d) * s); ctx.stroke(); ctx.setLineDash([]); if (head) arrow(lerp(b[0], a[0], min(1, 8 / d)), lerp(b[1], a[1], min(1, 8 / d)), ...b, col, w);
};
/** The point at fraction k of a polyline, for things that travel along a wire. */
const along = (p, k) => {
  const L = p.slice(1).map((q, i) => hypot(q[0] - p[i][0], q[1] - p[i][1])); let r = clamp(k) * L.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.length; i++) { if (r <= L[i]) return [lerp(p[i][0], p[i + 1][0], r / (L[i] || 1)), lerp(p[i][1], p[i + 1][1], r / (L[i] || 1))]; r -= L[i]; } return p.at(-1);
};
const pulse = (p, k, col, r = 4) => { if (k > 0 && k < 1) disc(...along(p, k), r, col); };
/** A vector as a row (or column) of cells; the shade is the value, in 0…1. */
const vec = (x, y, v, col, k = 1, cw = 10, ch = 12, down = false) => v.forEach((a, i) => box(x + (down ? 0 : i * cw), y + (down ? i * ch : 0), cw, ch, alpha(col, k * (0.08 + 0.8 * clamp(a))), alpha(col, 0.25 + 0.6 * k), 0.8));
const softmax = (v) => { const m = max(...v), e = v.map((a) => Math.exp(a - m)), s = e.reduce((a, b) => a + b); return e.map((a) => a / s); };
const mid = { al: 'center', bl: 'middle' };

/* ---------- the Transformer ---------- */
const SRC = ['I', 'drink', 'milk'], TGT = ['<sos>', 'je', 'bois', 'du'];
/** Which key (column) each query (row) may look at, for the attention layer that is working now. */
function lookup(cx, y, title, rows, cols, allowed, col, scan) {
  const { C } = g, cw = 36, ch = 22, lw = 42, x = cx - (cols.length * cw + lw) / 2 + lw, fs = 12.5; text(title, cx, y, g.M ? 13 : 14, C.ink, { al: 'center', w: 600 });
  cols.forEach((s, i) => text(s, x + (i + 0.5) * cw, y + 21, fs, C.muted, { al: 'center' }));
  rows.forEach((s, j) => { const on = floor(scan) === j; text(s, x - 7, y + 30 + (j + 0.5) * ch, fs, on ? C.ink : C.muted, { al: 'right', bl: 'middle', w: on ? 600 : 400 });
    cols.forEach((_, i) => { const ok = allowed(j, i), px = x + i * cw, py = y + 30 + j * ch; box(px, py, cw, ch, ok ? alpha(col, on ? 0.7 : scan > j ? 0.35 : 0.12) : null, C.line, 1); if (!ok) line(px + 13, py + 6, px + 23, py + 16, C.faint, 1.2); }); });
}
function transformer(t, encoderOnly) {
  const { C, H, M, ctx } = g, bw = M ? 126 : 230, h = M ? 33 : 28, u = M ? 43 : 37, ex = M ? 110 : 180, dx = M ? 290 : 520, q = bw * 0.27, mx = M ? 201 : 350, y0 = H - 18, an = 20, side = bw / 2 + 16, rim = bw / 2 + 27;
  const Y = [1, 1, 1.35, 0.9, 1.35, 0.9, 1, 0.9, 1.1, 1, 0.85].reduce((a, d) => [...a, a.at(-1) - d * u], [y0]), E = [...Y.slice(0, 5), Y[4] - u, Y[4] - 1.9 * u];
  // how far the encoder and the decoder have got, in rows
  const layer = encoderOnly ? (t < 2.4 ? 0 : t < 5 ? (t - 2.4) / 2.6 : min(11.99, 1 + (t - 5) * 2.6)) : 0, e = encoderOnly ? (t < 2.4 ? t * 1.04 : layer >= 11.99 ? 6.9 : 2.5 + (layer % 1) * 4.2) : clamp((t - 0.3) * 1.35, 0, 7), d = encoderOnly ? -1 : clamp((t - 6.3) * 1.42, 0, 11);
  const lit = (f, r, done = 0.3) => max(clamp(1.5 - abs(f - r) * 1.7), f > r ? done : 0), wireCol = alpha(C.ink, 0.55);
  const side1 = (cx, dir, col, f, Yy, cross) => { // one stack: the parts that encoder and decoder share
    const last = cross ? 8 : 6; box(cx - rim, Yy[last] - an / 2 - 9, 2 * rim, Yy[3] + h / 2 + 30 - (Yy[last] - an / 2 - 9), alpha(C.soft, 0.45), C.line, 1, 9);
    text('N×', cx + dir * (M ? rim - 3 : rim + 5), M ? Yy[last] - an / 2 - 16 : (Yy[3] + Yy[last]) / 2, 15, C.muted, { al: M === dir < 0 ? 'left' : 'right' });
    wire([[cx, Yy[0] - 10], [cx, Yy[1] + h / 2]], wireCol); wire([[cx, Yy[1] - h / 2], [cx, Yy[2] + 8]], wireCol);
    const by = Yy[3] + h / 2; wire([[cx, Yy[2] - 8], [cx, by]], wireCol); for (const s of [-1, 1]) wire([[cx, by + 11], [cx + s * q, by + 11], [cx + s * q, by]], wireCol);
    const skip = (from, to) => wire([[cx, from], [cx + dir * side, from], [cx + dir * side, to], [cx + dir * bw / 2, to]], alpha(C.ink, 0.35)); skip(by + 21, Yy[4]);
    for (let r = 4; r <= last; r++) { if (cross && r === 5) continue; const lo = (r === 4 || r === 6 || r === 8 ? [Yy[r - 1] - h / 2, Yy[r] + an / 2] : [Yy[r - 1] - an / 2, Yy[r] + h / 2]); wire([[cx, lo[0]], [cx, lo[1]]], wireCol, 1.4, r % 2 === 1); }
    skip(Yy[last - 2] - an / 2 - 5, Yy[last]); if (cross) skip(Yy[4] - an / 2 - 5, Yy[6]);
    // positional encoding
    const px = cx + dir * 31; line(cx, Yy[2], px, Yy[2], wireCol, 1.4); ctx.strokeStyle = wireCol; ctx.fillStyle = C.sheet; for (const [x, r] of [[cx, 7], [px, 10]]) { ctx.beginPath(); ctx.arc(x, Yy[2], r, 0, 2 * PI); ctx.fill(); ctx.stroke(); }
    line(cx - 4, Yy[2], cx + 4, Yy[2], C.ink, 1.3); line(cx, Yy[2] - 4, cx, Yy[2] + 4, C.ink, 1.3); ctx.beginPath(); for (let i = 0; i <= 14; i++) ctx.lineTo(px - 7 + i, Yy[2] - 4 * sin((i / 14) * 2 * PI + (f > 1.2 && f < 2.6 ? t * 4 : 0))); ctx.strokeStyle = C.ink; ctx.stroke();
    const al = dir < 0 ? 'right' : 'left', tx = px + dir * 15; M ? (text('Positional', tx, Yy[2] - 6, 12, C.muted, { al, bl: 'middle' }), text('Encoding', tx, Yy[2] + 8, 12, C.muted, { al, bl: 'middle' })) : text('Positional Encoding', tx, Yy[2] + 1, 13, C.muted, { al, bl: 'middle' });
    // the tokens go up together
    const n = cross ? 4 : 3, y = lerp(Yy[floor(f)], Yy[min(Yy.length - 1, floor(f) + 1)], f % 1); if (f > 0.2 && f < (cross ? 10.6 : 6.6)) for (let i = 0; i < n; i++) disc(cx + (i - (n - 1) / 2) * 12, y, 3.6, col);
  };
  side1(ex, -1, C.teal, e, E, false);
  if (encoderOnly) ctx.globalAlpha = 0.25;
  side1(dx, 1, C.rust, max(0, d), Y, true);
  const by = Y[5] + h / 2, top = E[6] - an / 2 - 22, kv = [[ex, E[6] - an / 2], [ex, top], [mx, top], [mx, by + 9]], kvOn = encoderOnly ? 0 : S(e, 6.2, 7), kvCol = kvOn ? C.teal : wireCol;
  wire([[dx, Y[4] - an / 2], [dx, by + 18], [dx + q, by + 18], [dx + q, by]], wireCol); wire([...kv, [dx - q, by + 9], [dx - q, by]], kvCol, 1.4 + kvOn); wire([[dx - q, by + 9], [dx, by + 9], [dx, by]], kvCol, 1.4 + kvOn);
  wire([[dx, Y[8] - an / 2], [dx, Y[9] + h / 2]], wireCol); wire([[dx, Y[9] - h / 2], [dx, Y[10] + h / 2]], wireCol); wire([[dx, Y[10] - h / 2], [dx, Y[11] + 9]], wireCol);
  if (!encoderOnly) { for (let i = 0; i < 3; i++) { const p = [...kv, [i % 2 ? dx : dx - q, by + 9], [i % 2 ? dx : dx - q, by]]; pulse(p, (t - 5.2 - i * 0.16) / 1.5, C.teal); if (d > 3.6 && d < 5.4) pulse(p, ((t - 8.2 - i * 0.2) / 1.6), C.teal); } text('K, V', (ex + mx) / 2 + 10, top - 7, 15, C.teal, { al: 'center', it: 1 }); text('Q', dx + q + 5, by + 11, 13, C.ink, { it: 1 }); }
  const D = (r, s, hh = h, on = lit(d, r)) => node(dx, Y[r], bw, hh, s, C.rust, on), att = M ? 'Multi-Head\nAttention' : 'Multi-Head Attention';
  D(1, 'Output Embedding'); D(3, M ? 'Masked Multi-\nHead Attention' : 'Masked Multi-Head Attention'); D(4, 'Add & Norm', an); D(5, att); D(6, 'Add & Norm', an); D(7, 'Feed Forward'); D(8, 'Add & Norm', an); D(9, 'Linear'); D(10, 'Softmax');
  text('Outputs (shifted right)', dx, Y[0], 13, C.ink, mid); text('Output Probabilities', dx, Y[11], 13, C.ink, { ...mid, w: d > 10.6 ? 700 : 400 });
  ctx.globalAlpha = 1;
  const N = (r, s, hh = h) => node(ex, E[r], bw, hh, s, C.teal, lit(e, r, encoderOnly ? 0.15 : 0.3)); N(1, 'Input Embedding'); N(3, att); N(4, 'Add & Norm', an); N(5, 'Feed Forward'); N(6, 'Add & Norm', an); text('Inputs', ex, Y[0], 13, C.ink, mid);
  const gy = M ? 26 : 22, all = () => true, self = 'Encoder self-attention';
  if (encoderOnly) { lookup(ex, gy, M ? 'Self-attention' : self, SRC, SRC, all, C.teal, e > 2.5 ? ((e - 2.5) / 1.4) * 3 : -1); text(tr(`layer ${floor(layer) + 1} of 12`, `12개 층 중 ${floor(layer) + 1}번째`), ex, gy + 122, 14, C.teal, { al: 'center', w: 600 }); }
  else if (t < 6.2) lookup(ex, gy, M ? 'Self-attention' : self, SRC, SRC, all, C.teal, e > 2.4 ? ((e - 2.4) / 1.4) * 3 : -1);
  else if (d < 4) lookup(ex, gy, 'Masked self-attention', TGT, TGT, (j, i) => i <= j, C.rust, d > 2.3 ? ((d - 2.3) / 1.5) * 4 : -1);
  else lookup(ex, gy, M ? 'Cross-attention' : 'Encoder-decoder attention', TGT, SRC, all, C.teal, ((d - 4) / 1.7) * 4);
}
export const architecture = {
  size: [[720, 460], [400, 530]],
  dur: 17, still: 9.9,
  steps: [
    [0, 'The encoder takes all input tokens at once. In self-attention, every token looks at every other token.', '인코더는 입력 token을 한꺼번에 받습니다. Self-attention에서 모든 token이 서로를 봅니다.'],
    [6.2, 'In the decoder, masked self-attention lets each token look only at itself and the tokens before it.', '디코더의 masked self-attention에서 각 token은 자기 자신과 앞의 token만 볼 수 있습니다.'],
    [9.1, 'In the next attention layer the queries come from the decoder. Keys and values come from the encoder output.', '다음 attention 층에서 Q는 디코더에서, K와 V는 인코더의 출력에서 옵니다.'],
    [12.6, 'Linear and Softmax turn each decoder vector into probabilities for the next token.', 'Linear와 Softmax가 디코더의 벡터를 다음 token의 확률로 바꿉니다.'],
  ],
  draw(t) { transformer(t, false); },
};
export const bertEncoder = {
  size: [[720, 460], [400, 530]],
  dur: 13, still: 3.6,
  steps: [
    [0, 'BERT keeps only the encoder half of the Transformer. The decoder is not used.', 'BERT는 Transformer에서 인코더만 사용합니다. 디코더는 쓰지 않습니다.'],
    [2.4, 'There is no mask, so each token looks at the tokens on both sides.', 'Mask가 없으므로 각 token은 양쪽의 token을 모두 봅니다.'],
    [5, 'The same kind of layer is repeated, 12 times in BERT-base.', '같은 구조의 층을 반복합니다. BERT-base에서는 12번입니다.'],
  ],
  draw(t) { transformer(t, true); },
};

/* ---------- U-Net: sizes and channels of Ronneberger et al. 2015, Figure 1 ---------- */
const UNET = [ // level, [channels, height = width of the map]; down, then up
  [0, [1, 572], [64, 570], [64, 568]], [1, [64, 284], [128, 282], [128, 280]], [2, [128, 140], [256, 138], [256, 136]], [3, [256, 68], [512, 66], [512, 64]], [4, [512, 32], [1024, 30], [1024, 28]],
  [3, [1024, 56], [512, 54], [512, 52]], [2, [512, 104], [256, 102], [256, 100]], [1, [256, 200], [128, 198], [128, 196]], [0, [128, 392], [64, 390], [64, 388], [2, 388]],
];
const uw = (c) => ({ 1: 2, 2: 2, 64: 5, 128: 8, 256: 14, 512: 24, 1024: 46 })[c], UMID = [134, 266, 341, 391, 425];
const UMAPS = []; { let x = 10; UNET.forEach(([lv, ...maps], s) => { maps.forEach(([ch, n], i) => { if (i) x += 20; UMAPS.push({ lv, ch, n, x, w: uw(ch), h: n * 0.27, first: !i, up: s > 4, end: i === maps.length - 1 }); if (i < maps.length - 1) x += uw(ch); }); }); }
export const unet = {
  size: [[720, 446], [400, 490]],
  dur: 19, still: 11.2,
  steps: [
    [0, 'Going down, 3×3 convolutions and max pooling shrink the map from 572 to 28 pixels, while the channels grow to 1024.', '내려가는 동안 3×3 convolution과 max pooling이 map을 572에서 28 픽셀로 줄이고, channel은 1024개까지 늘립니다.'],
    [7.9, 'Going up, each up-convolution doubles the size. The map from the same level is cropped and concatenated along the channels.', '올라가는 동안 up-convolution이 크기를 두 배로 키웁니다. 같은 층의 map을 잘라 와서 channel 방향으로 붙입니다.'],
    [14, 'A 1×1 convolution gives every pixel a score for each of the 2 classes.', '마지막 1×1 convolution이 픽셀마다 두 class의 점수를 계산합니다.'],
  ],
  draw(t) {
    const { C, H, M } = g, k = M ? 0.55 : 1, x0 = M ? 1 : 4, now = clamp((t - 0.4) / 0.52, 0, UMAPS.length - 1), i0 = floor(now + 1e-6), X = (m) => x0 + m.x * k, cur = UMAPS[i0], op = (a, b) => (a.lv < b.lv ? 'pool' : a.lv > b.lv ? 'up' : b.ch === 2 ? 'one' : 'conv');
    const col = { conv: C.teal, pool: C.rust, up: C.moss, one: C.plum, copy: C.ochre }, skipOf = (i) => UMAPS.findIndex((m) => m.lv === UMAPS[i].lv && m.end && !m.up);
    // copy and crop
    UMAPS.forEach((m, i) => { if (!m.up || !m.first) return; const a = UMAPS[skipOf(i)], y = UMID[m.lv], f = S(now, i - 1, i), on = now > i - 1; arrow(X(a) + a.w * k + 6, y, X(m) - 5, y, alpha(C.ochre, on ? 0.9 : 0.3), 2.2);
      if (f > 0 && f < 1) box(lerp(X(a), X(m), f), y - m.h / 2, (m.w / 2) * k, m.h, alpha(C.ochre, 0.7), C.ochre, 1); });
    UMAPS.forEach((m, i) => {
      const y = UMID[m.lv], x = X(m), w = max(1.6, m.w * k), on = clamp(now - i + 1), hot = i === i0, b = UMAPS[i + 1];
      if (b) { const o = op(m, b), c = alpha(col[o], now > i ? 1 : 0.35); if (o === 'pool' || o === 'up') { const yb = UMID[b.lv], s = o === 'pool' ? 1 : -1; arrow(X(b) + (b.w * k) / 2, y + s * (m.h / 2 + 2), X(b) + (b.w * k) / 2, yb - s * (b.h / 2 + 2), c, 2); } else arrow(x + w + 2, y, X(b) - 1.5, y, c, M ? 1.2 : 1.8); }
      box(x, y - m.h / 2, w, m.h, C.sheet, null); const base = m.ch === 2 ? C.plum : C.teal;
      if (m.up && m.first) { box(x, y - m.h / 2, w / 2, m.h, alpha(C.ochre, 0.1 + 0.6 * S(now, i - 0.2, i)), alpha(C.ochre, 0.8), 1); box(x + w / 2, y - m.h / 2, w / 2, m.h, alpha(base, 0.08 + 0.5 * on), alpha(base, 0.8), 1); }
      else { box(x, y - m.h / 2, w, m.h * (i && !m.first ? on : 1), alpha(base, on * (hot ? 0.95 : 0.5)), null); box(x, y - m.h / 2, w, m.h, null, alpha(base, 0.8), hot ? 2 : 1); }
      if (m.end && !m.up && m.lv < 4) { const c = UMAPS.findIndex((n) => n.up && n.first && n.lv === m.lv), s = UMAPS[c].h; if (now > c - 2) box(x - 1.5, y - s / 2, w + 3, s, null, C.ochre, 1.6); }
    });
    [64, 128, 256, 512].forEach((c, l) => { if (M && l === 3) return; const m = UMAPS[l * 3 + 1], y = UMID[l] - m.h / 2 - 8; text(`${c}`, X(m) + m.w * k + (M ? 6 : 10), y, 13, C.muted, { al: 'center' }); });
    text(tr('input image', '입력 이미지'), M ? 5 : x0, 30, 13, C.muted); text('segmentation map', g.W - 6, M ? 62 : 66, 13, C.muted, { al: 'right' });
    text(tr(`${cur.ch} ${cur.ch === 1 ? 'channel' : 'channels'}`, `${cur.ch} channel`), g.W / 2, 22, M ? 15 : 17, C.ink, { al: 'center', w: 600 }); text(`${cur.n} × ${cur.n}`, g.W / 2, 43, M ? 14 : 15.5, C.muted, { al: 'center' });
    [['conv', '3×3 conv, ReLU'], ['pool', '2×2 max pool'], ['up', '2×2 up-conv'], ['copy', 'copy and crop'], ['one', '1×1 conv']].forEach(([o, s], i) => { const x = M ? 8 + (i % 3) * 134 : 590, y = M ? H - 28 + floor(i / 3) * 21 : H - 92 + i * 21; arrow(x, y - 4, x + 18, y - 4, col[o], 2); text(s, x + 24, y, M ? 12 : 13, C.muted); });
  },
};

/* ---------- RNN encoder and decoder around one fixed-size vector ---------- */
/** h ← tanh(W x + U h) with made-up weights; returned in 0…1 for shading. */
const rnnStates = (n, seed, h0 = [0, 0, 0, 0]) => { const out = []; let h = h0; for (let s = 0; s < n; s++) { h = h.map((_, i) => Math.tanh(h.reduce((a, b, j) => a + b * (hash(seed + i * 7 + j) * 2.4 - 1.2), 0) + (hash(seed + 90 + s * 5 + i) * 3 - 1.5))); out.push(h); } return out; };
const unit = (v) => v.map((a) => (a + 1) / 2), ENC = rnnStates(3, 11), DEC = rnnStates(3, 47, ENC[2]);
export const rnnSeq2seq = {
  size: [[720, 300], [400, 430]],
  dur: 13, still: 10.6,
  steps: [
    [0, 'The encoder reads one token at a time. Each state is computed from the previous state and the new token.', '인코더는 token을 하나씩 읽습니다. 각 state는 앞의 state와 새 token으로 계산합니다.'],
    [4.4, 'The last state is the vector H. Its size is the same however long the input is.', '마지막 state가 벡터 H입니다. 입력이 아무리 길어도 크기는 같습니다.'],
    [6.2, 'The decoder starts from H and generates one token at a time. Each output becomes the next input.', '디코더는 H에서 출발해 token을 하나씩 생성합니다. 출력은 다음 step의 입력이 됩니다.'],
  ],
  draw(t) {
    const { C, M } = g, bw = M ? 66 : 68, bh = 42, ey = M ? 330 : 172, dy = M ? 130 : 130, ex = M ? [60, 165, 270] : [58, 168, 278], dx = M ? [96, 214, 332] : [484, 576, 668], hx = M ? 200 : 390, hy = M ? 238 : 151, cw = 12;
    const e = (i) => (t - 0.4 - i * 1.3) / 1.1, d = (i) => (t - 6.6 - i * 1.5) / 1.3, st = (x, y, v, col, k, s, n) => { vec(x - 2 * cw, y, unit(v), col, k, cw, 13); sym(s, n, x + 2 * cw + 13, y + 12, 16, alpha(C.ink, 0.3 + 0.7 * k)); };
    text('Encoder', M ? 12 : 24, M ? 268 : 34, 17, C.teal, { w: 600 }); text('Decoder', M ? 12 : 704, M ? 22 : 286, 17, C.rust, { w: 600, al: M ? 'left' : 'right' });
    ex.forEach((x, i) => {
      const f = e(i); wire([[x, ey + 62], [x, ey + bh / 2]], C.line); if (i) wire([[ex[i - 1] + bw / 2, ey], [x - bw / 2, ey]], C.line); pulse([[x, ey + 62], [x, ey]], f / 0.45, C.teal); if (i) pulse([[ex[i - 1], ey], [x, ey]], f / 0.45, C.teal);
      node(x, ey, bw, bh, 'RNN', C.teal, f > 0.35 && f < 1 ? 1 : f >= 1 ? 0.3 : 0); st(x - 8, ey - bh / 2 - 20, ENC[i], C.teal, S(f, 0.55, 0.9), 'h', `${i + 1}`); sym('x', `${i + 1}`, x, ey + 80, 18);
    });
    // the last state becomes H
    const up = M ? [[270, ey - bh / 2 - 26], [270, hy], [hx + 48, hy]] : [[ex[2] + bw / 2, ey], [340, ey], [340, hy], [hx - 21, hy]], out = M ? [[hx - 48, hy], [26, hy], [26, dy], [dx[0] - bw / 2, dy]] : [[hx + 21, hy], [436, hy], [436, dy], [dx[0] - bw / 2, dy]];
    wire(up, C.line); wire(out, C.line); pulse(up, (t - 4.3) / 0.9, C.teal, 5); pulse(out, (t - 6) / 0.8, C.teal, 5); const k = S(t, 5, 5.6); box(hx - (M ? 46 : 19), hy - (M ? 19 : 46), M ? 92 : 38, M ? 38 : 92, C.sheet, k > 0.5 ? C.ink : C.line, 1.5, 6);
    M ? vec(hx - 40, hy - 12, unit(ENC[2]), C.teal, k, 20, 24) : vec(hx - 12, hy - 40, unit(ENC[2]), C.teal, k, 24, 20, true); text('H', hx, M ? hy - 27 : hy - 56, 19, C.ink, { al: 'center', it: 1 }); if (!M) text(tr('fixed size', '고정된 크기'), hx, hy + 66, 13, C.muted, { al: 'center' }); else text(tr('fixed size', '고정된 크기'), hx, hy + 36, 13, C.muted, { al: 'center' });
    dx.forEach((x, i) => {
      const f = d(i), y = dy - bh / 2 - 22; wire([[x, y - 2], [x, y - 24]], C.line); if (i) { const gx = (dx[i - 1] + x) / 2 + (M ? 0 : 1), loop = [[dx[i - 1] + 14, y - 34], [gx, y - 34], [gx, dy + 44], [x, dy + 44], [x, dy + bh / 2]]; wire([[dx[i - 1] + bw / 2, dy], [x - bw / 2, dy]], C.line); wire(loop, alpha(C.rust, 0.45), 1.3, true, [4, 3]); pulse(loop, f / 0.45 + 0.25, C.rust); pulse([[dx[i - 1], dy], [x, dy]], f / 0.45, C.rust); }
      node(x, dy, bw, bh, 'RNN', C.rust, f > 0.35 && f < 1 ? 1 : f >= 1 ? 0.3 : 0); vec(x - 2 * cw, y, unit(DEC[i]), C.rust, S(f, 0.55, 0.9), cw, 13); sym('y', `${i + 1}`, x, y - 30, 18, alpha(C.rust, 0.25 + 0.75 * S(f, 0.8, 1)));
    });
  },
};

/* ---------- CNN encoder, LSTM decoder: image captioning ---------- */
/** Two long-necked animals in a field, as a picture to feed to the network. */
const scenery = (x, y, s) => { const { C, ctx } = g, b = (a, c, w, h, col) => box(x + a * s, y + c * s, w * s, h * s, col); b(0, 0, 1, 0.55, alpha(C.teal, 0.3)); b(0, 0.55, 1, 0.45, alpha(C.moss, 0.6)); for (const [a, k] of [[0.18, 1], [0.6, 0.72]]) { const c = 0.86, col = C.ochre; b(a, c - 0.36 * k, 0.26 * k, 0.13 * k, col); for (const l of [0.01, 0.07, 0.17, 0.22]) b(a + l * k, c - 0.25 * k, 0.035 * k, 0.25 * k, col); b(a + 0.21 * k, c - 0.72 * k, 0.06 * k, 0.4 * k, col); b(a + 0.21 * k, c - 0.76 * k, 0.14 * k, 0.07 * k, col); } box(x, y, s, s, null, C.ink, 1.2); ctx.lineWidth = 1; };
const WORDS = [['<start>', 'Giraffes'], ['Giraffes', 'standing'], ['standing', 'next'], ['other', '<end>']], FEAT = [...Array(10)].map((_, i) => hash(i + 5));
export const captioning = {
  size: [[720, 300], [400, 425]],
  dur: 14, still: 9.4,
  steps: [
    [0, 'A CNN pretrained on ImageNet turns the 224×224×3 image into one vector of 2048 numbers.', 'ImageNet으로 학습한 CNN이 224×224×3 이미지를 숫자 2048개짜리 벡터 하나로 바꿉니다.'],
    [4.4, 'After a linear layer, this vector is the first input of the LSTM decoder.', '이 벡터는 linear layer를 거쳐 LSTM 디코더의 첫 입력이 됩니다.'],
    [6, 'The LSTM generates the caption word by word. Each word is the input of the next step, until <end>.', 'LSTM이 caption을 한 단어씩 생성합니다. 나온 단어가 다음 step의 입력이 되고, <end>가 나오면 끝납니다.'],
  ],
  draw(t) {
    const { C, M } = g, s = M ? 100 : 96, ix = 8, iy = M ? 22 : 100, cy = iy + s / 2, cx = M ? 130 : 122, lx = M ? [48, 146, 244, 352] : [370, 462, 554, 668], ly = M ? 300 : 148, bw = M ? 62 : 64, fx = M ? 262 : 246, nx = M ? 330 : 298;
    scenery(ix, iy, s); text('224 × 224 × 3', ix + s / 2, iy + s + 18, 12.5, C.muted, { al: 'center' });
    // the map gets smaller and deeper
    const cnn = [[88, 7], [62, 11], [40, 16], [20, 22]], f = (t - 0.5) / 0.75; let x = cx; cnn.forEach(([h, w], i) => { const on = clamp(f - i), hot = f > i && f < i + 1; box(x, cy - h / 2, w, h, alpha(C.teal, 0.1 + 0.45 * on), alpha(C.teal, 0.5 + 0.5 * on), hot ? 2 : 1, 2); x += w + 9; }); text('CNN', cx + 40, iy + s + 18, 14, C.ink, { al: 'center', w: 600 });
    wire([[ix + s + 2, cy], [cx - 2, cy]], C.line); pulse([[ix + s, cy], [x, cy]], (t - 0.3) / 3.2, C.teal); wire([[x - 6, cy], [fx - 8, cy]], C.line); const k = S(t, 3.5, 4.2); FEAT.forEach((v, i) => box(fx - 6, cy - 45 + i * 9, 12, 9, alpha(C.teal, k * (0.1 + 0.8 * v)), alpha(C.teal, 0.4 + 0.5 * k), 0.8)); text('1 × 1 × 2048', M ? fx - 2 : fx, iy + s + 18, 12.5, C.muted, { al: 'center' });
    wire([[fx + 8, cy], [nx - (M ? 28 : 13), cy]], C.line); if (M) node(nx, cy, 56, 30, 'Linear', C.teal, t > 4.3 && t < 5.2 ? 1 : 0); else { const { ctx } = g; box(nx - 12, cy - 34, 24, 68, alpha(C.teal, t > 4.3 && t < 5.2 ? 0.42 : 0.1), C.teal, 1, 5); ctx.save(); ctx.translate(nx, cy); ctx.rotate(-PI / 2); text('Linear', 0, 1, 14, C.ink, { ...mid, w: 500 }); ctx.restore(); }
    const into = M ? [[nx, cy + 15], [nx, 178], [8, 178], [8, ly], [lx[0] - bw / 2, ly]] : [[nx + 12, cy], [lx[0] - bw / 2, cy]]; wire(into, C.line); pulse(into, (t - 5) / 1, C.teal, 5);
    lx.forEach((X, i) => {
      const q = (t - 6 - i * 1.5) / 1.4, on = (a, b) => (q > a && q < b ? 1 : q >= b ? 0.3 : 0), [a, b] = WORDS[i]; if (i) { const p = [[lx[i - 1] + bw / 2, ly], [X - bw / 2, ly]]; wire(p, C.line); if (i === 3) { box((lx[2] + X) / 2 - 13, ly - 8, 26, 16, C.bg); text('…', (lx[2] + X) / 2, ly + 3, 18, C.muted, { al: 'center' }); } pulse(p, q / 0.4 + 0.2, C.rust); }
      const col = [[X, ly + 98], [X, ly - 98]]; wire([[X, ly + 92], [X, ly + 66]], C.line); wire([[X, ly + 40], [X, ly + 20]], C.line); wire([[X, ly - 20], [X, ly - 40]], C.line); wire([[X, ly - 66], [X, ly - 84]], C.line); pulse(col, q, C.rust);
      node(X, ly + 53, bw, 24, 'Embed', C.ochre, on(0.05, 0.35), 13); node(X, ly, bw, 38, 'LSTM', C.rust, on(0.35, 0.65)); node(X, ly - 53, bw, 24, 'Softmax', C.plum, on(0.65, 0.9), 13);
      text(a, X, ly + 111, 13.5, alpha(C.ink, i === 0 || q > -0.05 ? 1 : 0.25), { al: 'center' }); text(b, X, ly - 92, 13.5, alpha(C.rust, 0.2 + 0.8 * S(q, 0.85, 1)), { al: 'center', w: 600 });
      if (i < 2) { const n = (t - 6 - i * 1.5 - 1.35) / 0.35; if (n > 0 && n < 1) text(b, lerp(X, lx[i + 1], n), lerp(ly - 92, ly + 111, n), 13.5, alpha(C.rust, 0.6), { al: 'center' }); }
    });
  },
};

/* ---------- BLEU against sentence length for a fixed-size encoding, read off the original plot ---------- */
const FIXED = [ // BLEU at length 0, 1, 2, … ; null where the legend of the original covers the curve
  ['Source text', 'rust', [], [9.9, 11, 12.6, 14.4, 15.3, 15.9, 17.1, 17.6, 18.2, 18.8, 18.9, 18.9, 19.2, 19.4, 19.5, 19.8, 19.7, 19.5, 19.3, 19, 18.8, 18.6, 18.5, 18.1, 17.8, 17.3, 16.5, 16, 15.4, 14.8, 14.3, 13.7, 13, 12.3, 11.7, 11, 10.3, 9.8, 9, 8.5, 8, 7.3, 7, 6.6, 6.4, 5.9, 5.4, 5.1, 5.1, 4.9, 4.6, 4.3, 4.1, 3.9, 3.5, 3.3, 3.2, 3, 2.8, 2.5, 2.6, 2.4, 2.3, 2.3, 2.1, 2, 1.8, 1.7, 1.6, 1.6, 1.5, 1.6, 1.6, 1.6, 1.6, 1.9, 1.7, 1.5, 1.5, 1.4]],
  ['Reference text', 'teal', [2, 3], [6, 8, 11.4, 13.3, 15, 16.3, 17, 17.5, 18.1, 18.3, 18.5, 18.8, 19, 18.9, 19.1, 19.2, 19.3, 19.3, 19.1, 19, 19, 18.9, 18.8, 18.7, 18.5, 18.3, 18, 17.6, 17.3, 16.9, 16.5, 15.9, 15.4, 14.8, 14.1, null, null, null, null, 11.3, 10.7, 10.2, 9.6, 9.1, 8.6, 8.2, 7.8, 7.4, 7, 6.4, 6.1, 5.8, 5.3, 5.1, 4.9, 4.5, 4.2, 4, 3.8, 3.7, 3.6, 3.4, 3.2, 3, 2.9, 2.8, 2.7, 2.5, 2.5, 2.4, 2.3, 2.2, 2.1, 1.9, 1.9, 1.9, 1.9, 1.9, 1.9]],
  ['Both', 'plum', [7, 4], [6.8, 8.3, 11.6, 13.3, 15, 16.1, 17.2, 17.9, 18.5, 19, 19.2, 19.4, 19.5, 19.5, 19.7, 19.8, 19.9, 19.9, 19.7, 19.4, 19.1, 19, 18.9, 18.7, 18.4, 18.1, 17.8, 17.6, 17.3, 16.7, 16.1, 15.4, 14.8, 14.1, 13.3, null, null, 11.3, 10.6, 10.1, 9.6, 8.7, 8.1, 7.7, 7.3, 6.9, 6.5, 6.3, 6, 5.7, 5.3, 5, 4.7, 4.3, 3.9, 3.4, 3.6, 3.4, 3.3, 3.1, 3.1, 3.1, 3.1, 3, 2.6, 2.2, 1.8, 1.6, 1.5, 1.5, 1.6, 1.7, 1.6, 1.6, 1.8, 2.7, 2.9, 2.6, 2.4, 1.6]],
];
export const bleuFixedVector = {
  size: [[720, 370], [400, 350]],
  dur: 13, still: 11.8,
  steps: [
    [0, 'Up to about 20 words, one fixed-size vector is enough: BLEU rises to nearly 20.', '20단어 정도까지는 고정된 크기의 벡터 하나로 충분합니다. BLEU가 20 가까이 올라갑니다.'],
    [3.6, 'Beyond that, the vector loses information and BLEU falls, to about 5 at 50 words and below 3 at 70.', '그보다 길어지면 벡터가 정보를 잃고 BLEU가 떨어집니다. 50단어에서 약 5, 70단어에서는 3 아래입니다.'],
  ],
  draw(t) {
    const { C, W, H, M, mouse, ctx } = g, l = M ? 28 : 40, r = M ? 10 : 20, top = M ? 68 : 58, bot = 44, X = (v) => l + (v / 80) * (W - l - r), Y = (v) => top + (1 - v / 20) * (H - top - bot), len = clamp((t - 0.6) / 10.4) * 79;
    for (let v = 0; v <= 20; v += 5) { line(l, Y(v), W - r, Y(v), v ? C.soft : C.line, 1); text(`${v}`, l - 8, Y(v), 12, C.muted, { al: 'right', bl: 'middle' }); }
    for (let v = 0; v <= 80; v += 10) text(`${v}`, X(v), H - bot + 18, 12, C.muted, { al: 'center' });
    text(tr('sentence length (words)', '문장 길이 (단어)'), (l + W - r) / 2, H - 6, 13, C.muted, { al: 'center' }); text('BLEU', M ? 4 : 10, top - 14, 12.5, C.muted);
    const at = mouse && mouse[1] > top - 10 ? clamp(round(((mouse[0] - l) / (W - l - r)) * 80), 0, min(78, floor(len))) : min(78, floor(len + 1e-6)); line(X(at), top, X(at), Y(0), C.faint, 1); text(`${at}`, clamp(X(at), l + 40, W - r - 8), top - 8, 13, C.ink, { al: 'center', w: 600 });
    FIXED.forEach(([name, hue, dash, v], i) => {
      const end = min(len, v.length - 1); ctx.strokeStyle = C[hue]; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.setLineDash(dash); ctx.beginPath(); let pen = false;
      for (let q = 0; q <= end; q++) { if (v[q] === null) { pen = false; continue; } pen ? ctx.lineTo(X(q), Y(v[q])) : ctx.moveTo(X(q), Y(v[q])); pen = true; } const q = floor(end); if (pen && end > q && v[q + 1] != null) ctx.lineTo(X(end), Y(lerp(v[q], v[q + 1], end - q))); ctx.stroke(); ctx.setLineDash([]);
      const x = M ? 8 + (i % 2) * 190 : 110 + i * 190, y = M ? 16 + floor(i / 2) * 21 : 22; ctx.setLineDash(dash); line(x, y - 4, x + 24, y - 4, C[hue], 2.5, dash); const w = text(name, x + 31, y, 13, C.muted); if (v[at] != null) { text(v[at].toFixed(1), x + 38 + w, y, 13, C.ink, { w: 700 }); disc(X(at), Y(v[at]), 6, C.bg); disc(X(at), Y(v[at]), 4, C[hue]); }
    });
  },
};

/* ---------- scaled dot-product attention, computed on a small example ---------- */
const SQ = [[2, 0, 1, 0], [0, 1, 0, 2], [1, 0, 2, 0], [0, 2, 1, 1]], SK = [[1, 0, 1, 1], [0, 2, 0, 1], [1, 1, 2, 0], [2, 0, 1, 1]], SV = [[1, 0], [0, 2], [3, 1], [1, 1]]; // made-up inputs, d_k = 4
const QK = SQ.map((q) => SK.map((k) => q.reduce((a, v, i) => a + v * k[i], 0))), SOFT = QK.map((r, j) => softmax(r.map((v, i) => (i > j ? -1e9 : v / 2)))), OUT = SOFT.map((r) => [0, 1].map((c) => r.reduce((a, w, i) => a + w * SV[i][c], 0)));
export const scaledDotProduct = {
  size: [[720, 380], [400, 400]],
  dur: 17, still: 12.9,
  steps: [
    [0, 'MatMul: each score is the dot product of one row of Q and one key. A large score means that query and key are similar.', 'MatMul: Q의 한 행과 key 하나의 dot product가 score입니다. 점수가 크면 query와 key가 비슷합니다.'],
    [5.2, 'Scale divides by √dₖ, here √4 = 2. The optional mask sets later positions to −∞.', 'Scale은 √dₖ로 나눕니다. 여기서는 √4 = 2입니다. Mask를 쓰면 뒤쪽 위치가 −∞가 됩니다.'],
    [9, 'Softmax turns every row into weights that sum to 1. A masked position gets weight 0.', 'Softmax가 각 행을 합이 1인 가중치로 바꿉니다. Mask된 위치의 가중치는 0입니다.'],
    [11.5, 'The weights multiply V: each output row is a weighted sum of the rows of V.', '가중치를 V에 곱합니다. 출력의 각 행은 V의 행들을 가중합한 값입니다.'],
  ],
  draw(t) {
    const { C, M } = g, stage = t < 5.2 ? 0 : t < 7 ? 1 : t < 9 ? 2 : t < 11.5 ? 3 : 4, cell = clamp((t - 0.8) / 0.25, 0, 16), a = floor(cell), out = clamp((t - 11.8) / 0.4, 0, 8), o = floor(out);
    // the module
    const names = ['MatMul', 'Scale', 'Mask (opt.)', 'SoftMax', 'MatMul'], cols = [C.teal, C.ochre, C.plum, C.moss, C.rust], ink = alpha(C.ink, 0.55);
    if (M) {
      const xs = [68, 137, 205, 280, 360], ws = [58, 50, 54, 66, 58]; ['Q', 'K'].forEach((s, i) => { text(s, 10, 52 + i * 18, 15, C.ink, { al: 'center', it: 1 }); wire([[18, 47 + i * 18], [39, 47 + i * 18]], ink); }); text('V', 10, 24, 15, C.ink, { al: 'center', it: 1 }); wire([[18, 18], [360, 18], [360, 40]], ink);
      xs.forEach((x, i) => { if (i) wire([[xs[i - 1] + ws[i - 1] / 2, 56], [x - ws[i] / 2, 56]], ink); node(x, 56, ws[i], 30, i === 2 ? 'Mask' : names[i], cols[i], stage === i ? 1 : 0, 13); });
    } else {
      const ys = [300, 240, 180, 120, 60], x = 104; ys.forEach((y, i) => { if (i) wire([[x, ys[i - 1] - 15], [x, y + 15]], ink); }); [['Q', 74], ['K', 134], ['V', 204]].forEach(([s, sx]) => { text(s, sx, 366, 18, C.ink, { al: 'center', it: 1 }); wire([[sx, 348], [sx, s === 'V' ? 76 : 316]], ink); });
      wire([[130, 44], [130, 18]], ink); ys.forEach((y, i) => (i === 4 ? node(140, y, 156, 30, names[i], cols[i], stage === 4 ? 1 : 0) : node(x, y, 116, 30, names[i], cols[i], stage === i ? 1 : 0)));
    }
    // the matrices: Q beside the result, Kᵀ above it; V above the output
    const cw = M ? 44 : 46, ch = M ? 36 : 40, qw = M ? 17 : 22, x0 = M ? 102 : 396, y0 = M ? 210 : 172, kh = M ? 18 : 20, ky = y0 - 4 * kh - 12, qx = x0 - 4 * qw - 12, zx = x0 + 4 * cw + (M ? 20 : 28), fs = M ? 12.5 : 13.5, i0 = floor(min(a, 15) / 4), j0 = min(a, 15) % 4, busy = stage === 0 && a < 16;
    const cellBox = (x, y, w, h, s, col, k, ink2 = C.ink) => { box(x, y, w, h, alpha(col, k), alpha(col, 0.55), 0.8); if (s !== '') text(s, x + w / 2, y + h / 2 + 1, fs, ink2, mid); };
    SQ.forEach((r, j) => r.forEach((v, i) => cellBox(qx + i * qw, y0 + j * ch, qw, ch, v, C.teal, busy && j === i0 ? 0.45 : 0.12))); SK.forEach((r, j) => r.forEach((v, i) => cellBox(x0 + j * cw, ky + i * kh, cw, kh, v, C.ochre, busy && j === j0 ? 0.5 : 0.14)));
    const on4 = stage === 4 ? 1 : 0.35, zr = floor(min(o, 7) / 2), zc = min(o, 7) % 2, sum = stage === 4 && o < 8; SV.forEach((r, j) => r.forEach((v, i) => cellBox(zx + i * cw, ky + j * kh, cw, kh, v, C.plum, sum && i === zc ? 0.5 : 0.16 * on4 + 0.04, alpha(C.ink, 0.4 + 0.6 * on4))));
    text('Q', qx + 2 * qw, y0 - 8, 17, C.teal, { al: 'center', it: 1 }); text('Kᵀ', x0 - 14, ky + 2 * kh + 6, 17, C.ochre, { al: 'right', it: 1 }); text('V', zx + cw, ky - 8, 17, alpha(C.plum, on4 + 0.2), { al: 'center', it: 1 });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const n = j * 4 + i, x = x0 + i * cw, y = y0 + j * ch, masked = i > j && t > 7.3 + (j + i) * 0.12; let s = '', k = 0.04;
      if (stage === 0) { if (n < a) { s = `${QK[j][i]}`; k = 0.06 + QK[j][i] * 0.07; } if (n === a && busy) k = 0.25; } else if (t < 9.3) { const v = QK[j][i] / lerp(1, 2, S(t, 5.4, 6.4)); s = masked ? '−∞' : `${+v.toFixed(t < 6.4 && t > 5.4 ? 1 : 2)}`; k = masked ? 0 : 0.06 + v * 0.07; } else { const f = S(t, 9.3, 10.2); s = SOFT[j][i].toFixed(2); k = lerp(0.1, 0.05 + 0.75 * SOFT[j][i], f); }
      cellBox(x, y, cw, ch, s, C.rust, sum && j !== zr ? k * 0.4 : k, masked ? C.faint : C.ink);
    }
    if (sum) box(x0, y0 + zr * ch, 4 * cw, ch, null, C.rust, 2.2); if (busy) box(x0 + j0 * cw, y0 + i0 * ch, cw, ch, null, C.rust, 2.2);
    OUT.forEach((r, j) => r.forEach((v, i) => cellBox(zx + i * cw, y0 + j * ch, cw, ch, j * 2 + i < o ? v.toFixed(2) : '', C.moss, j * 2 + i < o ? 0.3 : 0.04)));
    text([tr('scores Q Kᵀ', 'score Q Kᵀ'), 'Q Kᵀ / √dₖ', 'Q Kᵀ / √dₖ + mask', tr('weights, each row sums to 1', '가중치, 각 행의 합 1'), tr('weights, each row sums to 1', '가중치, 각 행의 합 1')][stage], x0 + 2 * cw, y0 + 4 * ch + 24, 14, C.muted, { al: 'center' }); text(tr('output', '출력'), zx + cw, y0 + 4 * ch + 24, 14, alpha(C.muted, on4), { al: 'center' });
  },
};

/* ---------- multi-head attention: one vector, several smaller attentions ---------- */
const TOKS = [['he', '그는'], ['home', '집에서'], ['focus', '집중이'], ['café', '카페에'], ['study', '공부하러']], HEADS = [[3.2, 0.4, 0.6, 0.3, 0.8], [0.2, 1.1, 0.3, 3.4, 0.5], [0.3, 0.6, 1.2, 0.4, 3.3], [0.4, 2.6, 2.9, 0.2, 0.3]].map(softmax), HMAX = HEADS.map((w) => w.indexOf(max(...w)));
export const multiHead = {
  size: [[720, 368], [400, 500]],
  dur: 14, still: 9.4,
  steps: [
    [0, 'V, K and Q go through their own linear layers. The result is split into parts, one per head.', 'V, K, Q는 각각 linear layer를 거칩니다. 그 결과를 head 개수만큼 나눕니다.'],
    [4, 'Each head runs its own attention, so for the word “went” one head can look for who, another for where, another for why.', 'Head마다 attention을 따로 계산합니다. “갔다”라는 단어에서 어떤 head는 누가, 어떤 head는 어디에, 어떤 head는 왜를 볼 수 있습니다.'],
    [8.6, 'The outputs of the heads are concatenated, and a last linear layer mixes them.', 'Head의 출력을 이어 붙이고(concat) 마지막 linear layer가 섞습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, hue = [C.teal, C.ochre, C.plum, C.moss], n = 4, c = 9, soft = alpha(C.ink, 0.4), lin = clamp((t - 0.4) / 1), split = (j) => S(t, 1.9 + j * 0.15, 3.3 + j * 0.15), att = S(t, 4.1, 5.4), cat = (j) => S(t, 8.2 + j * 0.2, 9.4 + j * 0.2), end = S(t, 10.6, 11.4);
    // where things are: the inputs V, K, Q, the heads, and the joined vector
    const I = (i) => (M ? [66 + i * 134, 28] : [30, 90 + i * 100]), L = (i) => (M ? [66 + i * 134, 72] : [112, 90 + i * 100]), P = (i) => (M ? [66 + i * 134, 108] : [184, 90 + i * 100]), hw = M ? 90 : 196, hh = M ? 128 : 74, B = (j) => (M ? [52 + j * 98.7, 246] : [386, 60 + j * 88]), J = M ? [200, 372] : [560, 190], F = M ? [200, 420] : [628, 190], O = M ? [200, 462] : [694, 190];
    const strip = (x, y, k, all) => { for (let q = 0; q < 8; q++) { const [px, py] = M ? [x - 4 * c + q * c, y - 6] : [x - 6, y - 4 * c + q * c]; box(px, py, M ? c : 12, M ? 12 : c, alpha(all || hue[q >> 1], k * (0.35 + 0.5 * hash(q * 3 + x + y))), alpha(all || hue[q >> 1], 0.2 + 0.7 * k), 0.8); } };
    const pair = (x, y, j, k) => { for (let q = 0; q < 2; q++) box(M ? x - c + q * c : x - 6, M ? y - 6 : y - c + q * c, M ? c : 12, M ? 12 : c, alpha(hue[j], 0.75 * k), alpha(hue[j], k), 0.8); };
    const slot = (p, j) => (M ? [p[0] + (j - 1.5) * 2 * c, p[1]] : [p[0], p[1] + (j - 1.5) * 2 * c]), rim = M ? 0 : hw / 2, rimY = M ? hh / 2 : 0;
    for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) { const a = slot(P(i), j), b = B(j), e = M ? [b[0] + (i - 1) * 12, b[1] - rimY] : [b[0] - rim, b[1] + (i - 1) * 14]; line(a[0] + (M ? 0 : 8), a[1] + (M ? 8 : 0), ...e, alpha(hue[j], 0.35), 1.2); }
    for (let j = 0; j < n; j++) { const a = B(j), b = slot(J, j); line(a[0] + rim, a[1] + rimY, b[0] - (M ? 0 : 8), b[1] - (M ? 8 : 0), alpha(hue[j], 0.35), 1.2); }
    ['V', 'K', 'Q'].forEach((s, i) => { const a = I(i), b = L(i), p = P(i); text(s, a[0], a[1], 19, C.ink, { ...mid, it: 1 }); arrow(...(M ? [a[0], 40, b[0], b[1] - 14] : [a[0] + 14, a[1], b[0] - 29, b[1]]), soft, 1.4); arrow(...(M ? [a[0], b[1] + 14, a[0], p[1] - 9] : [b[0] + 29, b[1], p[0] - 9, p[1]]), soft, 1.4); node(...b, 56, 28, 'Linear', C.faint, lin > 0 && lin < 1 ? 1 : 0, 13.5); strip(...p, S(t, 1.2, 1.8)); });
    for (let j = 0; j < n; j++) {
      const [x, y] = B(j), w = HEADS[j], bw = 13, bx = M ? x - 2.5 * bw : x - 82, base = M ? y + 14 : y + 27, hot = t > 4 && t < 8.2; box(x - hw / 2, y - hh / 2, hw, hh, C.sheet, null, 0, 6); box(x - hw / 2, y - hh / 2, hw, hh, alpha(hue[j], 0.1), hue[j], hot ? 1.8 : 1, 6);
      text(`head ${j + 1}`, M ? x : x - 82, M ? y - 45 : y - 19, 13.5, C.ink, { al: M ? 'center' : 'left', w: 600 }); w.forEach((v, i) => { const h = att * v * (M ? 46 : 32); box(bx + i * bw + 1.5, base - h, bw - 3, h, hue[j]); }); line(bx - 2, base, bx + 5 * bw + 2, base, alpha(C.ink, 0.4), 1);
      const word = TOKS[HMAX[j]][g.ko ? 1 : 0]; text(word, M ? x : x + 6, M ? y + 36 : y + 20, 14, alpha(C.ink, att), { al: M ? 'center' : 'left', w: 600 }); if (!M) text(max(...w).toFixed(2), x + 6, y + 2, 13, alpha(C.muted, att)); else text(max(...w).toFixed(2), x, y + 54, 12.5, alpha(C.muted, att), { al: 'center' });
      const k = split(j); if (k > 0 && k < 1) for (let i = 0; i < 3; i++) { const a = slot(P(i), j); pair(lerp(a[0], M ? x + (i - 1) * 12 : x - rim, k), lerp(a[1], M ? y - rimY : y + (i - 1) * 14, k), j, 1); }
      const q = cat(j), b = slot(J, j); if (q > 0) pair(lerp(x + rim, b[0], q), lerp(y + rimY, b[1], q), j, 1); else for (let z = 0; z < 2; z++) box(M ? b[0] - c + z * c : b[0] - 6, M ? b[1] - 6 : b[1] - c + z * c, M ? c : 12, M ? 12 : c, null, alpha(hue[j], 0.4), 0.8);
    }
    if (M) box(152, 155, 96, 19, C.bg); text(tr('query: went', 'query: 갔다'), M ? 200 : 386, M ? 164 : 10, 13.5, C.muted, { ...mid }); text('Concat', M ? J[0] + 48 : J[0], M ? J[1] + 5 : J[1] - 50, 14, C.ink, { al: M ? 'left' : 'center', w: 600 });
    arrow(...(M ? [200, J[1] + 9, 200, F[1] - 15] : [J[0] + 9, J[1], F[0] - 29, J[1]]), soft, 1.4); arrow(...(M ? [200, F[1] + 15, 200, O[1] - 9] : [F[0] + 29, F[1], O[0] - 9, O[1]]), soft, 1.4); node(...F, 56, 28, 'Linear', C.faint, t > 10.1 && t < 11.2 ? 1 : 0, 13.5); strip(...O, end, C.rust); text(tr('output', '출력'), O[0], M ? O[1] + 26 : O[1] + 56, 13.5, C.muted, { al: 'center' });
  },
};

/* ---------- from “milk” to “lait”, without and with attention ---------- */
const E3 = [0.4, 1.1, 3.2], A3 = softmax(E3), CHAIN = [['milk', 288], ['drink', 3335], ['I', 72], ['<sos>', 0], ['Je', 51], ['bois', 2132], ['du', 21], ['lait', 431]], SAID = ['Je', 'bois', 'du', 'lait', '<eos>'];
export const attentionPath = {
  size: [[720, 440], [400, 450]],
  dur: 15, still: 12.4,
  steps: [
    [0, 'Without attention, what the encoder read about “milk” has to survive six steps before the decoder says “lait”.', 'Attention이 없으면 “milk”에서 읽은 정보가 여섯 step을 거쳐야 디코더의 “lait”에 닿습니다.'],
    [6.4, 'With attention, a small model compares the decoder state h(2) with each encoder output. Softmax turns the scores e into weights α.', 'Attention이 있으면 작은 모델이 디코더의 state h(2)를 인코더의 각 출력과 비교합니다. Softmax가 점수 e를 가중치 α로 바꿉니다.'],
    [10.4, '“milk” gets the largest weight, so its vector reaches this decoder step directly.', '“milk”의 가중치가 가장 커서, 그 벡터가 이 디코더 step에 바로 전달됩니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, bw = M ? 36 : 54, X = (i) => (M ? 26 + i * 49.7 : 45 + i * 90), y = 88, fs = M ? 12.5 : 14, hop = clamp((t - 0.9) / 0.8, 0, 6), soft = alpha(C.ink, 0.4);
    text(tr('Without attention', 'Attention 없이'), 10, 22, 15, C.ink, { w: 600 }); text(tr(`${floor(hop + 1e-6)} steps`, `${floor(hop + 1e-6)} step`), W - 10, 22, 15, C.rust, { al: 'right', w: 600 });
    for (let i = 0; i < 8; i++) { if (i) arrow(X(i - 1) + bw / 2, y, X(i) - bw / 2, y, hop >= i ? C.ochre : soft, hop >= i ? 3 : 1.4); arrow(X(i), y + 38, X(i), y + 17, soft, 1.3); if (i > 2) arrow(X(i), y - 17, X(i), y - 33, i === 6 && hop >= 6 ? C.ochre : soft, i === 6 && hop >= 6 ? 3 : 1.3); }
    CHAIN.forEach(([w, id], i) => { const enc = i < 3; node(X(i), y, bw, 32, '', enc ? C.teal : C.rust, hop >= i && i < 7 ? 0.7 : 0); text(w, X(i), y + 52, fs, C.ink, { al: 'center', w: i ? 400 : 700 }); text(`${id}`, X(i), y + 70, 12.5, C.faint, { al: 'center' }); if (!enc) text(SAID[i - 3], X(i), y - 39, fs, i === 6 ? C.ink : C.muted, { al: 'center', w: i === 6 ? 700 : 400 }); });
    if (hop > 0 && hop < 6) disc(lerp(X(floor(hop)), X(floor(hop) + 1), hop % 1), y, 5.5, C.ochre);
    line(0, 176, W, 176, C.line, 1); text(tr('With attention', 'Attention 사용'), 10, 200, 15, C.ink, { w: 600 });
    // encoder and decoder
    const e = (i) => (M ? 34 + i * 74 : 62 + i * 118), k = S(t, 9.2, 10), go = clamp((t - 10.4) / 1.8), ey = 378, dy = 250, sy = 306, sx = e(1);
    for (let i = 0; i < 3; i++) {
      const a = lerp(0.12, A3[i], k); line(e(i), ey - 17, sx, sy + 11, alpha(i === 2 ? C.ochre : C.ink, 0.25 + 0.7 * a), 1 + 7 * a); if (i) { arrow(e(i - 1) + bw / 2, ey - 5, e(i) - bw / 2, ey - 5, soft, 1.3); arrow(e(i) - bw / 2, ey + 6, e(i - 1) + bw / 2, ey + 6, soft, 1.3); arrow(e(i - 1) + bw / 2, dy, e(i) - bw / 2, dy, soft, 1.4); }
      node(e(i), ey, bw, 32, '', C.teal, i === 2 ? 0.6 * k : 0); arrow(e(i), ey + 36, e(i), ey + 17, soft, 1.3); text(['I', 'drink', 'milk'][i], e(i), ey + 51, fs, C.ink, { al: 'center', w: i === 2 ? 700 : 400 }); node(e(i), dy, bw, 32, '', C.rust, i === 1 ? 0.7 * S(t, 11.4, 12) : 0); const said = i === 1 && t > 12; text(['du', 'lait', '<eos>'][i], e(i), dy - 23, fs, said ? C.ink : i === 1 ? C.muted : C.faint, { al: 'center', w: said ? 700 : 400 });
    }
    arrow(sx, sy - 11, sx, dy + 17, t > 11.3 ? C.ochre : soft, t > 11.3 ? 3 : 1.4); box(sx - 11, sy - 11, 22, 22, C.sheet, C.ink, 1.4, 11); line(sx - 6, sy, sx + 6, sy, C.ink, 1.4); line(sx, sy - 6, sx, sy + 6, C.ink, 1.4); pulse([[e(2), ey - 17], [sx, sy], [sx, dy]], go, C.ochre, 6);
    // the alignment model
    const q = (i) => (M ? 262 + i * 52 : 470 + i * 92), al = M ? 314 : 562, aw = M ? 150 : 256, tx = M ? 220 : 392, f1 = (t - 6.6) / 1.2; wire([[e(0) + bw / 2 + 12, dy], [e(0) + bw / 2 + 12, dy + 22], [tx, dy + 22], [tx, 392], [q(0) - (M ? 20 : 26), 392]], alpha(C.rust, 0.6), 1.3, true, [4, 3]); pulse([[e(0) + bw / 2 + 12, dy + 22], [tx, dy + 22], [tx, 392], [q(0) - 20, 392]], f1, C.rust); box(e(0) + bw / 2 + 2, dy + 25, M ? 26 : 32, 17, C.bg); text('h(2)', e(0) + bw / 2 + (M ? 3 : 6), dy + 38, 13, C.rust, { it: 1 });
    for (let i = 0; i < 3; i++) { for (const [a, b] of [[388, 367], [333, 318], [297, 283], [249, 238]]) arrow(q(i), a, q(i), b, soft, 1.3); pulse([[q(i), 400], [q(i), 236]], (t - 7.4) / 2.2, C.teal); text(`y(${i})`, q(i), 406, 15, C.teal, { al: 'center', it: 1 }); box(q(i) - 19, 300, 38, 18, C.bg); text(t > 8.4 ? E3[i].toFixed(1) : '?', q(i), 313, 14, t > 8.4 ? C.ink : C.faint, { al: 'center' }); text(t > 9.3 ? A3[i].toFixed(2) : '?', q(i), 231, 14, t > 9.3 ? (i === 2 ? C.ochre : C.ink) : C.faint, { al: 'center', w: 700 }); }
    node(al, 350, aw, 32, 'Dense', C.plum, t > 7.8 && t < 8.5 ? 1 : 0); node(al, 266, aw, 32, 'Softmax', C.moss, t > 8.8 && t < 9.4 ? 1 : 0); if (!M) { text('e(3, i)', 447, 313, 14, C.muted, { al: 'right', it: 1 }); text('α(3, i)', 447, 231, 14, C.muted, { al: 'right', it: 1 }); } text('alignment model', al, 434, 13, C.muted, { al: 'center' });
  },
};

/* ---------- working memory: a blackboard that is written, wiped and written again ---------- */
const CHALK = ['a² + b² = c²', 'F = m a', 'y = σ(w·x + b)', 'E = m c²', 'eⁱˣ = cos x + i sin x', 'V = I R'];
export const workingMemory = {
  size: [[720, 270], [400, 260]],
  dur: 14, still: 4.6,
  steps: [
    [0, 'Working memory is like a blackboard: what is being learned now is written there for a while.', 'Working memory는 칠판과 비슷합니다. 지금 배우는 내용을 잠시 적어 둡니다.'],
    [5, 'There is little room. To write something new, something old has to be wiped off.', '자리는 많지 않습니다. 새 내용을 적으려면 이전 내용을 지워야 합니다.'],
  ],
  draw(t) {
    const { C, W, M, ctx } = g, x = M ? 14 : 110, w = W - 2 * x, y = 14, h = M ? 208 : 216, row = h / 3; box(x, y, w, h, alpha(C.moss, 0.2), C.ochre, 5, 5); box(x + w / 2 - 70, y + h + 3, 140, 9, C.ochre, null, 0, 2);
    const clip = (a, b, r, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(a, y + r * row, b - a, row); ctx.clip(); fn(); ctx.restore(); }, L = x + 22, R = x + w - 22, write = (s, r, col = C.ink) => text(CHALK[s], L + 6, y + (r + 0.5) * row + 10, M ? 26 : 32, col, { it: 1 });
    for (let r = 0; r < 3; r++) {
      const ends = (s) => min(R, L + 24 + CHALK[s].length * (M ? 13 : 16)), a = lerp(L, ends(r), clamp((t - 0.3 - r * 1.4) / 1.3)), wipe = clamp((t - 5.2 - r * 2.7) / 0.9), a2 = lerp(L, ends(r + 3), clamp((t - 6.2 - r * 2.7) / 1.4)), e = lerp(L, R, wipe);
      clip(wipe ? e : L, max(a, wipe ? e : L), r, () => write(r, r)); if (wipe) clip(L, e, r, () => { for (let q = 0; q < 5; q++) line(L + 8, y + (r + 0.22 + q * 0.13) * row, R - 20 - q * 22, y + (r + 0.24 + q * 0.13) * row, alpha(C.ink, 0.05), 7); }); if (wipe === 1) clip(L, a2, r, () => write(r + 3, r, C.rust));
      if (wipe > 0 && wipe < 1) box(e - 13, y + (r + 0.16) * row, 26, row * 0.68, C.sheet, C.ink, 1.5, 3); for (const [p, on] of [[a, a > L && a < ends(r)], [a2, a2 > L && a2 < ends(r + 3) && wipe === 1]]) if (on) line(p, y + (r + 0.5) * row + 4, p + 9, y + (r + 0.5) * row - 10, C.ink, 4);
    }
  },
};

/* ---------- memory cells: the controller writes and reads all cells at once, by weight ---------- */
const NOTES = [['8:30', 'reading club', '독서모임'], ['9:00', 'meeting', '회의'], ['Fri', 'dentist', '치과'], ['Sun', 'laundry', '빨래']];
export const memoryCells = {
  size: [[720, 350], [400, 380]],
  dur: 15, still: 11.4,
  steps: [
    [0, 'Each memory cell has a weight between 0 and 1. Now the reading club at 8:30 is the active one.', 'Memory cell마다 0과 1 사이의 가중치가 있습니다. 지금은 8:30 독서모임이 활성화되어 있습니다.'],
    [2.2, 'A new input arrives. The controller, a neural network, writes it to memory.', '새 입력이 들어옵니다. 신경망인 controller가 이 내용을 memory에 씁니다.'],
    [5, 'The softmax weights shift: one cell goes up, so the others must go down.', 'Softmax 가중치가 옮겨 갑니다. 한 cell이 올라가면 나머지는 내려갑니다.'],
    [8, 'To answer, the controller reads every cell at once. The result is the weighted sum, mostly the 9:00 meeting.', '답할 때 controller는 모든 cell을 한꺼번에 읽습니다. 결과는 가중합이고, 거의 9:00 회의입니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, n = 4, gap = M ? 6 : 14, x0 = M ? 6 : 24, cw = (W - 2 * x0 - 3 * gap) / 4, X = (i) => x0 + i * (cw + gap) + cw / 2, y = 32, ch = 58, shift = S(t, 5.2, 7), w = softmax([lerp(4, 0, shift), lerp(-1, 4, shift), 0.2, 0]), cx = W / 2, cy = M ? 300 : 286, hy = M ? 200 : 206, hx = [M ? 100 : 210, M ? 300 : 510], base = y + ch + 34;
    text('Memory cells', x0, 20, 14, C.muted); const wr = S(t, 3.4, 4.4), rd = (t - 9) / 1.3, put = softmax([0, 4, 0.2, 0]), day = ko => (g.ko ? { Fri: '금요일', Sun: '일요일' }[ko] || ko : ko);
    for (let i = 0; i < n; i++) {
      const wire1 = [[hx[0], hy - 15], [X(i) - 9, base + 9]], wire2 = [[X(i) + 9, base + 9], [hx[1], hy - 15]]; line(...wire1[0], ...wire1[1], alpha(C.rust, 0.15 + (t > 3 && t < 5 ? 0.8 * put[i] : 0)), 1 + (t > 3 && t < 5 ? 5 * put[i] : 0)); line(...wire2[0], ...wire2[1], alpha(C.teal, 0.15 + (t > 8.6 ? 0.8 * w[i] : 0)), 1 + (t > 8.6 ? 5 * w[i] : 0));
      if (t > 3 && t < 5) pulse(wire1, (t - 3.3) / 1, C.rust, 1.5 + 5 * put[i]); if (rd > 0 && rd < 1) pulse(wire2, rd, C.teal, 1.5 + 5 * w[i]);
      const [a, en, ko] = NOTES[i], k = i === 1 ? wr : 1; box(X(i) - cw / 2, y, cw, ch, alpha(C.ochre, 0.05 + 0.4 * w[i]), w[i] > 0.5 ? C.ink : C.line, w[i] > 0.5 ? 2 : 1, 4); text(day(a), X(i), y + 24, 15, alpha(C.ink, k), { al: 'center', w: 600 }); text(tr(en, ko), X(i), y + 44, M ? 13 : 14, alpha(C.muted, k), { al: 'center' });
      const bw = cw - 44, bx = X(i) - cw / 2 + 2; box(bx, y + ch + 11, bw, 9, C.soft, null, 0, 2); box(bx, y + ch + 11, bw * w[i], 9, C.ochre, null, 0, 2); text(w[i].toFixed(2), X(i) + cw / 2 - 1, y + ch + 21, 13, C.ink, { al: 'right', w: w[i] > 0.5 ? 700 : 400 });
    }
    // heads, controller, and the world outside
    const down = [[[cx - 40, cy - 22], [hx[0], hy + 15]], [[hx[1], hy + 15], [cx + 40, cy - 22]]]; arrow(...down[0].flat(), C.rust, 1.6); arrow(...down[1].flat(), C.teal, 1.6); pulse(down[0], (t - 2.8) / 0.6, C.rust, 5); pulse(down[1], (t - 10.3) / 0.6, C.teal, 6);
    node(hx[0], hy, 108, 30, 'Write head', C.rust, t > 3 && t < 4.6 ? 1 : 0); node(hx[1], hy, 108, 30, 'Read head', C.teal, t > 8.8 && t < 10.4 ? 1 : 0); node(cx, cy, 124, 44, 'Controller', C.plum, (t > 2.5 && t < 3.4) || (t > 8.3 && t < 8.9) || (t > 10.8 && t < 11.3) ? 1 : 0);
    const io = M ? [[70, 362], [330, 362]] : [[96, 286], [624, 286]], inn = M ? [[70, 346], [70, cy], [cx - 62, cy]] : [[190, cy], [cx - 62, cy]], outp = M ? [[cx + 62, cy], [330, cy], [330, 346]] : [[cx + 62, cy], [530, cy]]; wire(inn, alpha(C.ink, 0.45)); wire(outp, alpha(C.ink, 0.45)); pulse(inn, (t - 2) / 0.7, C.rust, 5); pulse(inn, (t - 7.7) / 0.7, C.teal, 5); pulse(outp, (t - 11.1) / 0.6, C.teal, 6);
    const ask = t > 7.6, says = t > 11.5; if (!M) { text('External input', io[0][0], 262, 13, C.muted, { al: 'center' }); text('External output', io[1][0], 262, 13, C.muted, { al: 'center' }); }
    text(t < 1.6 ? (M ? tr('input', '입력') : '') : ask ? tr('What is at 9?', '9시 일정은?') : tr('9:00 meeting', '9:00 회의'), io[0][0], io[0][1] + 5, 14.5, t < 1.6 ? C.faint : C.ink, { al: 'center', w: 600 }); text(says ? tr('9:00 meeting', '9:00 회의') : M ? tr('output', '출력') : '', io[1][0], io[1][1] + 5, 14.5, says ? C.ink : C.faint, { al: 'center', w: 600 });
  },
};

/* ---------- two networks for the alignment vector ---------- */
const HS = [...Array(5)].map((_, j) => [0, 1].map((q) => hash(j * 3 + q + 2) * 2 - 1)), TS = [0.7, -0.4], score = (h) => 2.6 * Math.tanh(1.2 * h[0] + 0.5 * TS[0]) + 1.8 * Math.tanh(1.4 * h[1] - TS[1]);
export const alignmentNets = {
  size: [[720, 340], [400, 340]],
  dur: 16, still: 13.8,
  steps: [
    [0, 'Left: one fully connected network takes all source states at once. Each state has its own weights.', '왼쪽: fully-connected network 하나가 모든 source state를 한꺼번에 받습니다. State마다 가중치가 따로 있습니다.'],
    [4.4, 'Right: one small network with shared weights scores the source states one by one, each together with the target state.', '오른쪽: 가중치를 공유하는 작은 network가 source state를 하나씩, target state와 함께 받아 점수를 계산합니다.'],
    [10.4, 'With a longer sentence the left network has no input for h₅. The right one simply runs once more.', '문장이 길어지면 왼쪽 network에는 h₅를 넣을 자리가 없습니다. 오른쪽은 한 번 더 계산하면 됩니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, half = W / 2, cw = M ? 9 : 14, add = S(t, 10.4, 11), n = t > 10.4 ? 5 : 4, yI = 282, yH = 196, yS = 124, base = 92, fs = M ? 12.5 : 14; line(half, 8, half, 330, C.line, 1);
    const src = (x, j, k, col = C.teal) => { vec(x - cw, yI - 8, j < 0 ? unit(TS) : unit(HS[j]), col, k, cw, 14); j < 0 ? text('s', x, yI + 28, 18, alpha(C.rust, k), { al: 'center', it: 1 }) : sym('h', `${j + 1}`, x, yI + 28, 17, alpha(C.ink, k)); };
    const bars = (x, w, k, col) => { w.forEach((v, j) => { const h = 42 * v * k; box(x(j) - (M ? 7 : 11), base - h, M ? 14 : 22, h, col, null, 0, 1); }); };
    text(tr('One network', 'Network 하나'), half / 2, 22, M ? 13.5 : 15, C.ink, { al: 'center', w: 600 }); text(tr('Shared weights', '가중치 공유'), half * 1.5, 22, M ? 13.5 : 15, C.ink, { al: 'center', w: 600 });
    // left: every input is wired to every unit
    const LX = (j) => (M ? 20 + j * 32 : 34 + j * 54), f = clamp((t - 0.8) / 1.2), f2 = clamp((t - 2.2) / 0.9), hid = (q) => (M ? 26 + q * 27 : 44 + q * 46), slots = [0, 1, 2, 3, 5];
    slots.forEach((j, i) => { for (let q = 0; q < 6; q++) { const col = i === 4 ? C.rust : C.teal; line(LX(j), yI - 12, hid(q), yH + 7, alpha(col, 0.28), 0.9); if (f > 0 && f < 1) disc(lerp(LX(j), hid(q), f), lerp(yI - 12, yH + 7, f), 2, col); } }); for (let q = 0; q < 6; q++) { for (let j = 0; j < 4; j++) line(hid(q), yH - 7, LX(j), yS + 14, alpha(C.ink, 0.13), 0.9); disc(hid(q), yH, M ? 6 : 8, C.sheet); disc(hid(q), yH, M ? 6 : 8, alpha(C.plum, f >= 1 ? 0.25 + 0.6 * hash(q + 3) : 0.15)); }
    node(half / 2, yS, half - (M ? 16 : 40), 28, M ? 'FC softmax' : 'Fully connected softmax', C.moss, f2 > 0 && f2 < 1 ? 1 : 0, fs); bars(LX, softmax(HS.slice(0, 4).map(score)), S(t, 3, 3.8), C.moss); line(LX(0) - 14, base, LX(3) + 14, base, C.line, 1); slots.forEach((j, i) => src(LX(j), i === 4 ? -1 : j, 1, i === 4 ? C.rust : C.teal));
    if (t > 10.4) { src(LX(4), 4, add); const x = LX(4), k = S(t, 11, 11.4); line(x - 7, yI - 37, x + 7, yI - 23, alpha(C.rust, k), 2.5); line(x + 7, yI - 37, x - 7, yI - 23, alpha(C.rust, k), 2.5); }
    // right: the same small network at every state
    const RX = (j) => half + (M ? 22 + j * 39 : 40 + j * 69), run = (j) => (j < 4 ? (t - 4.8 - j * 1.1) / 1.1 : (t - 11.4) / 1.1), done = [0, 1, 2, 3, 4].map((j) => run(j) >= 1), s = HS.slice(0, n).map((h, j) => (done[j] ? score(h) : -1e9)), w = done[0] ? softmax(s) : [0, 0, 0, 0, 0], d = M ? 9 : 15;
    for (let j = 0; j < n; j++) {
      const x = RX(j), k = j === 4 ? add : 1, q = run(j), hot = q > 0 && q < 1, on = hot ? 1 : done[j] ? 0.35 : 0; if (hot) box(x - (M ? 18 : 31), yH - 24, M ? 36 : 62, yI - yH + 60, alpha(C.ochre, 0.14), C.ochre, 1.5, 8);
      for (const [a, col] of [[-d, C.teal], [d, C.rust]]) for (const b of [-1, 0, 1]) { line(x + a, yI - 12, x + b * d, yH + 6, alpha(col, k * (0.3 + 0.4 * on)), 1); if (hot && q < 0.5) disc(lerp(x + a, x + b * d, q * 2), lerp(yI - 12, yH + 6, q * 2), 2, col); }
      for (const b of [-1, 0, 1]) disc(x + b * d, yH, M ? 4 : 5.5, alpha(C.ochre, k * (0.4 + 0.6 * on))); line(x, yH - 8, x, yS + 14, alpha(C.ink, 0.35 * k), 1.2); pulse([[x, yH - 8], [x, yS]], q * 2 - 1, C.ochre, 4);
      vec(x - d - cw / 2, yI - 8, unit(HS[j]), C.teal, k, cw / 2, 14); vec(x + d - cw / 2, yI - 8, unit(TS), C.rust, k, cw / 2, 14); sym('h', `${j + 1}`, x - d, yI + 28, M ? 14 : 17, alpha(C.ink, k)); text('s', x + d + 1, yI + 27, M ? 15 : 18, alpha(C.rust, k), { al: 'center', it: 1 });
    }
    node(half * 1.5, yS, half - (M ? 16 : 40), 28, 'Softmax', C.moss, 0, fs); bars(RX, w, 1, C.moss); line(RX(0) - 14, base, RX(4) + 14, base, C.line, 1); for (const x of [half / 2, half * 1.5]) text('alignment vector', x, 40, M ? 12 : 13, C.muted, { al: 'center' });
  },
};

/* ---------- BERT: two sentences in, one label out of [CLS] ---------- */
const PAIR = [['[CLS]', 'my', 'dog', 'is', 'cute', '[SEP]', 'he', 'likes', 'fish', '[SEP]'], ['[CLS]', 'my', 'dog', 'is', 'cute', '[SEP]', 'the', 'sky', 'fell', '[SEP]']];
export const bertInput = {
  size: [[720, 362], [400, 362]],
  dur: 15, still: 5.6,
  steps: [
    [0, 'Two sentences go in together, with [CLS] at the start and [SEP] after each sentence.', '문장 두 개를 함께 넣습니다. 맨 앞에 [CLS], 문장 뒤마다 [SEP]이 붙습니다.'],
    [1.8, 'In every layer each token, [CLS] included, collects information from all the others.', '층마다 [CLS]를 포함한 모든 token이 다른 모든 token의 정보를 모읍니다.'],
    [4.4, 'The output C at [CLS] is used for the label: does sentence 2 follow sentence 1?', '[CLS] 위치의 출력 C로 label을 예측합니다. 문장 2가 문장 1 다음에 오는 문장인가요?'],
    [7.6, 'For a pair that does not belong together the label should be NotNext.', '이어지지 않는 두 문장이라면 label은 NotNext여야 합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, second = t > 7.5, q = second ? t - 7.5 : t, n = 10, X = (i) => (M ? 21 + i * 39.8 : 44 + i * 70), T = 128, L = 194, E = 260, ty = 304, words = PAIR[second ? 1 : 0], r = M ? 13 : 16, bh = 30, bw = M ? 36 : 56, a = (q - 1.8) / 1.1, b = (q - 3.1) / 1.1, col = (i) => (i === 0 ? C.rust : i < 6 ? C.teal : C.ochre);
    box(2, T - 32, W - 4, E - T + 60, alpha(C.soft, 0.6), C.line, 1.2, 8); text('BERT', W - 14, T - 40, 16, C.ink, { al: 'right', w: 700 });
    for (const [y1, y2, f] of [[E - 15, L + 9, a], [L - 9, T + 15, b]]) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = j === 0 ? 0.55 : 0.12; line(X(i), y1, X(j), y2, alpha(j === 0 ? C.rust : C.ink, f > 0 ? k : 0.07), j === 0 && f > 0 ? 1.3 : 0.8); if (f > 0 && f < 1 && (j === 0 || (i + j) % 3 === 0)) disc(lerp(X(i), X(j), f), lerp(y1, y2, f), j === 0 ? 3 : 1.8, col(i)); }
    for (let i = 0; i < n; i++) {
      const k = S(q, 0.2 + i * 0.09, 0.7 + i * 0.09), e = S(q, 1.2, 1.7), up = q > 1 && q < 1.8 ? (q - 1) / 0.8 : 0; arrow(X(i), ty - 16, X(i), E + 16, alpha(C.ink, 0.35), 1.3); if (up) disc(X(i), lerp(ty - 14, E, up), 3.5, col(i)); disc(X(i), L, 8, C.bg); disc(X(i), L, 8, alpha(i ? C.ink : C.rust, a > 1 ? 0.55 : 0.18));
      const lab = (y, s, sub, on, c) => { box(X(i) - bw / 2, y - bh / 2, bw, bh, C.sheet, null, 0, 4); box(X(i) - bw / 2, y - bh / 2, bw, bh, alpha(c, 0.1 + 0.3 * on), alpha(c, 0.5 + 0.5 * on), 1, 4); sub ? sym(s, sub, X(i), y + 5, M ? 15 : 17) : text(s, X(i), y + 6, M ? 15 : 17, C.ink, { al: 'center', it: 1 }); };
      lab(E, 'E', M || ![0, 5, 9].includes(i) ? `${i}` : i ? 'SEP' : 'CLS', e, col(i)); lab(T, i ? 'T' : 'C', i ? (!M && (i === 5 || i === 9) ? 'SEP' : `${i}`) : '', b > 1 ? (i ? 0.3 : 1) : 0, i ? C.ink : C.rust); text(words[i], X(i), ty + 4, M ? 12.5 : 14.5, alpha(C.ink, k), { al: 'center', w: i && i !== 5 && i !== 9 ? 500 : 700 });
    }
    for (const [i, j, s] of [[1, 4, tr('Sentence 1', '문장 1')], [6, 8, tr('Sentence 2', '문장 2')]]) { const y = ty + 18; line(X(i) - 12, y, X(j) + 12, y, col(i), 2.5); text(s, (X(i) + X(j)) / 2, y + 22, 14, C.ink, { al: 'center' }); }
    // the classifier reads C only
    const p = clamp((q - 4.4) / 0.8), k = S(q, 5, 5.6), yes = lerp(0.5, second ? 0.06 : 0.94, k); wire([[X(0), T - 15], [X(0), 47], [M ? 74 : 104, 47]], C.rust, 2); pulse([[X(0), T - 15], [X(0), 47], [104, 47]], p, C.rust, 5); [['IsNext', yes], ['NotNext', 1 - yes]].forEach(([s, v], i) => { const x = M ? 82 : 114, y = 36 + i * 22, on = k > 0.5 && v > 0.5; text(s, x, y, 14, on ? C.ink : C.muted, { w: on ? 700 : 400 }); box(x + 66, y - 11, 130, 12, C.soft, null, 0, 2); box(x + 66, y - 11, 130 * v * (q > 4.9 ? 1 : 0), 12, on ? C.rust : alpha(C.rust, 0.4), null, 0, 2); });
  },
};

/* ---------- masked language model: fill the holes from what is left ---------- */
const mix = (hex, k) => { const at = (h, i) => parseInt(h.slice(i, i + 2), 16); return `rgb(${[1, 3, 5].map((i) => round(lerp(at(g.C.sheet, i), at(hex, i), k))).join()})`; }; // opaque, so that neighbouring cells leave no seams
const HOUSE = ['............', '..r.........', '.rrr....o...', 'rrrrr..ooo..', '.www..ooooo.', '.wdw...ooo..', '.www....t...', '.wdw....t...', '.wdw....t...', 'gggggggggggg', 'gggggggggggg', 'gggggggggggg']; // letters are colours
const SENT = ['the', 'cat', 'sat', 'on', 'the', 'mat'], HOLES = [2, 5];
export const maskedLm = {
  size: [[720, 390], [400, 388]],
  dur: 13, still: 5,
  steps: [
    [0, 'Some of the input is hidden. In a picture this would mean punching holes in it.', '입력의 일부를 가립니다. 이미지라면 구멍을 뚫어 놓는 것과 같습니다.'],
    [2.6, 'The encoder has to restore the hidden parts from everything that is still visible.', '인코더는 남아 있는 부분을 모두 보고 가려진 부분을 복원해야 합니다.'],
    [6.4, 'BERT does this with tokens. Both [MASK] tokens are predicted at the same time, without seeing each other’s answer.', 'BERT는 token으로 이 작업을 합니다. 두 [MASK]는 동시에 예측하며, 서로의 답을 보지 않습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, s = M ? 132 : 180, c = s / 12, py = 14, x1 = M ? 8 : 60, x2 = W - x1 - s, cx = W / 2, cy = py + s / 2, hue = { r: C.rust, w: mix(C.ochre, 0.45), d: C.ink, o: C.moss, t: C.plum, g: mix(C.moss, 0.55), '.': mix(C.teal, 0.25) }, hide = S(t, 0.5, 1.8), send = (t - 2.6) / 1.6, back = clamp((t - 4) / 1.8);
    const hole = (i, j) => (i + j) % 2 === 1, pic = (x, vis) => { for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) box(x + i * c, py + j * c, c + 0.5, c + 0.5, vis(i, j) ? hue[HOUSE[j][i]] : C.sheet); box(x, py, s, s, null, C.line, 1.2); };
    pic(x1, (i, j) => (hole(i, j) && hide * 24 > i + j ? 0 : 1)); pic(x2, (i, j) => (t < 4 ? 0 : !hole(i, j) ? (back * 1.2 > (i + 1) / 12 ? 1 : 0) : back * 24 > i + j + 6 || back === 1 ? 1 : 0)); const bw = M ? 92 : 150, w1 = [[x1 + s + 3, cy], [cx - bw / 2, cy]], w2 = [[cx + bw / 2, cy], [x2 - 3, cy]]; wire(w1, alpha(C.ink, 0.45)); wire(w2, alpha(C.ink, 0.45));
    if (send > 0 && send < 1) for (let q = 0; q < 14; q++) { const j = floor(hash(q) * 12), i = floor(hash(q + 40) * 6) * 2 + (j % 2), k = clamp(send * 1.5 - q * 0.035); if (k > 0 && k < 1) box(lerp(x1 + i * c, cx, k), lerp(py + j * c, cy - c / 2, k), c * 0.8, c * 0.8, hue[HOUSE[j][i]], C.bg, 0.6); } node(cx, cy, bw, 60, 'Transformer\nEncoder', C.teal, send > 0.3 && back < 1 ? 1 : 0);
    // the same with tokens
    const y1 = py + s + (M ? 62 : 48), y2 = y1 + (M ? 142 : 120), X = (i) => (M ? 34 + i * 66.4 : 90 + i * 108), k = clamp((t - 7) / 1.6), tw = M ? 58 : 84, dim = S(t, 5.8, 6.4), m = S(t, 1.8, 2.4); line(10, py + s + (M ? 26 : 16), W - 10, py + s + (M ? 26 : 16), C.line, 1);
    for (const h of HOLES) for (let i = 0; i < 6; i++) { const masked = HOLES.includes(i); line(X(i), y1 + 15, X(h), y2 - 16, alpha(masked ? C.faint : C.teal, 0.15 + 0.35 * dim * (masked ? 0.4 : 1)), 1.2); if (k > 0 && k < 1 && !masked) disc(lerp(X(i), X(h), k), lerp(y1 + 15, y2 - 16, k), 3.5, C.teal); }
    SENT.forEach((w, i) => { const masked = HOLES.includes(i), h = masked && m > 0.5; box(X(i) - tw / 2, y1 - 15, tw, 30, h ? C.sheet : alpha(C.teal, 0.16), h ? C.rust : C.teal, h ? 1.6 : 1, 4); text(h ? '[MASK]' : w, X(i), y1 + 1, M ? 13 : 15, h ? C.rust : C.ink, { ...mid, w: h ? 600 : 400 }); if (masked) { const on = S(t, 8.5, 9.1); box(X(i) - tw / 2, y2 - 15, tw, 30, alpha(C.rust, 0.06 + 0.24 * on), alpha(C.rust, 0.4 + 0.6 * on), 1, 4); text(on > 0.3 ? w : '?', X(i), y2 + 1, M ? 13 : 15, on > 0.3 ? C.ink : C.faint, { ...mid, w: 600 }); } });
  },
};

/* ---------- image patches and words as one sequence for the encoder ---------- */
const TEXT5 = ['Two', 'brown', 'and', 'white', 'dogs'], SAY = ['running', 'happily', 'on', 'a', 'dirt', 'road', '</s>'];
const dogs = (x, y, s) => { const { C } = g, day = parseInt(C.sheet.slice(1, 3), 16) > 128, white = day ? C.sheet : C.ink, black = day ? C.ink : C.bg, b = (a, c, w, h, col) => box(x + a * s, y + c * s, w * s, h * s, col); b(0, 0, 1, 0.5, alpha(C.teal, 0.3)); b(0, 0.5, 1, 0.5, alpha(C.moss, 0.55)); for (const [a, col] of [[0.1, C.ochre], [0.56, white]]) { b(a + 0.04, 0.52, 0.26, 0.2, col); b(a + 0.05, 0.7, 0.06, 0.16, col); b(a + 0.23, 0.7, 0.06, 0.16, col); b(a + 0.02, 0.28, 0.27, 0.26, col); b(a - 0.02, 0.26, 0.08, 0.17, C.plum); b(a + 0.25, 0.26, 0.08, 0.17, C.plum); b(a + 0.08, 0.37, 0.04, 0.05, black); b(a + 0.19, 0.37, 0.04, 0.05, black); b(a + 0.13, 0.44, 0.06, 0.04, black); } };
export const imageAndText = {
  size: [[720, 430], [400, 560]],
  dur: 16, still: 6.8,
  steps: [
    [0, 'The image is cut into T = HW / P² patches, here 9. Each patch becomes one vector.', '이미지를 T = HW / P²개의 patch로 자릅니다. 여기서는 9개입니다. Patch마다 벡터 하나가 됩니다.'],
    [4, 'The words become vectors of the same size. A positional embedding is added to each vector.', '단어도 같은 크기의 벡터가 됩니다. 각 벡터에 positional embedding을 더합니다.'],
    [6.6, 'To the encoder it is just one sequence of 14 vectors.', '인코더에게는 벡터 14개로 된 sequence 하나일 뿐입니다.'],
    [8.6, 'The decoder uses the encoder output and generates the rest of the caption word by word.', '디코더는 인코더의 출력을 보고 caption의 나머지를 한 단어씩 생성합니다.'],
  ],
  draw(t) {
    const { C, W, M, ctx } = g, sp = M ? 28 : 30.5, X = (i) => (M ? 14 : 18) + i * sp + (i > 8 ? (M ? 6 : 14) : 0), ew = M ? 392 : 446, eY = M ? 262 : 120, cY = eY + 92, s = 126, ix = M ? 34 : 76, iy = M ? 424 : 292, p = s / 3, tx = M ? 200 : 300, ty = iy + 74, fs = M ? 12 : 13;
    const cut = S(t, 0.4, 1.2), fly = (i) => S(t, 1.3 + i * 0.22, 2.4 + i * 0.22), wfly = (i) => S(t, 4 + i * 0.15, 4.9 + i * 0.15), pos = S(t, 5.4, 6.1), enc = (t - 6.4) / 1.4;
    // patches: drawn at their place in the image, or on their way to the sequence
    text(tr('image, 3 × 3 patches', '이미지, 3 × 3 patch'), ix + s / 2, iy + s + 10 > g.H - 4 ? iy - 12 : iy - 12, 13, C.muted, { al: 'center' }); box(ix - 4, iy - 4, s + 8, s + 8, alpha(C.soft, 0.5), null, 0, 3);
    for (let i = 0; i < 9; i++) { const c = i % 3, r = floor(i / 3), k = fly(i), sz = lerp(p, M ? 23 : 25, k), x = lerp(ix + c * p + (c - 1) * 3 * cut, X(i) - (M ? 11.5 : 12.5), k), y = lerp(iy + r * p + (r - 1) * 3 * cut, cY - 12, k); for (const ghost of [1, 0]) { const gx = ghost ? ix + c * p + (c - 1) * 3 * cut : x, gy = ghost ? iy + r * p + (r - 1) * 3 * cut : y, z = (ghost ? p : sz) / p; ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, p * z, p * z); ctx.clip(); if (ghost) ctx.globalAlpha = 0.45; dogs(gx - c * p * z, gy - r * p * z, s * z); ctx.restore(); if (!ghost) { box(gx, gy, p * z, p * z, null, C.teal, 1.2); if (k < 0.02) { disc(gx + p / 2, gy + p / 2, 10, alpha(C.sheet, 0.85)); text(`${i + 1}`, gx + p / 2, gy + p / 2 + 1, 13, C.ink, mid); } } } }
    TEXT5.forEach((w, i) => { const x = tx + (i % 3) * (M ? 64 : 62), y = ty + floor(i / 3) * 32, k = wfly(i); box(x, y - 14, M ? 56 : 54, 26, C.sheet, C.ochre, 1, 3); text(w, x + (M ? 28 : 27), y, 13.5, C.ink, mid); if (k > 0 && k < 1) disc(lerp(x + 27, X(9 + i), k), lerp(y, cY, k), 5, C.ochre); });
    text(tr('text', '텍스트'), tx, ty - 26, 13, C.muted);
    for (let i = 0; i < 14; i++) {
      const im = i < 9, col = im ? C.teal : C.ochre, on = im ? fly(i) : wfly(i - 9), y = cY, cw = M ? 25 : 27; if (!im) box(X(i) - cw / 2, y - 12, cw, 24, alpha(col, 0.1 + 0.4 * on), alpha(col, 0.3 + 0.7 * on), 1, 3); else if (on < 1) box(X(i) - cw / 2, y - 12, cw, 24, null, alpha(col, 0.35), 1, 3);
      sym('x', im ? `p${i + 1}` : `t${i - 8}`, X(i), y + 28, M ? 14 : 15, alpha(C.ink, 0.25 + 0.75 * on)); text('+', X(i), y - 18, 13, alpha(C.muted, 0.3 + 0.7 * pos), { al: 'center' }); const py = y - 42 - 8 * (1 - pos); box(X(i) - 10, py - 10, 20, 20, alpha(C.plum, 0.25 * pos), alpha(C.plum, pos), 1, 4); text(`${im ? i + 1 : i - 8}`, X(i), py + 1, fs, alpha(C.ink, pos), mid);
      arrow(X(i), y - 55, X(i), eY + 21, alpha(C.ink, 0.35), 1.2); if (enc > 0 && enc < 1) disc(X(i), lerp(y - 40, eY + 14, enc), 3.5, col);
    }
    const de = (i) => (t - 8.8 - i * 0.8) / 0.75; node(ew / 2 + 2, eY, ew, 42, 'Transformer Encoder', C.teal, enc > 0.7 && enc < 1.8 ? 1 : 0, 15);
    // decoder: one word per step
    const D = M ? [200, 112] : [596, eY], dw = M ? 392 : 240, link = M ? [[200, eY - 21], [200, D[1] + 21]] : [[ew + 2, eY], [D[0] - dw / 2, eY]]; wire(link, C.teal, 2); if (t > 7.8) for (let q = 0; q < 3; q++) pulse(link, (t * 0.9 + q / 3) % 1, C.teal, 3.5); node(...D, dw, 42, 'Transformer Decoder', C.rust, t > 8.8 && t < 14.4 ? 0.6 : 0, 15);
    const at = (i) => (M ? [29 + i * 57, 52] : [D[0] - 80 + (i % 3) * 80, 20 + floor(i / 3) * 22]); SAY.forEach((w, i) => { const k = S(de(i), 0.6, 1), [x, y] = at(i); text(w, x, y, M ? 13 : 14, alpha(C.rust, 0.18 + 0.82 * k), { al: 'center', w: 600 }); });
    const cur = clamp(floor((t - 8.8) / 0.8), 0, 6), inp = cur ? SAY[cur - 1] : '<s>'; text(inp, M ? 300 : D[0], M ? D[1] + 62 : eY + 62, 14.5, alpha(C.ink, t > 8.6 ? 1 : 0.35), { al: 'center', w: 600 }); arrow(M ? 300 : D[0], M ? D[1] + 46 : eY + 46, M ? 300 : D[0], (M ? D[1] : eY) + 22, C.rust, 1.6); text(tr('last word', '직전 단어'), M ? 300 : D[0], M ? D[1] + 80 : eY + 80, 12.5, C.muted, { al: 'center' });
  },
};
