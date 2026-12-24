/** Figures for the posts on vectors and on rotating blocks. r is rust, s is teal, a result is plum, i is ochre, j is moss. */
import { g, PI, S, abs, alpha, arrow, box, clamp, cos, disc, floor, hypot, lerp, line, max, min, round, sin, text, tr } from './kit.js';

const PANEL = 232; // width of the table beside the plane in the wide layout
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k], mul = (a, k) => [a[0] * k, a[1] * k], O = [0, 0];
const tenth = (v) => round(v * 10) / 10; // the numbers shown must agree with each other
const num = (v, d = 0) => { const s = abs(v).toFixed(d); return v < 0 && +s !== 0 ? `−${s}` : s; };
const len = (v) => num(hypot(...v), 2), dir = (v) => (hypot(...v) < 0.02 ? '–' : `${(round((Math.atan2(v[1], v[0]) * 180) / PI) + 360) % 360}°`);

/** A piece of the plane drawn to scale, with a line at every integer. `view` = [x0, y0, x1, y1] has to fit. Returns the map to the canvas. */
function plane(view, rows, axes, k = 1, hide) {
  const { C, W, H, M } = g, w = M ? W : W - PANEL, h = M ? H - 40 - rows * 28 : H, u = min((w - 8) / (view[2] - view[0]), (h - 8) / (view[3] - view[1]));
  const X = w / 2 - (u * (view[0] + view[2])) / 2, Y = h / 2 + (u * (view[1] + view[3])) / 2, P = ([x, y]) => [X + x * u, Y - y * u];
  box(1, 1, w - 2, h - 2, C.sheet, C.line, 1, 6);
  for (let x = Math.ceil((8 - X) / u); X + x * u < w - 4; x++) line(X + x * u, 2, X + x * u, h - 2, axes && !x ? C.faint : alpha(C.line, 0.55 * k), 1);
  for (let y = Math.ceil((Y - h + 8) / u); Y - y * u > 4; y++) line(2, Y - y * u, w - 2, Y - y * u, axes && !y ? C.faint : alpha(C.line, 0.55 * k), 1);
  if (axes) for (let v = -9; v < 10; v++) if (v) {
    if (v !== hide && X + v * u > 14 && X + v * u < w - 12) text(num(v), X + v * u, Y + 16, 13, alpha(C.faint, k), { al: 'center' });
    if (Y - v * u > 14 && Y - v * u < h - 10) text(num(v), X - 7, Y - v * u + 4, 13, alpha(C.faint, k), { al: 'right' });
  }
  return Object.assign(P, { u, h });
}
const vec = (P, a, v, col, k = 1, w = 3) => arrow(...P(a), ...P(add(a, v)), col, w, k);
const dots = (P, a, v, col, w = 2) => line(...P(a), ...P(add(a, v)), col, w, [2, 6]);
/** Name of a vector, beside its middle; `side` is the distance, to the left of its direction if positive. */
function name(P, a, v, s, col, side = 17, at = 0.5) {
  const [x, y] = P(add(a, v, at)), d = hypot(...v) || 1, size = g.M ? 18 : 20;
  text(s, x - (v[1] / d) * side, y - (v[0] / d) * side, size, col, { it: 1, al: 'center', bl: 'middle' });
}
/** The numbers beside (wide) or below (narrow) the plane. A row is [name, colour, first, second, opacity]. */
function table(head, rows, top = 0) {
  const { C, W, H, M } = g, n = rows.length, x = M ? 22 : W - PANEL + 22, r = W - (M ? 22 : 6), dy = M ? 28 : 36, y = M ? H - 14 - (n - 1) * dy : H / 2 - ((n - 1) * dy) / 2 + 14 + top, mid = lerp(x, r, M ? 0.62 : 0.6);
  head.forEach(([s, col, it], i) => text(s, i ? r : mid, y - dy + (M ? 3 : 4), it ? 18 : 14, col || C.muted, { al: 'right', it }));
  line(x, y - dy + 11, r, y - dy + 11, C.line, 1);
  rows.forEach(([s, col, a, b, k = 1], i) => { const Y = y + i * dy; text(s, x, Y, 18, alpha(col, k), { it: 1 }); text(a, mid, Y, 16, alpha(C.ink, k), { al: 'right' }); text(b, r, Y, 16, alpha(C.ink, k), { al: 'right' }); });
}
const polar = () => [[tr('length', '길이')], [tr('direction', '방향')]], parts = () => [['i', g.C.ochre, 1], ['j', g.C.moss, 1]];

