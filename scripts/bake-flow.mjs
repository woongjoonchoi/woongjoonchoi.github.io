// Data for the Research page film. Run: node scripts/bake-flow.mjs
// Lattice Boltzmann (D2Q9) flow past a cylinder. Saves one vortex-shedding period of the
// vorticity field, so the film can loop it without a seam.
import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
const NX = 240, NY = 64, N = NX * NY, U = 0.1, R = 5.5, CX = 40, CY = 31.5, Re = 110;
const nu = (U * 2 * R) / Re, om = 1 / (3 * nu + 0.5);
const ex = [0, 1, 0, -1, 0, 1, -1, -1, 1], ey = [0, 0, 1, 0, -1, 1, 1, -1, -1];
const w = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36], opp = [0, 3, 4, 1, 2, 7, 8, 5, 6];
let f = Array.from({ length: 9 }, () => new Float64Array(N)), g = Array.from({ length: 9 }, () => new Float64Array(N));
const solid = new Uint8Array(N), ux = new Float64Array(N), uy = new Float64Array(N);
const eq = (k, r, x, y) => { const c = 3 * (ex[k] * x + ey[k] * y); return w[k] * r * (1 + c + 0.5 * c * c - 1.5 * (x * x + y * y)); };
for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
  const i = y * NX + x; solid[i] = (x - CX) ** 2 + (y - CY) ** 2 < R * R ? 1 : 0;
  const v = 0.01 * Math.sin((x / NX) * 12) * Math.exp(-(((y - CY) / 10) ** 2));
  for (let k = 0; k < 9; k++) f[k][i] = eq(k, 1, U, v);
}
function step() {
  for (let i = 0; i < N; i++) {
    let r = 0, a = 0, b = 0;
    for (let k = 0; k < 9; k++) { const v = f[k][i]; r += v; a += ex[k] * v; b += ey[k] * v; }
    a /= r; b /= r; if (solid[i]) { a = b = 0; } ux[i] = a; uy[i] = b;
    if (!solid[i]) for (let k = 0; k < 9; k++) f[k][i] += om * (eq(k, r, a, b) - f[k][i]);
  }
  for (let k = 0; k < 9; k++) for (let y = 0; y < NY; y++) {
    const yy = (y + ey[k] + NY) % NY;
    for (let x = 0; x < NX; x++) { const xx = x + ex[k]; if (xx < 0 || xx >= NX) continue;
      const i = y * NX + x, j = yy * NX + xx; if (solid[j]) g[opp[k]][i] = f[k][i]; else if (!solid[i]) g[k][j] = f[k][i]; }
  }
  [f, g] = [g, f];
  for (let y = 0; y < NY; y++) for (let k = 0; k < 9; k++) { f[k][y * NX] = eq(k, 1, U, 0); f[k][y * NX + NX - 1] = f[k][y * NX + NX - 2]; }
}
const vort = () => { const o = new Float32Array(N);
  for (let y = 0; y < NY; y++) for (let x = 1; x < NX - 1; x++) { const i = y * NX + x; if (solid[i]) continue;
    const u = ((y + 1) % NY) * NX + x, d = ((y - 1 + NY) % NY) * NX + x; o[i] = uy[i + 1] - uy[i - 1] - (ux[u] - ux[d]); } return o; };
const probe = Math.round(CY) * NX + CX + 30;
for (let s = 0; s < 26000; s++) step();
// measure the period from upward zero crossings of the transverse velocity behind the cylinder
const cross = []; let last = uy[probe], s = 0; const hist = [];
while (cross.length < 5 && s < 9000) { step(); s++; const v = uy[probe]; if (last < 0 && v >= 0) cross.push(s); last = v; }
const period = (cross[4] - cross[0]) / 4; console.log('period', period, cross, 'umax', Math.max(...ux));
const F = 30, frames = []; let done = 0;
for (let k = 0; k < F; k++) { const target = Math.round((k * period) / F); while (done < target) { step(); done++; } step; frames.push(vort()); }
let m = 0; for (const a of frames) for (let i = 0; i < N; i++) if (i % NX > CX + 12) m = Math.max(m, Math.abs(a[i]));
const out = Buffer.alloc(F * N); frames.forEach((a, k) => { for (let i = 0; i < N; i++) out[k * N + i] = 128 + Math.round(127 * Math.max(-1, Math.min(1, a[i] / (m * 0.9)))); });
// Greyscale PNG with the frames stacked vertically (each row stored as the difference from the row above).
const rows = Buffer.alloc((NX + 1) * NY * F);
for (let y = 0; y < NY * F; y++) { rows[y * (NX + 1)] = 2; for (let x = 0; x < NX; x++) rows[y * (NX + 1) + 1 + x] = out[y * NX + x] - (y ? out[(y - 1) * NX + x] : 0); }
const chunk = (type, data) => { const head = Buffer.alloc(4), body = Buffer.concat([Buffer.from(type), data]), crc = Buffer.alloc(4); head.writeUInt32BE(data.length); crc.writeUInt32BE(crc32(body)); return Buffer.concat([head, body, crc]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(NX, 0); ihdr.writeUInt32BE(NY * F, 4); ihdr[8] = 8;
writeFileSync(new URL('../public/assets/research/flow.png', import.meta.url), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
