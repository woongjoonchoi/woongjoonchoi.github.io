/** The two measured results in the post on efficient attention, with values read off the original figures. */
import { g, S, alpha, arrow, clamp, disc, floor, hypot, lerp, line, min, round, text, tr } from './kit.js';

/* ---------- countries and capitals (Mikolov et al. 2013, Figure 2) ---------- */
const PAIRS = [ // country, capital, and the position of each in the 2-D projection
  ['China', 'Beijing', -0.68, 1.87, 1.12, 1.72],
  ['Russia', 'Moscow', -0.88, 1.47, 1.35, 1.08],
  ['Japan', 'Tokyo', -0.89, 1.25, 1.55, 0.9],
  ['Turkey', 'Ankara', -0.84, 0.82, 1.1, 0.87],
  ['Poland', 'Warsaw', -1.08, 0.29, 1.14, -0.16],
  ['Germany', 'Berlin', -1.17, 0.01, 1.25, -0.37],
  ['France', 'Paris', -1.3, -0.08, 1.14, -0.4],
  ['Italy', 'Rome', -1.59, -0.48, 0.99, -0.8],
  ['Greece', 'Athens', -1.14, -0.84, 1.14, -0.78],
  ['Spain', 'Madrid', -1.6, -0.97, 1.06, -1.43],
  ['Portugal', 'Lisbon', -1.71, -1.4, 0.85, -1.58]
];
const BELOW = { France: 11, Paris: 13, Rome: 13, Germany: -5, Japan: 5, Berlin: 2, Ankara: 13 }; // labels moved off their neighbours
export const countryCapital = {
  size: [[720, 460], [400, 430]],
  dur: 14, still: 5.4,
  steps: [
    [0, 'Each country and its capital, as word vectors projected to two dimensions.', '나라와 수도의 단어 벡터를 2차원으로 투영한 그림입니다.'],
    [2, 'From country to capital, the arrows are similar in length and direction.', '나라에서 수도로 가는 화살표는 길이와 방향이 서로 비슷합니다.'],
    [6.6, 'Moved to a common start, the eleven arrows point in nearly the same direction, although the model was never told what a capital is.', '시작점을 한곳으로 모으면 화살표 11개가 거의 같은 방향을 가리킵니다. 모델에 수도가 무엇인지 알려 준 적은 없습니다.'],
  ],
  draw(t) {
    const { C, W, H, M, mouse } = g, l = M ? 24 : 40, r = M ? 8 : 16, top = 10, bot = 26, X = (v) => l + ((v + (M ? 2.35 : 2)) / (M ? 4.45 : 4)) * (W - l - r), Y = (v) => top + ((2 - v) / 4) * (H - top - bot), fs = M ? 11.5 : 14, k = S(t, 6.8, 8.8) * (1 - S(t, 12.8, 13.9));
    for (let v = -2; v <= 2; v++) { line(l, Y(v), W - r, Y(v), C.soft, 1); line(X(v), top, X(v), H - bot, C.soft, 1); text(`${v}`.replace('-', '−'), l - 7, Y(v), 11.5, C.muted, { al: 'right', bl: 'middle' }); text(`${v}`.replace('-', '−'), X(v), H - 8, 11.5, C.muted, { al: 'center' }); }
    const from = [-1.05, 0.25]; let hot = -1, best = 26;
    const pos = PAIRS.map(([, , a, b, c, d]) => { const dx = lerp(a, from[0], k) - a, dy = lerp(b, from[1], k) - b; return [X(a + dx), Y(b + dy), X(c + dx), Y(d + dy)]; });
    if (mouse) pos.forEach(([a, b, c, d], i) => { const f = clamp(((mouse[0] - a) * (c - a) + (mouse[1] - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)), q = hypot(mouse[0] - lerp(a, c, f), mouse[1] - lerp(b, d, f)); if (q < best) { best = q; hot = i; } });
    PAIRS.forEach(([country, capital], i) => {
      const [a, b, c, d] = pos[i], on = hot < 0 || hot === i ? 1 : 0.22, grow = S(t, 1.4 + i * 0.2, 2.2 + i * 0.2), names = (hot === i ? 1 : 1 - S(k, 0, 0.35)) * on;
      arrow(a, b, c, d, alpha(C.warm, (hot === i ? 1 : 0.75) * on), hot === i ? 2.5 : 1.75, grow);
      disc(a, b, 4, alpha(C.cool, on)); if (k < 1 || hot === i) disc(c, d, M ? 2.5 : 3, alpha(C.warm, on * (1 - 0.8 * k)));
      text(country, a - 8, b + (BELOW[country] || 0) * (1 - k), fs, alpha(C.ink, names), { al: 'right', bl: 'middle' }); text(capital, c + 8, d + (BELOW[capital] || 0) * (1 - k), fs, alpha(C.ink, names), { bl: 'middle' });
    });
  },
};

/* ---------- translation quality by sentence length (Bahdanau et al. 2015, Figure 2) ---------- */
const BLEU = [ // BLEU at sentence length 0, 1, 2, …
  ['RNNsearch-50', 'warm', false, [12.7, 15.9, 18.3, 18.7, 20.2, 20.8, 22.3, 23.4, 23.8, 24.3, 24.7, 24.8, 25.2, 25.7, 26.1, 26.3, 26.3, 26.5, 26.5, 26.6, 27, 27.1, 27.1, 27.4, 27.6, 27.6, 27.6, 27.7, 27.7, 27.8, 27.5, 27.3, 27, 27.1, 27, 26.5, 26.6, 26.8, 27, 26.6, 26.8, 26.8, 26.5, 27, 27.1, 26.7, 26.9, 26.3, 26.1, 25.9, 26.2, 26.3, 26.8, 27.5, 26.4, 26.4, 26.6, 27.2, 26.2, 26.4]],
  ['RNNsearch-30', 'warm', true, [17.3, 18.8, 20.4, 20.2, 21.6, 21.4, 23.1, 24.5, 24.8, 24.8, 25.2, 25.4, 25.6, 26.2, 26.6, 26.5, 26.7, 26.8, 26.6, 26.7, 27, 26.7, 26.5, 26.6, 26.3, 26, 25.5, 25.1, 24.6, 24, 23.4, 22.6, 22, 21.3, 20.2, 19.3, 18.7, 18.1, 17.3, 16.2, 15.5, 14.8, 14, 13.5, 13.1, 12.4, 11.5, 10.6, 10.2, 9.8, 9.6, 9.4, 9.4, 9.2, 8.5, 8.1, 7.9, 8.1, 7.8, 7.6]],
  ['RNNenc-50', 'cool', false, [15.7, 17.3, 17.4, 18, 18.5, 18.6, 19.7, 20.5, 20.7, 20.6, 21, 21.1, 21.3, 21.8, 22.4, 22.4, 22.4, 22.3, 22.2, 22.2, 22.5, 22.2, 21.9, 21.9, 21.4, 20.9, 20.5, 20.3, 19.9, 19.5, 19.1, 18.6, 18.2, 17.9, 17.4, 16.8, 16.3, 16, 15.2, 14.4, 13.9, 13.4, 12.8, 12.3, 11.6, 10.5, 10, 9.5, 9.1, 8.9, 8.8, 8.3, 8.2, 7.8, 7.3, 7.4, 7.2, 6.7, 6.5, 6.4]],
  ['RNNenc-30', 'cool', true, [13.8, 16.9, 17.3, 17.7, 18.8, 19.5, 20.5, 21.1, 21.4, 21.4, 21.3, 21.2, 21.3, 21.6, 21.8, 21.7, 21.6, 21.4, 21, 20.9, 20.6, 20.3, 20, 19.7, 19.1, 18.4, 17.6, 16.8, 16, 15.2, 14.3, 13.5, 12.7, 11.8, 10.7, 9.9, 9.1, 8.4, 7.6, 6.9, 6.5, 5.9, 5.6, 5.3, 5, 4.5, 4, 3.7, 3.6, 3.5, 3.3, 3, 2.7, 2.4, 2, 1.9, 1.8, 1.9, 1.9]],
];
export const bleuByLength = {
  size: [[720, 410], [400, 370]],
  dur: 15, still: 11,
  steps: [
    [0, 'RNNsearch uses attention, RNNenc squeezes the sentence into one fixed vector. 30 and 50 are the longest sentences seen in training.', 'RNNsearch는 attention을 쓰고, RNNenc는 문장을 고정된 벡터 하나에 담습니다. 30과 50은 학습에 쓴 문장의 최대 길이입니다.'],
    [5.2, 'As sentences get longer, both models with a fixed vector fall steadily.', '문장이 길어지면 고정된 벡터를 쓰는 두 모델은 점수가 계속 떨어집니다.'],
    [9.6, 'RNNsearch-50 stays near 26 up to the longest sentences. RNNsearch-30, trained on shorter sentences, falls as well.', 'RNNsearch-50은 가장 긴 문장에서도 26 안팎을 유지합니다. 더 짧은 문장으로만 학습한 RNNsearch-30은 함께 떨어집니다.'],
  ],
  draw(t) {
    const { C, W, H, M, mouse } = g, l = M ? 28 : 40, r = M ? 10 : 20, top = M ? 70 : 62, bot = 44, X = (v) => l + (v / 60) * (W - l - r), Y = (v) => top + (1 - v / 30) * (H - top - bot), len = clamp((t - 0.6) / 9) * 59;
    for (let v = 0; v <= 30; v += 10) { line(l, Y(v), W - r, Y(v), v ? C.soft : C.line, 1); text(`${v}`, l - 8, Y(v), 12, C.muted, { al: 'right', bl: 'middle' }); }
    for (let v = 0; v <= 60; v += 10) text(`${v}`, X(v), H - bot + 18, 12, C.muted, { al: 'center' });
    text(tr('sentence length (words)', '문장 길이 (단어)'), (l + W - r) / 2, H - 6, 13, C.muted, { al: 'center' }); text('BLEU', M ? 4 : 10, top - 14, 12.5, C.muted);
    const at = mouse && mouse[1] > top - 10 ? clamp(round(((mouse[0] - l) / (W - l - r)) * 60), 0, floor(len)) : floor(len + 1e-6);
    line(X(at), top, X(at), Y(0), C.faint, 1); text(`${at}`, clamp(X(at), l + 8, W - r - 8), top - 8, 13, C.ink, { al: 'center', w: 600 });
    const { ctx } = g; ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    BLEU.forEach(([name, hue, dash, v]) => {
      const end = min(len, v.length - 1); ctx.strokeStyle = C[hue]; ctx.lineWidth = 2; ctx.setLineDash(dash ? [6, 4] : []); ctx.beginPath();
      for (let i = 0; i <= end; i++) ctx.lineTo(X(i), Y(v[i])); const i = floor(end), f = end - i; if (f) ctx.lineTo(X(end), Y(lerp(v[i], v[i + 1], f))); ctx.stroke(); ctx.setLineDash([]);
    });
    // the legend is also the readout for the marked length
    BLEU.forEach(([name, hue, dash, v], i) => {
      const x = M ? 8 + (i % 2) * 196 : 40 + i * 168, y = M ? 16 + floor(i / 2) * 22 : 22; line(x, y - 4, x + 22, y - 4, C[hue], 2.5, dash ? [6, 4] : []);
      const w = text(name, x + 29, y, 13, C.muted); if (v[at] !== undefined) { text(v[at].toFixed(1), x + 35 + w, y, 13, C.ink, { w: 700 }); disc(X(at), Y(v[at]), 6, C.bg); disc(X(at), Y(v[at]), 4, C[hue]); }
    });
  },
};