/* ---------- adding two vectors, one stage after the other ---------- */
const R = [-1.7, 2], Q = [0.35, 2.2], SUM = add(R, Q), VIEW = [-2.6, -0.45, 1.6, 4.6];
const scene = (H, narrow, dur, still, steps, draw) => ({ size: [[720, H], [400, narrow]], dur, still, steps, draw });
/** Position after a fraction k of the way along the vectors, taken one after the other. */
const along = (vs, k) => { let p = O; for (const [i, v] of vs.entries()) p = add(p, v, clamp(k * vs.length - i)); return p; };
/** A dot on its way; it fades out on arrival (k = 1) so that the arrowhead stays visible. */
const walker = (P, p, col, k = 0) => { const [x, y] = P(p), a = 1 - S(k, 0.97, 1); disc(x, y, 8, alpha(g.C.sheet, a)); disc(x, y, 6, alpha(col, a)); };

const TIPS = [[1, 1.4], [1.3, 3.6], [-0.5, 1.5], R];
export const vectorR = scene(300, 340, 10, 9, [
  [0, 'An arrow that starts at the origin has a length and a direction. Its tip may be anywhere.', '원점에서 시작하는 화살표에는 길이와 방향이 있습니다. 화살표의 끝은 어디에 있어도 됩니다.'],
  [6.4, 'We pick one of them and call it r.', '그중 하나를 골라 r이라고 부릅니다.'],
], (t) => {
  const { C } = g, P = plane(VIEW, 1);
  let tip = mulTip(t); const done = S(t, 6.2, 6.8);
  vec(P, O, tip, C.rust, S(t, 0.2, 1)); disc(...P(O), 4, C.ink);
  name(P, O, tip, 'r', alpha(C.rust, done), 18); table(polar(), [['r', C.rust, len(tip), dir(tip), S(t, 0.4, 1)]]);
});
function mulTip(t) { let p = TIPS[0]; for (let i = 1; i < 4; i++) { const k = S(t, -0.2 + i * 1.6, 1.2 + i * 1.6); p = [lerp(p[0], TIPS[i][0], k), lerp(p[1], TIPS[i][1], k)]; } return p; }

export const vectorS = scene(300, 368, 10, 8.5, [
  [0, 'r stays where it is. A second vector s starts at the same origin.', 'r은 그대로 두고, 같은 원점에서 시작하는 다른 vector s를 가져옵니다.'],
  [4, 'Each of them describes a move: so far in this direction, starting from the origin.', '두 vector는 각각 원점에서 어느 방향으로 얼마나 움직이는지를 나타냅니다.'],
], (t) => {
  const { C } = g, P = plane(VIEW, 2), k = S(t, 1, 2.8);
  vec(P, O, R, C.rust); name(P, O, R, 'r', C.rust, 18); vec(P, O, Q, C.teal, k); name(P, O, Q, 's', alpha(C.teal, S(t, 2.4, 3)), -18); disc(...P(O), 4, C.ink);
  const f = S(t, 4.2, 6.6); if (t > 4) { walker(P, mul(R, f), C.rust, f); walker(P, mul(Q, f), C.teal, f); }
  table(polar(), [['r', C.rust, len(R), dir(R)], ['s', C.teal, len(Q), dir(Q), S(t, 2.2, 2.8)]]);
});

export const moveTailToTip = scene(300, 368, 10, 8.5, [
  [0, 'Both vectors start at the origin. Now s is moved, without turning or stretching it.', '두 vector 모두 원점에서 시작합니다. 이제 s를 돌리거나 늘이지 않고 그대로 옮깁니다.'],
  [5.4, 'The tail of s sits on the tip of r. Length and direction are unchanged, so it is still s.', 's의 시작점이 r의 끝에 놓였습니다. 길이와 방향이 그대로이므로 여전히 s입니다.'],
], (t) => {
  const { C } = g, P = plane(VIEW, 2), a = mul(R, S(t, 1.4, 5));
  vec(P, O, R, C.rust); name(P, O, R, 'r', C.rust, 18); dots(P, O, Q, alpha(C.teal, 0.8));
  for (let i = 0; i < 4; i++) { const q = mul(R, i / 4); if (a[1] > q[1] + 0.1) vec(P, q, Q, alpha(C.teal, 0.16), 1, 2); }
  vec(P, a, Q, C.teal); name(P, a, Q, 's', C.teal, t < 1.4 ? -18 : lerp(-18, 18, S(t, 1.4, 2.4))); disc(...P(O), 4, C.ink); disc(...P(a), 4.5, C.teal);
  table(polar(), [['r', C.rust, len(R), dir(R)], ['s', C.teal, len(Q), dir(Q)]]);
});

