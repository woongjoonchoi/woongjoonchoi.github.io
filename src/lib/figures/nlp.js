/** Figures for the posts on tokenizers and on transfer learning. */
import { g, S, abs, alpha, arrow, box, clamp, cos, disc, floor, hash, hypot, lerp, line, max, min, PI, round, sin, text, tr } from './kit.js';

/* ---------- shared parts ---------- */
const mid = { al: 'center', bl: 'middle' };
/** A box with a centred label; `on` (0…1) lights it up; \n breaks the label. */
const node = (x, y, w, h, s, col, on = 0, fs = g.M ? 13 : 14.5) => {
  const { C } = g, rows = s.split('\n'); box(x - w / 2, y - h / 2, w, h, C.sheet, null, 0, 5); box(x - w / 2, y - h / 2, w, h, alpha(col, 0.1 + 0.32 * on), alpha(col, 0.5 + 0.5 * on), 1 + on, 5);
  rows.forEach((r, i) => text(r, x, y + 1 + (i - (rows.length - 1) / 2) * fs * 1.25, fs, C.ink, { ...mid, w: 500 }));
};
const along = (p, k) => {
  const L = p.slice(1).map((q, i) => hypot(q[0] - p[i][0], q[1] - p[i][1])); let r = clamp(k) * L.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.length; i++) { if (r <= L[i]) return [lerp(p[i][0], p[i + 1][0], r / (L[i] || 1)), lerp(p[i][1], p[i + 1][1], r / (L[i] || 1))]; r -= L[i]; } return p.at(-1);
};
const pulse = (p, k, col, r = 4.5) => { if (k > 0 && k < 1) disc(...along(p, k), r, col); };
/** A polyline that ends in an arrowhead. */
const wire = (p, col, w = 1.5, dash) => { for (let i = 1; i < p.length - 1; i++) line(...p[i - 1], ...p[i], col, w, dash); arrow(...p.at(-2), ...p.at(-1), col, w); };
const width = (s, size, w = 400) => { g.ctx.font = `${w} ${size}px 'Inter Variable', 'Pretendard Variable', Pretendard, system-ui, sans-serif`; return g.ctx.measureText(s).width; };
const num = (v) => round(v).toLocaleString('en-US');
/** The weights of a model as a grid; k moves them from one set of values to another. */
const weights = (cx, cy, w, h, a, b, k, col, cols = 7, rows = 4) => { const c = w / cols, r = h / rows; box(cx - w / 2 - 6, cy - h / 2 - 6, w + 12, h + 12, g.C.sheet, col, 1.6, 6); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const q = j * cols + i; box(cx - w / 2 + i * c + 0.8, cy - h / 2 + j * r + 0.8, c - 1.6, r - 1.6, alpha(col, 0.08 + 0.8 * lerp(hash(a + q * 3.7), hash(b + q * 3.7), k)), null, 0, 1.5); } };
const star = (x, y, r, fill, stroke) => { const { ctx } = g; ctx.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, a = (i * PI) / 5 - PI / 2; ctx.lineTo(x + q * cos(a), y + q * sin(a)); } ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); };
const stars = (cx, cy, n, of = 5, k = 1, r = 8) => { for (let i = 0; i < of; i++) star(cx + (i - (of - 1) / 2) * r * 2.2, cy, r, i < n ? alpha(g.C.ochre, 0.9 * k) : null, alpha(g.C.ochre, 0.35 + 0.6 * k)); };

/* ---------- tokenizers: the text is really split here, by the rule of each figure ---------- */
const bySpace = (s) => s.split(' '), byPunct = (s) => s.match(/[A-Za-z]+|’[a-z]+|[^\sA-Za-z]/g), byChar = (s) => [...s.toLowerCase().replace(/\s/g, '')];
const VOCAB = { 'Let’s': 250, 'He’s': 251, 'tokenization!': 345, do: 861, cool: 10000 }; // ids as in the course video; “He’s” had the id of “Let’s” there
const charId = (c) => (c === '’' ? 40 : c === '!' ? 37 : c.charCodeAt(0) - 96); // a…z are 1…26

function tokens(t, { s, split, lookup, same }) {
  const { C, W, M } = g, fs = M ? 15 : 19, ps = M ? 13.5 : 17, pieces = split(s), n = pieces.length, end = 3.6, head = clamp((t - 0.6) / (end - 0.6)), full = width(s, fs), x0 = (W - full) / 2, sy = 34, py = 98;
  const idOf = (p) => (p in VOCAB ? `${VOCAB[p]}` : 'UNKNOWN'), ws = pieces.map((p) => max(width(p, ps) + (M ? 16 : 34), lookup ? (idOf(p) === 'UNKNOWN' ? (M ? 72 : 92) : 46) : 30)), gap = M ? 5 : 10, total = ws.reduce((a, b) => a + b + gap, -gap);
  let px = (W - total) / 2, at = 0; const P = pieces.map((p, i) => { at = s.indexOf(p, at); const a = x0 + width(s.slice(0, at), fs), b = x0 + width(s.slice(0, (at += p.length)), fs), c = px + ws[i] / 2; px += ws[i] + gap; return { p, a, b, c, w: ws[i] }; });
  const hx = x0 + full * head; text(s, x0, sy, fs, C.ink);
  P.forEach((q, i) => { const cut = q.b; if (hx >= cut - 0.5 && i < n - 1) line(cut + (P[i + 1].a - cut) / 2, sy - fs, cut + (P[i + 1].a - cut) / 2, sy + 7, C.rust, 2); });
  if (head > 0 && head < 1) { box(x0, sy - fs, hx - x0, fs + 8, alpha(C.ochre, 0.18)); line(hx, sy - fs - 3, hx, sy + 9, C.ochre, 2); }
  const step = 1.25, now = lookup ? (t - end - 0.7) / step : -1;
  P.forEach((q, i) => {
    const t0 = 0.6 + ((q.b - x0) / full) * (end - 0.6), k = S(t, t0, t0 + 0.6); if (!k) return; const x = lerp((q.a + q.b) / 2, q.c, k), y = lerp(sy - 6, py, k), hot = lookup && floor(now) === i;
    box(x - q.w / 2, y - 17, q.w, 34, alpha(C.teal, (0.14 + (hot ? 0.3 : 0)) * k), alpha(C.teal, k), hot ? 2 : 1.2, 4); text(q.p, x, y + 1, ps, alpha(C.ink, k), { ...mid, w: 500 });
  });
  if (!lookup) { text(tr(`${n} tokens`, `token ${n}개`), W / 2, 148, 14, alpha(C.muted, S(t, end + 0.3, end + 0.8)), { al: 'center' }); return; }
  // the look-up table
  const rows = Object.entries(VOCAB).filter(([w]) => w in VOCAB && (same ? w !== 'Let’s' && w !== 'tokenization!' : w !== 'He’s')), cells = [...rows.map(([w, id]) => [w, `${id}`]), [tr('other', '그 외'), 'UNKNOWN']], cols = M ? 2 : cells.length, cw = (W - (M ? 12 : 24)) / cols, ty = 150, ch = 28, th = Math.ceil(cells.length / cols) * ch, iy = ty + th + 62;
  text('look-up table', M ? 6 : 12, ty - 8, 13, C.muted); const cellAt = (i) => [(M ? 6 : 12) + (i % cols) * cw + cw / 2, ty + floor(i / cols) * ch + ch / 2], find = (p) => { const i = rows.findIndex(([w]) => w === p); return i < 0 ? cells.length - 1 : i; };
  cells.forEach(([w, id], i) => { const [x, y] = cellAt(i), hot = now > 0 && now < n && now % 1 > 0.25 && find(pieces[floor(now)]) === i, miss = i === cells.length - 1; box(x - cw / 2, y - ch / 2, cw, ch, hot ? alpha(miss ? C.rust : C.ochre, 0.4) : C.sheet, C.line, 1); text(w, x - cw / 2 + 9, y + 1, 13, miss ? C.muted : C.ink, { bl: 'middle' }); text(id, x + cw / 2 - 9, y + 1, 13, miss ? C.rust : C.ink, { al: 'right', bl: 'middle', w: 600 }); });
  P.forEach((q, i) => {
    const k = now - i, id = idOf(q.p), miss = id === 'UNKNOWN', col = miss ? C.rust : C.ochre, c = cellAt(find(q.p)); if (k > 0 && k < 1) pulse([[q.c, py + 17], c, [q.c, iy - 14]], k * 1.1, col, 5); line(q.c, py + 17, q.c, ty - 1, alpha(C.ink, 0.12), 1); line(q.c, ty + th + 1, q.c, iy - 15, alpha(C.ink, 0.12), 1);
    const on = S(k, 0.85, 1.05), w = miss ? (M ? 70 : 88) : M ? 44 : 60; box(q.c - w / 2, iy - 14, w, 28, alpha(col, 0.28 * on), alpha(col, 0.3 + 0.7 * on), 1.2, 4); if (on) text(id, q.c, iy + 1, miss ? (M ? 12 : 13.5) : ps - 1, alpha(C.ink, on), { ...mid, w: 600 });
  });
  if (same) { const k = S(now, n + 0.3, n + 1), u = P.filter((q) => idOf(q.p) === 'UNKNOWN'), my = iy + 48, mx = (u[0].c + u[1].c) / 2; for (const q of u) line(q.c, iy + 15, mx, my - 13, alpha(C.rust, k), 1.6); text(tr('same representation', '같은 표현'), mx, my + 3, 14.5, alpha(C.rust, k), { al: 'center', w: 600 }); }
}
const tokenFigure = (spec, size, dur, still, steps) => ({ size, dur, still, steps, draw(t) { tokens(t, spec); } });
export const splitSpaces = tokenFigure({ s: 'Let’s do tokenization!', split: bySpace }, [[720, 162], [400, 162]], 7, 5.5, [
  [0, 'The text is cut at every space.', '공백이 나올 때마다 텍스트를 자릅니다.'],
  [3.8, 'Punctuation stays attached to the words: “Let’s” and “tokenization!”.', '문장 부호는 단어에 붙어 있습니다. “Let’s”와 “tokenization!”입니다.'],
]);
export const splitPunctuation = tokenFigure({ s: 'Let’s do tokenization!', split: byPunct }, [[720, 162], [400, 162]], 7, 5.5, [
  [0, 'Now the text is also cut at punctuation.', '이번에는 문장 부호에서도 자릅니다.'],
  [3.8, '“tokenization” no longer needs a separate entry for each punctuation mark after it.', '“tokenization” 뒤에 어떤 문장 부호가 오든 단어를 따로 등록할 필요가 없습니다.'],
]);
export const wordIds = tokenFigure({ s: 'Let’s do tokenization!', split: bySpace, lookup: true }, [[720, 262], [400, 316]], 11, 8.4, [
  [0, 'The tokenizer splits the text into words.', 'Tokenizer가 텍스트를 단어로 나눕니다.'],
  [4.2, 'Each word is looked up in a table, and its number is the input id.', '단어마다 표를 찾아보고, 거기 적힌 번호가 input id가 됩니다.'],
]);
export const unknownWord = tokenFigure({ s: 'Let’s do cool malapropisms', split: bySpace, lookup: true }, [[720, 262], [400, 316]], 12, 9.6, [
  [0, 'The same steps, with a vocabulary limited to 10,000 words.', '같은 과정이지만 단어장은 10,000개로 제한되어 있습니다.'],
  [4.2, 'The first three words are found in the table.', '앞의 세 단어는 표에 있습니다.'],
  [8, '“malapropisms” is not. It becomes UNKNOWN, and the word itself is lost.', '“malapropisms”는 표에 없습니다. UNKNOWN이 되고, 어떤 단어였는지는 사라집니다.'],
]);
export const sameUnknown = tokenFigure({ s: 'He’s gonna do cool malapropisms', split: bySpace, lookup: true, same: true }, [[720, 312], [400, 340]], 14, 12.4, [
  [0, 'This sentence has two words that are not in the vocabulary.', '이 문장에는 단어장에 없는 단어가 두 개 있습니다.'],
  [4.2, '“gonna” and “malapropisms” both become UNKNOWN.', '“gonna”와 “malapropisms”는 둘 다 UNKNOWN이 됩니다.'],
  [11, 'To the model they are now the same token, although they mean different things.', '뜻이 다른 두 단어가 모델에게는 같은 token이 됩니다.'],
]);

