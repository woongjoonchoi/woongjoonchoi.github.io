/**
 * The Research page film: from the problems being computed, through agents and models and the
 * Transformer block they share, down the system layers to the hardware.
 *
 * Every frame is a pure function of time (draw(t)), so it can be scrubbed, paused and looped.
 * The flow is a baked lattice-Boltzmann run (scripts/bake-flow.mjs); the renderer,
 * the planner and the scheduler really run. No measured results or unpublished methods appear here.
 */
const FW = 1600, DUR = 56; // FW: width of the flow field
let W = 1600, H = 1000, M = false, ko = false; // M: portrait layout for phones
const TAU = Math.PI * 2, { sin, cos, abs, min, max, floor, hypot, PI, exp, sqrt, round } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a)), sm = (k) => k * k * (3 - 2 * k), S = (t, a, b) => sm(seg(t, a, b));
const io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2), mod = (a, n) => ((a % n) + n) % n;
const rng = (s) => () => ((s = (s + 0x6d2b79f5) | 0), (() => { let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; })());
const h1 = (n) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };

const THEMES = {
  light: { bg: '#ffffff', sheet: '#fafafa', ink: '#111111', muted: '#4a4a4a', faint: '#6e6e6e', line: '#cccccc', soft: '#e5e5e5', rust: '#b3263f', ochre: '#c08512', teal: '#006f95', moss: '#3b6b30', plum: '#74539b', deep: '#aaaaaa', sky: '#e3e8ea', shadow: '#1c2226' },
  dark: { bg: '#141414', sheet: '#1c1c1c', ink: '#ebebeb', muted: '#b0b0b0', faint: '#8c8c8c', line: '#444444', soft: '#2d2d2d', rust: '#ee7f8e', ochre: '#e6b85c', teal: '#4fb0d2', moss: '#6da35a', plum: '#b394dc', deep: '#626262', sky: '#262b2e', shadow: '#08090a' },
};
let C = THEMES.light, ctx, quiet = 0; // quiet: labels are left out (overview)
const hexes = {}; const rgb = (h) => (hexes[h] ??= [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const A = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${clamp(a)})`; };
const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => round(lerp(v, y[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
const SERIF = "'STIX Two Text Variable', 'Noto Serif KR', Georgia, serif", SANS = "'Inter Variable', 'Pretendard Variable', Pretendard, system-ui, sans-serif";
const kinds = () => [C.ochre, C.rust, C.plum, C.teal, C.moss]; // one hue per model family

/* Names of fields and layers stay in English on both versions of the site; the rest is translated. */
const KO = {
  'Simulate, render, decide': '시뮬레이션하고, 그리고, 결정하기', 'the world keeps changing, seen or not': '세상은 보든 보지 않든 계속 변합니다',
  'the world as the observer sees it': '관측자의 눈에 보이는 세상', 'choose a move from what has been seen': '본 것만으로 다음 움직임을 고릅니다', state: '상태', observation: '관측', action: '행동',
  vertices: '꼭짓점', pixels: '픽셀', light: '빛',
  'Agents hand out the work': '에이전트가 일을 나눕니다', 'split a goal into jobs and send': '목표를 작은 작업으로 나눠', 'each to the first free model': '먼저 비는 모델에 보냅니다',
  'detect, then segment': '찾은 뒤 영역을 나눕니다', 'follow a clip, frame by frame': '영상을 프레임 단위로 읽습니다', 'one token at a time': '토큰을 하나씩 만듭니다', 'noise becomes a picture': '잡음이 그림이 됩니다', 'denoise all frames together': '모든 프레임을 함께 복원합니다',
  'A ball leaves': '공이 손을', 'the hand,': '떠나', 'rises,': '떠올랐다가', 'and drops': '떨어져', 'into the hoop.': '골대로 들어간다',
  'One block underneath all of them': '모두의 아래에 있는 하나의 블록', 'tokens read each other': '토큰이 서로를 읽습니다', 'each token is reworked': '토큰을 하나씩', 'on its own': '따로 변환합니다',
  Inference: '추론', 'one new token per pass, earlier keys and values kept': '한 번에 토큰 하나, 앞의 key와 value는 재사용', Training: '학습', 'all tokens at once, then': '모든 토큰을 한꺼번에, 그다음', 'gradients back up': 'gradient가 되돌아갑니다',
  'How it runs, layer by layer': '어떻게 실행되는가, 한 층씩', 'a cheaper form, same answer': '같은 답을 더 싼 형태로', 'split it, then agree': '나눠서 계산하고 맞추기', 'fuse small operations': '작은 연산을 하나로', 'keep every stream busy': '모든 stream을 쉬지 않게', 'map memory, share devices': '메모리를 배치하고 장치를 나누기', 'cells, caches and wires': '연산 셀, 캐시, 배선',
  Problems: '문제', 'Agents and models': '에이전트와 모델', Systems: '시스템 계층', 'simulation, graphics,': '시뮬레이션, 그래픽스,', 'decision and control': '의사결정과 제어', 'vision, language,': '비전, 언어,', 'image and video': '이미지와 영상', 'shared by these models,': '이 모델들이 함께 쓰고,', 'in inference and training': '추론과 학습에 모두 쓰임', 'from the algorithm': '알고리즘에서', 'down to the hardware': '하드웨어까지',
};
const tr = (s) => (ko && KO[s]) || s;

/* ---------- small drawing helpers ---------- */
const text = (s, x, y, size, col, o = {}) => { if (quiet && !o.keep) return; s = tr(s); ctx.font = `${o.it && !ko ? 'italic ' : ''}${o.w || 400} ${size}px ${o.sans ? SANS : SERIF}`; ctx.textAlign = o.al || 'left'; ctx.textBaseline = o.bl || 'alphabetic'; ctx.fillStyle = col; ctx.fillText(s, x, y); };
const pair = (name, sub, x, y, size = 28) => { text(name, x, y, size, C.ink); const w = ctx.measureText(tr(name)).width; text(sub, x + w + 12, y, 20, C.muted, { sans: 1 }); return x + w + 12 + (quiet ? 0 : ctx.measureText(tr(sub)).width); };
const line = (x1, y1, x2, y2, col, w = 1) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
const disc = (x, y, r, col) => { if (r <= 0) return; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const ring = (x, y, r, col, w = 1, a = 0, b = TAU) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r, a, b); ctx.stroke(); };
const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
const poly = (p, close) => { ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); if (close) ctx.closePath(); };
const at = (x, y, fn, s = 1) => { ctx.save(); ctx.translate(x, y); if (s !== 1) ctx.scale(s, s); fn(); ctx.restore(); };
const bez = (p, k) => { const m = 1 - k, a = m * m * m, b = 3 * m * m * k, c = 3 * m * k * k, d = k * k * k; return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]]; };
const bezPath = (p) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.bezierCurveTo(...p.slice(2)); };
const buf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); return { c, x, w, h, im: x.createImageData(w, h) }; };

/* ================= A. One world: simulate it, see it, decide in it =================
 * A river flows past a rock. An observer travels along it: the simulation moves the world, the
 * renderer draws what the observer sees, and the planner picks a move using only cells the
 * observer has looked at. The move changes the observer's place in the world, and so on. */
const NX = 240, NY = 64, NF = 30, SX = FW / NX, SY = 5.9, BAND = 116; // cells; band: the world from above
const ROCK = [40.5, 32, 5.7, 9], SIGHT = 60, FOV = 0.62; // rock: x, y, radius, height; FOV: tan of half the view angle
const shore = (x, far) => (far ? 58.5 : 5.5) + 1.3 * sin(x * 0.13 + (far ? 2 : 0)) + 0.6 * sin(x * 0.31);
const TREES = Array.from({ length: 58 }, (_, i) => { const far = i % 2, x = -4 + (i >> 1) * 8.6 + 5 * h1(i); return [x, shore(x, far) + (far ? 1 : -1) * (1.4 + 3.2 * h1(i + 70)), 4.5 + 4.5 * h1(i + 140)]; });
let flow, trip; const flowBuf = buf(NX, NY), seenBuf = buf(NX, NY), mask = buf(NX, NY), fv = new Float32Array(NX * NY), fgx = new Float32Array(NX * NY), fgy = new Float32Array(NX * NY);
const setFlow = (ph) => { const p = mod(ph, NF), a = floor(p), b = (a + 1) % NF, k = p - a; for (let i = 0; i < NX * NY; i++) fv[i] = (lerp(flow[a * NX * NY + i], flow[b * NX * NY + i], k) - 128) / 127; };
const flowPhase = (t) => (t * 510) / DUR; // 17 whole periods, so the film loops without a jump
const fs = (x, y) => { if (x < 0 || y < 0 || x >= NX - 1 || y >= NY - 1) return 0; const i = floor(x), j = floor(y), u = x - i, v = y - j, o = j * NX + i; return (fv[o] * (1 - u) + fv[o + 1] * u) * (1 - v) + (fv[o + NX] * (1 - u) + fv[o + NX + 1] * u) * v; };
/** The visible region from a pose: a fan of rays that stop at the rock. */
function sight([x, y, th], far = SIGHT) { const p = [[x, y]], half = Math.atan(FOV); for (let k = 0; k <= 36; k++) { const a = th + lerp(-half, half, k / 36), dx = cos(a), dy = sin(a), ox = ROCK[0] - x, oy = ROCK[1] - y, m = ox * dx + oy * dy, q = m * m - (ox * ox + oy * oy - ROCK[2] ** 2); const d = m > 0 && q > 0 ? min(far, m - sqrt(q) + 1.5) : far; p.push([x + dx * d, y + dy * d]); } return p; }
/** 0–255 per cell: how recently it was in view. */
function look(poseAt) { const x = mask.x; x.fillStyle = '#000'; x.fillRect(0, 0, NX, NY); for (let j = 88; j >= 0; j -= 4) { const p = poseAt(j); if (!p) continue; const g = j ? round(200 * (1 - j / 92)) : 255; x.fillStyle = `rgb(${g},${g},${g})`; x.beginPath(); sight(p).forEach((q) => x.lineTo(q[0], q[1])); x.fill(); } return x.getImageData(0, 0, NX, NY).data; }

/* Sampling-based planner: many futures from the current pose, keep the cheapest. */
const HZ = 26, NR = 34, STEP = 0.79, REACH = 2.1, GOALS = [[66, 48], [16, 32], [66, 15], [150, 20], [222, 32], [150, 44]];
function makeTrip() {
  const r = rng(11), path = [], fans = []; let x = 126, y = 41, th = PI, om, g = 0;
  for (let s = 0; s < 800; s++) {
    if (s % 5 === 0) {
      if (hypot(GOALS[g][0] - x, GOALS[g][1] - y) < 24) g = (g + 1) % GOALS.length;
      path.push([x, y, th]); const seen = look((j) => path[path.length - 1 - j]), G = GOALS[g], F = []; path.pop(); setFlow(flowPhase(s / 10));
      const cost = (X, Y) => { const i = clamp(round(Y), 0, NY - 1) * NX + clamp(round(X), 0, NX - 1), e = 40 * exp(-(hypot(X - ROCK[0], Y - ROCK[1]) - ROCK[2]) / 2.6); return min(e, 300) + 14 * max(0, 12 - Y) + 14 * max(0, Y - 52) + 14 * max(0, X - 232) + (seen[i * 4] ? 9 * abs(fv[i]) : 3); }; // unseen cells: a flat price for not knowing
      let best = 1e9, bi = 0;
      for (let k = 0; k < NR; k++) { const w0 = (k / (NR - 1) - 0.5) * 3.2 + (r() - 0.5) * 0.3, w1 = (r() - 0.5) * 2.8, pts = [x, y]; let X = x, Y = y, T = th, c = 0; for (let h = 1; h < HZ; h++) { T += lerp(w0, w1, h / HZ) * 0.1; X += cos(T) * REACH; Y += sin(T) * REACH; pts.push(X, Y); c += cost(X, Y); } c += hypot(G[0] - X, G[1] - Y) * 3; if (c < best) { best = c; bi = k; } F.push({ pts, c, w0, w1 }); }
      fans.push({ F, bi, G }); om = F[bi];
    }
    path.push([x, y, th]); th += (lerp(om.w0, om.w1, (s % 5) / HZ) * 0.1 * STEP) / REACH; x += cos(th) * STEP; y += sin(th) * STEP;
  }
  // Close the loop where the trip comes back to its starting pose.
  let n = 560, bd = 1e9; for (let s = 420; s < 795; s += 5) { const p = path[s], d = hypot(p[0] - path[0][0], p[1] - path[0][1]) + 16 * (1 - cos(p[2] - path[0][2])); if (d < bd) { bd = d; n = s; } }
  const turn = round((path[n][2] - path[0][2]) / TAU) * TAU, gap = path[n].map((v, i) => path[0][i] - v + (i === 2 ? turn : 0));
  for (let s = n - 60; s < n; s++) { const k = sm((s - n + 60) / 60); path[s] = path[s].map((v, i) => v + gap[i] * k); }
  return { path: path.slice(0, n), fans, n, turn };
}
function pose(s) { const { path, n, turn } = trip, i = floor(s), k = s - i, a = path[mod(i, n)], b = path[mod(i + 1, n)], w = mod(i + 1, n) === 0 ? turn : 0; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2] + w, k)]; }

/* The renderer. Sky and hills are fixed, so they are painted once as (direction, height). */
const AZ = 2048, EL = 256, ELM = 0.5, sky = new Uint8Array(AZ * EL * 3), len = (a, b) => sqrt(a * a + b * b); // Math.hypot is slow in inner loops
const SH = 512, shores = [0, 1].map((far) => Float32Array.from({ length: SH * 4 }, (_, i) => shore(i / 4 - SH / 2, far))), bankAt = (x, y) => { const i = clamp(floor((x + SH / 2) * 4), 0, SH * 4 - 1); return max(shores[0][i] - y, y - shores[1][i]); };
const ridges = (az) => [0.115 + 0.04 * sin(az * 3 + 1.2) + 0.022 * sin(az * 7) + 0.008 * sin(az * 19), 0.07 + 0.026 * sin(az * 4 + 2) + 0.014 * sin(az * 11 + 1) + 0.005 * sin(az * 31), 0.034 + 0.012 * sin(az * 6 + 4) + 0.007 * sin(az * 17) + 0.003 * sin(az * 53)];
function makeSky() {
  const low = rgb('#f0bd88'), high = rgb('#8fa6a8'), glow = rgb('#f7d59d'), sun = rgb('#fff0cc'), hills = [['#b98a74', 0.86], ['#85655c', 0.92], ['#4d4a47', 0.95]].map(([c, k]) => [rgb(c), k]);
  for (let a = 0, o = 0; a < AZ; a++) { const az = (a / AZ) * TAU, R = ridges(az);
    for (let e = 0; e < EL; e++) { const v = (e / EL) * ELM, d = len(az - PI + 0.2, v - 0.185), k = S(v, 0.06, 0.42), g = 0.9 * exp(-d * 4.2), q = d < 0.05 ? S(0.05 - d, 0, 0.004) : 0;
      for (let i = 0; i < 3; i++, o++) { let c = lerp(low[i], high[i], k); c = lerp(c, glow[i], g); c = lerp(c, sun[i], q); for (let n = 0; n < 3; n++) if (v < R[n]) c = lerp(c, hills[n][0][i], hills[n][1]); sky[o] = c; } } }
}
const VW1 = 640, VH1 = 364, HOR = 0.4, EYE = 4.6, views = [buf(400, 228), buf(128, 73), buf(280, 160)], coarse = buf(40, 23);
const STONE = [[92, 78, 70], [214, 170, 128]], DEEP = [46, 84, 90], SAND = [[196, 164, 122], [128, 124, 82]], FIR = [54, 66, 54], HAZE = [226, 184, 142];
function render(v, [cx, cy, th], t, from) {
  for (let i = NX; i < NX * NY - NX; i++) { fgx[i] = (fv[i + 1] - fv[i - 1]) * 0.25; fgy[i] = (fv[i + NX] - fv[i - NX]) * 0.25; }
  const { w, h } = v, d = v.im.data, fx = cos(th), fy = sin(th), kz = (2 * FOV * h) / w, rx = cx - ROCK[0], ry = cy - ROCK[1], R2 = ROCK[2] ** 2, Z2 = ROCK[3] ** 2;
  const near = TREES.map(([x, y, z]) => { const a = x - cx, b = y - cy; return { dp: a * fx + b * fy, sd: -a * fy + b * fx, z }; }).filter((q) => q.dp > 2).sort((a, b) => a.dp - b.dp);
  for (let i = max(0, floor(from * w) - 16); i < w; i++) {
    const u = (((i + 0.5) / w) * 2 - 1) * FOV, dx = fx - fy * u, dy = fy + fx * u, hl = len(dx, dy), ai = floor((Math.atan2(dy, dx) / TAU + 1) * AZ) & (AZ - 1), firs = near.filter((q) => abs(u * q.dp - q.sd) < q.z * 0.3), nf = firs.length;
    const qa = (dx * dx + dy * dy) / R2, qb = (rx * dx + ry * dy) / R2, qc = (rx * rx + ry * ry) / R2 - 1, may = qb < 0 && qb * qb - qa * qc > -0.4;
    for (let j = 0; j < h; j++) {
      const o = (j * w + i) * 4, dz = (HOR - (j + 0.5) / h) * kz; let r, g, b, s = 1e9;
      if (dz < 0) s = EYE / -dz;
      let hit = 0; if (may) { const A2 = qa + (dz * dz) / Z2, B2 = qb + (EYE * dz) / Z2, C2 = qc + (EYE * EYE) / Z2, D = B2 * B2 - A2 * C2; if (D > 0) { const k = (-B2 - sqrt(D)) / A2; if (k > 0 && k < s) { hit = 1; s = k; } } }
      let fir = null; for (let n = 0; n < nf; n++) { const q = firs[n]; if (q.dp > s) break; const z = EYE + dz * q.dp; if (z <= 0 || z >= q.z) continue; const c = z / q.z, tier = 1 - 0.35 * (c * 4 - floor(c * 4)); if (abs(u * q.dp - q.sd) < q.z * 0.27 * (1 - c) * tier + 0.12) { fir = q; break; } }
      if (fir) { const k = clamp(fir.dp / 190), l = 1 + 0.25 * sin(fir.sd * 9 + j); r = lerp(FIR[0] * l, HAZE[0], k); g = lerp(FIR[1] * l, HAZE[1], k); b = lerp(FIR[2] * l, HAZE[2], k); }
      else if (hit) { const X = rx + dx * s, Y = ry + dy * s, Z = EYE + dz * s; let nx = X / R2 + 0.035 * sin(Z * 2.3 + X), ny = Y / R2 + 0.035 * sin(X * 1.9 + Z * 1.2), nz = Z / Z2 + 0.02 * sin(X * 2.7 + Y * 2.2); const l = sqrt(nx * nx + ny * ny + nz * nz), q = clamp(0.3 + 0.5 * ((-nx * 0.72 - ny * 0.35 + nz * 0.6) / l) + 0.08 * sin(Z * 4 + X * 1.4)) * (0.55 + 0.45 * S(Z, 0, 1.6)); r = lerp(STONE[0][0], STONE[1][0], q); g = lerp(STONE[0][1], STONE[1][1], q); b = lerp(STONE[0][2], STONE[1][2], q); }
      else if (dz >= 0) { const e = (ai * EL + min(EL - 1, floor((dz / hl / ELM) * EL))) * 3; r = sky[e]; g = sky[e + 1]; b = sky[e + 2]; }
      else {
        const x = cx + dx * s, y = cy + dy * s, dist = s * hl, bank = bankAt(x, y), fog = dist / (dist + 260);
        if (bank > 0) { const k = clamp(S(bank, 0.4, 3.5) + 0.12 * sin(x * 2.1) * sin(y * 2.7)); r = lerp(SAND[0][0], SAND[1][0], k); g = lerp(SAND[0][1], SAND[1][1], k); b = lerp(SAND[0][2], SAND[1][2], k); }
        else { // water: the simulated field tilts the surface and tints the eddies
          let f = 0, gx = 0, gy = 0; if (x >= 0 && x < NX - 1 && y >= 0 && y < NY - 1) { const X = floor(x), Y = floor(y), p = x - X, q = y - Y, n = Y * NX + X, a = (1 - p) * (1 - q), b = p * (1 - q), c = (1 - p) * q, e = p * q; f = fv[n] * a + fv[n + 1] * b + fv[n + NX] * c + fv[n + NX + 1] * e; gx = fgx[n] * a + fgx[n + 1] * b + fgx[n + NX] * c + fgx[n + NX + 1] * e; gy = fgy[n] * a + fgy[n + 1] * b + fgy[n + NX] * c + fgy[n + NX + 1] * e; }
          if (dist < 80) { const det = 0.035 * (1 - dist / 80); gx += det * sin(x * 1.9 - t * 3.1 + y); gy += det * sin(y * 2.3 + x * 0.7 + t * 2.2); }
          const slope = -dz / hl, e2 = clamp(slope + (gx * dx + gy * dy) * 0.55, 0.002, ELM - 0.01), a = (ai + floor((gy * dx - gx * dy) * 80)) & (AZ - 1), e = (a * EL + floor((e2 / ELM) * EL)) * 3, fk = max(0, 1 - slope * 1.5), fr = 0.3 + 0.7 * fk * fk;
          let sr = sky[e], sg = sky[e + 1], sb = sky[e + 2]; if (may) { const A2 = qa + (dz * dz) / Z2, ox = rx + dx * s + gx * 6, oy = ry + dy * s + gy * 6, B2 = (ox * dx + oy * dy) / R2, C2 = (ox * ox + oy * oy) / R2 - 1; if (B2 < 0 && B2 * B2 - A2 * C2 > 0) { sr = 120; sg = 98; sb = 82; } }
          r = lerp(DEEP[0], sr, fr); g = lerp(DEEP[1], sg, fr); b = lerp(DEEP[2], sb, fr); const q = min(0.62, abs(f) * 0.85), foam = abs(f) > 0.04 ? 34 * max(0, sin(abs(f) * 16)) * min(1, abs(f) * 3) * (60 / (60 + dist)) : 0; if (f > 0) { r = lerp(r, 172, q); g = lerp(g, 76, q); b = lerp(b, 50, q); } else { r = lerp(r, 42, q); g = lerp(g, 108, q); b = lerp(b, 116, q); } r += foam; g += foam; b += foam; const wet = bank > -1.2 ? exp(-(bank * bank) / 0.12) : 0; r += 50 * wet; g += 46 * wet; b += 40 * wet;
        }
        r = lerp(r, HAZE[0], fog); g = lerp(g, HAZE[1], fog); b = lerp(b, HAZE[2], fog);
      }
      d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255;
    }
  }
  v.x.putImageData(v.im, 0, 0);
}
function drawView(p, t) { // the same picture at three stages of the pipeline: vertices, pixels, light
  const v = views[quiet ? 1 : M ? 2 : 0], [cx, cy, th] = p, fx = cos(th), fy = sin(th), sw = 0.045 * sin(t * 0.5), c1 = VW1 * (0.26 + sw), c2 = VW1 * (0.46 + sw), kz = (2 * FOV * VH1) / VW1; if (!(abs(t - v.at) < 0.03)) { render(v, p, t, c1 / VW1); v.at = t; } // at most ~30 pictures a second
  const P = (x, y, z) => { const a = x - cx, b = y - cy, dp = a * fx + b * fy; return dp < 1.5 ? null : [((-a * fy + b * fx) / dp / FOV + 1) * 0.5 * VW1, (HOR - (z - EYE) / dp / kz) * VH1]; };
  const run = (pts) => { let on = 0; for (const q of pts) { if (!q) { on = 0; continue; } if (on) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); on = 1; } };
  const clip = (a, b, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(a, 0, b - a, VH1); ctx.clip(); fn(); ctx.restore(); };
  rr(0, 0, VW1, VH1, 6); ctx.save(); ctx.clip();
  clip(0, c1, () => { ctx.fillStyle = mix(C.bg, C.soft, 0.45); ctx.fillRect(0, 0, VW1, VH1); const wz = (x, y) => -1.5 * abs(fs(x, y));
    for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const u = ((i / 40) * 2 - 1) * FOV, e = ridges(th + Math.atan(u))[k] * hypot(1, u); ctx.lineTo((i / 40) * VW1, (HOR - e / kz) * VH1); } ctx.strokeStyle = A(C.ink, 0.22 + 0.1 * k); ctx.lineWidth = 1; ctx.stroke(); }
    ctx.beginPath(); for (let x = -40; x <= 280; x += 4) if (abs(x - cx) < 90) { const q = []; for (let y = 6; y <= 58; y += 2) q.push(P(x, y, wz(x, y))); run(q); } for (let y = 6; y <= 58; y += 4) { const q = []; for (let x = cx - 90; x <= cx + 90; x += 2.5) q.push(P(x, y, wz(x, y))); run(q); } ctx.strokeStyle = A(C.ink, 0.34); ctx.lineWidth = 0.9; ctx.stroke();
    ctx.beginPath(); for (const [x, y, z] of TREES) { const a = P(x - fy * z * 0.27, y + fx * z * 0.27, 0), b = P(x + fy * z * 0.27, y - fx * z * 0.27, 0), c = P(x, y, z); if (a && b && c) { run([a, c, b, a]); run([c, [(a[0] + b[0]) / 2, a[1]]]); } } ctx.strokeStyle = A(C.ink, 0.42); ctx.stroke();
    ctx.beginPath(); for (let a = 0; a < 12; a++) run(Array.from({ length: 9 }, (_, k) => { const e = (k / 8) * PI * 0.5, q = (a / 12) * TAU; return P(ROCK[0] + ROCK[2] * cos(e) * cos(q), ROCK[1] + ROCK[2] * cos(e) * sin(q), ROCK[3] * sin(e)); })); for (let k = 0; k < 7; k++) { const e = (k / 8) * PI * 0.5; run(Array.from({ length: 25 }, (_, a) => P(ROCK[0] + ROCK[2] * cos(e) * cos((a / 24) * TAU), ROCK[1] + ROCK[2] * cos(e) * sin((a / 24) * TAU), ROCK[3] * sin(e)))); } ctx.strokeStyle = A(C.rust, 0.75); ctx.stroke(); });
  clip(c1, c2, () => { coarse.x.imageSmoothingEnabled = true; coarse.x.drawImage(v.c, 0, 0, coarse.w, coarse.h); ctx.imageSmoothingEnabled = false; ctx.drawImage(coarse.c, 0, 0, VW1, VH1); ctx.imageSmoothingEnabled = true; });
  clip(c2, VW1, () => { ctx.imageSmoothingQuality = 'low'; ctx.drawImage(v.c, 0, 0, VW1, VH1); }); ctx.restore();
  for (const c of [c1, c2]) line(c, -16, c, VH1, A(C.ink, 0.6), 1.2); const f = M ? 25 : 19;
  text('vertices', c1 - 10, -9, f, C.muted, { sans: 1, al: 'right' }); text('pixels', (c1 + c2) / 2, -9, f, C.muted, { sans: 1, al: 'center' }); text('light', c2 + 10, -9, f, C.muted, { sans: 1 });
}
const stone = () => (theme === 'dark' ? '#a88c76' : C.ink);
const eye = (r) => { disc(0, 0, r, C.ink); ctx.beginPath(); ctx.moveTo(r * 2.1, 0); ctx.lineTo(r * 0.75, -r * 0.8); ctx.lineTo(r * 0.75, r * 0.8); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); disc(0, 0, r * 0.42, C.rust); };
const wayTo = (fan, n, X, Y, p, age) => { ctx.beginPath(); if (p) ctx.moveTo(X(p[0]), Y(p[1])); for (let h = p ? floor((age * 5 * STEP) / REACH) + 1 : 0; h < n; h++) ctx.lineTo(X(fan.pts[2 * h]), Y(fan.pts[2 * h + 1])); };
function drawWorld(p, fan, seen, age) { // from above: all of it is computed, only part of it is in view
  const X = (x) => x * SX, Y = (y) => BAND + y * SY, P = rgb(C.rust), N = rgb(C.teal), d = flowBuf.im.data, m = seenBuf.im.data, blank = rgb(mix(C.bg, C.soft, 0.45)), known = rgb(mix(C.bg, C.sheet, 0.9));
  for (let y = 0; y < NY; y++) { const ey = S(y, 3, 11) * S(NY - 1 - y, 3, 11); for (let x = 0; x < NX; x++) { const i = y * NX + x, j = i * 4, q = fv[i] > 0 ? P : N, a = 255 * clamp(max(0, abs(fv[i]) - 0.04) ** 0.8 * 1.15) * ey * S(NX - 1 - x, 0, 26) * S(x, 32.5, 36.5), s = seen[j] / 255; for (let c = 0; c < 3; c++) d[j + c] = m[j + c] = q[c]; d[j + 3] = a * (0.2 + 0.8 * s); const k = (a / 255) * min(1, s * 1.15), g = min(1, s * 1.2); for (let c = 0; c < 3; c++) m[j + c] = lerp(lerp(blank[c], known[c], g), q[c], k); m[j + 3] = 255; } }
  flowBuf.x.putImageData(flowBuf.im, 0, 0); seenBuf.x.putImageData(seenBuf.im, 0, 0);
  const cone = sight(p).map(([x, y]) => [X(x), Y(y)]), g = ctx.createRadialGradient(...cone[0], 0, ...cone[0], SIGHT * SX); g.addColorStop(0, A(C.ochre, 0.34)); g.addColorStop(1, A(C.ochre, 0.06)); ctx.save(); ctx.beginPath(); ctx.rect(0, BAND, FW, NY * SY); ctx.clip(); poly(cone, 1); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low'; ctx.drawImage(flowBuf.c, 0, BAND, FW, NY * SY);
  const lit = new Path2D(), dim = new Path2D(), cell = (x, y, s) => { let q = 0; for (let j = y; j < y + s; j += max(1, s >> 2)) for (let i = x; i < x + s; i += max(1, s >> 2)) q = max(q, abs(fv[j * NX + i])); if (s > 4 && q > (s === 16 ? 0.13 : 0.35)) { const h = s / 2; cell(x, y, h); cell(x + h, y, h); cell(x, y + h, h); cell(x + h, y + h, h); } else (seen[((y + s / 2) * NX + x + s / 2) * 4] === 255 ? lit : dim).rect(X(x), Y(y), s * SX, s * SY); };
  for (let y = 0; y < NY; y += 16) for (let x = 0; x < NX; x += 16) cell(x, y, 16); ctx.lineWidth = 1; ctx.strokeStyle = A(C.ink, 0.08); ctx.stroke(dim); ctx.strokeStyle = A(C.ink, 0.22); ctx.stroke(lit);
  const e = ctx.createLinearGradient(0, BAND, 0, BAND + NY * SY); [[0, 1], [0.1, 0], [0.9, 0], [1, 1]].forEach(([q, a]) => e.addColorStop(q, A(C.bg, a))); ctx.fillStyle = e; ctx.fillRect(0, BAND - 2, FW, NY * SY + 4);
  for (const far of [0, 1]) { ctx.beginPath(); for (let x = 0; x <= NX; x += 3) ctx.lineTo(X(x), Y(shore(x, far))); ctx.strokeStyle = A(C.ink, 0.28); ctx.lineWidth = 1.2; ctx.stroke(); }
  for (const [x, y, z] of TREES) { const i = (clamp(round(y), 0, NY - 1) * NX + clamp(round(x), 0, NX - 1)) * 4; disc(X(x), Y(y), z * 1.15, A(C.moss, 0.28 + (0.6 * seen[i]) / 255)); }
  ctx.fillStyle = stone(); ctx.beginPath(); ctx.ellipse(X(ROCK[0]), Y(ROCK[1]), ROCK[2] * SX, ROCK[2] * SY, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(0, BAND, FW, NY * SY); ctx.clip(); line(...cone[0], ...cone[1], A(C.ink, 0.35), 1.2); line(...cone[0], ...cone[cone.length - 1], A(C.ink, 0.35), 1.2); ctx.restore(); wayTo(fan.F[fan.bi], HZ, X, Y, p, age); ctx.strokeStyle = C.rust; ctx.lineWidth = 3; ctx.stroke();
  at(...cone[0], () => { ctx.rotate(p[2]); eye(11); });
}
function drawMap(p, s, fan, age, seen) { // what the observer knows: seen cells only, and the futures tried on them
  const w = 670, h = VH1, k = 7.4, ox = w / 2 - clamp(p[0], w / 2 / k, NX - w / 2 / k) * k, oy = h / 2 - clamp(p[1], h / 2 / k, NY - h / 2 / k) * k, X = (x) => ox + x * k, Y = (y) => oy + y * k;
  ctx.save(); rr(0, 0, w, h, 6); ctx.clip(); ctx.fillStyle = mix(C.bg, C.soft, 0.45); ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = 'low'; ctx.drawImage(seenBuf.c, ox, oy, NX * k, NY * k);
  for (let y = 0; y < NY; y += 4) for (let x = 0; x < NX; x += 4) { const i = (y * NX + x) * 4, a = X(x), b = Y(y); if (a > 0 && a < w && !seen[i]) disc(a, b, 1.3, A(C.ink, 0.22)); }
  for (const [x, y, z] of TREES) { const i = (clamp(round(y), 0, NY - 1) * NX + clamp(round(x), 0, NX - 1)) * 4; if (seen[i]) disc(X(x), Y(y), z * 1.3, A(C.moss, (0.85 * seen[i]) / 255)); }
  const ri = (round(ROCK[1]) * NX + round(ROCK[0] + (p[0] > ROCK[0] ? 5 : -5))) * 4; if (seen[ri]) disc(X(ROCK[0]), Y(ROCK[1]), ROCK[2] * k, A(stone(), 0.35 + (0.65 * seen[ri]) / 255));
  ctx.lineCap = 'round'; for (let j = 60; j > 0; j -= 2) { const a = pose(s - j), b = pose(s - j + 2); line(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), A(C.ink, 0.45 * (1 - j / 60)), 2); }
  const n = max(2, floor(HZ * (0.35 + 0.65 * S(age, 0, 0.35)))), hi = min(...fan.F.map((f) => f.c)) + 70;
  fan.F.forEach((f, j) => { if (j === fan.bi) return; wayTo(f, n, X, Y); ctx.strokeStyle = A(f.c > hi ? C.faint : C.ink, (f.c > hi ? 0.32 : 0.5) * (1 - 0.55 * S(age, 0.5, 1))); ctx.lineWidth = 1.2; ctx.stroke(); });
  wayTo(fan.F[fan.bi], n, X, Y, p, age); ctx.strokeStyle = A(C.rust, 0.35 + 0.65 * S(age, 0.25, 0.6)); ctx.lineWidth = 4.5; ctx.stroke(); ctx.lineCap = 'butt';
  at(X(p[0]), Y(p[1]), () => { ctx.rotate(p[2]); eye(12); }); ctx.restore();
}
function link(P, name, x, y, al, t, i) { // one arrow of the loop: state, observation, action
  bezPath(P); ctx.strokeStyle = A(C.rust, 0.75); ctx.lineWidth = 2.2; ctx.stroke(); const a = Math.atan2(P[7] - P[5], P[6] - P[4]); at(P[6], P[7], () => { ctx.rotate(a); poly([[2, 0], [-12, -7], [-12, 7]], 1); ctx.fillStyle = C.rust; ctx.fill(); });
  for (let q = 0; q < 2; q++) { const u = mod(t * 0.55 + q / 2 - i / 3, 1), z = bez(P, u); disc(z[0], z[1], 5, A(C.rust, sin(u * PI))); } text(name, x, y, M ? 27 : 19, C.rust, { sans: 1, w: 600, al });
}
function secA(t) {
  const s = (mod(t, DUR) / DUR) * trip.n, p = pose(s), fi = floor(s / 5), fan = trip.fans[fi], age = s / 5 - fi, seen = look((j) => pose(s - j)); setFlow(flowPhase(t));
  if (M) { // the world pans with the observer; the loop closes along the right edge
    const k = 0.78, px = clamp(p[0] * SX * k - 380 + 90 * cos(p[2]), 0, FW * k - 760); at(-px, 10 - BAND * k, () => drawWorld(p, fan, seen, age), k); at(36, 420, () => drawView(p, t), 1.05); at(36, 892, () => drawMap(p, s, fan, age, seen), 1.003);
    text('Simulation & scientific computing', 36, 350, 36, C.ink); text('Graphics', 36, 846, 36, C.ink); text('Decision & control', 36, 1304, 36, C.ink);
    link([676, 318, 676, 340, 676, 360, 676, 408], 'state', 660, 398, 'right', t, 0); link([676, 810, 676, 830, 676, 850, 676, 882], 'observation', 660, 846, 'right', t, 1); link([708, 1080, 758, 1080, 758, 200, 722, 200], 'action', 708, 1302, 'right', t, 2); return;
  }
  drawWorld(p, fan, seen, age); at(80, 562, () => drawView(p, t)); at(850, 562, () => drawMap(p, s, fan, age, seen));
  link([400, 478, 400, 495, 400, 505, 400, 534], 'state', 416, 514, 'left', t, 0); link([730, 744, 760, 744, 800, 744, 840, 744], 'observation', 785, 726, 'center', t, 1); link([1185, 552, 1185, 530, 1185, 505, 1185, 482], 'action', 1201, 524, 'left', t, 2);
  text('Simulate, render, decide', 80, 84, 50, C.ink);
  text('Simulation & scientific computing', W - 80, 62, 28, C.ink, { al: 'right' }); text('the world keeps changing, seen or not', W - 80, 92, 20, C.muted, { sans: 1, al: 'right' });
  pair('Graphics', 'the world as the observer sees it', 80, 970); pair('Decision & control', 'choose a move from what has been seen', 850, 970);
}

/* ================= B. Agents hand work to models ================= */
const GW = { MX: [196, 498, 800, 1102, 1404], AX: [800, 1060, 1320], AY: 226, SY: 432, gap: 58, r: 15 }, GM = { MX: [84, 232, 380, 528, 676], AX: [170, 380, 590], AY: 92, SY: 276, gap: 42, r: 14 }; let G0 = GW, jobs;
function makeJobs() { // greedy scheduler: each job goes to the slot of its model that frees up first
  const r = rng(21), free = GW.MX.map(() => [0, 0, 0]), out = [];
  for (let k = 0, t = -8; t < DUR + 2; k++, t += 0.26 + r() * 0.2) { const m = floor(r() * 5), ag = floor(r() * 3), arr = t + 1.9; let s = 0; for (let i = 1; i < 3; i++) if (free[m][i] < free[m][s]) s = i; const st = max(arr, free[m][s] + 0.08), d = 1 + r() * 1.5; free[m][s] = st + d; out.push({ t, m, ag, s, st, en: st + d, dx: (r() - 0.5) * 200 }); }
  return out;
}
const slotX = (m, s) => G0.MX[m] + (s - 1) * G0.gap;
function drawAgents(t) {
  const K = kinds(), { MX, AX, AY, SY, r: SR } = G0;
  AX.forEach((a) => MX.forEach((m, j) => { bezPath([a, AY + 44, a, AY + 130, m, SY - 130, m, SY - 34]); ctx.strokeStyle = A(C.ink, 0.1); ctx.lineWidth = 1; ctx.stroke(); }));
  for (const j of jobs) { const u = t - j.t; if (u < 0 || t > j.en) continue; const c = K[j.m];
    if (u < 0.85) { const k = u / 0.85; disc(lerp(AX[j.ag] + j.dx, AX[j.ag], sm(k)), lerp(-30, AY - 4, k * k * 0.6 + k * 0.4), 7, A(c, S(k, 0, 0.3))); }
    else if (u < 1.9) { const p = [AX[j.ag], AY + 30, AX[j.ag], AY + 130, slotX(j.m, j.s), SY - 130, slotX(j.m, j.s), SY], k = sm((u - 0.85) / 1.05); for (let q = 0; q < 9; q++) { const kk = k - q * 0.018; if (kk > 0) { const e = bez(p, kk); disc(e[0], e[1], 7 - q * 0.6, A(c, 1 - q * 0.11)); } } }
    else if (t < j.st) disc(slotX(j.m, j.s), SY - 28, 5, A(c, 0.8)); }
  MX.forEach((m, i) => { for (let s = 0; s < 3; s++) { const x = slotX(i, s), j = jobs.find((q) => q.m === i && q.s === s && t >= q.st && t < q.en); ring(x, SY, SR, A(C.ink, 0.2), 1.4); if (j) { const k = (t - j.st) / (j.en - j.st); ring(x, SY, SR, K[i], 4.5, -PI / 2, -PI / 2 + TAU * k); disc(x, SY, 6.5 * (1 - 0.35 * k), K[i]); } } });
  AX.forEach((x, i) => { const hot = jobs.reduce((a, j) => (j.ag === i ? max(a, 1 - abs(t - j.t - 0.95) / 0.35) : a), 0); ctx.save(); ctx.translate(x, AY); disc(0, 0, 44, C.bg);
    ring(0, 0, 40, A(C.ink, 0.85), 1.6); for (let q = 0; q < 3; q++) { const an = t * (0.5 + q * 0.23) * (q % 2 ? -1 : 1) + i * 2 + q; ring(0, 0, 31 - q * 8, A(C.rust, 0.85 - q * 0.18), 2.6, an, an + 1.5 + q * 0.7); }
    disc(0, 0, 5 + 5 * clamp(hot), C.rust); ring(0, 0, 40 + 12 * (1 - clamp(hot)), A(C.rust, 0.4 * clamp(hot)), 2); ctx.restore(); });
}
const VW = 270, VH = 214;
const STREET = (t) => { const p = mod(t, 7) / 7; return { bus: [146 - 62 * p, 88, 112, 54], car: [lerp(118, 160, p), 134, 98, 42], person: [18 + 16 * p, 122, 20, 62], dog: [54 + 16 * p, 166, 34, 20] }; };
function streetShapes(o, t, col) { // col(name, base) lets the same drawing serve as picture and as mask
  const car = (x, y, w, h, c, bus) => { ctx.fillStyle = c; if (bus) { rr(x, y, w, h - 8, 7); ctx.fill(); } else { rr(x, y + h * 0.36, w, h * 0.45, 8); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + w * 0.16, y + h * 0.42); ctx.lineTo(x + w * 0.32, y); ctx.lineTo(x + w * 0.7, y); ctx.lineTo(x + w * 0.88, y + h * 0.42); ctx.fill(); } };
  car(...o.bus, col('bus', C.moss), 1); car(...o.car, col('car', C.rust));
  const [px, py] = o.person, st = sin(t * 5) * 7; ctx.strokeStyle = ctx.fillStyle = col('person', C.ink); ctx.lineCap = 'round'; ctx.lineWidth = 6; disc(px + 10, py + 7, 7, col('person', C.ink)); line(px + 10, py + 17, px + 10, py + 38, col('person', C.ink), 11); line(px + 10, py + 38, px + 10 + st, py + 60, col('person', C.ink), 5); line(px + 10, py + 38, px + 10 - st, py + 60, col('person', C.ink), 5);
  const [dx, dy] = o.dog, dc = col('dog', C.ochre); line(dx + 7, dy + 8, dx + 25, dy + 8, dc, 9); disc(dx + 29, dy + 4, 5.5, dc); line(dx + 6, dy + 10, dx + 6 - st * 0.5, dy + 19, dc, 3.5); line(dx + 24, dy + 10, dx + 24 + st * 0.5, dy + 19, dc, 3.5); line(dx + 3, dy + 6, dx - 4, dy - 1, dc, 3); ctx.lineCap = 'butt';
}
function vVision(t) { // picture → patches → boxes → instance masks
  const p = mod(t, 7), o = STREET(t); ctx.save(); rr(0, 0, VW, VH, 4); ctx.clip();
  ctx.fillStyle = C.sky; ctx.fillRect(0, 0, VW, VH); const bc = mix(C.sky, C.deep, 0.55); ctx.fillStyle = bc; [[0, 46, 44], [48, 22, 38], [90, 58, 52], [146, 34, 34], [184, 10, 42], [230, 50, 44]].forEach(([x, y, w]) => ctx.fillRect(x, y, w, 90)); ctx.fillStyle = A(C.bg, 0.5); for (let i = 0; i < 40; i++) { const x = (i % 10) * 27 + 9, y = 62 + floor(i / 10) * 13; if (h1(i) > 0.45) ctx.fillRect(x, y, 6, 6); }
  ctx.fillStyle = mix(C.sky, C.deep, 0.3); ctx.fillRect(0, 112, VW, 110); ctx.fillStyle = mix(C.deep, C.ink, 0.12); ctx.fillRect(0, 150, VW, 70); for (let i = 0; i < 6; i++) { ctx.fillStyle = A(C.bg, 0.7); ctx.fillRect(i * 52 + 8, 194, 28, 3); }
  streetShapes(o, t, (_, b) => b); const [cx, cy, cw, ch] = o.car, [bx, by, bw, bh] = o.bus; ctx.fillStyle = A(C.bg, 0.75); for (let i = 0; i < 4; i++) ctx.fillRect(bx + 8 + i * 26, by + 8, 18, 14); ctx.beginPath(); ctx.moveTo(cx + cw * 0.27, cy + ch * 0.4); ctx.lineTo(cx + cw * 0.36, cy + 5); ctx.lineTo(cx + cw * 0.68, cy + 5); ctx.lineTo(cx + cw * 0.78, cy + ch * 0.4); ctx.fill(); for (const x of [cx + 20, cx + cw - 20]) disc(x, cy + ch - 6, 8, C.shadow); for (const x of [bx + 22, bx + bw - 22]) disc(x, by + bh - 7, 8, C.shadow);
  const mk = S(p, 3.6, 4.7) * (1 - S(p, 6.6, 7)), names = { car: C.rust, bus: C.moss, person: C.teal, dog: C.ochre };
  if (mk > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW * mk, VH); ctx.clip(); ctx.fillStyle = mix(C.bg, C.ink, 0.12); ctx.fillRect(0, 0, VW, VH); ctx.fillStyle = mix(C.bg, C.deep, 0.75); ctx.fillRect(0, 150, VW, 70); streetShapes(o, t, (n) => names[n]); ctx.restore(); line(VW * mk, 0, VW * mk, VH, A(C.ink, mk < 1 ? 0.8 : 0), 2); }
  const sc = seg(p, 0.2, 1.5); if (sc > 0 && sc < 1) { const n = 9 * 7, h = floor(sc * n); for (let i = 0; i <= h; i++) { ctx.strokeStyle = A(C.ink, 0.3); ctx.lineWidth = 0.8; ctx.strokeRect((i % 9) * 30, floor(i / 9) * 30.6, 30, 30.6); } ctx.fillStyle = A(C.ochre, 0.45); ctx.fillRect((h % 9) * 30, floor(h / 9) * 30.6, 30, 30.6); }
  Object.entries(o).forEach(([n, [x, y, w, h]], i) => { const k = S(p, 1.5 + i * 0.22, 1.9 + i * 0.22) * (1 - S(p, 6.6, 7)); if (k <= 0) return; const e = (1 - k) * 16, X = x - 5 - e, Y = y - 5 - e, WW = w + 10 + 2 * e, HH = h + 8 + 2 * e, c = names[n], q = 11; ctx.strokeStyle = A(mix(c, C.ink, 0.25), k); ctx.lineWidth = 2.6; ctx.beginPath(); [[X, Y, 1, 1], [X + WW, Y, -1, 1], [X, Y + HH, 1, -1], [X + WW, Y + HH, -1, -1]].forEach(([a, b, u, v]) => { ctx.moveTo(a + u * q, b); ctx.lineTo(a, b); ctx.lineTo(a, b + v * q); }); ctx.stroke(); if (!quiet) { const fs = M ? 23 : 15; ctx.font = `600 ${fs}px ${SANS}`; const tw = ctx.measureText(n).width + 10; ctx.fillStyle = A(mix(c, C.ink, 0.25), k); ctx.fillRect(X - 1, Y - fs - 4, tw, fs + 4); text(n, X + 4, Y - fs * 0.3, fs, A(C.bg, k), { sans: 1, w: 600 }); } });
  const cut = max(1 - S(p, 0, 0.35), S(p, 6.65, 7)); if (cut > 0) { ctx.fillStyle = A(C.sky, cut); ctx.fillRect(0, 0, VW, VH); }
  ctx.restore();
}
const BALL = (k) => { const x = lerp(20, 92, k), y = 34 - 104 * k + 118 * k * k; return k < 0.86 ? [x, y] : [92, lerp(32, 56, (k - 0.86) / 0.14)]; };
const WORDS = ['A ball leaves', 'the hand,', 'rises,', 'and drops', 'into the hoop.'];
function vVideo(t) { // a clip read frame by frame; each frame grounds one phrase
  const p = mod(t, 7.5), cur = clamp((p - 0.4) / 1.2, 0, 4.99), n = 5, fh = 62, x0 = 4; ctx.fillStyle = mix(C.ink, C.bg, 0.12); rr(x0, -28, 128, n * fh + 14, 6); ctx.fill(); ctx.fillStyle = A(C.bg, 0.85); for (let i = 0; i < 21; i++) { ctx.fillRect(x0 + 4, -22 + i * 15, 6, 8); ctx.fillRect(x0 + 118, -22 + i * 15, 6, 8); }
  for (let i = 0; i < n; i++) { const y = -22 + i * fh, on = clamp(1 - abs(cur - i - 0.4) * 1.3), seen = cur >= i; ctx.save(); rr(x0 + 14, y, 100, fh - 7, 2); ctx.clip(); ctx.fillStyle = mix(C.sky, C.bg, seen ? 0.35 : 0); ctx.fillRect(x0, y, 128, fh); ctx.translate(x0 + 14, y); ctx.scale(0.88, 0.7); ctx.fillStyle = mix(C.sky, C.deep, 0.5); ctx.fillRect(-10, 66, 140, 30);
    line(112, 20, 112, 72, A(C.ink, 0.45), 2.5); ctx.fillStyle = C.bg; ctx.fillRect(103, 10, 6, 34); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.strokeRect(103, 10, 6, 34); for (let q = 0; q < 5; q++) line(82 + q * 5, 38, 86 + q * 3, 55, A(C.ink, 0.45), 0.9); line(86, 46, 98, 46, A(C.ink, 0.45), 0.9); ctx.strokeStyle = C.rust; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(92, 38, 11, 3.4, 0, 0, TAU); ctx.stroke(); const up = i < 1 ? 1 : 0.4; ctx.lineCap = 'round'; disc(12, 34, 6, C.ink); line(12, 42, 12, 58, C.ink, 7); line(12, 58, 8, 72, C.ink, 4); line(12, 58, 17, 72, C.ink, 4); line(12, 45, 20, 45 - 14 * up, C.ink, 4); ctx.lineCap = 'butt';
    for (let q = 1; q <= 3; q++) { const b = BALL(clamp(i / 4 - q * 0.05)); if (i > 0) disc(b[0], b[1], 5, A(C.rust, 0.2)); } const b = BALL(i / 4); disc(b[0], b[1], 6, C.rust); ctx.restore(); if (on > 0) { ctx.strokeStyle = A(C.rust, on); ctx.lineWidth = 3.4; rr(x0 + 13, y - 1, 102, fh - 5, 3); ctx.stroke(); }
    const k = S(cur, i + 0.15, i + 0.6), wy = y + 34; if (k > 0) { bezPath([x0 + 130, y + 27, x0 + 142, y + 27, x0 + 140, wy - 6, x0 + 152, wy - 6]); ctx.strokeStyle = A(C.rust, 0.3 + 0.6 * on); ctx.lineWidth = 1.6; ctx.stroke(); text(WORDS[i], x0 + 157, wy, M ? 28 : 21, A(C.ink, k), { it: 1 }); if (quiet) line(x0 + 157, wy - 6, x0 + 250, wy - 6, A(C.ink, 0.4 * k), 6); } }
}
const TOK = ['what', 'we', 'compute', 'and', 'how', 'it', 'runs,', 'together'], CAND = [['is', 'they'], ['you', 'they'], ['store', 'run'], ['or', 'with'], ['what', 'where'], ['fast', 'we'], ['works,', 'moves,'], ['apart', 'at once']];
function vText(t) { // one token at a time; arcs are attention to what came before
  const p = mod(t, 8.4), cur = p / 0.95, n = TOK.length, cx = M ? 112 : 80, x = M ? 70 : 118, y0 = -14, dy = 39;
  for (let i = 0; i < n; i++) { const k = S(cur, i + 0.45, i + 0.75) * (1 - S(p, 8, 8.4)), y = y0 + i * dy; if (cur > i && cur < i + 1.0) { const f = S(cur, i, i + 0.2) * (1 - S(cur, i + 0.8, i + 1)); [[TOK[i], 0.62 + 0.2 * h1(i)], [CAND[i][0], 0.2 + 0.1 * h1(i + 9)], [CAND[i][1], 0.1]].forEach(([w, pr], q) => { const yy = y - 8 + q * (M ? 26 : 21); ctx.fillStyle = A(q ? C.faint : C.plum, f * (q ? 0.45 : 0.9)); ctx.fillRect(x + cx, yy - 6, 32 * pr * S(cur, i, i + 0.4) + 2, 9); text(w, x + cx + 32 * pr + 8, yy + (M ? 7 : 4), M ? 22 : 15, A(q ? C.faint : C.ink, f), { sans: 1 }); }); }
    const act = clamp(1 - abs(cur - i - 0.45) * 1.25); if (act > 0) for (let j = 0; j < i; j++) { const w = 0.18 + 0.82 * h1(i * 13 + j * 7) ** 2, yj = y0 + j * dy - 7, yi = y - 7, bx = x - 14 - (i - j) * 15 - 6; ctx.beginPath(); ctx.moveTo(x - 10, yi); ctx.bezierCurveTo(bx, yi, bx, yj, x - 10, yj); ctx.strokeStyle = A(C.plum, act * (0.2 + 0.8 * w)); ctx.lineWidth = 0.8 + 4 * w; ctx.stroke(); }
    if (k > 0) { if (quiet) line(x, y - 7, x + 14 + TOK[i].length * 10, y - 7, A(C.ink, 0.5 * k), 8); text(TOK[i], x, y, M ? 31 : 27, A(mix(C.ink, C.plum, act), k), { w: 500 }); disc(x - 10, y - 7, 2.6, A(C.plum, k)); } }
}
const IG = 100, ib = buf(IG, IG), vb = buf(104, 76); let noise; const pic = new Float32Array(IG * IG * 3);
function landscape(u, v, o) { // sun, ridges and water, as colour at (u, v)
  const sx = o.sx, sy = o.sy, g = (a, b, k) => { const x = rgb(a), y = rgb(b); k = clamp(k); return [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)]; }, hz = 0.66;
  const ridge = (x, a, b, s) => a + b * (0.6 * sin(x * 5.1 + s) + 0.3 * sin(x * 11.3 + s * 2) + 0.12 * sin(x * 27 + s * 3)), sky = (y, x) => { const d = hypot(x - sx, y - sy); return d < 0.095 ? rgb('#fbe6bf') : g(g0('#e9a26c', '#5a6f80', 1 - y / 0.62), '#f6cf96', exp(-d * 5) * 0.9); };
  const g0 = (a, b, k) => mix(a, b, k), land = (y, x) => (y > ridge(x, 0.56, 0.05, 4) ? rgb('#3b3a3c') : y > ridge(x, 0.47, 0.07, 1) ? rgb('#7c5a52') : y > ridge(x, 0.4, 0.09, 6) ? rgb('#b57f63') : sky(y, x));
  if (v < hz) return land(v, u); const m = hz - (v - hz) * 1.25, c = land(m, u + 0.012 * sin(v * 90 + o.w)); return [c[0] * 0.8, c[1] * 0.82, c[2] * 0.88];
}
function denoise(b, ab, k0, fn, seed) { const d = b.im.data, sa = sqrt(ab), sn = sqrt(1 - ab); for (let i = 0, n = b.w * b.h; i < n; i++) { const c = fn(i); for (let q = 0; q < 3; q++) d[i * 4 + q] = 128 + sa * (c[q] - 128) + sn * (62 * noise[(i * 7 + seed) % noise.length] + 26 * noise[(i * 3 + q + seed) % noise.length]); d[i * 4 + 3] = 255; } b.x.putImageData(b.im, 0, 0); }
const sched = (k) => clamp(0.5 - 0.5 * cos(PI * floor(clamp(k) * 24) / 24)) ** 1.6;
function vImage(t) { // x_t = √ā·x₀ + √(1−ā)·ε, stepped from noise to picture
  const p = mod(t, 6.5), k = seg(p, 0.3, 4.4), z = 238; denoise(ib, p > 6.1 ? 1 - S(p, 6.1, 6.5) : sched(k), 0, (i) => [pic[i * 3], pic[i * 3 + 1], pic[i * 3 + 2]], floor(k * 24) * 977);
  at(16, -16, () => { ctx.save(); rr(0, 0, z, z, 4); ctx.clip(); ctx.imageSmoothingEnabled = true; ctx.drawImage(ib.c, 0, 0, z, z); ctx.restore(); for (let i = 0; i < 24; i++) { ctx.fillStyle = i < floor(k * 24) ? C.teal : A(C.ink, 0.18); ctx.fillRect(i * (z / 24) + 1.5, z + 13, z / 24 - 4, 7); } });
}
function vClip(t) { // all frames share the denoising, then play back in order
  const p = mod(t + 2, 7.5), n = 6, k = seg(p, 0.2, 3.9), ab = p > 7.1 ? 1 - S(p, 7.1, 7.5) : sched(k), play = p > 4.1 ? mod((p - 4.1) * 5, n) : -1;
  for (let f = n - 1; f >= 0; f--) { const u = f / (n - 1), on = floor(play) === f, dx = f * 21, dy = 116 - f * 26 - (on ? 9 : 0); denoise(vb, ab, 0, (i) => { const x = (i % 104) / 104, y = floor(i / 104) / 76, sea = 0.66 + 0.02 * sin(x * 16 + u * 7), bx = 0.14 + u * 0.68, by = 0.44 - 0.2 * sin(u * PI), q = abs(x - bx), wing = by - 0.09 * sin(u * 14) * min(1, q / 0.1) ; if (q < 0.13 && abs(y - wing - q * 0.25) < 0.028) return [42, 36, 34]; if (y > sea) return y - sea < 0.03 ? [226, 214, 190] : [78 + 24 * sin(y * 60 + x * 9 + u * 6), 116, 116]; const d = hypot((x - 0.74) * 1.36, y - 0.3); return d < 0.1 ? [250, 232, 196] : [236 - 50 * (1 - y), 196 - 26 * (1 - y), 150 + 34 * (1 - y)]; }, f * 4001 + floor(k * 24) * 31);
    ctx.save(); ctx.transform(1, 0.1, 0, 1, dx, dy); ctx.fillStyle = A(C.shadow, 0.16); ctx.fillRect(4, 5, 156, 114); ctx.imageSmoothingEnabled = true; ctx.drawImage(vb.c, 0, 0, 156, 114); ctx.strokeStyle = on ? C.moss : A(C.bg, 0.9); ctx.lineWidth = on ? 4 : 2; ctx.strokeRect(0, 0, 156, 114); ctx.restore(); }
}
const MODELS = [['Deterministic vision', 'detect, then segment', vVision, 0], ['Vision–language', 'follow a clip, frame by frame', vVideo, 10], ['Language', 'one token at a time', vText, 8], ['Image generation', 'noise becomes a picture', vImage, 0], ['Video generation', 'denoise all frames together', vClip, -14]];
function secB(t) {
  G0 = M ? GM : GW; drawAgents(t); const K = kinds(), { MX, SY } = G0;
  if (M) { // the coloured dot ties each picture to its queue above
    [[190, 356, 1.12], [190, 726, 1], [572, 716, 1], [572, 352, 1.02], [380, 1080, 0.86]].forEach(([x, y, k], i) => { const [n, , fn] = MODELS[i]; at(x - (VW / 2) * k, y, () => fn(t), k); const ly = [642, 1064, 1064, 642, 1324][i]; ctx.font = `400 32px ${SERIF}`; const w = ctx.measureText(n).width; disc(x - w / 2 - 6, ly - 10, 7, K[i]); text(n, x + 9, ly, 32, C.ink, { al: 'center' }); });
    return;
  }
  text('Agents hand out the work', 80, 92, 50, C.ink);
  text('Agents', 700, 214, 28, C.ink, { al: 'right' }); text('split a goal into jobs and send', 700, 244, 20, C.muted, { sans: 1, al: 'right' }); text('each to the first free model', 700, 271, 20, C.muted, { sans: 1, al: 'right' });
  MODELS.forEach(([n, d, fn, dy], i) => { bezPath([MX[i], SY + 22, MX[i], SY + 40, MX[i], SY + 50, MX[i], SY + 64]); ctx.strokeStyle = A(K[i], 0.7); ctx.lineWidth = 2; ctx.stroke(); at(MX[i] - VW / 2, 530 + dy, () => fn(t)); text(n, MX[i], 878, 28, C.ink, { al: 'center' }); text(d, MX[i], 908, 19, C.muted, { sans: 1, al: 'center' }); });
}

/* ================= C. The shared block ================= */
const NT = 9;
function weave(x0, t, train) { // threads are tokens; attention mixes across them, the MLP opens each one up
  const K = kinds(), sp = 62, X = (i) => x0 + i * sp, top = 178, a1 = 292, a2 = 494, m1 = 556, m2 = 748, bot = 900, cyc = train ? 6 : 1.15, p = mod(t, train ? 6 : NT * cyc + 1.4);
  const cur = train ? NT : p / cyc, fwd = train ? seg(p, 0, 2.6) : 0, bwd = train ? seg(p, 2.7, 5.5) : 0;
  const yAt = (k) => lerp(top, bot, k), col = (i) => K[[0, 2, 4, 1][i % 4]]; // teal is kept for gradients
  for (let i = 0; i < NT; i++) { const lit = train ? 1 : clamp(cur - i), c = col(i), base = A(C.ink, 0.24); ctx.lineWidth = 1.4; ctx.strokeStyle = base;
    line(X(i), top, X(i), a1, base, 1.4); line(X(i), a2, X(i), m1, base, 1.4); line(X(i), m2, X(i), bot, base, 1.4);
    for (let j = 0; j <= i; j++) { bezPath([X(j), a1, X(j), a1 + 90, X(i), a2 - 90, X(i), a2]); ctx.strokeStyle = A(C.ink, 0.15); ctx.lineWidth = 1; ctx.stroke(); }
    for (let q = -2; q <= 2; q++) { const w = q * 11; bezPath([X(i), m1, X(i) + w * 1.35, m1 + 60, X(i) + w * 1.35, m2 - 60, X(i), m2]); ctx.strokeStyle = A(C.ink, 0.22); ctx.lineWidth = 1; ctx.stroke(); }
    const head = train ? yAt(fwd * 1.12) : yAt(clamp(cur - i, 0, 1.0) * 1.05), alpha = train ? 1 - S(p, 2.8, 3.1) : cur >= i ? 1 : 0, now = train || (cur >= i && cur < i + 1.05), tail = 250;
    const pulse = (y1, y2, c, a, w) => { if (a <= 0) return; ctx.save(); ctx.beginPath(); ctx.rect(x0 - 80, y1, sp * NT + 120, y2 - y1); ctx.clip(); ctx.strokeStyle = A(c, a); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X(i), top); ctx.lineTo(X(i), a1); ctx.moveTo(X(i), a2); ctx.lineTo(X(i), m1); ctx.moveTo(X(i), m2); ctx.lineTo(X(i), bot); ctx.stroke();
      for (let j = 0; j <= i; j++) { const wt = 0.15 + 0.85 * h1(i * 31 + j * 17) ** 2; bezPath([X(j), a1, X(j), a1 + 90, X(i), a2 - 90, X(i), a2]); ctx.strokeStyle = A(train ? c : col(j), a * wt); ctx.lineWidth = 0.8 + w * wt; ctx.stroke(); } for (let q = -2; q <= 2; q++) { const g = q * 11; bezPath([X(i), m1, X(i) + g * 1.35, m1 + 60, X(i) + g * 1.35, m2 - 60, X(i), m2]); ctx.strokeStyle = A(c, a * 0.8); ctx.lineWidth = w * 0.55; ctx.stroke(); } ctx.restore(); };
    if (train) pulse(top, bwd > 0 ? max(top, yAt(1.12 - bwd * 1.3)) : min(bot, head), c, 0.3, 2.2);
    if (now) pulse(head - tail, head, c, alpha * 0.95, 3.4); else if (!train && lit) pulse(top, bot, c, 0.24, 1.8);
    if (train && bwd > 0 && bwd < 1) { const y = yAt(1.12 - bwd * 1.3); pulse(y, y + tail, C.teal, 0.95, 3); }
    if (!train) { const kept = cur > i + 0.32; if (kept) { const g = S(cur, i + 0.32, i + 0.55); ctx.fillStyle = A(c, g); rr(X(i) - 13, a1 - 34, 26, 11, 3); ctx.fill(); ctx.fillStyle = A(c, g * 0.55); rr(X(i) - 13, a1 - 20, 26, 11, 3); ctx.fill(); } }
    const td = train ? 1 : lit > 0 ? 1 : 0; disc(X(i), top, 8, td ? c : A(C.ink, 0.18)); disc(X(i), bot, 8, (train ? fwd > 0.88 : cur > i + 0.93) ? c : A(C.ink, 0.18)); }
}
function secC(t) {
  if (M) {
    [['Inference', false, 0], ['Training', true, 664]].forEach(([n, train, y]) => { at(56, y - 70, () => weave(0, t, train), 0.76); text(n, 36, y + 46, 40, C.ink); text('Attention', 496, y + 232, 36, C.ink); text('tokens read each other', 496, y + 268, 25, C.muted, { sans: 1 }); text('MLP', 496, y + 428, 36, C.ink); text('each token is reworked', 496, y + 464, 25, C.muted, { sans: 1 }); text('on its own', 496, y + 495, 25, C.muted, { sans: 1 }); if (train) text('gradients back up', 496, y + 596, ko ? 22 : 26, C.teal, { sans: 1, w: 600 }); });
    return;
  }
  text('One block underneath all of them', 80, 92, 50, C.ink); weave(96, t, false); weave(1006, t, true);
  if (quiet) return; const cx = 800;
  text('Attention', cx, 384, 32, C.ink, { al: 'center' }); text('tokens read each other', cx, 414, 20, C.muted, { sans: 1, al: 'center' });
  text('MLP', cx, 644, 32, C.ink, { al: 'center' }); text('each token is reworked', cx, 674, 20, C.muted, { sans: 1, al: 'center' }); text('on its own', cx, 700, 20, C.muted, { sans: 1, al: 'center' });
  for (const [y, a, b] of [[376, 640, 712], [376, 888, 960], [636, 640, 744], [636, 856, 960]]) line(a, y, b, y, C.line, 1.4);
  pair('Inference', 'one new token per pass, earlier keys and values kept', 88, 962, 30); const e = pair('Training', 'all tokens at once, then', 998, 962, 30); text('gradients back up', e + 7, 962, 20, C.teal, { sans: 1, w: 600 });
}

/* ================= D. How it runs: strata ================= */
const X0 = 470, MW = 1050; let BH = 146, BT = 124; const BY = (i) => BT + i * BH;
const wave = (x, i) => 7 * sin(x * 0.006 + i * 1.7) + 4 * sin(x * 0.015 + i * 2.9);
const LAY = [
  ['Algorithms', 'a cheaper form, same answer', mAlgo], ['Distributed systems', 'split it, then agree', mDist], ['Compilers', 'fuse small operations', mComp],
  ['Runtimes', 'keep every stream busy', mRun], ['Operating systems', 'map memory, share devices', mOs], ['Hardware', 'cells, caches and wires', mHw],
];
function mAlgo(t, on) { // attention computed tile by tile; each row keeps only a running summary
  const n = 40, m = 8, s = 11.4, p = mod(t * 0.16, 1), T = floor(p * 20 * 1.1), acc = X0 + n * s + 60;
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const tile = floor(x / 4) * 2 + floor(y / 4), v = 0.25 + 0.75 * exp(-abs(x / n - y / m) * 5) * (0.6 + 0.4 * h1(x * 3 + y * 91)), now = tile === T; ctx.fillStyle = now ? A(C.rust, 0.35 + 0.65 * v) : tile < T ? A(C.ink, 0.07 + 0.1 * v) : A(C.deep, 0.16 + 0.4 * v); ctx.fillRect(X0 + x * s, y * s, s - 1.6, s - 1.6); }
  for (let y = 0; y < m; y++) { const k = clamp((T - floor(y / 4)) / 20); bezPath([X0 + n * s + 4, y * s + 5, X0 + n * s + 30, y * s + 5, acc - 26, y * s + 5, acc - 4, y * s + 5]); ctx.strokeStyle = A(floor(y / 4) === T % 2 ? C.rust : C.ink, floor(y / 4) === T % 2 ? 0.8 : 0.15); ctx.lineWidth = 1.4; ctx.stroke(); ctx.fillStyle = A(C.rust, 0.15); ctx.fillRect(acc, y * s, 90, s - 2); ctx.fillStyle = C.rust; ctx.fillRect(acc, y * s, 90 * k, s - 2); }
  const bx = acc + 180, bn = 26; for (let y = 0; y < m; y++) for (let x = 0; x < bn; x++) { const c = (y / (m - 1)) * (bn - 1), near = abs(x - c) < 2.6, g = x < 2; ctx.fillStyle = near || g ? A(C.teal, 0.45 + 0.5 * h1(x + y * 57 + floor(t * 2))) : A(C.ink, 0.06); ctx.fillRect(bx + x * s, y * s, s - 1.6, s - 1.6); }
}
function mDist(t) { // ring all-gather: after n−1 steps every machine holds every shard
  const n = 8, K = [C.rust, C.ochre, C.moss, C.teal, C.plum, mix(C.rust, C.ochre, 0.5), mix(C.teal, C.moss, 0.5), mix(C.plum, C.rust, 0.5)], p = mod(t * 1.1, n + 1.6), st = min(n - 1, floor(p)), k = p < n - 1 ? io(p - st) : 0, cx = X0 + MW / 2, cy = 45, P = (i) => { const a = (i / n) * TAU - PI / 2; return [cx + cos(a) * 480, cy + sin(a) * 41]; };
  ctx.strokeStyle = A(C.ink, 0.22); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(cx, cy, 480, 41, 0, 0, TAU); ctx.stroke();
  if (p < n - 1) for (let i = 0; i < n; i++) { const a = ((i + k) / n) * TAU - PI / 2; disc(cx + cos(a) * 480, cy + sin(a) * 41, 7, K[mod(i - st, n)]); }
  for (let i = 0; i < n; i++) { const [x, y] = P(i); disc(x, y, 25, C.bg); for (let s = 0; s < n; s++) { const own = mod(i - s, n) <= st; const a = (s / n) * TAU - PI / 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 22, a, a + TAU / n - 0.05); ctx.fillStyle = own ? K[s] : A(C.ink, 0.08); ctx.fill(); } ring(x, y, 25.5, A(C.ink, 0.5), 1.2); }
}
function mComp(t) { // operators drift together and become one kernel
  const p = mod(t, 5.5), k = io(seg(p, 1, 2.3)) * (1 - S(p, 5, 5.5)), G = [[0, 0, 0], [1, 0, -1], [1, 0, 1], [2, 0, 0], [3, 1, -1], [3, 1, 1], [4, 1, 0], [5, 1, 0], [6, 2, 0], [7, 2, -1], [7, 2, 1], [8, 2, 0]], E = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6], [6, 7], [7, 8], [8, 9], [8, 10], [9, 11], [10, 11]], gx = [1, 3.75, 7], K = [C.ochre, C.rust, C.teal];
  const P = G.map(([x, g, y]) => [X0 + 30 + lerp(x, gx[g] * 1.0 + (x - gx[g]) * 0.42 + 0.2, k) * 122, 45 + y * lerp(33, 15, k)]);
  [0, 1, 2].forEach((g) => { const q = P.filter((_, i) => G[i][1] === g), x1 = min(...q.map((a) => a[0])) - 27, x2 = max(...q.map((a) => a[0])) + 27; rr(x1, 45 - 41, x2 - x1, 82, 41); ctx.fillStyle = A(K[g], 0.2 * k); ctx.fill(); ctx.strokeStyle = A(K[g], k); ctx.lineWidth = 2.4; ctx.stroke(); });
  E.forEach(([a, b]) => line(...P[a], ...P[b], A(C.ink, G[a][1] === G[b][1] ? 0.4 * (1 - 0.6 * k) : 0.5), 1.5)); const f = mod(t * 0.55, 1); E.forEach(([a, b]) => disc(lerp(P[a][0], P[b][0], f), lerp(P[a][1], P[b][1], f), 3, A(C.ink, 0.55)));
  P.forEach((q, i) => disc(q[0], q[1], 11, K[G[i][1]]));
}
const LANES = (() => { const r = rng(5), o = []; for (let l = 0; l < 3; l++) { let x = l * 46; while (x < 1180) { const w = [96, 44, 58][l] * (0.6 + r()), g = l ? 26 + r() * 46 : 5; if (x + w > 1194) break; o.push([l, x, w, floor(r() * 5)]); x += w + g; } } return o; })();
function mRun(t) { // compute, copy and network streams overlap instead of waiting
  const K = kinds(), now = X0 + MW * 0.62, off = mod(t * 74, 1200); for (let l = 0; l < 3; l++) line(X0, 14 + l * 32, X0 + MW, 14 + l * 32, A(C.ink, 0.12), 1);
  ctx.save(); ctx.beginPath(); ctx.rect(X0, -10, MW, 120); ctx.clip(); for (const rep of [-1, 0, 1]) for (const [l, x, w, c] of LANES) { const X = X0 + x + rep * 1200 - off + 300, h = l ? 13 : 24; if (X > X0 + MW || X + w < X0) continue; const y = 14 + l * 32 - h / 2; rr(X, y, w, h, 4); ctx.fillStyle = A(K[c], 0.2); ctx.fill(); const d = clamp(now - X, 0, w); if (d > 0) { ctx.save(); ctx.beginPath(); ctx.rect(X, y - 2, d, h + 4); ctx.clip(); rr(X, y, w, h, 4); ctx.fillStyle = A(K[c], 0.92); ctx.fill(); ctx.restore(); } } ctx.restore();
  line(now, -6, now, 96, C.ink, 2); disc(now, -6, 4.5, C.ink);
}
const PERM = (() => { const r = rng(11), n = 34, o = []; for (let k = 0; k < 24; k++) { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = floor(r() * (i + 1)); if (abs(i - j) < 13) [a[i], a[j]] = [a[j], a[i]]; } o.push(a); } return o; })();
function mOs(t) { // virtual pages above, physical frames below; the mapping changes, the program does not see it
  const n = 34, s = MW / n, p = mod(t / 2.4, 24), i = floor(p), k = io(seg(p - i, 0.55, 1)), a = PERM[i], b = PERM[(i + 1) % 24], K = [C.rust, C.teal, C.ochre, C.plum], own = (j) => floor(j / 8.5);
  for (let j = 0; j < n; j++) { const x = X0 + j * s + s / 2, y = X0 + lerp(a[j], b[j], k) * s + s / 2, c = K[own(j)], hot = h1(j * 7 + floor(t * 3)) > 0.86; bezPath([x, 22, x, 48, y, 42, y, 70]); ctx.strokeStyle = A(c, hot ? 0.95 : 0.26); ctx.lineWidth = hot ? 2.4 : 1.1; ctx.stroke(); ctx.fillStyle = A(c, 0.9); rr(x - s / 2 + 2, 0, s - 4, 21, 3); ctx.fill(); ctx.fillStyle = A(C.ink, 0.07); rr(X0 + j * s + 2, 71, s - 4, 21, 3); ctx.fill(); ctx.fillStyle = A(c, hot ? 1 : 0.62); rr(y - s / 2 + 2, 71, s - 4, 21, 3); ctx.fill(); }
}
function mHw(t) { // stacked memory at both ends, caches, and a compute array lit by a diagonal wave
  const n = 44, m = 6, ax = X0 + 178, s = (MW - 356) / n, hh = 15.4; for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const v = max(0, sin((x + y * 2.2) * 0.34 - t * 4.2)) ** 3; ctx.fillStyle = mix(mix(C.bg, C.deep, 0.6), C.rust, v * 0.95); ctx.fillRect(ax + x * s, y * hh, s - 2, hh - 2.4); }
  for (const d of [0, 1]) { const f = (x, w) => (d ? X0 + MW - x - w : X0 + x); for (let l = 0; l < 6; l++) { ctx.fillStyle = mix(C.bg, C.teal, 0.42 + 0.09 * l); rr(f(5 - l * 0.9, 74), 78 - l * 14.6, 74, 11.4, 2.5); ctx.fill(); } ctx.fillStyle = A(C.ochre, 0.75); ctx.fillRect(f(128, 13), 0, 13, m * hh - 2); ctx.fillStyle = A(C.ochre, 0.45); ctx.fillRect(f(148, 20), 0, 20, m * hh - 2);
    for (let q = 0; q < 6; q++) for (let z = 0; z < 2; z++) { const y = q * hh + 6.5, k = mod(t * (0.9 + 0.35 * h1(q * 5 + z)) + h1(q + z * 9 + d * 4), 1); line(f(82, 0), y, f(126, 0), y, A(C.ink, 0.12), 1); ctx.fillStyle = A(z ? C.rust : C.teal, sin(k * PI)); ctx.fillRect(f(82 + 40 * k, 6), y - 2.5, 6, 5); } }
}
function secD(t, t0) {
  BH = M ? 223 : 146; BT = M ? 14 : 124;
  if (!M) text('How it runs, layer by layer', 80, 92, 50, C.ink);
  for (let i = 0; i < 6; i++) { const y = BY(i), act = quiet ? 0.6 : clamp(1 - abs(t - t0 - 1.6 - i * 1.6) / 1.25), g = mix(C.bg, C.deep, 0.1 + i * 0.075); ctx.beginPath(); ctx.moveTo(0, y + wave(0, i)); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + wave(x, i)); if (i < 5) for (let x = W; x >= 0; x -= 20) ctx.lineTo(x, y + BH + 1 + wave(x, i + 1)); else { ctx.lineTo(W, H + 40); ctx.lineTo(0, H + 40); } ctx.closePath(); ctx.fillStyle = mix(g, C.rust, 0.07 * act); ctx.fill();
    ctx.beginPath(); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + wave(x, i)); ctx.strokeStyle = A(mix(C.ink, C.rust, act), 0.22 + 0.6 * act); ctx.lineWidth = 1.2 + 1.2 * act; ctx.stroke();
    if (M) { text(LAY[i][0], 36, y + 62, 38, mix(C.ink, C.rust, act)); text(LAY[i][1], 36, y + 97, 26, mix(C.muted, C.ink, i / 9), { sans: 1 }); } else { text(LAY[i][0], 80, y + 74, 33, mix(C.ink, C.rust, act)); text(LAY[i][1], 80, y + 104, 20, mix(C.muted, C.ink, i / 9), { sans: 1 }); }
    ctx.save(); ctx.globalAlpha = quiet ? 1 : 0.62 + 0.38 * act; if (M) { ctx.translate(36 - X0 * 0.655, y + 122); ctx.scale(0.655, 0.82); } else ctx.translate(0, y + 31); LAY[i][2](t, act); ctx.restore(); }
  const k = clamp((t - t0 - 0.6) / 10.2); if (!quiet && !M && k > 0 && k < 1) { const y = lerp(124, H - 10, k); line(430, 124, 430, y, A(C.rust, 0.55), 2); disc(430, y, 8, C.rust); ring(430, y, 14, A(C.rust, 0.4), 1.5); }
}

/* ================= camera ================= */
const CH = [0, 10, 22, 32, 45], SECS = [secA, secB, secC, secD], T0 = [0, 10, 22, 32];
const OVER = ['Problems', 'Agents and models', 'Transformer', 'Systems'], OVS = [['simulation, graphics,', 'decision and control'], ['vision, language,', 'image and video'], ['shared by these models,', 'in inference and training'], ['from the algorithm', 'down to the hardware']];
const sheet = (k) => (M ? [0.66, 0.075, -0.125, 0.135, 226, 26 + k * 336] : [0.47, 0.062, -0.2, 0.158, 270, 38 + k * 226]);
let cv, dpr = 1, theme = 'light';
function draw(t) {
  t = clamp(t, 0, DUR); C = THEMES[theme]; ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  const pan = io(seg(t, 9.2, 10.6)) + io(seg(t, 21.2, 22.6)) + io(seg(t, 31.2, 32.6)), o = io(seg(t, 44, 46)) * (1 - io(seg(t, 54.3, 56))), cam = t > 50 ? 0 : pan;
  for (let k = 3; k >= 0; k--) { const f = [1, 0, 0, 1, 0, (k - cam) * H], s = sheet(k), m = f.map((v, i) => lerp(v, s[i], o)); if (o === 0 && (m[5] >= H || m[5] <= -H)) continue; if (o > 0 && o < 1 && min(m[5], m[5] + W * m[1]) > H + 40) continue;
    ctx.save(); ctx.transform(...m); quiet = o > 0.02 ? 1 : 0;
    if (o > 0) { ctx.shadowColor = A(C.shadow, 0.28 * o); ctx.shadowBlur = 40 * o * dpr; ctx.shadowOffsetY = 16 * o * dpr; ctx.fillStyle = mix(C.bg, C.sheet, o); rr(0, 0, W, H, 26 * o); ctx.fill(); ctx.shadowColor = 'transparent'; rr(0, 0, W, H, 26 * o); ctx.clip(); }
    else { ctx.beginPath(); ctx.rect(0, k === 0 ? 0 : -70, W, k === 0 ? H : H + 70); ctx.clip(); }
    SECS[k](t, T0[k]); if (o > 0) { rr(0, 0, W, H, 26 * o); ctx.strokeStyle = A(C.line, o); ctx.lineWidth = 4; ctx.stroke(); } ctx.restore(); quiet = 0; }
  if (o > 0.6) { const q = S(o, 0.6, 1); const K = kinds();
    for (let k = 0; k < 3; k++) for (let j = 0; j < 7; j++) { const a = sheet(k), b = sheet(k + 1), lx = (0.1125 + j * 0.128) * W, p = [a[0] * lx + a[2] * H + a[4], a[1] * lx + a[3] * H + a[5]], e = [b[0] * lx + b[2] * H * 0.42 + b[4], b[1] * lx + b[3] * H * 0.42 + b[5]]; const c = K[j % 5]; bezPath([...p, p[0], p[1] + 26, e[0], e[1] - 30, ...e]); ctx.strokeStyle = A(c, 0.5 * q); ctx.lineWidth = 1.5; ctx.stroke(); for (const dn of [0, 1]) { const u = mod(t * 0.42 + h1(j * 3 + k * 11 + dn * 5), 1), z = bez([...p, p[0], p[1] + 26, e[0], e[1] - 30, ...e], dn ? 1 - u : u); disc(z[0], z[1], dn ? 3.5 : 5, A(dn ? C.teal : c, q * sin(u * PI))); } }
    // Not every computation goes through a model: some lines run straight from the problems to the systems, outside the sheets between.
    [0.55, 0.75, 0.95].forEach((v, j) => { const a = sheet(0), b = sheet(3), cx = (M ? [8, 2, -4] : [13, 6, -2])[j], c = K[[3, 1, 0][j]], p = [a[2] * H * v + a[4], a[3] * H * v + a[5]], e = [b[2] * H * v + b[4], b[3] * H * v + b[5]], P = [...p, cx, p[1] + 60, cx, e[1] - 60, ...e]; bezPath(P); ctx.strokeStyle = A(c, 0.75 * q); ctx.lineWidth = 2; ctx.stroke(); disc(...p, 4, A(c, q)); disc(...e, 4, A(c, q)); for (const dn of [0, 1]) { const u = mod(t * 0.2 + h1(j * 7 + dn * 5 + 40), 1), z = bez(P, dn ? 1 - u : u); disc(z[0], z[1], dn ? 3.5 : 5, A(dn ? C.teal : c, q * sin(u * PI))); } });
    for (let k = 0; k < 4; k++) { const s = sheet(k), x = s[0] * W + s[2] * 330 + s[4], y = s[1] * W + s[3] * 330 + s[5], g = S(t, 45.6 + k * 0.35, 46.4 + k * 0.35) * q; if (M) { ctx.font = `400 40px ${SERIF}`; const n = tr(OVER[k]), w = ctx.measureText(n).width, ty = s[5] + 284; ctx.fillStyle = A(C.bg, 0.88 * g); rr(728 - w - 14, ty - 38, w + 28, 54, 8); ctx.fill(); text(OVER[k], 728, ty, 40, A(C.ink, g), { keep: 1, al: 'right' }); continue; } line(x + 8, y, 1118, y, A(C.line, g), 1.4); text(OVER[k], 1134, y + 6, 36, A(C.ink, g), { keep: 1 }); OVS[k].forEach((l, i) => text(l, 1134, y + 38 + i * 26, 21, A(C.muted, g), { sans: 1, keep: 1 })); } }
}
export const CHAPTERS = CH, DURATION = DUR;
export { draw };
/** Prepares everything that does not change between frames. `flowUrl` is the baked flow field. */
export async function init(canvas, flowUrl, lang) {
  cv = canvas; ctx = cv.getContext('2d'); ko = lang === 'ko';
  const img = new Image(); img.src = flowUrl; await img.decode(); const b = buf(NX, NY * NF); b.x.drawImage(img, 0, 0); const px4 = b.x.getImageData(0, 0, NX, NY * NF).data; flow = new Uint8Array(NX * NY * NF); for (let i = 0; i < flow.length; i++) flow[i] = px4[i * 4];
  makeSky(); trip = makeTrip(); jobs = makeJobs(); const r = rng(3); noise = new Float32Array(90001); for (let i = 0; i < noise.length; i++) noise[i] = sqrt(-2 * Math.log(r() + 1e-9)) * cos(TAU * r());
  for (let i = 0; i < IG * IG; i++) { const c = landscape((i % IG) / IG, floor(i / IG) / IG, { sx: 0.62, sy: 0.3, w: 1 }); pic.set(c, i * 3); }
  const all = Object.values(KO).join(''), faces = ["400 40px 'STIX Two Text Variable'", "500 40px 'STIX Two Text Variable'", "italic 400 40px 'STIX Two Text Variable'", "400 20px 'Inter Variable'", "600 20px 'Inter Variable'"].map((f) => [f, 'Aa']);
  if (ko) faces.push(["500 40px 'Noto Serif KR'", all], ["400 20px 'Pretendard Variable'", all], ["600 20px 'Pretendard Variable'", all]);
  await Promise.allSettled(faces.map(([f, s]) => document.fonts.load(f, s)));
}
/** Fits the canvas to its CSS width; narrow screens get the portrait layout. */
export function resize(cssWidth, d, portrait) { M = portrait; W = M ? 760 : 1600; H = M ? 1340 : 1000; dpr = d; cv.width = round(cssWidth * d); cv.height = round((cssWidth * d * H) / W); }
export function setTheme(v) { theme = v; }