export const vectorSum = scene(300, 396, 12, 10.5, [
  [0, 'Follow r from the origin, then follow s from there.', '원점에서 r을 따라간 다음, 그 자리에서 s를 따라갑니다.'],
  [4.8, 'The arrow from the origin straight to the end point is the sum r + s.', '원점에서 도착점까지 곧바로 이은 화살표가 합 r + s입니다.'],
  [7.2, 'Both ways end at the same point.', '두 길은 같은 점에서 끝납니다.'],
], (t) => {
  const { C } = g, P = plane(VIEW, 3), k = S(t, 5, 6.6);
  dots(P, O, Q, alpha(C.teal, 0.8)); vec(P, O, R, C.rust); name(P, O, R, 'r', C.rust, 18); vec(P, R, Q, C.teal); name(P, R, Q, 's', C.teal, 18);
  vec(P, O, SUM, C.plum, k, 3.5); name(P, O, SUM, 'r + s', alpha(C.plum, S(t, 6, 6.6)), -30, 0.55); disc(...P(O), 4, C.ink);
  if (t < 5) { const f = clamp((t - 0.8) / 3.4); walker(P, along([R, Q], f), C.ink, f); } else if (t > 7.2) { const f = S(t, 7.4, 10); walker(P, along([R, Q], f), C.ink, f); walker(P, mul(SUM, f), C.plum, f); }
  table(polar(), [['r', C.rust, len(R), dir(R)], ['s', C.teal, len(Q), dir(Q)], ['r + s', C.plum, len(SUM), dir(SUM), S(t, 6, 6.6)]]);
});

export const sumOrder = scene(300, 368, 13, 11.5, [
  [0, 'r first and then s: this is r + s.', 'r을 먼저 따라가고 s를 따라가면 r + s입니다.'],
  [3.6, 'The other order, s first and then r, takes the other two sides of a parallelogram.', '순서를 바꿔 s를 먼저 따라가고 r을 따라가면 평행사변형의 나머지 두 변을 지납니다.'],
  [7.6, 'Both routes end at the same point, so r + s = s + r.', '두 경로가 같은 점에서 끝나므로 r + s = s + r입니다.'],
], (t) => {
  const { C } = g, P = plane(VIEW, 2), a = clamp((t - 0.5) / 2.6), b = clamp((t - 4) / 3), both = S(t, 7.6, 8.4);
  vec(P, O, R, C.rust, clamp(a * 2)); vec(P, R, Q, C.teal, clamp(a * 2 - 1)); vec(P, O, Q, C.teal, clamp(b * 2)); vec(P, Q, R, C.rust, clamp(b * 2 - 1));
  name(P, O, R, 'r', C.rust, 18); if (a > 0.6) name(P, R, Q, 's', C.teal, 18); if (b > 0.1) name(P, O, Q, 's', C.teal, -18); if (b > 0.6) name(P, Q, R, 'r', C.rust, -18);
  vec(P, O, SUM, C.plum, both, 3.5); disc(...P(O), 4, C.ink);
  if (t < 3.6) walker(P, along([R, Q], a), C.ink, a); else if (t < 7.6) walker(P, along([Q, R], b), C.ink, b); else { const f = S(t, 8.4, 11); walker(P, along([R, Q], f), C.ink, f); walker(P, along([Q, R], f), C.ink, f); }
  table(polar(), [['r + s', C.plum, len(SUM), dir(SUM), S(a, 0.9, 1)], ['s + r', C.plum, len(SUM), dir(SUM), S(b, 0.9, 1)]]);
});