const LINE = 'Let’s do cool malapropisms', CHARS = byChar(LINE);
export const wordsAndCharacters = {
  size: [[720, 300], [400, 376]],
  dur: 13, still: 11,
  steps: [
    [0, 'Split into words, the sentence has 4 tokens, and one of them is UNKNOWN.', '단어로 나누면 token이 4개이고, 그중 하나는 UNKNOWN입니다.'],
    [3, 'Split into characters, every character is in the vocabulary, so nothing is lost.', '문자로 나누면 모든 문자가 단어장에 있으므로 잃는 정보가 없습니다.'],
    [9.8, 'Here a to z are 1 to 26 and the apostrophe is 40.', '여기서 a부터 z는 1부터 26이고, 아포스트로피는 40입니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, words = bySpace(LINE), x0 = 8, w = (W - 16) / 4, k = clamp((t - 3.2) / 0.28, 0, 23), per = M ? 12 : 23, cw = (W - 16) / per;
    words.forEach((s, i) => { const x = x0 + (i + 0.5) * w, on = S(t, 0.5 + i * 0.45, 1.1 + i * 0.45), id = s in VOCAB ? `${VOCAB[s]}` : 'UNKNOWN', col = id === 'UNKNOWN' ? C.rust : C.ochre; box(x - w / 2, 10, w, 34, alpha(C.teal, 0.14), C.teal, 1.2); text(s, x, 28, M ? 14 : 17, C.ink, { ...mid, w: 500 }); arrow(x, 47, x, 73, alpha(C.ink, 0.5), 1.4, on); const bw = M ? 84 : 100; box(x - bw / 2, 75, bw, 28, alpha(col, 0.28 * on), alpha(col, 0.3 + 0.7 * on), 1.2, 4); text(id, x, 90, M ? 13 : 14.5, alpha(C.ink, on), { ...mid, w: 600 }); });
    const cy = M ? 150 : 150, rowH = M ? 112 : 0; line(0, 124, W, 124, C.line, 1);
    CHARS.forEach((c, i) => { const r = floor(i / per), x = x0 + (i % per + 0.5) * cw, y = cy + r * rowH, on = clamp(k - i), hot = floor(k) === i; box(x - cw / 2, y, cw, 34, alpha(C.teal, hot ? 0.5 : 0.14), C.teal, 1); text(c, x, y + 17, M ? 16 : 17, C.ink, { ...mid, w: 500 }); if (on > 0) arrow(x, y + 37, x, y + 57, hot ? C.ochre : alpha(C.ink, 0.35), hot ? 2 : 1.2, S(on, 0, 0.6)); box(x - cw / 2, y + 60, cw, 30, alpha(C.ochre, on ? 0.28 : 0.04), alpha(C.ochre, on ? 1 : 0.3), 1); if (on) text(`${charId(c)}`, x, y + 76, 13.5, C.ink, { ...mid, w: 600 }); });
    text(tr(`${min(23, floor(k))} of 23 characters`, `문자 23개 중 ${min(23, floor(k))}개`), W - 8, M ? 366 : 272, 14, C.muted, { al: 'right' });
  },
};
export const sequenceLength = {
  size: [[720, 206], [400, 296]],
  dur: 12, still: 10.5,
  steps: [
    [0, 'The same sentence takes 4 tokens in words and 23 in characters.', '같은 문장이 단어로는 token 4개, 문자로는 23개입니다.'],
    [6.4, 'A model accepts only a fixed maximum length. With a limit of 16, the last 7 characters would be cut off.', '모델이 받을 수 있는 길이에는 한계가 있습니다. 한계가 16이라면 마지막 문자 7개는 잘려 나갑니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, words = bySpace(LINE).map((s) => (s in VOCAB ? `${VOCAB[s]}` : 'UNKNOWN')), per = M ? 8 : 23, cw = M ? 47 : 30.4, x0 = M ? 12 : 10, y1 = 40, y2 = 138, a = clamp((t - 0.6) / 0.25, 0, 23), cut = S(t, 6.6, 7.4), gone = S(t, 7.4, 8.4);
    text(tr('Words', '단어 단위'), x0, y1 - 14, 14.5, C.ink, { w: 600 }); text(tr('Characters', '문자 단위'), x0, y2 - 14, 14.5, C.ink, { w: 600 });
    let x = x0; words.forEach((s, i) => { const w = s === 'UNKNOWN' ? 88 : 66, on = clamp(a - i); if (on) { box(x, y1, w, 32, alpha(s === 'UNKNOWN' ? C.rust : C.ochre, 0.28), s === 'UNKNOWN' ? C.rust : C.ochre, 1.2, 4); text(s, x + w / 2, y1 + 17, 13.5, C.ink, { ...mid, w: 600 }); } x += w + 6; });
    CHARS.forEach((c, i) => { if (!clamp(a - i)) return; const lost = i > 15 ? gone : 0, X = x0 + (i % per) * cw, Y = y2 + floor(i / per) * 38 + 14 * lost; box(X, Y, cw, 32, alpha(C.ochre, 0.28 * (1 - lost)), alpha(C.ochre, 1 - 0.7 * lost), 1.2, 0); text(`${charId(c)}`, X + cw / 2, Y + 17, 13.5, alpha(C.ink, 1 - 0.65 * lost), { ...mid, w: 600 }); if (lost) line(X + 6, Y + 16, X + cw - 6, Y + 16, alpha(C.rust, lost), 1.6); });
    if (cut) { if (M) { const y = y2 + 72 + 1; line(x0 - 6, y, lerp(x0 - 6, W - 6, cut), y, C.rust, 2.5); text(tr('limit: 16 tokens', '한계: token 16개'), W - 8, y2 + 142, 14, alpha(C.rust, cut), { al: 'right', w: 600 }); } else { const X = x0 + 16 * cw; line(X, y2 - 26, X, lerp(y2 - 26, y2 + 58, cut), C.rust, 2.5); text(tr('limit: 16 tokens', '한계: token 16개'), X - 8, y2 + 56, 14, alpha(C.rust, cut), { al: 'right', w: 600 }); } }
    text(`${min(4, floor(a))}`, M ? W - 8 : x + 16, y1 - (M ? 14 : -23), 17, C.ink, { al: M ? 'right' : 'left', w: 700 }); text(`${min(23, floor(a))}`, W - 8, y2 - 14, 17, C.ink, { al: 'right', w: 700 });
  },
};

/* ---------- from text to a prediction ---------- */
const PIECES = [['[CLS]', 101], ['this', 2023], ['course', 2607], ['is', 2003], ['amazing', 6429], ['!', 999], ['[SEP]', 102]], LOGIT = [-4.363, 4.6859], PROB = LOGIT.map((v) => 1 / (1 + Math.exp(LOGIT[0] + LOGIT[1] - 2 * v))); // softmax of two values
export const tokenizerPipeline = {
  size: [[720, 220], [400, 400]],
  dur: 13, still: 11,
  steps: [
    [0, 'The tokenizer splits the text and turns every piece into a number, the input id.', 'Tokenizer가 텍스트를 나누고, 각 조각을 번호(input id)로 바꿉니다.'],
    [5, 'The model takes the ids and returns one score, or logit, for each class.', '모델은 id를 받아 class마다 점수(logit)를 하나씩 계산합니다.'],
    [8.4, 'Post-processing applies softmax, which turns the logits into probabilities.', 'Post-processing에서 softmax를 적용해 logit을 확률로 바꿉니다.'],
  ],
  draw(t) {
    const { C, M } = g, soft = alpha(C.ink, 0.5), on = (a, b) => (t > a && t < b ? 1 : 0), P = M ? { a: [200, 22], b: [200, 78], c: [200, 144], d: [200, 208], e: [200, 262], f: [200, 316], h: [200, 368] } : { a: [54, 110], b: [156, 110], c: [268, 110], d: [380, 110], e: [470, 110], f: [566, 110], h: [668, 110] };
    const W2 = { a: 98, b: 82, c: 116, d: 64, e: 84, f: 92, h: 100 }, H2 = { a: 26, b: 30, c: 52, d: 30, e: 30, f: 30, h: 30 }, keys = 'abcdefh'; for (let i = 1; i < 7; i++) { const p = P[keys[i - 1]], q = P[keys[i]]; M ? arrow(200, p[1] + H2[keys[i - 1]] / 2 + 2, 200, q[1] - H2[keys[i]] / 2 - 2, soft, 1.4) : arrow(p[0] + W2[keys[i - 1]] / 2, 110, q[0] - W2[keys[i]] / 2 - 1, 110, soft, 1.4); }
    const say = ['This course', 'is amazing!']; M ? text(say.join(' '), ...P.a, 16, C.ink, { ...mid, w: 600 }) : say.forEach((s, i) => text(s, P.a[0], 101 + i * 20, 15.5, C.ink, { ...mid, w: 600 }));
    node(...P.b, M ? 110 : 82, 36, 'Tokenizer', C.teal, on(0.8, 4.4)); node(...P.d, M ? 110 : 64, 36, 'Model', C.plum, on(5, 7.2)); node(...P.f, M ? 140 : 92, M ? 36 : 44, M ? 'Post-processing' : 'Post-\nprocessing', C.moss, on(8.4, 10));
    PIECES.forEach(([s, id], i) => { const k = S(t, 1 + i * 0.4, 1.4 + i * 0.4), n = S(t, 1.3 + i * 0.4, 1.7 + i * 0.4); if (M) { const x = 28 + i * 57.4; text(s, x, 134, 12.5, alpha(C.ink, k), { al: 'center' }); box(x - 24, 142, 48, 25, alpha(C.ochre, 0.28 * n), alpha(C.ochre, 0.3 + 0.7 * n), 1, 3); text(`${id}`, x, 155, 13, alpha(C.ink, n), { ...mid, w: 600 }); } else { const y = 26 + i * 28; text(s, P.c[0] - 2, y, 14, alpha(C.ink, k), { al: 'right', bl: 'middle' }); box(P.c[0] + 6, y - 11, 48, 22, alpha(C.ochre, 0.28 * n), alpha(C.ochre, 0.3 + 0.7 * n), 1, 3); text(`${id}`, P.c[0] + 30, y + 1, 13.5, alpha(C.ink, n), { ...mid, w: 600 }); } const go = (t - 4.4 - i * 0.1) / 0.8; if (go > 0 && go < 1) M ? disc(lerp(28 + i * 57.4, 200, go), lerp(168, 190, go), 4, C.ochre) : disc(lerp(P.c[0] + 54, P.d[0] - 30, go), lerp(26 + i * 28, 110, go), 4, C.ochre); });
    const k = S(t, 7, 7.8), r = S(t, 9.8, 10.8); LOGIT.forEach((v, i) => { const s = v.toFixed(4).replace('-', '−'), [x, y] = M ? [120 + i * 160, 262] : [470, 92 + i * 36], a = lerp(0.5, PROB[i], r); box(x - 38, y - 14, 76, 28, alpha(C.plum, 0.2 * k), alpha(C.plum, 0.3 + 0.7 * k), 1, 3); text(s, x, y + 1, 14, alpha(C.ink, k), { ...mid, w: 600 }); pulse([[x, y], P.f], (t - 8) / 0.7, C.plum);
      const [px, py] = M ? [108 + i * 184, 366] : [668, 84 + i * 48], big = i === 1; text(big ? 'POSITIVE' : 'NEGATIVE', px, py - 8, 13, C.muted, { al: 'center' }); text(r ? `${(a * 100).toFixed(2)}%` : '…', px, py + 12, 16, alpha(big ? C.moss : C.ink, r ? 1 : 0.4), { al: 'center', w: 700 }); });
  },
};

/* ---------- vocabularies ---------- */
const COMMON = [['the', 1], ['of', 2], ['and', 3], ['to', 4], ['in', 5], ['was', 6]], DIM = 768, ALL = 170000;
const LETTERS = [['a', 1], ['b', 2], ['c', 3], ['…'], ['1', 27], ['2', 28], ['…'], ['!', 37], ['…'], ['à', 256]];
/** A list of tokens with their ids, and a bar for the embedding table. Rows appear as the count n goes up. */
function vocabulary(x, y, w, { rows, total, keep, thin }, n, bar = 200) {
  const { C, M } = g, rh = 23, fs = M ? 14 : 15, ax = x + (M ? 88 : 104), limit = keep || total;
  rows.forEach(([s, id], i) => { const yy = y + i * rh + 8; if (!id) { text('⋮', ax - 8, yy, fs, C.faint, mid); return; } const on = n >= id, cut = keep && id > keep; text(s, ax - 14, yy, fs, alpha(cut ? C.faint : C.ink, on ? 1 : 0.22), { al: 'right', bl: 'middle' }); arrow(ax - 8, yy, ax + 10, yy, alpha(C.ink, on ? 0.5 : 0.15), 1.2); const e = text(num(id), ax + 16, yy, fs, alpha(cut ? C.faint : C.ink, on ? 1 : 0.22), { bl: 'middle', w: 600 }); if (cut && on) line(x + 2, yy, ax + 18 + e, yy, C.rust, 1.5); });
  // the table, one line per token; its height is to scale
  const bw = thin && M ? 24 : M ? 40 : 70, bx = x + w - bw - 5, h = (v) => max(1.2, (v / ALL) * bar); box(bx, y, bw, h(min(n, limit)), alpha(C.plum, 0.65), null); if (keep && n > keep) box(bx, y + h(keep), bw, h(n) - h(keep), null, alpha(C.rust, 0.6), 1);
  if (limit > 9000) for (let q = 1; q * 5 < h(min(n, limit)); q++) line(bx, y + q * 5, bx + bw, y + q * 5, alpha(C.bg, 0.5), 0.8); return [bx, bw, h];
}
const grow = (t, a, b, total) => (t < a ? 0 : Math.exp(lerp(0, Math.log(total), clamp((t - a) / (b - a)))) + 1e-6);
export const vocabEmbedding = {
  size: [[720, 260], [400, 300]],
  dur: 11, still: 10,
  steps: [
    [0, 'Words are numbered by how often they occur. Each one gets its own row in the embedding table.', '단어에는 자주 나오는 순서대로 번호가 붙습니다. 단어마다 embedding table에 한 행이 생깁니다.'],
    [4.6, 'With 170,000 words and 768 numbers per word, the table alone has 130.6 million parameters.', '단어 170,000개에 단어마다 숫자 768개라면, table 하나에만 parameter가 1억 3,056만 개입니다.'],
  ],
  draw(t) {
    const { C, M } = g, n = grow(t, 0.8, 7.5, ALL), y = 22, rows = [...COMMON, ['⋮'], ['that', 13], ['⋮'], ['malapropism', ALL]], [bx, bw, h] = vocabulary(M ? 20 : 24, y, M ? 372 : 420, { rows, total: ALL }, n);
    COMMON.slice(0, 4).forEach(([, id], i) => { if (n >= id && !M) arrow(168, y + i * 23 + 8, bx - 4, y + 2 + i * 2, alpha(C.plum, 0.5), 1.3); }); const x = M ? 14 : 476, yy = M ? 268 : 96; text(tr(`${num(max(0, floor(n)))} words × ${DIM}`, `단어 ${num(max(0, floor(n)))}개 × ${DIM}`), x, yy, M ? 14.5 : 16, C.muted); text(tr(`${((floor(n) * DIM) / 1e6).toFixed(1)} M parameters`, `parameter ${((floor(n) * DIM) / 1e6).toFixed(1)} M`), x, yy + 25, M ? 17 : 20, C.plum, { w: 700 }); if (!M) text('embedding table', bx + bw / 2, y + 220, 13, C.muted, { al: 'center' });
  },
};
export const vocabLimit = {
  size: [[720, 280], [400, 320]],
  dur: 12, still: 10.8,
  steps: [
    [0, 'The vocabulary can be limited to the most frequent words, here the first 10,000.', '자주 나오는 단어만 남길 수 있습니다. 여기서는 앞의 10,000개만 씁니다.'],
    [6.6, 'The embedding table shrinks from 130.6 to 7.7 million parameters. All rarer words are dropped.', 'Embedding table의 parameter가 1억 3,056만 개에서 768만 개로 줄어듭니다. 더 드문 단어는 모두 버립니다.'],
  ],
  draw(t) {
    const { C, M } = g, n = grow(t, 0.8, 6.4, ALL), y = 22, rows = [...COMMON, ['⋮'], ['hug', 10000], ['⋮'], ['malapropism', ALL]], [bx, bw, h] = vocabulary(M ? 20 : 24, y, M ? 372 : 420, { rows, total: ALL, keep: 10000 }, n), kept = min(n, 10000), k = S(t, 1.5, 3);
    const cy = y + h(10000); line(bx - 26, cy, bx + bw + 6, cy, alpha(C.rust, k), 2); const x = M ? 14 : 476, yy = M ? 288 : 96; text(tr(`${num(floor(kept))} words × ${DIM}`, `단어 ${num(floor(kept))}개 × ${DIM}`), x, yy, M ? 14.5 : 16, C.muted); text(tr(`${((floor(kept) * DIM) / 1e6).toFixed(1)} M parameters`, `parameter ${((floor(kept) * DIM) / 1e6).toFixed(1)} M`), x, yy + 25, M ? 17 : 20, C.plum, { w: 700 });
    if (!M) { text('embedding table', bx + bw / 2, y + 220, 13, C.muted, { al: 'center' }); const d = max(0, floor(n) - 10000); if (d) text(tr(`${num(d)} words dropped`, `버린 단어 ${num(d)}개`), x, yy + 58, 15, C.rust); }
  },
};
export const vocabSizes = {
  size: [[720, 310], [400, 330]],
  dur: 12, still: 10.8,
  steps: [
    [0, 'Characters: letters, digits, signs and accented letters fit into 256 entries.', '문자 단위: 글자, 숫자, 기호, 악센트가 붙은 글자까지 256개면 됩니다.'],
    [4.2, 'Words: about 170,000 entries. The bars show both sizes on the same scale.', '단어 단위: 약 170,000개가 필요합니다. 막대는 두 크기를 같은 척도로 보여 줍니다.'],
  ],
  draw(t) {
    const { C, M } = g, a = grow(t, 0.6, 3.8, 256), b = grow(t, 4.2, 9.6, ALL), y = 46, w = M ? 172 : 320, x2 = M ? 186 : 380; line(M ? 168 : 360, 10, M ? 168 : 360, 300, C.line, 1);
    const [bx, bw] = vocabulary(M ? -16 : 20, y, w, { rows: LETTERS, total: 256, thin: true }, a), rows = [...COMMON, ['⋮'], ['that', 13], ['⋮'], ['malapropism', ALL]]; const [cx] = vocabulary(x2, y, M ? 212 : w, { rows, total: ALL, thin: true }, b);
    text(tr('Characters', '문자 단위'), M ? 8 : 20, 24, 15.5, C.ink, { w: 600 }); text(tr('Words', '단어 단위'), M ? x2 - 6 : x2 + 4, 24, 15.5, C.ink, { w: 600 }); text(num(floor(a)), bx + bw, y + 24, M ? 16 : 20, C.plum, { al: 'right', w: 700 }); text(num(floor(b)), cx + bw, y + (b / ALL) * 200 + (M ? 40 : 24), M ? 14 : 20, C.plum, { al: 'right', w: 700 });
  },
};
const VEC = (id) => [...Array(12)].map((_, i) => hash(id * 5.9 + i * 2.3) * 2 - 1), COS = ((a, b) => a.reduce((s, v, i) => s + v * b[i], 0) / (hypot(...a) * hypot(...b)))(VEC(14), VEC(15));
export const vocabDogs = {
  size: [[720, 330], [400, 330]],
  dur: 11, still: 9,
  steps: [
    [0, 'In a word vocabulary “dog” and “dogs” are two entries with two ids.', '단어 단위 단어장에서 “dog”와 “dogs”는 서로 다른 항목이고 id도 다릅니다.'],
    [5, 'Each id has its own vector. Before training the two vectors have nothing in common, although the words almost mean the same.', 'id마다 벡터가 따로 있습니다. 두 단어의 뜻은 거의 같은데, 학습 전의 두 벡터에는 공통점이 없습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, rows = [...COMMON, ['⋮'], ['with', 12], ['that', 13], ['dog', 14], ['dogs', 15]], rh = 25, y0 = 20, ax = M ? 56 : 120, vx = M ? 142 : 250, cw = (W - vx - 10) / 12, hot = S(t, 5, 5.6);
    rows.forEach(([s, id], i) => { const y = y0 + i * rh, k = S(t, 0.4 + i * 0.34, 0.8 + i * 0.34), pair = id > 13, dim = pair ? 1 : 1 - 0.65 * hot; if (!id) { text('⋮', ax + 4, y, 15, alpha(C.faint, k), mid); return; } text(s, ax - 8, y, 15.5, alpha(C.ink, k * dim), { al: 'right', bl: 'middle', w: pair ? 700 : 400 }); arrow(ax, y, ax + 20, y, alpha(C.ink, 0.5 * k * dim), 1.2); text(`${id}`, ax + 28, y, 15, alpha(C.ink, k * dim), { bl: 'middle', w: 600 }); VEC(id).forEach((v, c) => box(vx + c * cw, y - 9, cw - 1.5, 18, alpha(v > 0 ? C.teal : C.ochre, k * dim * (0.12 + 0.75 * abs(v))), null, 0, 1.5)); });
    const y = y0 + 9 * rh; box(M ? 4 : 60, y - 14, W - (M ? 8 : 64), 2 * rh + 3, null, alpha(C.rust, hot), 2, 5); text(`cosine similarity ${COS.toFixed(2)}`, W - 8, y + 56, 15, alpha(C.rust, S(t, 6, 6.6)), { al: 'right', w: 600 });
  },
};

/* ---------- subwords: longest match against a small vocabulary ---------- */
const SUB = ['token', 'ization', 'izing', 'modern', 'immun', 'dog', 's'];
const subwords = (w) => { const out = []; for (let i = 0; i < w.length; ) { let e = w.length; while (e > i + 1 && !SUB.includes(w.slice(i, e))) e--; out.push(w.slice(i, e)); i = e; } return out; };
/** A word that comes apart: at k = 0 one box, at k = 1 its pieces, `gap` apart. */
function apart(cx, y, pieces, k, { fs = 18, gap = 18, col = () => g.C.teal, h = 36, mark = '' } = {}) {
  const { C } = g, ws = pieces.map((p) => width(p, fs, 500)), pad = 14, whole = ws.reduce((a, b) => a + b, 0), xs = []; let x = cx - whole / 2 - pad - ((pieces.length - 1) / 2) * k * (gap + 2 * pad);
  pieces.forEach((p, i) => { const l = i ? k * pad : pad, r = i < pieces.length - 1 ? k * pad : pad, c = col(p), extra = i ? k * width(mark, fs, 500) : 0; box(x, y - h / 2, l + ws[i] + r + extra, h, alpha(c, 0.2), null, 0, 4); box(x, y - h / 2, l + ws[i] + r + extra, h, null, c, 1.4, 4); if (extra) text(mark, x + l, y + 1, fs, alpha(C.rust, k), { bl: 'middle', w: 700 }); text(p, x + l + extra, y + 1, fs, C.ink, { bl: 'middle', w: 500 }); xs.push(x + (l + ws[i] + r + extra) / 2); x += l + ws[i] + r + extra + k * gap; }); return xs;
}
export const subwordRule = {
  size: [[720, 230], [400, 230]],
  dur: 9, still: 7.4,
  steps: [
    [0, 'A frequent word such as “dog” is in the vocabulary. It stays whole and is not cut into d, o, g.', '“dog”처럼 자주 쓰는 단어는 단어장에 있습니다. 그대로 두고 d, o, g로 자르지 않습니다.'],
    [3.6, 'The rarer “dogs” is split into parts that carry meaning: “dog” and “s”.', '더 드문 “dogs”는 뜻이 있는 조각인 “dog”와 “s”로 나눕니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, a = W * 0.25, b = W * 0.75, fs = M ? 18 : 21, k = S(t, 4.4, 5.6), d = S(t, 0.8, 1.6), x = S(t, 2, 2.6); line(W / 2, 14, W / 2, 216, C.line, 1);
    text(tr('frequent word', '자주 쓰는 단어'), a, 26, 14, C.muted, { al: 'center' }); text(tr('rare word', '드문 단어'), b, 26, 14, C.muted, { al: 'center' }); apart(a, 66, ['dog'], 0, { fs }); apart(b, 66, ['dogs'], 0, { fs, col: () => C.ochre });
    arrow(a, 88, a, 140, alpha(C.ink, 0.45), 1.6, d); if (d > 0.9) { ['d', 'o', 'g'].forEach((c, i) => { box(a - 48 + i * 32, 146, 32, 34, alpha(C.ink, 0.05), C.line, 1.2); text(c, a - 32 + i * 32, 164, fs, C.faint, mid); }); const r = 26 * x; line(a - 2.2 * r, 163 - r, a + 2.2 * r, 163 + r, alpha(C.rust, x), 2.5); line(a - 2.2 * r, 163 + r, a + 2.2 * r, 163 - r, alpha(C.rust, x), 2.5); }
    if (t > 3.8) { const y = lerp(66, 163, S(t, 3.8, 4.6)), p = subwords('dogs'); const xs = apart(b, y, p, k, { fs, col: (q) => (q === 'dog' ? C.teal : C.plum) }); if (k > 0.3) xs.forEach((q) => arrow(b, 88, q, 142, alpha(C.ink, 0.45), 1.6, k)); }
  },
};
const FAMILY = ['tokens', 'tokenizing', 'tokenization', 'modernization', 'immunization'];
export const subwordParts = {
  size: [[720, 300], [400, 300]],
  dur: 12, still: 10.5,
  steps: [
    [0, '“tokenization” is split into “token”, which carries the meaning, and “ization”, which carries the grammar.', '“tokenization”은 의미를 담은 “token”과 문법을 담은 “ization”으로 나뉩니다.'],
    [3.4, 'Both parts are shared. “token” is also in “tokens” and “tokenizing”, “ization” also in “modernization” and “immunization”.', '두 조각은 다른 단어와 공유됩니다. “token”은 “tokens”와 “tokenizing”에도, “ization”은 “modernization”과 “immunization”에도 있습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, cx = W / 2, hue = (p) => (p === 'token' ? C.teal : p === 'ization' ? C.rust : C.faint), k = S(t, 1, 2.2); apart(cx, 32, subwords('tokenization'), k, { fs: M ? 20 : 23, col: hue, gap: 22, h: 42 }); line(M ? 20 : 120, 72, W - (M ? 20 : 120), 72, C.line, 1);
    FAMILY.forEach((w, i) => { const q = 3.6 + i * 1.1, a = S(t, q, q + 0.4), b = S(t, q + 0.35, q + 1), p = subwords(w), y = 98 + i * 42, fs = M ? 16 : 17.5; if (!a) return; g.ctx.globalAlpha = a; apart(cx, y, p, b, { fs, col: b > 0.2 ? hue : () => C.faint, gap: 10, h: 32 }); g.ctx.globalAlpha = 1; });
  },
};
export const wordpiece = {
  size: [[720, 250], [400, 250]],
  dur: 12, still: 4.6,
  steps: [
    [0, 'BERT marks every piece that does not start a word with ##.', 'BERT는 단어의 시작이 아닌 조각 앞에 ##을 붙입니다.'],
    [5.4, 'So the words can be put back together: a piece with ## belongs to the piece before it.', '덕분에 원래 단어로 되돌릴 수 있습니다. ##이 붙은 조각은 바로 앞의 조각에 이어 붙입니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, cx = W / 2, fs = M ? 20 : 24, k = S(t, 1, 2.2), y = lerp(40, 130, S(t, 0.8, 2)), hue = (p) => (p === 'token' ? C.teal : C.ochre); apart(cx, 34, ['tokenization'], 0, { fs, h: 42 }); const p = subwords('tokenization');
    if (t > 0.8) { const back = S(t, 6, 7.6), Y = lerp(y, 214, S(t, 5.6, 7)); if (t > 5.6) { g.ctx.globalAlpha = 0.35; apart(cx, 130, p, 1, { fs, h: 42, gap: 30, mark: '##', col: hue }); g.ctx.globalAlpha = 1; } const xs = apart(cx, Y, p, t > 5.6 ? 1 - back : k, { fs, h: 42, gap: 30, mark: '##', col: hue }); if (k === 1 && t <= 5.6) xs.forEach((x) => arrow(cx + (x - cx) * 0.3, 57, x, 106, alpha(C.ink, 0.45), 1.6)); }
    text(tr('word', '단어'), M ? 6 : 60, 39, 13.5, C.muted); if (!M) { text(tr('pieces', '조각'), 60, 135, 13.5, C.muted); text(tr('joined again', '다시 합친 단어'), 60, 219, 13.5, C.muted); }
  },
};

/* ---------- question answering, with and without a context ---------- */
const CONTEXT = { en: ['Pi Day is on March 14. The date reads 3.14, like the first digits of pi.', 'March 14'], ko: ['파이의 날은 3월 14일입니다. 날짜가 원주율의 앞자리 3.14와 같습니다.', '3월 14일'] };
/** Wraps words into a box and hands each to `each(word, x, y, w, i)`. */
const para = (s, x, y, w, fs, lh, each) => { let px = x, py = y; s.split(' ').forEach((q, i) => { const l = width(q, fs); if (px + l > x + w) { px = x; py += lh; } each(q, px, py, l, i); px += l + fs * 0.28; }); };
function qa(t, open) {
  const { C, M, ko } = g, [ctxText, ans] = CONTEXT[ko ? 'ko' : 'en'], fs = M ? 14 : 14.5, B = M ? { q: [16, 14, 368, 40], c: open ? [16, 74, 368, 76] : [60, 74, 324, 76], m: [200, 214], a: open ? [16, 280, 368, 76] : [110, 290, 180, 44] } : { q: [10, 20, 230, 44], c: [10, 112, 230, 116], m: [360, 128], a: open ? [480, 70, 230, 116] : [500, 106, 180, 44] }, soft = alpha(C.ink, 0.45);
  const mw = 112, mh = 62, into = (b) => (M ? [[b[0] + b[2] / 2, b[1] + b[3]], [200, B.m[1] - mh / 2 - 8]] : [[b[0] + b[2], b[1] + b[3] / 2], [B.m[0] - mw / 2 - 8, B.m[1]]]), start = ctxText.split(' ').findIndex((w, i, a) => a.slice(i, i + ans.split(' ').length).join(' ').startsWith(ans.replace(/일$/, ''))), n = ans.split(' ').length, N = ctxText.split(' ').length;
  const frame = (b, col, dash) => { if (dash) { const [x, y, w, h] = b; g.ctx.setLineDash([5, 4]); box(x, y, w, h, null, C.line, 1.4, 6); g.ctx.setLineDash([]); } else box(...b, alpha(col, 0.1), col, 1.4, 6); };
  frame(B.q, C.rust); text(tr('When is Pi Day?', '파이의 날은 언제인가요?'), B.q[0] + B.q[2] / 2, B.q[1] + B.q[3] / 2 + 1, 15.5, C.ink, { ...mid, w: 600 }); frame(B.c, C.teal, !open);
  const scan = clamp((t - 2) / 2.6) * N; if (open) para(ctxText, B.c[0] + 12, B.c[1] + 24, B.c[2] - 22, fs, 22, (w, x, y, l, i) => { if (floor(scan) === i && t > 2) box(x - 2, y - 14, l + 4, 19, alpha(C.ochre, 0.45), null, 0, 2); text(w, x, y, fs, C.ink); }); else text(tr('no context', 'context 없음'), B.c[0] + B.c[2] / 2, B.c[1] + B.c[3] / 2 + 1, 15, C.faint, mid);
  const wq = M && open ? [[200, B.c[1] + B.c[3]], [200, B.m[1] - mh / 2 - 8]] : into(B.q); if (M && open) line(200, B.q[1] + B.q[3], 200, B.c[1], soft, 1.4); wire(M && !open ? [[36, B.q[1] + B.q[3]], [36, B.m[1]], [B.m[0] - mw / 2 - 8, B.m[1]]] : wq, soft); if (open && !M) wire(into(B.c), soft);
  const around = [[36, B.q[1] + B.q[3]], [36, B.m[1]], [B.m[0] - mw / 2 - 8, B.m[1]]], path = !M ? into(B.q) : open ? [[200, B.q[1] + B.q[3]], [200, B.m[1] - 20]] : around; // without a context the question goes past the empty box
  pulse(path, (t - 0.8) / 1.1, C.rust, 5.5); if (open) for (let i = 0; i < 6; i++) pulse(into(B.c), (t - 2.2 - i * 0.42) / 0.8, C.teal);
  const think = t > 1.8 && t < 5.4 ? 0.5 + 0.5 * sin(t * 5) : 0; weights(...B.m, mw - 12, mh - 12, 3, 9, open ? think * 0.4 : think * 0.4, C.plum); text('Model', M ? B.m[0] + 72 : B.m[0], M ? B.m[1] + 5 : B.m[1] + 54, 15, C.ink, { al: M ? 'left' : 'center', w: 600 });
  const out = M ? [[200, B.m[1] + mh / 2 + 6], [200, B.a[1] - 2]] : [[B.m[0] + mw / 2 + 6, B.m[1]], [B.a[0] - 3, B.m[1]]]; wire(out, soft); pulse(out, (t - 5.2) / 0.8, C.moss, 5.5); const k = S(t, 6, 6.8); frame(B.a, open ? C.teal : C.moss);
  if (open) para(ctxText, B.a[0] + 12, B.a[1] + 24, B.a[2] - 22, fs, 22, (w, x, y, l, i) => { const hit = i >= start && i < start + n; if (hit) box(x - 2, y - 15, (l + (i < start + n - 1 ? 7 : 4)) * k, 20, alpha(C.moss, 0.55), null, 0, 2); text(w, x, y, fs, alpha(C.ink, 0.35 + (hit ? 0.65 * k : 0)), { w: hit && k > 0.5 ? 700 : 400 }); }); else text(ans, B.a[0] + 90, B.a[1] + 23, 17, alpha(C.ink, k), { ...mid, w: 700 });
}
export const qaContext = {
  size: [[720, 245], [400, 370]],
  dur: 10, still: 7.6,
  steps: [
    [0, 'The model receives a question and a text that contains the answer.', '모델이 질문과, 답이 들어 있는 글(context)을 함께 받습니다.'],
    [2, 'It reads the context with the question in mind.', '질문을 염두에 두고 context를 읽습니다.'],
    [5.4, 'The answer is a span of the context: the model marks where it starts and ends.', '답은 context의 한 부분입니다. 모델은 답이 시작하고 끝나는 위치를 표시합니다.'],
  ],
  draw(t) { qa(t, true); },
};
export const qaClosedBook = {
  size: [[720, 245], [400, 350]],
  dur: 9, still: 7.4,
  steps: [
    [0, 'Now the model receives only the question.', '이번에는 질문만 받습니다.'],
    [2, 'The answer has to come from its weights, that is, from what it learned in pre-training.', '답은 모델의 weight, 즉 pre-training에서 배운 내용에서 나와야 합니다.'],
  ],
  draw(t) { qa(t, false); },
};

/* ---------- training a model for one task, and reusing it for another ---------- */
/** input → model → output. P holds the three centres; out is a number of stars or a text; p (0…1) is the trip of one example. */
function lane(P, inp, out, W, p, { col = g.C.teal, iw = g.M ? 122 : 150, seen = 1, back } = {}) {
  const { C } = g, mw = g.M ? 84 : 92, vertical = abs(P.i[0] - P.m[0]) < 20, soft = alpha(C.ink, 0.45), a = vertical ? [[P.i[0], P.i[1] + 23], [P.m[0], P.m[1] - 32]] : [[P.i[0] + iw / 2, P.i[1]], [P.m[0] - mw / 2 - 7, P.m[1]]], ow = typeof out === 'number' ? 46 : (g.M ? 46 : 52), b = vertical ? [[P.m[0], P.m[1] + 32], [P.o[0], P.o[1] - 20]] : [[P.m[0] + mw / 2 + 7, P.m[1]], [P.o[0] - ow - 3, P.o[1]]];
  wire(a, soft); wire(b, soft); box(P.i[0] - iw / 2, P.i[1] - 23, iw, 46, alpha(col, 0.12), col, 1.3, 6); inp.split('\n').forEach((s, i, r) => text(s, P.i[0], P.i[1] + 1 + (i - (r.length - 1) / 2) * 18, 14, C.ink, mid)); weights(...P.m, mw - 4, 46, ...W, C.plum, 7, 4);
  pulse(a, p / 0.35, col, 5); pulse(b, (p - 0.45) / 0.3, col, 5); if (typeof out === 'number') stars(...P.o, out, 5, seen, g.M ? 7.5 : 8.5); else { box(P.o[0] - ow, P.o[1] - 18, ow * 2, 36, alpha(C.moss, 0.12 * seen), alpha(C.moss, 0.3 + 0.7 * seen), 1.3, 6); text(out, P.o[0], P.o[1] + 1, 14, alpha(C.ink, seen), { ...mid, w: 600 }); }
  if (back) { const q = (p - 0.78) / 0.22, r = vertical ? b : [[P.o[0], P.o[1] + 16], [P.o[0], P.o[1] + 44], [P.m[0], P.m[1] + 44], [P.m[0], P.m[1] + 32]]; wire(r, alpha(C.rust, 0.6), 1.4, [4, 3]); pulse(r, q, C.rust, 5); text('update', (P.o[0] + P.m[0]) / 2, P.o[1] + 59, 13, C.rust, { al: 'center' }); }
}
const cap = (s, x, y, sub, col = g.C.ink, al = 'left') => { text(s, x, y, 15.5, col, { w: 600, al }); if (sub) text(sub, x, y + 18, 13, g.C.muted, { al }); };
/** The weights after a number of training examples: they move from set a to set b in steps. */
const learned = (t, t0, n, len) => { const q = clamp((t - t0) / len, 0, n), i = floor(q); return (i + S(q - i, 0.85, 1)) / n; };
export const classicalTraining = {
  size: [[720, 240], [400, 330]],
  dur: 13, still: 11.4,
  steps: [
    [0, 'Training: course reviews go in, the model predicts the stars, and the weights are updated after each example.', 'Training: 강의 리뷰를 넣으면 모델이 별점을 예측하고, 예제마다 weight를 update합니다.'],
    [8, 'Inference: the same weights are used for new reviews of the same kind. For another task, training starts from zero.', 'Inference: 같은 종류의 새 리뷰에 같은 weight를 씁니다. 다른 task를 하려면 처음부터 다시 학습해야 합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, n = 4, len = 1.8, q = clamp((t - 0.6) / len, 0, n), i = min(n - 1, floor(q)), p = q >= n || t < 0.6 ? 0 : q % 1, k = learned(t, 0.6, n, len), rv = tr(['Course\nreview 1', 'Course\nreview 2', 'Course\nreview 3', 'Course\nreview 4'], ['강의\n리뷰 1', '강의\n리뷰 2', '강의\n리뷰 3', '강의\n리뷰 4']);
    const A = M ? { i: [64, 76], m: [192, 76], o: [334, 76] } : { i: [86, 116], m: [246, 116], o: [402, 116] }, B = M ? { i: [64, 256], m: [192, 256], o: [334, 256] } : { i: [604, 58], m: [604, 134], o: [604, 208] }, r = (t - 8.4) / 2.6;
    if (M) line(0, 172, W, 172, C.line, 1.4, [6, 5]); else line(494, 10, 494, 230, C.line, 1.4, [6, 5]); cap('Training', M ? 4 : 10, 26); cap('Inference', M ? 4 : 604, M ? 206 : 24, '', C.ink, M ? 'left' : 'center');
    lane(A, rv[i], [4, 2, 5, 4][i], [21, 77, k], p, { seen: p > 0.7 || q >= n ? 1 : 0.15, back: true, iw: M ? 92 : 130 }); const copy = S(t, 7.8, 8.4); g.ctx.globalAlpha = 0.25 + 0.75 * copy; lane(B, tr('New course\nreview', '새 강의\n리뷰'), 5, [21, 77, 1], r, { seen: r > 0.72 ? 1 : 0.15, iw: M ? 92 : 130 }); g.ctx.globalAlpha = 1;
    const go = clamp((t - 7.8) / 0.7); if (go > 0 && go < 1) { const x = lerp(A.m[0], B.m[0], go), y = lerp(A.m[1], B.m[1], go); weights(x, y, 70, 38, 21, 77, 1, C.plum); }
  },
};
export const transferTasks = {
  size: [[720, 320], [400, 480]],
  dur: 16, still: 15,
  steps: [
    [0, 'Pre-training: the model learns to rate movie reviews.', 'Pre-training: 모델이 영화 리뷰의 별점을 맞히며 학습합니다.'],
    [5.6, 'The weights are kept. Training on the downstream task, question answering, starts from them.', '이 weight를 그대로 가져옵니다. Downstream task인 question answering은 여기서부터 학습합니다.'],
    [11.4, 'Inference uses the fine-tuned model. It answers a question that it cannot really know.', 'Inference에는 fine-tuning한 모델을 씁니다. 모델이 알 수 없는 질문에는 답하지 못합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, k1 = learned(t, 0.5, 3, 1.6), k2 = learned(t, 6.6, 2, 2.2), p1 = t < 0.5 || t > 5.3 ? 0 : ((t - 0.5) / 1.6) % 1, p2 = t < 6.6 || t > 11 ? 0 : ((t - 6.6) / 2.2) % 1, r = (t - 12.2) / 2.4, iw = M ? 104 : 130;
    const A = M ? { i: [60, 66], m: [194, 66], o: [336, 66] } : { i: [86, 72], m: [246, 72], o: [402, 72] }, B = M ? { i: [60, 236], m: [194, 236], o: [342, 236] } : { i: [86, 224], m: [246, 224], o: [406, 224] }, D = M ? { i: [60, 414], m: [194, 414], o: [342, 414] } : { i: [604, 76], m: [604, 164], o: [604, 250] };
    M ? line(0, 340, W, 340, C.line, 1.4, [6, 5]) : line(494, 10, 494, 310, C.line, 1.4, [6, 5]); cap('Pre-training', M ? 4 : 10, 24, ''); text('sentiment classification', M ? 104 : 112, 24, 13, C.muted); cap('Training', M ? 4 : 10, M ? 186 : 178); text('question answering', M ? 76 : 82, M ? 186 : 178, 13, C.muted); cap('Inference', M ? 4 : 604, M ? 368 : 30, '', C.ink, M ? 'left' : 'center');
    const on = [1, S(t, 5.6, 6.4), S(t, 11.4, 12)]; lane(A, tr('Watching the\nmovie is like …', '이 영화를\n보는 것은 …'), 3, [21, 77, k1], p1, { seen: p1 > 0.7 || t > 5.3 ? 1 : 0.15, back: true, iw });
    g.ctx.globalAlpha = 0.2 + 0.8 * on[1]; lane(B, tr('When is\nPi Day?', '파이의 날은\n언제?'), tr('March 14!', '3월 14일!'), k2 > 0 || t > 6.6 ? [77, 133, k2 * 0.45] : [77, 133, 0], p2, { seen: p2 > 0.7 || t > 11 ? 1 : 0.15, back: true, iw }); g.ctx.globalAlpha = 0.2 + 0.8 * on[2]; lane(D, tr('When’s my\nbirthday?', '내 생일은\n언제?'), tr('Umm …', '음 …'), [77, 133, 0.45], r, { seen: r > 0.72 ? 1 : 0.15, iw }); g.ctx.globalAlpha = 1;
    const a = clamp((t - 5.5) / 0.9), b = clamp((t - 11.2) / 0.9); if (a > 0 && a < 1) weights(A.m[0], lerp(A.m[1], B.m[1], S(a, 0, 1)), 74, 40, 77, 0, 0, C.plum); if (b > 0 && b < 1) weights(lerp(B.m[0], D.m[0], S(b, 0, 1)), lerp(B.m[1], D.m[1], S(b, 0, 1)), 74, 40, 77, 133, 0.45, C.plum);
  },
};

/* ---------- which words a prediction may use ---------- */
const SUNSET = 'Learning from deeplearning.ai is like watching the sunset with my best friend!'.split(' ');
export const biContext = {
  size: [[720, 260], [400, 340]],
  dur: 13, still: 4,
  steps: [
    [0, 'Uni-directional: a word is understood only from the words before it.', 'Uni-directional: 앞에 나온 단어만 보고 단어를 이해합니다.'],
    [5, 'Bi-directional, as in BERT: the words after it count as well.', 'BERT처럼 bi-directional이면 뒤에 오는 단어도 함께 봅니다.'],
    [8.6, 'For words near the start, the difference is largest.', '문장 앞쪽의 단어일수록 차이가 큽니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, seq = [2, 7, 1], at = t < 5 ? 2 : t < 8.6 ? 2 : seq[2], fs = M ? 14.5 : 14.5, pad = M ? 6 : 4.5, gap = M ? 5 : 3.5;
    const row = (y, name, both, on) => {
      text(name, M ? 6 : 8, y - 34, 15.5, alpha(C.ink, 0.35 + 0.65 * on), { w: 600 }); const pos = []; let x = M ? 6 : 8, yy = y; SUNSET.forEach((w) => { const l = width(w, fs) + 2 * pad; if (x + l > W - 4) { x = 6; yy += 46; } pos.push([x, yy, l]); x += l + gap; }); let count = 0;
      SUNSET.forEach((w, i) => { const [a, b, l] = pos[i], target = i === at, use = target ? false : i < at || both; if (use) count++; box(a, b - 16, l, 32, target ? alpha(C.rust, 0.25 * on) : use ? alpha(i < at ? C.teal : C.ochre, 0.3 * on) : null, target ? alpha(C.rust, 0.3 + 0.7 * on) : use ? alpha(i < at ? C.teal : C.ochre, 0.2 + 0.8 * on) : C.line, target ? 2 : 1, 4); text(w, a + l / 2, b + 1, fs, alpha(C.ink, (target || use ? 1 : 0.4) * (0.4 + 0.6 * on)), { ...mid, w: target ? 700 : 400 });
        if (use && on > 0.9) { const T = pos[at], f = (t * 0.55 + i * 0.13) % 1, sx = a + l / 2, tx = T[0] + T[2] / 2, up = b === T[1] ? 24 + abs(sx - tx) * 0.02 : 0; if (up) disc(lerp(sx, tx, f), b - 16 - 4 * up * f * (1 - f) * 0.5, 3.2, i < at ? C.teal : C.ochre); else disc(lerp(sx, tx, f), lerp(b - 16, T[1] + 18, f), 3.2, i < at ? C.teal : C.ochre); } });
      text(tr(`${count} context ${count === 1 ? 'word' : 'words'}`, `문맥 단어 ${count}개`), W - 6, y - 34, 14, alpha(C.muted, 0.35 + 0.65 * on), { al: 'right' });
    };
    row(M ? 62 : 70, 'Uni-directional', false, t < 5 || t > 8.6 ? 1 : 0.55); row(M ? 234 : 200, 'Bi-directional', true, S(t, 5, 5.5));
  },
};

/* ---------- one model per task, or one model for all ---------- */
export const singleMulti = {
  size: [[720, 250], [400, 480]],
  dur: 13, still: 9.4,
  steps: [
    [0, 'Single task: one model rates reviews, another one answers questions. Each has its own weights.', 'Single task: 한 모델은 리뷰를 평가하고 다른 모델은 질문에 답합니다. Weight도 따로 있습니다.'],
    [5.4, 'Multi task, as in T5: the same weights do both.', 'T5 같은 multi task 모델은 같은 weight로 두 가지를 모두 합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, soft = alpha(C.ink, 0.4), wide = M ? 400 : 340, X2 = M ? 0 : 380, Y2 = M ? 240 : 0, review = tr('Studying\nwas …', '공부해\n보니 …'), ask = tr('When is\nPi Day?', '파이의 날은\n언제?'), say = tr('March 14', '3월 14일'), a = ((t - 0.6) % 2.4) / 2.4, first = t < 5.4, on1 = first ? 1 : 0.45, on2 = first ? 0.3 : 1;
    if (M) line(0, 240, W, 240, C.line, 1.4, [6, 5]); else line(360, 10, 360, 240, C.line, 1.4, [6, 5]); const inX = 52, mX = wide / 2, oX = wide - 56, y1 = 92, y2 = 192, inp = (x, y, s, col) => { box(x - 46, y - 24, 92, 48, alpha(col, 0.14), col, 1.3, 6); s.split('\n').forEach((q, i) => text(q, x, y + 1 + (i - 0.5) * 18, 14, C.ink, mid)); };
    const outs = (x, k) => { stars(x, y1, 5, 5, k, 8); box(x - 42, y2 - 17, 84, 34, alpha(C.ochre, 0), C.moss, 1.3, 6); text(say, x, y2 + 1, 14.5, C.ink, { ...mid, w: 600 }); };
    g.ctx.globalAlpha = on1; cap('Single task', 8, 28); for (const [y, s, col, name, w] of [[y1, review, C.teal, 'Model 1', 21], [y2, ask, C.rust, 'Model 2', 60]]) { wire([[inX + 46, y], [mX - 52, y]], soft); wire([[mX + 52, y], [oX - 46, y]], soft); inp(inX, y, s, col); weights(mX, y, 86, 34, w, w, 0, col, 7, 3); text(name, mX, y - 31, 13.5, C.ink, { al: 'center', w: 600 }); if (first) pulse([[inX + 46, y], [oX - 46, y]], y === y1 ? a * 1.6 : a * 1.6 - 0.6, col, 5.5); } outs(oX, 1);
    g.ctx.globalAlpha = on2; g.ctx.save(); g.ctx.translate(X2, Y2); cap('Multi task', 8, 28); const my = (y1 + y2) / 2; for (const [y, col, s] of [[y1, C.teal, review], [y2, C.rust, ask]]) { const p = [[inX + 46, y], [mX - 54, my + (y - my) * 0.35]], q = [[mX + 54, my + (y - my) * 0.35], [oX - 46, y]]; wire(p, soft); wire(q, soft); inp(inX, y, s, col); if (!first) { const f = (((t - 5.6 - (y === y1 ? 0 : 1.2)) % 2.4) + 2.4) % 2.4 / 2.4; pulse([...p, ...q], f * 1.6, col, 5.5); } }
    weights(mX, my, 88, 92, 21, 60, 0.5, C.plum, 7, 7); text('Model', mX, my - 62, 13.5, C.ink, { al: 'center', w: 600 }); outs(oX, 1); g.ctx.restore(); g.ctx.globalAlpha = 1;
  },
};

/* ---------- amounts of data, drawn to scale ---------- */
/** Two amounts, counted in squares of the same size. */
function units(t, { a, b, unit, per, time }) {
  const { C, W, M } = g, n = min(b.n, floor(b.n * clamp((t - 0.6) / time) + 0.001)), c = b.c[M ? 1 : 0], y0 = M ? 120 + Math.ceil(a.n / 8) * b.c[1] : 48, bx = M ? (W - per[1] * c) / 2 : 230, cols = per[M ? 1 : 0], m = min(a.n, n), ax = M ? bx : 14;
  cap(a.name, ax, 24, M ? '' : a.sub); if (M) text(a.sub, W - bx, 24, 13.5, C.muted, { al: 'right' }); for (let i = 0; i < m; i++) box(ax + (i % 8) * c, (M ? 40 : 56) + floor(i / 8) * c, c - 1, c - 1, C.teal); text(a.say(m), ax, M ? 40 + Math.ceil(a.n / 8) * c + 24 : 56 + Math.ceil(a.n / 8) * c + 26, 19, C.teal, { w: 700 });
  cap(b.name, bx, y0 - 24, ''); text(b.sub, W - (M ? bx : 14), y0 - 24, 13, C.muted, { al: 'right' }); const { ctx } = g; ctx.fillStyle = alpha(C.rust, 0.75); for (let i = 0; i < n; i++) ctx.fillRect(bx + (i % cols) * c, y0 - 10 + floor(i / cols) * c, c - 1, c - 1); const yb = y0 - 10 + Math.ceil(b.n / cols) * c + 26; text(b.say(n), bx, yb, 19, C.rust, { w: 700 }); text(unit(), W - (M ? bx : 14), yb, 13.5, C.muted, { al: 'right' });
}
export const corpusSize = {
  size: [[720, 306], [400, 456]],
  dur: 12, still: 11,
  steps: [
    [0, 'English Wikipedia is about 13 GB of text.', '영어 Wikipedia는 텍스트로 약 13 GB입니다.'],
    [2, 'C4, the corpus behind T5, is about 800 GB: roughly 60 times as much.', 'T5가 학습한 C4 corpus는 약 800 GB입니다. 60배쯤 됩니다.'],
  ],
  draw(t) { units(t, { a: { n: 13, name: 'English Wikipedia', sub: '', say: (n) => `~${n} GB` }, b: { n: 800, name: 'C4', sub: 'Colossal Clean Crawled Corpus', say: (n) => `~${n} GB`, c: [11.9, 11.5] }, unit: () => tr('1 square = 1 GB', '사각형 1개 = 1 GB'), per: [40, 32], time: 9 }); },
};
export const taskData = {
  size: [[720, 258], [400, 400]],
  dur: 12, still: 11,
  steps: [
    [0, 'Task B has 1,000 examples, too few to train a large network from scratch.', 'Task B에는 데이터가 1,000개뿐입니다. 큰 network를 처음부터 학습하기에는 적습니다.'],
    [2.4, 'Task A has 1,000,000. Training on A first is what makes transfer learning worthwhile.', 'Task A에는 1,000,000개가 있습니다. 그래서 A로 먼저 학습하는 transfer learning이 도움이 됩니다.'],
  ],
  draw(t) { units(t, { a: { n: 1, name: 'Task B', sub: 'fine-tuning', say: (n) => num(n * 1000) }, b: { n: 1000, name: 'Task A', sub: 'pre-training', say: (n) => num(n * 1000), c: [9.5, 9.5] }, unit: () => tr('1 square = 1,000 examples', '사각형 1개 = 데이터 1,000개'), per: [50, 40], time: 8.6 }); },
};

/* ---------- the choices in transfer learning ---------- */
const CHOICES = [['1  Transfer', ['Feature-based', 'Fine-tuning']], ['2  Pre-train data', ['Labeled', 'Unlabeled']], ['3  Pre-training task', ['Language modeling', 'Masked words', 'Next sentence']]], MODELS = [['ELMo', [0], [1], [0]], ['GPT', [1], [1], [0]], ['BERT', [1], [1], [1, 2]]];
export const transferOptions = {
  size: [[720, 260], [400, 430]],
  dur: 14, still: 12.6,
  steps: [
    [0, 'Transfer learning means three choices: how to transfer, which data to pre-train on, and with which task.', 'Transfer learning에는 세 가지 선택이 있습니다. 전이하는 방법, pre-training에 쓸 데이터, pre-training task입니다.'],
    [2, 'ELMo gives its features to another model. It is pre-trained on unlabeled text with language modeling.', 'ELMo는 feature를 다른 모델에 넘겨줍니다. Label이 없는 텍스트로 language modeling을 하며 pre-training합니다.'],
    [6, 'GPT uses the same data and task, but the model itself is fine-tuned.', 'GPT는 데이터와 task가 같지만 모델 자체를 fine-tuning합니다.'],
    [10, 'BERT is fine-tuned too, and learns from masked words and next sentence prediction.', 'BERT도 fine-tuning하며, masked words와 next sentence prediction으로 학습합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, q = t < 2 ? -1 : min(2, floor((t - 2) / 4)), f = q < 0 ? 0 : (t - 2) % 4, pick = q < 0 ? null : MODELS[q], cw = M ? 388 : 224, X = (c) => (M ? 6 : 10 + c * 238), Y = (c) => (M ? 58 + [0, 118, 236][c] : 78), pts = [];
    if (pick) text(pick[0], M ? 6 : 10, 34, 24, C.rust, { w: 700 }); else text('Transfer learning', M ? 6 : 10, 34, 20, C.muted, { w: 600 });
    CHOICES.forEach(([name, opts], c) => { const x = X(c), y = Y(c), k = S(f, 0.3 + c * 0.7, 0.8 + c * 0.7); box(x, y, cw, 30, alpha(C.teal, 0.18), C.teal, 1.3, 5); text(name, x + 12, y + 16, 15, C.ink, { bl: 'middle', w: 600 }); opts.forEach((o, i) => { const narrow = M, yy = narrow ? y + 38 + (opts.length > 2 ? i * 28 : 0) : y + 44 + i * 40, xx = narrow && opts.length < 3 ? x + 16 + i * 186 : x + 16, w = narrow ? (opts.length < 3 ? 170 : 356) : cw - 16, h = narrow ? 26 : 32, on = pick && pick[c + 1].includes(i) ? k : 0; box(xx, yy, w, h, on ? alpha(C.rust, 0.25 * on) : null, on ? C.rust : C.line, 1 + on, 5); disc(xx + 15, yy + h / 2, 4.5, on ? C.rust : C.line); text(o, xx + 28, yy + h / 2 + 1, 14.5, on ? C.ink : C.muted, { bl: 'middle', w: on > 0.5 ? 600 : 400 }); if (pick && pick[c + 1][0] === i) pts.push([M ? xx + 15 : xx, yy + h / 2], [M ? xx + 15 : xx + w, yy + h / 2]); }); });
    if (pick && !M) for (let c = 0; c < 2; c++) arrow(...pts[c * 2 + 1], ...pts[c * 2 + 2], C.rust, 2, S(f, 0.8 + c * 0.7, 1.2 + c * 0.7));
  },
};

/* ---------- features for another model, or the model itself ---------- */
export const featureVsFineTuning = {
  size: [[720, 330], [400, 640]],
  dur: 15, still: 13.4,
  steps: [
    [0, 'Both start with pre-training a model.', '둘 다 모델을 pre-training하는 것으로 시작합니다.'],
    [4.4, 'Feature-based: the learned embeddings are taken out and used as input for a new model, which is trained for the task.', 'Feature-based: 학습된 embedding을 꺼내 새 모델의 입력으로 씁니다. 새 모델은 task에 맞춰 따로 학습합니다.'],
    [9.4, 'Fine-tuning: the same model is trained further on data of the downstream task.', 'Fine-tuning: 같은 모델을 downstream task의 데이터로 이어서 학습합니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, soft = alpha(C.ink, 0.45), data = (x, y, col, k = 1) => { for (let i = 0; i < 4; i++) box(x - 20, y - 22 + i * 11, 40, 11, alpha(col, 0.18 * k), alpha(col, 0.4 + 0.6 * k), 1.2); }, dx = 34, mx = M ? 180 : 170, ox = M ? 300 : 262, y1 = 84, y2 = 262, pre = learned(t, 0.6, 3, 1.1), pp = t < 0.6 || t > 3.9 ? 0 : ((t - 0.6) / 1.1) % 1;
    const flow = (y, col, k, p, w, name, on, hue = C.plum) => { wire([[dx + 22, y], [mx - 62, y]], soft); wire([[mx + 62, y], [ox - 2, y]], soft); text('prediction', ox + 3, y + 5, 14, C.muted); weights(mx, y, 104, 46, ...w, hue); text(name, mx, y - 37, 14, C.ink, { al: 'center', w: 600 }); data(dx, y, col, k); pulse([[dx + 22, y], [mx, y]], p * 2.4, col, 5); pulse([[mx, y], [ox, y]], p * 2.4 - 1.2, col, 5); };
    for (const side of [0, 1]) {
      g.ctx.save(); g.ctx.translate(M ? 0 : side * 372, M ? side * 326 : 0); const t0 = side ? 9.4 : 4.4, on = S(t, t0, t0 + 0.5), go = S(t, t0 + 0.3, t0 + 1.7), p2 = (t - t0 - 2) / 1.1, k = learned(t, t0 + 2, 2, 1.1), tp = p2 > 0 && p2 < 2 ? p2 % 1 : 0; cap(side ? 'Fine-tuning' : 'Feature-based', 4, 24); g.ctx.globalAlpha = 1; flow(y1, C.ochre, 1, pp, [21, 77, pre], 'Pre-training', 1);
      g.ctx.globalAlpha = 0.18 + 0.82 * on;
      if (side) { line(mx, y1 + 32, mx, y2 - 52, C.line, 1.4, [5, 4]); text(tr('same model', '같은 모델'), mx + 10, (y1 + y2) / 2 - 8, 13.5, C.muted); flow(y2, C.rust, 1, tp, [77, 133, k * 0.4], 'Downstream task', on); if (go > 0 && go < 1) weights(mx, lerp(y1, y2, go), 104, 46, 77, 0, 0, C.plum); }
      else { const ex = mx + 26, fy = 172; flow(y2, C.rust, 0, 0, [205, 240, k], tr('New model', '새 모델'), on, C.moss); box(dx - 24, y2 - 26, 48, 52, C.bg); const path = [[mx + 26, y1], [mx + 26, fy], [dx, fy], [dx, y2]], at = along(path, go), fx = (x, y) => { box(x - 25, y - 25, 50, 51, C.sheet, null, 0, 4); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const q = j * 7 + i + 4; box(x - 22 + i * 14.6, y - 22 + j * 11.4, 13, 10, alpha(C.plum, 0.08 + 0.8 * hash(77 + q * 3.7)), null, 0, 1.5); } box(x - 25, y - 25, 50, 51, null, C.rust, 1.8, 4); }; line(mx + 26, y1 + 30, mx + 26, fy, soft, 1.4, [5, 4]); line(mx + 26, fy, dx, fy, soft, 1.4, [5, 4]); arrow(dx, fy, dx, y2 - 28, soft, 1.4); text('features', mx + 36, fy + 5, 13.5, C.muted); if (t > t0) { fx(mx + 26 - 0.6, y1 + 0.5); fx(...at); } if (tp) pulse([[dx + 22, y2], [mx - 60, y2]], tp * 2.4, C.plum, 5); }
      g.ctx.globalAlpha = 1; g.ctx.restore();
    }
    M ? line(0, 316, W, 316, C.line, 1.4, [6, 5]) : line(356, 10, 356, 320, C.line, 1.4, [6, 5]);
  },
};

/* ---------- keep the layers, replace the end of the network ---------- */
function swapHead(t, { data, layers, heads, names }) {
  const { C, W, M } = g, soft = alpha(C.ink, 0.45), second = t > 5.6, change = S(t, 5, 6.2), y = M ? 122 : 130, lx = M ? 104 : 170, lg = (M ? 116 : 210) / layers, hx = M ? 268 : 470, p1 = t < 0.6 || t > 4.8 ? 0 : ((t - 0.6) / 1.4) % 1, p2 = t < 7 || t > 11.2 ? 0 : ((t - 7) / 1.4) % 1, p = p1 || p2, lk = learned(t, 0.6, 3, 1.4), hk = learned(t, 7, 3, 1.4), dxx = M ? 44 : 66, col = second ? C.rust : C.teal;
  cap(names[second ? 1 : 0], M ? 6 : 10, 24, '', second ? C.rust : C.teal); const lock = S(t, 5.6, 6.2);
  node(dxx, y, M ? 76 : 104, 52, data[second ? 1 : 0](), col, p > 0 && p < 0.25 ? 0.6 : 0.1); for (let i = 0; i < layers; i++) { const x = lx + (i + 0.5) * lg; wire([[i ? x - lg + (M ? 11 : 17) : dxx + (M ? 38 : 52), y], [x - (M ? 13 : 19), y]], soft, 1.3); weights(x, y, M ? 14 : 24, 84, 21 + i * 40, 77 + i * 40, lk, C.plum, M ? 2 : 3, 8); }
  const last = lx + (layers - 0.5) * lg + (M ? 11 : 17), fwd = [[dxx + 30, y], [hx - 12, y]]; pulse(fwd, p / 0.45, col, 5);
  // the two heads: the old one leaves, the new one arrives
  heads.forEach((h, s) => { const k = s ? change : 1 - change; if (k <= 0.01) return; const oy = (s ? -1 : 1) * (1 - k) * (M ? 60 : 70), n = h.length, gap = min(30, 130 / n); g.ctx.globalAlpha = k; wire([[last, y], [hx - 22, y + oy]], soft, 1.3); weights(hx, y + oy, M ? 14 : 24, 84, s ? 305 : 260, s ? 330 : 290, s ? hk : lk, s ? C.rust : C.teal, M ? 2 : 3, 8); h.forEach((o, i) => { const oyy = y + oy + (i - (n - 1) / 2) * gap; line(hx + (M ? 13 : 18), y + oy + (i - (n - 1) / 2) * min(gap, 18), hx + (M ? 26 : 44), oyy, soft, 1.2); typeof o === 'number' ? stars(hx + (M ? 34 : 54) + o * (M ? 7 : 8.8), oyy, o, o, 1, M ? 6.5 : 8) : node(hx + (M ? 76 : 106), oyy, M ? 100 : 120, 44, o, s ? C.rust : C.teal, p > 0.4 && p < 0.7 ? 0.8 : 0.1); }); g.ctx.globalAlpha = 1; });
  // training: everything first, later only the new end
  const by = y + 64, bx1 = second ? hx - 20 : lx + 4, bx2 = hx + 20; if (t < 4.9 || t > 6.4) { line(bx1, by, bx2, by, C.ochre, 2.5); line(bx1, by, bx1, by - 7, C.ochre, 2.5); line(bx2, by, bx2, by - 7, C.ochre, 2.5); text(second ? tr('trained', '학습') : tr('all layers trained', '모든 layer를 학습'), (bx1 + bx2) / 2, by + 20, 14, C.ochre, { al: 'center', w: 600 }); const q = (p - 0.6) / 0.4; if (q > 0) disc(lerp(bx2, bx1, clamp(q)), by, 5, C.ochre); }
  if (lock) { const a = lx + 4, b = last + 2; line(a, by, b, by, alpha(C.faint, lock), 2.5); line(a, by, a, by - 7, alpha(C.faint, lock), 2.5); line(b, by, b, by - 7, alpha(C.faint, lock), 2.5); text(tr('kept, frozen', '유지 (freeze)'), (a + b) / 2, by + 20, 14, alpha(C.muted, lock), { al: 'center', w: 600 }); }
}
export const addLayer = {
  size: [[720, 230], [400, 230]],
  dur: 13, still: 11.8,
  steps: [
    [0, 'Pre-training on movie reviews: all layers learn, and the output layer has 3 classes.', '영화 리뷰로 pre-training: 모든 layer가 학습하고, output layer의 class는 3개입니다.'],
    [5, 'For course reviews the output layer is replaced by a new one with 5 classes.', '강의 리뷰에서는 output layer를 class가 5개인 새 layer로 바꿉니다.'],
    [7, 'The other layers are frozen. Only the new output layer is trained.', '나머지 layer는 freeze합니다. 새 output layer만 학습합니다.'],
  ],
  draw(t) { swapHead(t, { data: [() => tr('Movie\nreviews', '영화\n리뷰'), () => tr('Course\nreviews', '강의\n리뷰')], layers: 3, heads: [[1, 2, 3], [1, 2, 3, 4, 5]], names: ['Pre-training', 'Fine-tuning'] }); },
};
export const sharedLayers = {
  size: [[720, 230], [400, 230]],
  dur: 13, still: 11.8,
  steps: [
    [0, 'Pre-training: the whole network learns task A.', 'Pre-training: network 전체가 Task A를 학습합니다.'],
    [5, 'The layers are kept. Only the end of the network is replaced for task B.', 'Layer는 그대로 두고, network의 끝부분만 Task B에 맞게 바꿉니다.'],
    [7, 'Fine-tuning: the new end learns task B on top of the features learned for A.', 'Fine-tuning: 새로 붙인 끝부분이 A에서 배운 feature 위에서 Task B를 학습합니다.'],
  ],
  draw(t) { swapHead(t, { data: [() => tr('Data A', '데이터 A'), () => tr('Data B', '데이터 B')], layers: 4, heads: [['Task A'], ['Task B']], names: ['Pre-training', 'Fine-tuning'] }); },
};

/* ---------- more data, better fit: real least-squares fits of a degree-7 polynomial ---------- */
const truth = (x) => 0.62 * sin(3.4 * x) + 0.28 * cos(7 * x), SAMPLE = [...Array(120)].map((_, i) => { const x = -1 + 2 * hash(i * 1.7 + 3), u = hash(i + 0.31) + hash(i + 7.7) + hash(i + 55.1) - 1.5; return [x, truth(x) + 0.36 * u]; });
/** Solves (XᵀX + λI) w = Xᵀy for the first n points by Gaussian elimination. */
const fit = (n) => { const d = 8, A = [...Array(d)].map((_, i) => [...Array(d + 1)].map((_, j) => (j === i ? 1e-3 : 0))); for (const [x, y] of SAMPLE.slice(0, n)) for (let i = 0; i < d; i++) { for (let j = 0; j < d; j++) A[i][j] += x ** (i + j); A[i][d] += y * x ** i; } for (let i = 0; i < d; i++) for (let r = 0; r < d; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let j = i; j <= d; j++) A[r][j] -= f * A[i][j]; } const w = A.map((r, i) => r[d] / r[i]); const at = (x) => w.reduce((s, v, i) => s + v * x ** i, 0); let e = 0; for (let i = 0; i <= 100; i++) e += (at(-1 + i / 50) - truth(-1 + i / 50)) ** 2 / 101; return { n, line: [...Array(61)].map((_, i) => at(-1 + i / 30)), err: e ** 0.5 }; };
const FITS = [4, 6, 8, 10].map(fit), MANY = [4, 8, 14, 22, 32, 45, 60, 80, 100, 120].map(fit);
export const dataPerformance = {
  size: [[720, 300], [400, 480]],
  dur: 13, still: 12,
  steps: [
    [0, 'Two copies of the same model learn the dashed curve from noisy points, one from 10 points, the other from 120.', '같은 모델 두 개가 noise가 섞인 점으로 점선 곡선을 배웁니다. 하나는 점 10개, 다른 하나는 120개를 씁니다.'],
    [5, 'With more data the model comes closer to the truth, and its error is smaller.', '데이터가 많을수록 모델이 실제 곡선에 가까워지고 오차가 작아집니다.'],
  ],
  draw(t) {
    const { C, W, M, ctx } = g, pw = M ? 384 : 344, ph = M ? 176 : 224; [[FITS, C.teal, tr('little data', '적은 데이터')], [MANY, C.rust, tr('much data', '많은 데이터')]].forEach(([F, col, name], s) => {
      const x0 = M ? 8 : 8 + s * 360, y0 = 34 + (M ? s * 238 : 0), i = min(F.length - 1, floor(clamp((t - 0.8) / 9) * F.length)), f = F[i], X = (x) => x0 + ((x + 1) / 2) * pw, Y = (v) => y0 + ph / 2 - v * ph * 0.42; box(x0, y0, pw, ph, C.sheet, C.line, 1, 6); text(name, x0, y0 - 11, 15, C.ink, { w: 600 }); text(`n = ${f.n}`, x0 + pw, y0 - 11, 15, col, { al: 'right', w: 700 });
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, pw, ph); ctx.clip(); ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]); ctx.strokeStyle = C.faint; ctx.beginPath(); for (let q = 0; q <= 60; q++) ctx.lineTo(X(-1 + q / 30), Y(truth(-1 + q / 30))); ctx.stroke(); ctx.setLineDash([]); SAMPLE.slice(0, f.n).forEach(([x, y]) => disc(X(x), Y(y), 3, alpha(col, 0.45))); ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.beginPath(); f.line.forEach((v, q) => ctx.lineTo(X(-1 + q / 30), Y(clamp(v, -3, 3)))); ctx.stroke(); ctx.restore();
      text(tr(`error ${f.err.toFixed(2)}`, `오차 ${f.err.toFixed(2)}`), x0 + pw, y0 + ph + 21, 14.5, C.ink, { al: 'right', w: 600 });
    });
  },
};

/* ---------- labels are rare ---------- */
export const labeledUnlabeled = {
  size: [[720, 290], [400, 370]],
  dur: 11, still: 9.4,
  steps: [
    [0, 'Most text comes without a label. Someone has to read a text to give it one, here a star.', '텍스트에는 대부분 label이 없습니다. 사람이 읽고 label을 달아야 합니다. 여기서는 별로 표시합니다.'],
    [4, 'Sorted by label, the unlabeled pile is far larger.', 'Label이 있는지로 나누면 label이 없는 쪽이 훨씬 많습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, cols = M ? 12 : 20, n = M ? 96 : 108, dw = M ? 31 : 33.5, dh = M ? 30 : 34, x0 = M ? 14 : 24, y0 = M ? 46 : 40, k = S(t, 4, 6.4), lab = (i) => i % 9 === 4, L = [...Array(n).keys()].filter(lab), U = [...Array(n).keys()].filter((i) => !lab(i));
    const seen = clamp((t - 0.4) / 2.6) * n; for (let i = 0; i < n; i++) { if (i > seen) break; const has = lab(i), j = has ? L.indexOf(i) : U.indexOf(i), lc = M ? 2 : 3, uc = M ? 9 : 15, a = [x0 + (i % cols) * dw, y0 + floor(i / cols) * dh], b = has ? [x0 + (j % lc) * dw, y0 + floor(j / lc) * dh] : [x0 + (cols - uc) * dw + (j % uc) * dw, y0 + floor(j / uc) * dh], x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k), col = has ? C.ochre : C.teal, w = M ? 22 : 24, h = M ? 24 : 27; box(x, y, w, h, alpha(col, has ? 0.2 : 0.1), alpha(col, has ? 1 : 0.6), 1, 2); if (has) star(x + w / 2, y + h / 2, 7.5, C.ochre, C.ochre); else for (let q = 0; q < 4; q++) line(x + 4, y + 6 + q * 5, x + (q === 3 ? 13 : w - 4), y + 6 + q * 5, alpha(C.teal, 0.55), 1.3); }
    text('Labeled', x0, y0 - 14, 15.5, alpha(C.ink, k), { w: 600 }); text('Unlabeled', x0 + (M ? 3 : 5) * dw, y0 - 14, 15.5, alpha(C.ink, k), { w: 600 });
  },
};

/* ---------- self-supervised: the text itself gives input and target ---------- */
const GUESS = [['the', 0.02], ['dog', 0.18], ['friend', 0.71]]; // made-up predictions and probabilities; the loss is −ln p
export const selfSupervised = {
  size: [[720, 330], [400, 500]],
  dur: 15, still: 13.4,
  steps: [
    [0, 'Unlabeled text is enough: the last word is hidden and becomes the target.', 'Label이 없는 텍스트면 됩니다. 마지막 단어를 가리면 그 단어가 target이 됩니다.'],
    [3, 'The model predicts the hidden word. The loss is −ln p of the target word.', '모델이 가려진 단어를 예측합니다. Loss는 target 단어의 확률 p에 대한 −ln p입니다.'],
    [6.4, 'The loss updates the model, and the next prediction is better.', 'Loss로 모델을 update하면 다음 예측이 더 좋아집니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, soft = alpha(C.ink, 0.45), base = 'Learning from deeplearning.ai is like watching the sunset with my best', q = clamp((t - 2.6) / 3.8, 0, 2.999), i = floor(q), p = t < 2.6 ? 0 : t > 13.2 ? 1 : ((t - 2.6) / 3.8) % 1, [word, prob] = GUESS[i], loss = -Math.log(prob), fs = 14, take = S(t, 0.9, 2.2);
    const D = M ? [30, 34, 340, 66] : [190, 34, 340, 66], I = M ? [6, 172, 236, 88] : [10, 172, 250, 72], m = M ? [90, 344] : [370, 208], pr = M ? [226, 344] : [500, 208], T = M ? [322, 196] : [640, 122], L = M ? [340, 344] : [640, 208];
    text('Unlabeled data', D[0], 24, 15, C.ink, { w: 600 }); box(...D, alpha(C.ochre, 0.12), C.ochre, 1.4, 5); let hid = [0, 0]; para(`${base} friend.`, D[0] + 12, D[1] + 21, D[2] - 20, fs, 19, (w, x, y) => { if (w === 'friend.') hid = [x, y]; else text(w, x, y, fs, C.ink); }); box(hid[0] - 3, hid[1] - 14, 47, 19, alpha(C.rust, 0.25), C.rust, 1, 3); text('friend.', hid[0], hid[1], fs, C.ink);
    text('Input', I[0], I[1] - 9, 15, C.teal, { w: 600 }); box(...I, alpha(C.teal, 0.1), C.teal, 1.4, 5); let gap = [0, 0]; para(`${base} ____`, I[0] + 12, I[1] + 22, I[2] - 20, fs, 20, (w, x, y) => { if (w === '____') gap = [x, y]; text(w, x, y, fs, alpha(C.ink, take), { w: w === '____' ? 700 : 400 }); });
    wire(M ? [[60, D[1] + D[3]], [60, I[1] - 24]] : [[D[0], 66], [100, 66], [100, I[1] - 26]], soft); wire(M ? [[T[0], D[1] + D[3]], [T[0], T[1] - 42]] : [[D[0] + D[2], 66], [T[0], 66], [T[0], T[1] - 37]], soft); if (take > 0 && take < 1) { const [x, y] = [lerp(hid[0], T[0] - 20, take), lerp(hid[1], T[1] + 5, take)]; text('friend', x, y, 15, C.rust, { w: 700 }); }
    text('Target', T[0], T[1] - 25, 15, C.rust, { al: 'center', w: 600 }); box(T[0] - 44, T[1] - 16, 88, 32, alpha(C.rust, 0.14), C.rust, 1.3, 5); if (take >= 1) text('friend', T[0], T[1] + 1, 15, C.ink, { ...mid, w: 600 });
    const upd = (i + S(p, 0.86, 1)) / 3, w1 = M ? [[90, I[1] + I[3]], [90, m[1] - 32]] : [[I[0] + I[2], m[1]], [m[0] - 54, m[1]]], w2 = [[m[0] + 52, m[1]], [pr[0] - 44, m[1]]], w3 = [[pr[0] + 42, m[1]], [L[0] - (M ? 38 : 48), m[1]]], w4 = [[T[0], T[1] + 16], [T[0], L[1] - 24]], back = [[L[0], L[1] + 24], [L[0], L[1] + 62], [m[0], L[1] + 62], [m[0], m[1] + 32]]; for (const w of [w1, w2, w3, w4]) wire(w, soft); wire(back, alpha(C.plum, 0.7), 1.6, [5, 4]);
    pulse(w1, p / 0.18, C.teal, 5); pulse(w2, (p - 0.24) / 0.12, C.teal, 5); pulse(w3, (p - 0.42) / 0.12, C.teal, 5); pulse(w4, (p - 0.4) / 0.14, C.rust, 5); pulse(back, (p - 0.66) / 0.22, C.plum, 6); weights(...m, 88, 46, 21, 77, upd, C.plum); text('Model', m[0] + (M ? -46 : 0), m[1] + (M ? 54 : -38), 14.5, C.ink, { al: M ? 'left' : 'center', w: 600 });
    const s1 = p > 0.34 || (i > 0 && p < 0.02), s2 = p > 0.54; text('prediction', pr[0], m[1] - 28, 13, C.muted, { al: 'center' }); box(pr[0] - 40, m[1] - 17, 80, 34, alpha(C.teal, s1 ? 0.18 : 0.04), alpha(C.teal, s1 ? 1 : 0.35), 1.2, 5); if (s1) text(word, pr[0], m[1] + 1, 15, C.ink, { ...mid, w: 600 }); node(...L, M ? 74 : 92, 44, s2 ? `Loss\n${loss.toFixed(2)}` : 'Loss', C.plum, p > 0.54 && p < 0.7 ? 1 : 0, 14); text('Update', (m[0] + L[0]) / 2, L[1] + 55, 14, C.plum, { al: 'center', w: 600 });
    text('p(friend)', M ? 6 : 200, M ? 452 : 312, 14, C.muted); const bx = M ? 74 : 268, bw = M ? 230 : 300, by = M ? 441 : 301, shown = p > 0.34 ? prob : i ? GUESS[i - 1][1] : 0; box(bx, by, bw, 13, C.soft, null, 0, 2); box(bx, by, bw * shown, 13, C.teal, null, 0, 2); text(shown ? shown.toFixed(2) : '', bx + bw + 10, by + 12, 14.5, C.ink, { w: 700 });
  },
};

/* ---------- one pre-trained model, one copy per task ---------- */
export const downstreamTasks = {
  size: [[720, 306], [400, 366]],
  dur: 12, still: 10.8,
  steps: [
    [0, 'A model is pre-trained once.', '모델을 한 번 pre-training합니다.'],
    [3, 'A copy of its weights is the starting point for every downstream task.', '이 weight를 복사해 각 downstream task의 출발점으로 씁니다.'],
    [5.4, 'Fine-tuning then changes each copy a little, on the data of its own task.', '그다음 fine-tuning으로 복사본마다 자기 task의 데이터에 맞춰 조금씩 바뀝니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, top = [W / 2, 72], ty = M ? 246 : 200, X = (i) => (M ? 68 + i * 132 : 130 + i * 230), copy = S(t, 3, 4.6), tune = learned(t, 5.6, 3, 1.4), pre = learned(t, 0.3, 3, 0.8), names = ['Translation', 'Summarization', 'Q & A'], col = [C.teal, C.ochre, C.rust], mw = M ? 92 : 124;
    weights(...top, mw, 60, 21, 77, pre, C.plum); cap('Pre-training', M ? 6 : 10, 28); cap('Fine-tuning', M ? 6 : 10, M ? 166 : 150); line(0, 126, W, 126, C.line, 1.4, [6, 5]);
    for (let i = 0; i < 3; i++) { const x = X(i), p = t < 5.6 || t > 9.8 ? 0 : ((t - 5.6) / 1.4) % 1, by = ty + 88; arrow(top[0] + (i - 1) * 40, top[1] + 38, x, ty - 40, alpha(C.ink, 0.35), 1.5); weights(copy < 1 ? lerp(top[0], x, copy) : x, copy < 1 ? lerp(top[1], ty, copy) : ty, mw, 60, 77, 400 + i * 50, copy < 1 ? 0 : tune * 0.45, copy < 1 ? C.plum : col[i]); text(names[i], x, ty + 56, M ? 13.5 : 15, C.ink, { al: 'center', w: 600 });
      box(x - 26, by - 14, 52, 26, alpha(col[i], 0.16), col[i], 1, 3); for (let q = 0; q < 3; q++) line(x - 20, by - 8 + q * 7, x + (q === 2 ? 4 : 20), by - 8 + q * 7, alpha(col[i], 0.8), 1.4); pulse([[x + 40, by], [x + mw / 2 + 0, by], [x + mw / 2 - 4, ty + 34]], p, col[i], 5); }
    weights(...top, mw, 60, 21, 77, pre, C.plum);
  },
};