/* ---------- multiplying by a scalar ---------- */
const V = [1.5, 0.7], WIDE = [-1.9, -1.15, 4.9, 2.7];
export const scalarThree = scene(260, 306, 11, 9, [
  [0, 'One copy of r is attached to its tip, then another.', 'r의 끝에 r을 하나 더 이어 붙이고, 다시 하나를 더 붙입니다.'],
  [5, 'r + r + r is 3r: three times the length, the same direction.', 'r + r + r이 3r입니다. 길이는 3배이고 방향은 같습니다.'],
], (t) => {
  const { C } = g, P = plane(WIDE, 2), low = [0.16, -0.34], n = 1 + S(t, 0.8, 2.4) + S(t, 2.8, 4.4);
  dots(P, O, low, alpha(C.plum, S(t, 5, 5.4)), 1.5); dots(P, mul(V, 3), low, alpha(C.plum, S(t, 6.4, 6.8)), 1.5);
  if (t > 0.8) vec(P, mul(V, S(t, 0.8, 2.4)), V, C.rust); if (t > 2.8) vec(P, mul(V, 1 + S(t, 2.8, 4.4)), V, C.rust); vec(P, O, V, C.rust); disc(...P(O), 4, C.ink);
  name(P, O, V, 'r', C.rust); if (t > 2.4) name(P, V, V, 'r', C.rust); if (t > 4.4) name(P, mul(V, 2), V, 'r', C.rust);
  vec(P, low, mul(V, 3), C.plum, S(t, 5, 6.6), 3.5); name(P, low, mul(V, 3), '3r', alpha(C.plum, S(t, 6, 6.6)), -20);
  table(polar(), [['r', C.rust, len(V), dir(V)], [n < 2.99 ? `${num(n, 1)} · r` : '3r', C.plum, len(mul(V, tenth(n))), dir(V)]]);
});

export const scalarNegative = scene(260, 306, 12, 10, [
  [0, 'Let the scalar c shrink from 3. The arrow c · r stays on the same line.', '스칼라 c를 3에서부터 줄여 봅니다. 화살표 c · r은 같은 직선 위에 있습니다.'],
  [4.6, 'Below zero the arrow points the other way.', 'c가 0보다 작아지면 화살표가 반대쪽을 향합니다.'],
  [7.4, 'At c = −1 the length is that of r and the direction is opposite. This is −r.', 'c = −1이면 길이는 r과 같고 방향은 반대입니다. 이것이 −r입니다.'],
], (t) => {
  const { C, M } = g, P = plane(WIDE, 2), c = 3 - 2 * S(t, 0.8, 3) - S(t, 3.4, 4.6) - S(t, 4.6, 7), v = mul(V, c);
  line(...P(mul(V, -1.25)), ...P(mul(V, 3.25)), C.line, 1.5, [5, 5]); vec(P, O, V, alpha(C.rust, 0.55), 1, 2); name(P, O, V, 'r', C.rust, 18);
  if (abs(c) > 0.01) vec(P, O, v, C.plum, 1, 3.5); disc(...P(O), 5, C.ink);
  if (c < -0.99) name(P, O, v, '−r', C.plum, 18); else if (c > 1.6) name(P, mul(V, 1), add(v, V, -1), 'c · r', C.plum, -20);
  table(polar(), [['r', C.rust, len(V), dir(V)], [`${num(c, 1)} · r`, C.plum, len(mul(V, tenth(c))), dir(v)]]); if (!M) text(`c = ${num(c, 1)}`, g.W - PANEL + 22, 44, 20, C.plum, { w: 600 });
});

/* ---------- a coordinate system ---------- */
const I = [1, 0], J = [0, 1];
export const basisVectors = scene(290, 356, 11, 9.5, [
  [0, 'i and j both have length 1. i points to the right, j points up.', 'i와 j는 둘 다 길이가 1입니다. i는 오른쪽, j는 위쪽을 향합니다.'],
  [3.4, 'Laid end to end, copies of i mark 1, 2, 3 on one axis, and copies of j do the same on the other.', 'i를 이어 붙이면 한 축에 1, 2, 3이 표시되고, j를 이어 붙이면 다른 축에도 똑같이 표시됩니다.'],
  [7.2, 'Every point of the plane now has two coordinates.', '이제 평면의 모든 점에 좌표가 두 개씩 생깁니다.'],
], (t) => {
  const { C } = g, P = plane([-0.75, -0.65, 4.4, 3.45], 2, t > 7, S(t, 6.6, 7.6));
  for (let q = 1; q < 4; q++) { const k = S(t, 2.6 + q * 0.9, 3.4 + q * 0.9); if (q < 4 && k > 0) for (const [e, col] of [[I, C.ochre], [J, C.moss]]) { const a = mul(e, q - 1 + k); vec(P, a, e, alpha(col, 0.6), 1, 2.5); if (t < 7) text(`${q}`, ...P(add(mul(e, q), e === I ? [0, -0.26] : [-0.2, -0.05])), 14, alpha(C.muted, k), { al: 'center' }); } }
  vec(P, O, I, C.ochre, S(t, 0.2, 1.2), 4); vec(P, O, J, C.moss, S(t, 1, 2), 4); disc(...P(O), 4, C.ink);
  { const s = 0.17, k = S(t, 2, 2.6); line(...P([s, 0]), ...P([s, s]), alpha(C.muted, k), 1.25); line(...P([0, s]), ...P([s, s]), alpha(C.muted, k), 1.25); }
  name(P, O, I, 'i', alpha(C.ochre, S(t, 0.8, 1.2)), 16, 0.55); name(P, O, J, 'j', alpha(C.moss, S(t, 1.6, 2)), -16, 0.6);
  table(polar(), [['i', C.ochre, '1', '0°', S(t, 0.8, 1.2)], ['j', C.moss, '1', '90°', S(t, 1.6, 2)]]);
});

const A = [3, 2], B = [-1, 2];
const basis = (P) => { vec(P, O, I, g.C.ochre, 1, 2.5); vec(P, O, J, g.C.moss, 1, 2.5); };
export const components = scene(290, 340, 11, 9, [
  [0, 'Three steps of i, then two steps of j.', 'i 방향으로 세 번, 그다음 j 방향으로 두 번 움직입니다.'],
  [5, 'The sum of the two parts is r = 3i + 2j, written [3, 2].', '두 부분을 더한 vector가 r = 3i + 2j이고, [3, 2]로 적습니다.'],
], (t) => {
  const { C } = g, P = plane([-0.7, -0.75, 4.1, 2.9], 1, 1), q = min(3, floor((t - 0.6) / 0.8) + 1), w = clamp(floor((t - 3.2) / 0.8) + 1, 0, 2);
  for (let i = 0; i < 3; i++) vec(P, [i, 0], I, C.ochre, S(t, 0.6 + i * 0.8, 1.2 + i * 0.8), 3.5); for (let i = 0; i < 2; i++) vec(P, [3, i], J, C.moss, S(t, 3.2 + i * 0.8, 3.8 + i * 0.8), 3.5);
  name(P, O, [3, 0], '3i', alpha(C.ochre, S(t, 2.6, 3)), 16); name(P, [3, 0], [0, 2], '2j', alpha(C.moss, S(t, 4.2, 4.6)), -20);
  vec(P, O, A, C.rust, S(t, 5, 6.6), 3.5); name(P, O, A, 'r', alpha(C.rust, S(t, 6.2, 6.7)), 18); disc(...P(O), 4, C.ink); if (t > 6.5) text('[3, 2]', ...P([3.05, 2.2]), 17, C.rust, { al: 'center', w: 600 });
  table(parts(), [['r', C.rust, `${max(0, q)}`, `${w}`, S(t, 0.4, 0.8)]]);
});

export const scaleComponents = scene(330, 372, 14, 5.4, [
  [0, 'r = [3, 2]. Multiplying r by c multiplies both components by c.', 'r = [3, 2]입니다. r에 c를 곱하면 두 component에 모두 c가 곱해집니다.'],
  [4, 'c = 2: [2 × 3, 2 × 2] = [6, 4].', 'c = 2이면 [2 × 3, 2 × 2] = [6, 4]입니다.'],
  [6.8, 'Down to c = −1: [−3, −2]. Same length as r, opposite direction.', 'c를 −1까지 줄이면 [−3, −2]입니다. 길이는 r과 같고 방향은 반대입니다.'],
], (t) => {
  const { C, M } = g, c = 1 + S(t, 1.2, 3.8) - 3 * S(t, 6.8, 10), P = plane([-4, -2.9, 7, 4.7], 2, 1, 1, c < 0 && round(3 * c)), v = mul(A, c);
  dots(P, O, [v[0], 0], C.ochre, 3); dots(P, [v[0], 0], [0, v[1]], C.moss, 3); if (abs(c) > 0.02) vec(P, O, v, C.plum, 1, 3.5);
  vec(P, O, A, C.rust, 1, 2.5); name(P, O, A, 'r', C.rust, 18); disc(...P(O), 4, C.ink);
  if (abs(c - 2) < 0.01) name(P, O, v, '2r', C.plum, 18, 0.8); if (c < -0.99) name(P, O, v, '−r', C.plum, 18, 0.7);
  const live = tenth(c) % 1 ? 1 : 0; table(parts(), [['r', C.rust, '3', '2'], [`${num(tenth(c), live)} · r`, C.plum, num(3 * tenth(c), live), num(2 * tenth(c), live)]]);
});

export const addComponents = scene(330, 416, 12, 10, [
  [0, 'r = [3, 2] and s = [−1, 2]. s moves to the tip of r.', 'r = [3, 2], s = [−1, 2]입니다. s를 r의 끝으로 옮깁니다.'],
  [4.2, 'From the tip of r, s goes 1 back along i and 2 up along j.', 's는 r의 끝에서 i 방향으로 1만큼 돌아가고 j 방향으로 2만큼 올라갑니다.'],
  [7, 'r + s = [3 − 1, 2 + 2] = [2, 4]: the components simply add.', 'r + s = [3 − 1, 2 + 2] = [2, 4]입니다. Component끼리 더하면 됩니다.'],
], (t) => {
  const { C } = g, P = plane([-1.8, -0.7, 4.3, 4.6], 3, 1), a = mul(A, S(t, 1, 3.6)), k = S(t, 7, 8.6);
  basis(P); vec(P, O, A, C.rust); name(P, O, A, 'r', C.rust, -18); dots(P, O, B, alpha(C.teal, 0.8));
  dots(P, A, [B[0] * S(t, 4.3, 5.2), 0], C.ochre, 3); dots(P, [2, 2], [0, 2 * S(t, 5.3, 6.4)], alpha(C.moss, t > 5.3 ? 1 : 0), 3);
  if (t > 4.6) text('−1', ...P([2.6, 2.1]), 15, C.ochre, { al: 'center', w: 600 }); if (t > 5.8) text('+2', ...P([2.24, 2.62]), 15, C.moss, { al: 'center', w: 600 });
  vec(P, a, B, C.teal); name(P, a, B, 's', C.teal, -18); vec(P, O, add(A, B), C.plum, k, 3.5); name(P, O, add(A, B), 'r + s', alpha(C.plum, S(t, 8, 8.6)), 30, 0.62); disc(...P(O), 4, C.ink);
  table(parts(), [['r', C.rust, '3', '2'], ['s', C.teal, '−1', '2'], ['r + s', C.plum, '2', '4', S(t, 7.6, 8.4)]]);
});

export const subtractComponents = scene(310, 400, 13, 11, [
  [0, 'r − s means r + (−s). First s = [−1, 2] is multiplied by −1.', 'r − s는 r + (−s)입니다. 먼저 s = [−1, 2]에 −1을 곱합니다.'],
  [3.8, '−s = [1, −2] moves to the tip of r.', '−s = [1, −2]를 r의 끝으로 옮깁니다.'],
  [7, 'r − s = [3 + 1, 2 − 2] = [4, 0].', 'r − s = [3 + 1, 2 − 2] = [4, 0]입니다.'],
], (t) => {
  const { C } = g, P = plane([-1.8, -2.3, 4.9, 2.7], 3, 1), c = 1 - 2 * S(t, 0.9, 3.2), a = mul(A, S(t, 4, 6.4)), v = mul(B, c), k = S(t, 7, 8.6);
  basis(P); vec(P, O, A, C.rust); name(P, O, A, 'r', C.rust, 18); if (t > 0.9) { dots(P, O, B, alpha(C.teal, 0.8)); name(P, O, B, 's', C.teal, 18); }
  if (t > 6.4) vec(P, O, mul(B, -1), alpha(C.teal, 0.25), 1, 2);
  if (abs(c) > 0.02) vec(P, a, v, C.teal); if (t <= 0.9) name(P, O, B, 's', C.teal, 18); if (c < -0.6) name(P, a, v, '−s', C.teal, 20);
  vec(P, O, [4, 0], C.plum, k, 4); name(P, O, [4, 0], 'r − s', alpha(C.plum, S(t, 8, 8.6)), -36, 0.62); disc(...P(O), 4, C.ink);
  table(parts(), [['r', C.rust, '3', '2'], [c < 0 ? '−s' : 's', C.teal, c < 0 ? '1' : '−1', c < 0 ? '−2' : '2'], ['r − s', C.plum, '4', '0', S(t, 7.6, 8.4)]]);
});

/* ---------- rotating points around the origin ---------- */
const PIECE = [[1, 1], [4, 1], [4, 2], [2, 2], [2, 3], [1, 3]], CUTS = [[[2, 1], [2, 2]], [[3, 1], [3, 2]], [[1, 2], [2, 2]]], DOT = [4, 1]; // outline of four cells, and the lines between them
const turn = ([x, y], a) => [x * cos(a) + y * sin(a), -x * sin(a) + y * cos(a)]; // clockwise
export const pointRotation = scene(380, 492, 14, 3, [
  [0, 'Every point of the block turns around the origin, so the whole block travels on a circle.', '블록의 모든 점이 원점을 중심으로 돌기 때문에 블록 전체가 원을 그리며 이동합니다.'],
  [3.4, 'For quarter turns no sine or cosine is needed: swap the coordinates or change their signs.', '90도 단위로 돌 때는 sin, cos을 계산하지 않고 좌표를 바꾸거나 부호만 바꾸면 됩니다.'],
], (t) => {
  const { C, W, H, M } = g, P = plane([-4.7, -4.7, 4.7, 4.7], 3, 1), q = min(3, floor((t - 0.6) / 3.2)), k = t < 0.6 ? 0 : q + S(t - 0.6 - q * 3.2, 0, 1.8), a = (k * PI) / 2, at = k % 1 ? -1 : k % 4;
  const shape = (ang, fill, edge, w) => { const { ctx } = g; ctx.beginPath(); PIECE.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...P(turn(p, ang)))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } CUTS.forEach(([b, c]) => line(...P(turn(b, ang)), ...P(turn(c, ang)), edge, 1)); ctx.beginPath(); PIECE.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...P(turn(p, ang)))); ctx.closePath(); ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); };
  for (let i = 0; i <= min(3, floor(k + 0.001)); i++) shape((i * PI) / 2, alpha(C.teal, 0.1), alpha(C.teal, 0.45), 1);
  { const { ctx } = g, [x, y] = P(O), a0 = -Math.atan2(DOT[1], DOT[0]); ctx.strokeStyle = alpha(C.rust, 0.6); ctx.lineWidth = 1.5; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(x, y, hypot(...DOT) * P.u, a0, a0 + a); ctx.stroke(); ctx.setLineDash([]); }
  const p = turn(DOT, a); line(...P(O), ...P(p), alpha(C.rust, 0.5), 1.5); shape(a, alpha(C.teal, 0.4), C.teal, 2); vec(P, O, turn(I, a), C.ochre, 1, 2.5); vec(P, O, turn(J, a), C.moss, 1, 2.5);
  disc(...P(O), 5, C.ink); disc(...P(p), 6, C.rust);
  const rows = [['90°', '(y, −x)', '(1, −4)'], ['180°', '(−x, −y)', '(−4, −1)'], ['270°', '(−y, x)', '(−1, 4)']], x = M ? 22 : W - PANEL + 22, dy = M ? 28 : 36, y0 = M ? H - 14 - 2 * dy : H / 2 - dy + 14;
  if (at > 0) box(x - 8, y0 + (at - 1) * dy - 21, (M ? W - 22 : W - 6) - x + 14, 29, alpha(C.rust, 0.14), null, 0, 5);
  if (!M) text(tr('clockwise', '시계 방향'), x, y0 - dy - 26, 14, C.muted);
  table([['(x, y)'], ['(4, 1)', C.rust]], rows.map((r, i) => [r[0], C.ink, r[1], r[2], k > i + 0.99 ? 1 : 0.4]));
});

/* ---------- rotating a block inside its own square: the seven tetrominoes ---------- */
const SHAPES = [[4, '1,0 1,1 1,2 1,3'], [3, '0,0 1,0 1,1 1,2'], [3, '0,2 1,0 1,1 1,2'], [2, '0,0 0,1 1,0 1,1'], [3, '0,1 0,2 1,0 1,1'], [3, '0,1 1,0 1,1 1,2'], [3, '0,0 0,1 1,1 1,2']];
const quarter = ([r, c], n) => [c, n - 1 - r]; // the rule of the post
const STATES = SHAPES.map(([n, s]) => { const all = [s.split(' ').map((q) => q.split(',').map(Number))]; for (let i = 1; i < 4; i++) all.push(all[i - 1].map((q) => quarter(q, n))); return [n, all]; });
export const blockRotation = scene(330, 500, 16, 2.6, [
  [0, 'The block turns inside its own n × n square, around the centre of that square. Here n = 3.', '블록이 자기 n × n 정사각형 안에서 그 중심을 기준으로 회전합니다. 여기서는 n = 3입니다.'],
  [4, 'Each quarter turn sends row r, column c to row c, column n − 1 − r. Four turns bring the block back.', '90도 돌 때마다 r행 c열은 c행 n − 1 − r열로 갑니다. 네 번 돌면 처음으로 돌아옵니다.'],
  [8, 'The long block needs a 4 × 4 square, so its centre lies between the cells.', '긴 블록은 4 × 4 정사각형이 필요하므로 회전 중심이 칸과 칸 사이에 있습니다.'],
], (t) => {
  const { C, W, H, M } = g, which = t < 8 ? 1 : 0, [n, st] = STATES[which], q = min(3, floor((t % 8) / 2)), f = S((t % 8) % 2, 0.35, 1.25), state = (q + (f > 0.5 ? 1 : 0)) % 4;
  // the large block, one cell of which is followed
  const s = M ? 156 : 186, bx = M ? 14 : 16, by = M ? 14 : 30, u = s / n, mid = [bx + s / 2, by + s / 2], { ctx } = g;
  box(bx, by, s, s, C.sheet, C.ink, 1.25); for (let i = 1; i < n; i++) { line(bx + i * u, by, bx + i * u, by + s, C.line, 1); line(bx, by + i * u, bx + s, by + i * u, C.line, 1); }
  ctx.save(); ctx.translate(...mid); ctx.rotate((f * PI) / 2);
  st[q].forEach(([r, c], i) => box(c * u - s / 2 + 2, r * u - s / 2 + 2, u - 4, u - 4, i ? alpha(C.teal, 0.55) : C.rust, i ? C.teal : C.rust, 1.25, 3)); ctx.restore();
  disc(...mid, 7, C.sheet); disc(...mid, 4.5, C.ink);
  const from = st[q][0], to = quarter(from, n), tx = M ? bx + s + 20 : bx, ty = M ? by + 30 : by + s + 32, cell = (p) => `(${p[0]}, ${p[1]})`;
  text(`n = ${n}`, tx, ty, 16, C.ink, { w: 600 }); text(`(r, c) → (c, n − 1 − r)`, tx, ty + (M ? 32 : 27), M ? 16 : 17, C.muted); text(`${cell(from)} → ${cell(to)}`, tx, ty + (M ? 64 : 54), M ? 18 : 19, C.rust, { w: 600 });
  // every state of every block
  const x0 = M ? 48 : 262, y0 = M ? 200 : 32, cw = (W - x0 - 4) / 7, ch = M ? 72 : 72, z = M ? 12 : 14;
  if (!M) text(tr('turns', '회전'), x0 - 4, y0 - 12, 13, C.muted, { al: 'right' }); box(x0 + 1, y0 + state * ch + 2, W - x0 - 3, ch - 5, alpha(C.rust, 0.1), null, 0, 6);
  for (let i = 0; i < 4; i++) text(`${i * 90}°`, x0 - 5, y0 + (i + 0.5) * ch, 13.5, i === state ? C.rust : C.muted, { al: 'right', bl: 'middle', w: i === state ? 600 : 400 });
  STATES.forEach(([m, all], j) => all.forEach((cells, i) => {
    const X = x0 + (j + 0.5) * cw - (m * z) / 2, Y = y0 + (i + 0.5) * ch - (m * z) / 2; box(X, Y, m * z, m * z, C.sheet, C.line, 1);
    cells.forEach(([r, c]) => box(X + c * z + 0.75, Y + r * z + 0.75, z - 1.5, z - 1.5, j === which && i === state ? C.rust : alpha(C.teal, 0.6))); disc(X + (m * z) / 2, Y + (m * z) / 2, 2.6, C.sheet); disc(X + (m * z) / 2, Y + (m * z) / 2, 1.7, C.ink);
  }));
});
