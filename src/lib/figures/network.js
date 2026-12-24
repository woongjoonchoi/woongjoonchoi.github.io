/** Figures for the computer networking posts. Requests are ochre, data is teal, trouble is rust. */
import { g, PI, S, abs, alpha, arrow, box, clamp, cos, disc, floor, hypot, lerp, line, max, min, round, sin, text, tr } from './kit.js';

/* ---------- parts shared by all figures ---------- */
const fs = () => (g.M ? 12.5 : 14);
const mid = (s, x, y, col = g.C.ink, o = {}) => text(s, x, y, o.size || fs(), col, { al: 'center', bl: 'middle', ...o });
/** A device: a box centred on (x, y). `on` (0…1) lights it up. */
function node(x, y, w, h, label, { on = 0, col = g.C.teal, sub } = {}) {
  const { C } = g;
  box(x - w / 2, y - h / 2, w, h, C.sheet, C.line, 1.25, 6); if (on > 0) box(x - w / 2, y - h / 2, w, h, alpha(col, 0.16 * on), alpha(col, on), 1.75, 6);
  mid(label, x, sub ? y - 9 : y, C.ink, { w: 600 }); if (sub) mid(sub, x, y + 10, C.muted, { size: g.M ? 12 : 13 });
}
/** A cable along points, with rounded corners. */
function wire(pts, col = g.C.line, w = 2, dash = []) {
  const { ctx } = g; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(...pts[0]);
  const gap = (i) => hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) / 2;
  for (let i = 1; i < pts.length - 1; i++) ctx.arcTo(...pts[i], ...pts[i + 1], min(8, gap(i), gap(i + 1)));
  ctx.lineTo(...pts.at(-1)); ctx.stroke(); ctx.setLineDash([]);
}
/** The point at fraction k of a path. */
function along(pts, k) {
  const len = pts.slice(1).map((p, i) => hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let d = clamp(k) * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) { if (d <= len[i]) return [lerp(pts[i][0], pts[i + 1][0], d / (len[i] || 1)), lerp(pts[i][1], pts[i + 1][1], d / (len[i] || 1))]; d -= len[i]; }
  return pts.at(-1);
}
const back = (pts) => [...pts].reverse();
/** A packet with a label. The solid sheet under the tint keeps the text readable on top of a cable. */
function packet(x, y, label, col, a = 1, w) {
  const { C, ctx } = g, size = g.M ? 12 : 13; ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = `600 ${size}px 'Inter Variable', 'Pretendard Variable', Pretendard, system-ui, sans-serif`;
  const W = w || ctx.measureText(label).width + 12, h = size + 9; box(x - W / 2, y - h / 2, W, h, C.sheet, null, 0, 4); box(x - W / 2, y - h / 2, W, h, alpha(col, 0.24), col, 1.5, 4); if (label) mid(label, x, y + 0.5, C.ink, { size, w: 600 }); ctx.restore();
}
/** A packet that travels along a path between two times; nothing outside them. */
const send = (t, a, b, pts, label, col, w) => { if (t >= a && t < b) packet(...along(pts, S(t, a, b)), label, col, min(1, (t - a) * 8), w); };
const lit = (t, a, b) => S(t, a, a + 0.25) * (1 - S(t, b, b + 0.5));
/** A few small blocks of data following each other. */
const blocks = (t, a, b, pts, col, n = 3) => { for (let i = 0; i < n; i++) { const k = (t - a - i * 0.2) / (b - a - (n - 1) * 0.2); if (k >= 0 && k < 1) { const [x, y] = along(pts, S(k, 0, 1)); box(x - 6, y - 6, 12, 12, col, g.C.sheet, 1.5, 2); } } };

/* ---------- clients ask, a server answers ---------- */
const DEVICES = [['Workstation', 0], ['Laptop', 1.1], ['Phone', 2.2]];
export const clientServer = {
  size: [[720, 270], [400, 352]],
  dur: 11, still: 4.7,
  steps: [
    [0, 'Clients ask for data. Each request crosses the Internet to the server.', 'client가 data를 요청합니다. 요청은 Internet을 지나 server로 갑니다.'],
    [3, 'The server answers each request by sending the data back to the client that asked.', 'server는 요청마다 응답합니다. data는 요청한 client에게 돌아갑니다.'],
    [7.6, 'Every client has its data. Asking and answering are what the two names mean.', '모든 client가 data를 받았습니다. 요청하는 쪽이 client, 응답하는 쪽이 server입니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, net = M ? [200, 172] : [365, 145], srv = M ? [200, 312] : [636, 145], at = (i) => (M ? [68 + i * 132, 56] : [90, 52 + i * 93]), w = M ? 116 : 136;
    mid('Clients', M ? 200 : 90, 13, C.muted);
    const paths = DEVICES.map((_, i) => { const [x, y] = at(i); return M ? [[x, y + 22], [x, 112], [200 + (i - 1) * 16, 112], [200 + (i - 1) * 16, 220], [200 + (i - 1) * 16, srv[1] - 32]] : [[x + w / 2, y], [235, y], [235, 145 + (i - 1) * 16], [srv[0] - 62, 145 + (i - 1) * 16]]; });
    paths.forEach((p) => wire(p)); M ? box(80, net[1] - 34, 240, 68, C.bg, C.faint, 1.25, 34) : box(net[0] - 80, net[1] - 48, 160, 92, C.bg, C.faint, 1.25, 40); paths.forEach((p) => wire(p, alpha(C.line, 0.5))); mid('Internet', M ? 134 : net[0], M ? net[1] : net[1] - 32, C.muted, { w: 600 });
    let busy = 0;
    DEVICES.forEach(([name, t0], i) => {
      const a = 0.6 + t0, got = S(t, a + 4.6, a + 5.1); busy = max(busy, lit(t, a + 2, a + 2.6)); const [x, y] = at(i);
      node(x, y, w, 44, name, { on: max(lit(t, a - 0.3, a + 0.3), got) }); for (let q = 0; q < 3; q++) box(x - w / 2 + 6 + q * 9, y + 13, 6, 6, alpha(C.teal, got), null, 0, 1);
      send(t, a, a + 2, paths[i], tr('request', '요청'), C.ochre); blocks(t, a + 2.5, a + 4.9, back(paths[i]), C.teal);
    });
    node(...srv, 124, M ? 64 : 104, 'Server', { on: busy }); for (let q = 0; q < 3; q++) disc(srv[0] - 48, srv[1] + (q - 1) * (M ? 17 : 28), 3, C.teal);
  },
};

/* ---------- the same node as server and as client ---------- */
export const nodeRoles = {
  size: [[720, 172], [400, 400]],
  dur: 12, still: 3.4,
  steps: [
    [0, 'On port 25 the mail server waits for requests. Here it is the server.', 'mail server는 port 25에서 요청을 기다립니다. 여기서는 server입니다.'],
    [2.6, 'To deliver the mail it needs an address, so it asks the DNS server from another port. Here it is the client.', '메일을 전달하려면 주소가 필요하므로 다른 port로 DNS server에 묻습니다. 여기서는 client입니다.'],
    [6.6, 'Then it answers its own client. One node plays both roles, one per port.', '그다음 자신의 client에게 응답합니다. 한 node가 port마다 다른 역할을 합니다.'],
  ],
  draw(t) {
    const { C, M } = g, cl = M ? [200, 34] : [74, 80], dns = M ? [200, 362] : [646, 80];
    const p1 = M ? [[200, 40], [200, 160]] : [[84, 80], [300, 80]], p2 = M ? [[200, 240], [200, 356]] : [[420, 80], [636, 80]];
    wire(p1, C.line, 2.5); wire(p2, C.line, 2.5);
    send(t, 0.6, 1.9, p1, tr('request', '요청'), C.ochre); send(t, 2.7, 4, p2, tr('DNS query', 'DNS 질의'), C.ochre); send(t, 4.7, 6, back(p2), tr('DNS answer', 'DNS 응답'), C.teal); send(t, 6.8, 8.1, back(p1), tr('response', '응답'), C.teal);
    const asServer = max(lit(t, 1.8, 2.4), lit(t, 6.3, 7)), asClient = lit(t, 2.6, 5.9);
    node(...cl, 120, 52, 'Client', { on: max(lit(t, 0.3, 1), S(t, 8, 8.4) * (1 - S(t, 11.5, 12))), col: C.ochre }); node(...dns, 120, 52, 'DNS server', { sub: 'port 53', on: lit(t, 3.8, 4.8) });
    // the mail server is one box with two ports
    const half = (x, y, w, h, port, role, col, on) => { box(x, y, w, h, alpha(col, 0.07 + 0.2 * on), alpha(col, 0.5 + 0.5 * on), 1.5, 6); mid(port, x + w / 2, y + h / 2 - 9, C.ink, { w: 600 }); mid(role, x + w / 2, y + h / 2 + 11, C.ink); };
    const [x, y, w, h] = M ? [100, 138, 200, 124] : [246, 30, 228, 100]; box(x, y, w, h, C.sheet, C.line, 1.25, 8);
    const role = [tr('role: server', '역할: server'), tr('role: client', '역할: client')];
    if (M) { half(x + 6, y + 6, w - 12, 44, 'port 25', role[0], C.teal, asServer); mid('Mail server', 200, 201, C.ink, { w: 600 }); half(x + 6, y + h - 50, w - 12, 44, 'port 50123', role[1], C.ochre, asClient); }
    else { mid('Mail server', 360, 48, C.ink, { w: 600 }); half(x + 8, y + 36, 102, 56, 'port 25', role[0], C.teal, asServer); half(x + w - 110, y + 36, 102, 56, 'port 50123', role[1], C.ochre, asClient); }
    const under = (s, c, q) => (M ? text(s, c[0] + 72, c[1] + 4, 12.5, C.muted) : mid(s, c[0], c[1] + 44, C.muted, q)); under(role[1], cl); under(role[0], dns);
  },
};

/* ---------- point-to-point cables do not scale ---------- */
export const pointToPoint = {
  size: [[720, 310], [400, 370]],
  dur: 14, still: 10,
  steps: [
    [0, 'One cable joins two devices, point to point.', 'cable 하나는 두 device를 point-to-point로 연결합니다.'],
    [4, 'Each new device needs a cable to every device that is already there.', 'device가 하나 늘 때마다 이미 있는 모든 device와 cable을 연결해야 합니다.'],
    [10, 'Six devices already need 15 cables and 5 ports each. A hub or a switch in the middle avoids this.', 'device 6개에 벌써 cable 15개와 device당 port 5개가 필요합니다. 가운데에 Hub나 Switch를 두면 해결됩니다.'],
  ],
  draw(t) {
    const { C, M } = g, cx = M ? 200 : 235, cy = 155, R = M ? 120 : 122, grow = [4, 6, 8, 10].map((a) => S(t, a, a + 0.8)), n = 2 + grow.reduce((a, b) => a + b, 0), now = 2 + grow.filter((k) => k > 0).length;
    // angles move smoothly from the layout for n devices to the one for n + 1
    const P = (i) => { const lo = floor(n), a = (m) => PI + (2 * PI * min(i, m)) / m, k = n - lo, th = lerp(a(lo), a(lo + 1), k); return [cx + R * cos(th), cy + R * sin(th)]; }, on = (i) => (i < 2 ? 1 : grow[i - 2]);
    let cables = 0;
    for (let i = 0; i < now; i++) for (let j = 0; j < i; j++) { const a = P(j), b = P(i), k = on(i); line(...a, lerp(a[0], b[0], k), lerp(a[1], b[1], k), i === now - 1 && now > 2 ? C.rust : C.faint, 2); cables++; if (k === 1) { const f = (t * 0.42 + (i * 7 + j * 3) * 0.13) % 2, [x, y] = f < 1 ? [lerp(a[0], b[0], f), lerp(a[1], b[1], f)] : [lerp(b[0], a[0], f - 1), lerp(b[1], a[1], f - 1)]; box(x - 5, y - 5, 10, 10, C.teal, C.bg, 1, 2); } }
    for (let i = 0; i < now; i++) { const [x, y] = P(i), s = 19 * on(i); box(x - s, y - s * 0.8, 2 * s, 1.6 * s, C.sheet, C.ink, 1.5, 5); if (on(i) > 0.6) mid(`${i + 1}`, x, y + 0.5, C.ink, { w: 600 }); }
    const x = M ? 200 : 440, y = M ? 318 : 124, al = M ? 'center' : 'left';
    text(tr(`${now} devices, ${cables} cable${cables > 1 ? 's' : ''}`, `device ${now}개, cable ${cables}개`), x, y, M ? 20 : 24, C.ink, { al, w: 600 });
    text(`n (n − 1) / 2 = ${now} × ${now - 1} / 2 = ${cables}`, x, y + 30, M ? 14 : 16, C.muted, { al });
  },
};

/* ---------- four workstations around a hub or a switch ---------- */
function star() {
  const { M } = g, hub = M ? [200, 34, 152, 44] : [360, 40, 172, 48], w = M ? 96 : 122, h = 44, hb = hub[1] + hub[3] / 2;
  const ws = M ? [[54, 132], [104, 262], [296, 262], [346, 132]] : [[80, 122], [222, 236], [498, 236], [640, 122]], port = (i) => hub[0] + (i - 1.5) * (M ? 37 : 41);
  // from the workstation to its port
  const cable = ws.map(([x, y], i) => (i === 0 ? [[x + w / 2, y], [port(0), y], [port(0), hb]] : i === 3 ? [[x - w / 2, y], [port(3), y], [port(3), hb]] : [[x, y - h / 2], [x, M ? 196 : 176], [port(i), M ? 196 : 176], [port(i), hb]]));
  return { hub, w, h, ws, cable };
}
/** state[i]: [text, colour, strength]; heat[i]: colour of the cable; frames() draws the traffic, which slides under the boxes. */
function drawStar(s, name, hubOn, hubCol, state, heat, frames) {
  const { C } = g; s.cable.forEach((p, i) => wire(p, heat[i] || C.line, heat[i] ? 2.5 : 2)); frames(); node(s.hub[0], s.hub[1], s.hub[2], s.hub[3], name, { on: hubOn, col: hubCol });
  s.ws.forEach(([x, y], i) => { const [say, col, k] = state[i] || ['', C.teal, 0]; node(x, y, s.w, s.h, `Workstation ${i + 1}`, { on: k, col }); if (say) mid(say, x, y + s.h / 2 + 13, alpha(C.muted, k), { size: g.M ? 12 : 13 }); });
}
const to = (n) => tr(`to ${n}`, `${n}에게`);
const dropped = () => tr('not for me: dropped', '내 것이 아님: 버림'), kept = () => tr('received', '수신');

export const hubFlood = {
  size: [[720, 290], [400, 315]],
  dur: 14, still: 3.3,
  steps: [
    [0, 'Workstation 1 sends a frame for workstation 3. The hub only sees electrical signals.', 'Workstation 1이 3에게 frame을 보냅니다. Hub는 전기 신호만 다룹니다.'],
    [2.2, 'So it repeats the signal on every other port. Workstations 2 and 4 receive data that is not theirs.', '그래서 신호를 나머지 모든 port로 내보냅니다. 2와 4도 자기 것이 아닌 data를 받습니다.'],
    [7, 'Every frame takes up every cable, whoever it is for.', '누구에게 가는 frame이든 모든 cable을 차지합니다.'],
  ],
  draw(t) {
    const { C } = g, s = star(), r = t < 7 ? 0 : 1, k = t - r * 7, from = [0, 3][r], dest = [2, 1][r], heard = S(k, 3.7, 4.1) * (1 - S(k, 6.3, 6.8));
    const heat = [0, 1, 2, 3].map((i) => (i === from ? (k > 0.6 && k < 2 ? C.teal : null) : k > 2.2 && k < 3.8 ? C.teal : null));
    const frames = () => { send(k, 0.6, 2, s.cable[from], to(dest + 1), C.teal); for (let i = 0; i < 4; i++) if (i !== from) send(k, 2.2, 3.8, back(s.cable[i]), to(dest + 1), i === dest ? C.teal : C.faint); };
    drawStar(s, 'Hub', lit(k, 1.9, 2.5), C.teal, s.ws.map((_, i) => (i === from ? ['', C.teal, lit(k, 0.3, 1)] : i === dest ? [kept(), C.teal, heard] : [g.M ? tr('dropped', '버림') : dropped(), C.faint, heard])), heat, frames);
  },
};

export const hubCollision = {
  size: [[720, 290], [400, 315]],
  dur: 15, still: 2.9,
  steps: [
    [0, 'Workstations 1 and 4 send at the same moment.', 'Workstation 1과 4가 동시에 전송합니다.'],
    [2, 'Their signals mix on the shared medium. What comes out of the hub is corrupt for everyone.', '공유하는 매체에서 두 신호가 섞입니다. Hub에서 나온 data는 모두에게 깨져 있습니다.'],
    [3.9, 'All of them have to wait. The hub and its cables are one collision domain.', '모두 기다려야 합니다. Hub와 연결된 cable 전체가 하나의 collision domain입니다.'],
    [6.4, 'Then the frames are sent again, one after the other. The time until then was lost.', '그다음 frame을 하나씩 다시 전송합니다. 그때까지의 시간은 낭비됩니다.'],
  ],
  draw(t) {
    const { C } = g, s = star(), waitTo = [6.2, 9.8, 9.8, 9.8], crash = lit(t, 2, 3.7), wait = tr('waits', '대기');
    const state = s.ws.map((_, i) => (t < 1.6 ? (i % 3 ? null : ['', C.teal, lit(t, 0.3, 1.2)]) : t < waitTo[i] && t > 3.7 ? [wait, C.rust, S(t, 3.7, 4)] : (i === 2 && t > 9.8) || (i === 1 && t > 13) ? [kept(), C.teal, S(t, i === 2 ? 9.8 : 13, i === 2 ? 10.1 : 13.3) * (1 - S(t, 14.6, 15))] : null));
    const busy = (a, b, i) => t > a && t < b && i, heat = [0, 1, 2, 3].map((i) => (busy(0.6, 2, i % 3 === 0) || busy(6.4, 7.8, i === 0) || busy(8, 9.6, i > 0) || busy(10, 11.4, i === 3) || busy(11.6, 13.2, i < 3) ? C.teal : busy(2.2, 3.7, true) ? C.rust : null));
    const again = (a, from, dest) => { send(t, a, a + 1.4, s.cable[from], to(dest + 1), C.teal); for (let i = 0; i < 4; i++) if (i !== from) send(t, a + 1.6, a + 3.2, back(s.cable[i]), to(dest + 1), i === dest ? C.teal : C.faint); };
    const frames = () => {
      send(t, 0.6, 2, s.cable[0], to(3), C.teal); send(t, 0.6, 2, s.cable[3], to(2), C.teal); again(6.4, 0, 2); again(10, 3, 1);
      for (let i = 0; i < 4; i++) send(t, 2.2, 3.7, back(s.cable[i]), '✕', C.rust, 26);
    };
    drawStar(s, 'Hub', max(crash, lit(t, 7.7, 8), lit(t, 11.3, 11.6)), crash ? C.rust : C.teal, state, heat, frames);
    if (crash) text(tr('Data collision', 'Data 충돌'), s.hub[0] + s.hub[2] / 2 + 12, s.hub[1] + 5, g.M ? 13 : 16, alpha(C.rust, crash), { w: 600 });
    // time left to wait
    s.ws.forEach(([x, y], i) => { const k = clamp((t - 3.7) / (waitTo[i] - 3.7)); if (k > 0 && k < 1) { const { ctx } = g, X = x + s.w / 2 - 8, Y = y - s.h / 2 + 2; disc(X, Y, 10, C.sheet); ctx.fillStyle = C.rust; ctx.beginPath(); ctx.moveTo(X, Y); ctx.arc(X, Y, 9, -PI / 2 + 2 * PI * k, 1.5 * PI); ctx.fill(); ctx.strokeStyle = C.rust; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X, Y, 10, 0, 2 * PI); ctx.stroke(); } });
  },
};

const ROUNDS = [[[0, 2], [3, 1]], [[1, 3], [2, 0]]];
export const switchForward = {
  size: [[720, 290], [400, 380]],
  dur: 14, still: 4.1,
  steps: [
    [0, 'Two workstations send at the same moment, this time through a switch.', '두 Workstation이 동시에 전송합니다. 이번에는 Switch를 지납니다.'],
    [2, 'The switch reads the destination address in each Ethernet frame and looks up its port.', 'Switch는 Ethernet frame마다 destination 주소를 읽고 해당하는 port를 찾습니다.'],
    [3.4, 'Each frame leaves only through the port of its destination, so the two do not collide.', '각 frame은 destination의 port로만 나가므로 두 frame은 충돌하지 않습니다.'],
  ],
  draw(t) {
    const { C, M } = g, s = star(), r = t < 7 ? 0 : 1, k = t - 7 * r, pairs = ROUNDS[r], look = lit(k, 2, 3.4), col = [C.teal, C.plum], state = [], heat = [];
    pairs.forEach(([a, b], j) => { state[a] = ['', col[j], lit(k, 0.3, 1.2)]; if (k > 1.9) state[b] = [kept(), col[j], S(k, 5, 5.3) * (1 - S(k, 6.4, 6.9))]; if (k > 0.6 && k < 2) heat[a] = col[j]; if (k > 3.4 && k < 5) heat[b] = col[j]; });
    drawStar(s, 'Switch', look, C.ochre, state, heat, () => pairs.forEach(([a, b], j) => { send(k, 0.6, 2, s.cable[a], to(b + 1), col[j]); send(k, 3.4, 5, back(s.cable[b]), to(b + 1), col[j]); }));
    const cw = M ? 62 : 48, tx = M ? 200 - 2 * cw + 26 : 506, ty = M ? 322 : 16, rh = 23;
    ['MAC', 'port'].forEach((n, j) => { text(n, tx - 8, ty + (j + 0.5) * rh, 13, C.muted, { al: 'right', bl: 'middle' }); for (let i = 0; i < 4; i++) { const j2 = pairs.findIndex((p) => p[1] === i); box(tx + i * cw, ty + j * rh, cw, rh, C.sheet, C.line, 1); if (j2 >= 0) box(tx + i * cw + 1, ty + j * rh + 1, cw - 2, rh - 2, alpha(col[j2], 0.28 * look)); mid(j ? `${i + 1}` : `…:0${i + 1}`, tx + (i + 0.5) * cw, ty + (j + 0.5) * rh, C.ink, { size: 13 }); } });
    pairs.forEach(([a, b], j) => { if (k >= 2 && k < 3.4) packet(s.hub[0] + (j ? 1 : -1) * (M ? 46 : 56), s.hub[1], to(b + 1), col[j], S(k, 2, 2.3) * (1 - S(k, 3.2, 3.4))); });
  },
};

/* ---------- one computer, two client programs ---------- */
export const oneNodeManyApps = {
  size: [[720, 260], [400, 360]],
  dur: 11, still: 6,
  steps: [
    [0, 'One computer runs two programs. Each of them is a client of its own server.', '컴퓨터 한 대에서 program 두 개가 실행됩니다. 각각 자기 server의 client입니다.'],
    [2.8, 'The answers come back over the same network and still reach the right program.', '응답은 같은 network로 돌아오지만 각각 맞는 program에 도착합니다.'],
    [8, 'So one node runs several network applications at the same time.', '이렇게 single node가 여러 application을 동시에 실행합니다.'],
  ],
  draw(t) {
    const { C, M } = g, aw = M ? 178 : 264, ah = M ? 122 : 92, app = M ? [[16, 34], [206, 34]] : [[28, 36], [28, 144]], srv = M ? [[105, 326], [295, 326]] : [[634, 82], [634, 190]];
    M ? box(6, 6, 388, 160, null, C.faint, 1.25, 10) : box(14, 8, 292, 242, null, C.faint, 1.25, 10); text(tr('one computer (single node)', '컴퓨터 한 대 (single node)'), M ? 18 : 28, 25, 13, C.muted);
    const paths = app.map(([x, y], i) => (M ? [[x + aw / 2, y + ah], [x + aw / 2, srv[i][1] - 24]] : [[x + aw, y + ah / 2], [srv[i][0] - 66, y + ah / 2]])), col = [C.teal, C.plum];
    [['Web browser', 'www.google.com', 'Web server', 0], ['Email', tr('inbox', '받은 편지함'), 'Mail server', 1.1]].forEach(([name, bar, sv, d], i) => {
      const [x, y] = app[i], a = 0.6 + d, got = clamp((t - a - 4) / 1.8); wire(paths[i], C.line, 2.5);
      box(x, y, aw, ah, C.sheet, C.line, 1.25, 6); box(x, y, aw, 24, alpha(col[i], 0.14), null, 0, 6); text(name, x + 10, y + 17, fs(), C.ink, { w: 600 }); M ? text(bar, x + 10, y + 43, 12.5, C.muted) : text(bar, x + aw - 10, y + 17, 13, C.muted, { al: 'right' });
      for (let q = 0; q < 4; q++) { const f = clamp(got * 4 - q), L = (aw - 20) * [0.92, 0.78, 0.86, 0.5][q], Y = y + (M ? 58 : 37) + q * (M ? 15 : 14); box(x + 10, Y, L, 7, alpha(C.line, 0.45), null, 0, 3); if (f > 0) box(x + 10, Y, L * f, 7, col[i], null, 0, 3); }
      node(...srv[i], 132, 48, sv, { on: lit(t, a + 1.6, a + 2.3), col: col[i] }); send(t, a, a + 1.7, paths[i], tr('request', '요청'), C.ochre); blocks(t, a + 2.2, a + 4.6, back(paths[i]), col[i], 4);
    });
  },
};

/* ---------- the transport layer picks the program by port number ---------- */
const PORTS = [[50007, 25], [50230, 80], [50412, 443], [50655, 53]], TALKS = [[2, 2, 0], [0, 0, 1.7], [1, 1, 3.4]];
export const transportPorts = {
  size: [[720, 310], [400, 420]],
  dur: 13.5, still: 2.9,
  steps: [
    [0, 'Several client programs run on one computer and several server programs on another. Each has a port number.', '한쪽 컴퓨터에는 client program이, 다른 쪽에는 server program이 여러 개 있습니다. 저마다 port 번호가 있습니다.'],
    [2.4, 'The transport layer reads the destination port of each segment and hands it to that program.', 'transport layer는 segment의 destination port를 읽고 해당 program에 전달합니다.'],
    [7.8, 'An answer uses the two numbers the other way round, so it finds the client that asked.', '응답은 두 번호를 반대로 사용하므로 요청한 client를 찾아갑니다.'],
  ],
  draw(t) {
    const { C, W, H, M } = g, r = M ? 27 : 28, main = 2;
    const A = (i) => (M ? [54 + i * 97, 60] : [58, 62 + i * 68]), B = (i) => (M ? [54 + i * 97, 364] : [662, 62 + i * 68]), ba = M ? [200, 116] : [196, 164], bb = M ? [200, 308] : [524, 164], bw = M ? 364 : 40, bh = M ? 28 : 256;
    M ? (box(6, 22, 388, 118, null, C.faint, 1.25, 10), box(6, 284, 388, 118, null, C.faint, 1.25, 10)) : (box(14, 24, 212, 280, null, C.faint, 1.25, 10), box(494, 24, 212, 280, null, C.faint, 1.25, 10));
    text('Client', M ? 12 : 120, 16, fs(), C.muted, { al: M ? 'left' : 'center' }); text('Server', M ? 12 : 600, M ? 417 : 16, fs(), C.muted, { al: M ? 'left' : 'center' });
    const reading = [0, 0], glowA = [0, 0, 0, 0], glowB = [0, 0, 0, 0], move = [];
    // program → transport layer → shared line → transport layer (reads the port) → program
    const TIMES = [0, 0.7, 1.1, 2.2, 2.9, 3.3, 4];
    const trip = (a, from, to2, [b1, b2], label, col, bar) => {
      const u = t - a; if (u < 0 || u >= 4) return; reading[bar] = max(reading[bar], lit(u, 2.2, 2.7));
      const side = (p, b) => (M ? [p[0], b[1]] : [b[0], p[1]]), P = [from, side(from, b1), b1, b2, b2, side(to2, b2), to2], i = TIMES.findLastIndex((x) => u >= x), k = S(u, TIMES[i], TIMES[i + 1]);
      move.push([lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k), label, col]);
    };
    TALKS.forEach(([c, s, a]) => { const [src, dst] = [PORTS[c][0], PORTS[s][1]], col = c === main ? C.teal : C.plum; trip(0.6 + a, A(c), B(s), [ba, bb], `${src} → ${dst}`, col, 1); glowA[c] = max(glowA[c], lit(t, 0.4 + a, 1.2 + a)); glowB[s] = max(glowB[s], lit(t, 4.4 + a, 6 + a)); });
    trip(8, B(main), A(main), [bb, ba], `${PORTS[main][1]} → ${PORTS[main][0]}`, C.teal, 0); glowB[main] = max(glowB[main], lit(t, 7.7, 8.6)); glowA[main] = max(glowA[main], S(t, 11.8, 12.1) * (1 - S(t, 13.1, 13.5)));
    for (let i = 0; i < 4; i++) { const [a, b] = [A(i), B(i)]; M ? (line(a[0], a[1], a[0], ba[1], C.line, 2), line(b[0], b[1], b[0], bb[1], C.line, 2)) : (line(...a, ba[0], a[1], C.line, 2), line(...b, bb[0], b[1], C.line, 2)); }
    M ? line(200, 130, 200, 294, C.line, 2, [5, 5]) : line(216, 164, 504, 164, C.line, 2, [5, 5]); text('network', M ? 212 : 360, M ? 216 : 144, 13, C.muted, { al: M ? 'left' : 'center' });
    const bar = ([x, y], on) => { box(x - bw / 2, y - bh / 2, bw, bh, C.sheet, C.line, 1.25, 6); box(x - bw / 2, y - bh / 2, bw, bh, alpha(C.ochre, 0.12 + 0.25 * on), alpha(C.ochre, 0.5 + 0.5 * on), 1.5, 6); if (M) text('Transport layer', x - bw / 2 + 10, y + 5, 12.5, C.ink, { w: 600 }); else { const { ctx } = g; ctx.save(); ctx.translate(x, y + 74); ctx.rotate(-PI / 2); mid('Transport layer', 0, 0, C.ink, { w: 600 }); ctx.restore(); } }; bar(ba, reading[0]); bar(bb, reading[1]);
    move.forEach((m) => packet(...m));
    const circle = ([x, y], s, on, col) => { disc(x, y, r, C.sheet); const { ctx } = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * PI); ctx.fillStyle = alpha(col, 0.08 + 0.25 * on); ctx.fill(); ctx.strokeStyle = on > 0 ? col : C.faint; ctx.lineWidth = 1.5; ctx.stroke(); mid(`${s}`, x, y, C.ink, { size: 13, w: 600 }); };
    for (let i = 0; i < 4; i++) { circle(A(i), PORTS[i][0], glowA[i], i === main ? C.teal : C.plum); circle(B(i), PORTS[i][1], glowB[i], i === main ? C.teal : C.plum); }
    for (const i of [0, 1]) if (reading[i] > 0.05) text(tr('which port?', '어느 port?'), M ? 256 : i ? 494 : 226, M ? (i ? 276 : 158) : 142, 13, alpha(C.ink, reading[i]), { al: M || !i ? 'left' : 'right', w: 600 });
  },
};

/* ---------- a message goes down five layers and up again ---------- */
const LAYERS = [
  ['5', 'Application', 'the contents of the package', '상자 안의 내용물'],
  ['4', 'Transport', 'says that the package has arrived', '물건이 도착했다고 알림'],
  ['3', 'Network', 'which route to take from A to B', '출발지에서 목적지까지의 길'],
  ['2', 'Data Link', 'which way to go at the crossroads', '사거리에서 어디로 갈지'],
  ['1', 'Physical', 'the truck that carries it', '실제로 운송하는 트럭'],
];
export const layerJourney = {
  size: [[720, 350], [400, 390]],
  dur: 14, still: 6.4,
  steps: [
    [0, 'The message goes down the layers. Each layer adds its own header in front of what it was given.', 'message가 layer를 따라 내려갑니다. 각 layer는 받은 data 앞에 자기 header를 붙입니다.'],
    [5, 'The physical layer carries all of it as bits, like a truck that does not look inside.', 'physical layer는 전체를 bit로 옮깁니다. 내용물을 보지 않는 트럭과 같습니다.'],
    [7.4, 'On the other side every layer reads and removes its own header, until only the message is left.', '반대쪽에서는 각 layer가 자기 header를 읽고 떼어 내며, 마지막에 message만 남습니다.'],
  ],
  draw(t) {
    const { C, W, M } = g, rh = M ? 70 : 58, y0 = M ? 32 : 34, col = [C.teal, C.ochre, C.plum, C.moss], tag = [tr('message', 'message'), 'TCP', 'IP', M ? 'Eth' : 'Ethernet'], sw = M ? [62, 36, 28, 34] : [66, 40, 32, 68], px = M ? 10 : 14, bw = 28;
    // stop 0…4: sender, 5…9: receiver; the bits cross between 4 and 5
    const at = t < 5.2 ? min(4, (t - 0.6) / 1.05) : t < 7.4 ? 4 + clamp((t - 5.4) / 1.7) : min(9, 5 + (t - 7.4) / 1.05), stop = max(0, floor(at + 1e-6)), now = at >= 4 && at < 5 ? 4 : stop < 5 ? stop : 9 - stop;
    text(tr('Sender', '보내는 쪽'), px, 18, fs(), C.muted); text(tr('Receiver', '받는 쪽'), W - px, 18, fs(), C.muted, { al: 'right' });
    LAYERS.forEach(([n, name, en, ko], i) => {
      const y = y0 + i * rh, on = now === i; box(px - 6, y, W - 2 * px + 12, rh - 6 + (M || i < 4 ? 0 : 20), on ? alpha(C.ochre, 0.13) : C.sheet, on ? C.ochre : C.line, 1.25, 6);
      if (M) { const w = text(`${n} ${name}`, px + 2, y + 18, 13, C.ink, { w: 600 }); text(tr(en, ko), px + w + 10, y + 18, 12, C.muted); } else { mid(`${n}  ${name}`, W / 2, y + 17, C.ink, { w: 600 }); mid(tr(en, ko), W / 2, y + 37, C.muted, { size: 13 }); }
    });
    // the unit of layer i, with `extra` of its own header slid in
    const unit = (i, a, extra, right) => { const y = y0 + i * rh + (M ? 28 : 13), n = min(3, i), ws = Array.from({ length: n + 1 }, (_, q) => (q === i ? sw[q] * extra : sw[q])), total = ws.reduce((p, q) => p + q, 0); let X = (right ? W - px - 4 - total : px + 4); const { ctx } = g; ctx.save(); ctx.globalAlpha = a; for (let q = n; q >= 0; q--) { if (ws[q] < 2) continue; box(X, y, ws[q], bw, C.sheet); box(X, y, ws[q], bw, alpha(col[q], 0.3), col[q], 1.25, 2); if (ws[q] > sw[q] * 0.9) mid(tag[q], X + ws[q] / 2, y + bw / 2, C.ink, { size: M ? 12 : 13 }); X += ws[q]; } ctx.restore(); };
    const bits = (x, y, a) => { for (let q = 0; q < 12; q++) { const b = '010100010100'[q] === '1', X = x + q * 12; box(X, y + 5, 10, 18, C.sheet); box(X, y + 5, 10, 18, alpha(C.rust, b ? 0.75 * a : 0.12 * a), alpha(C.rust, a), 1, 1); } };
    for (let i = 0; i < 4; i++) { if (at >= i) unit(i, stop === i ? 1 : 0.35, i ? S(at, i, i + 0.35) : 1); if (at >= 9 - i) unit(i, now === i ? 1 : 0.5, 1, true); }
    if (at >= 4) { const k = clamp(at - 4), y = y0 + 4 * rh + (M ? 28 : 45); if (k < 1) bits(lerp(px + 4, W - px - 148, S(k, 0, 1)), y, 1); else bits(W - px - 148, y, 0.5); }
  },
};

/* ---------- devices send bits into a network ---------- */
const WORD = 'BITS', BITS = [...WORD].map((c) => c.charCodeAt(0).toString(2).padStart(8, '0'));
export const bitsToNetwork = {
  size: [[720, 260], [400, 398]],
  dur: 14, still: 4.9,
  steps: [
    [0, 'Inside a device, everything is stored as bits. The letter B is 01000010.', 'device 안에서 모든 data는 bit로 표현됩니다. 글자 B는 01000010입니다.'],
    [2.2, 'The physical layer sends these bits, one after another, to another network.', 'physical layer는 이 bit를 하나씩 차례로 다른 Network에 보냅니다.'],
    [11.8, 'The same bits arrive in the same order, so the other side can rebuild the letters.', '같은 bit가 같은 순서로 도착하므로 반대쪽에서 글자를 다시 만들 수 있습니다.'],
  ],
  draw(t) {
    const { C, M } = g, dev = (i) => (M ? [54 + i * 97, 52] : [76, 48 + i * 56]), net = M ? [200, 300] : [610, 132], R = M ? 68 : 86, spot = (i) => { const a = -PI / 2 + (i * PI) / 2; return [net[0] + cos(a) * R * 0.62, net[1] + sin(a) * R * 0.62]; };
    M ? box(4, 24, 392, 56, null, C.faint, 1.25, 8) : box(14, 18, 124, 226, null, C.faint, 1.25, 8);
    const enter = M ? [200, net[1] - R] : [net[0] - R, 132], path = (i) => { const [x, y] = dev(i); return M ? [[x, y + 18], [x, 104], [200, 104], enter] : [[x + 50, y], [172, y], [172, 132], enter]; };
    for (let i = 0; i < 4; i++) wire(path(i), C.line, 2); { const { ctx } = g; disc(...net, R, C.sheet); ctx.beginPath(); ctx.arc(...net, R, 0, 2 * PI); ctx.strokeStyle = C.faint; ctx.lineWidth = 1.5; ctx.stroke(); }
    line(...spot(0), ...spot(2), C.line, 2); line(...spot(1), ...spot(3), C.line, 2); text('Network', net[0], net[1] + R + (M ? 8 : 20), fs(), C.muted, M ? { al: 'center', bl: 'top' } : { al: 'center' });
    const now = clamp(floor((t - 0.4) / 2.8), 0, 3);
    for (let i = 0; i < 4; i++) {
      const a = 0.4 + i * 2.8, on = lit(t, a, a + 1.8), [x, y] = dev(i); node(x, y, M ? 88 : 100, 36, `device: ${WORD[i]}`, { on });
      const [sx, sy] = spot(i), k = S(t, a + 3.1, a + 3.3); disc(sx, sy, 15, C.sheet); { const { ctx } = g; ctx.beginPath(); ctx.arc(sx, sy, 15, 0, 2 * PI); ctx.fillStyle = alpha(C.teal, 0.25 * k); ctx.fill(); ctx.strokeStyle = k ? C.teal : C.faint; ctx.lineWidth = 1.5; ctx.stroke(); } if (k > 0) mid(WORD[i], sx, sy + 0.5, alpha(C.ink, k), { w: 600, size: 15 });
      for (let b = 0; b < 8; b++) { const u = (t - a - 0.4 - b * 0.13) / 1.75; if (u <= 0 || u >= 1) continue; const [X, Y] = along(path(i), u), one = BITS[i][b] === '1', w = M ? 7.5 : 9; box(X - w, Y - w, 2 * w, 2 * w, C.sheet, null, 0, 3); box(X - w, Y - w, 2 * w, 2 * w, alpha(C.teal, one ? 0.45 : 0.08), C.teal, 1.25, 3); mid(BITS[i][b], X, Y + 0.5, C.ink, { size: M ? 12 : 13, w: 600 }); }
    }
    text(`${WORD[now]} = ${WORD.charCodeAt(now)} = ${BITS[now]}`, M ? 12 : 350, M ? 150 : 84, M ? 13.5 : 18, C.ink, { w: 600, al: M ? 'left' : 'center' });
  },
};

/* ---------- line coding: bits become a voltage and bits again ---------- */
const STREAM = '01010001010010101000';
export const lineCoding = {
  size: [[720, 230], [400, 270]],
  dur: 15, still: 5,
  steps: [
    [0, 'The encoder turns each bit into a voltage on the cable: high for 1, low for 0.', 'encoder는 bit마다 cable의 전압을 바꿉니다. 1이면 높게, 0이면 낮게 합니다.'],
    [5, 'What travels along the cable is only this square wave. This modulation is called line coding.', 'cable을 따라 움직이는 것은 이 square wave뿐입니다. 이런 Modulation을 line coding이라 합니다.'],
    [10, 'The decoder compares the voltage with a threshold, once per bit, and gets the same bits back.', 'decoder는 bit마다 전압을 기준값과 비교해 같은 bit를 되돌려 얻습니다.'],
  ],
  draw(t) {
    const { C, ctx, W, M } = g, u = M ? 26 : 30, y = M ? 140 : 118, amp = M ? 34 : 38, ew = M ? 66 : 88, ex = M ? 84 : 190, dx = W - ex - ew, a = ex + ew, n = STREAM.length, shift = (t / this.dur) * n * u, bit = (i) => STREAM[((i % n) + n) % n] === '1';
    text(tr('Sender', 'Sender'), M ? 8 : 14, 22, fs() + 1, C.ink, { w: 600 }); text('Receiver', W - (M ? 8 : 14), 22, fs() + 1, C.ink, { w: 600, al: 'right' });
    // bit i sits at x = shift − i u: the whole stream moves right without changing
    const X = (i) => shift - i * u, first = Math.ceil((shift - W - u) / u), last = floor((shift + u) / u);
    ctx.save(); ctx.beginPath(); ctx.rect(0, y - 20, ex, 40); ctx.rect(dx + ew, y - 20, W, 40); ctx.clip();
    for (let i = first; i <= last; i++) mid(bit(i) ? '1' : '0', X(i) + u / 2, y, bit(i) ? C.ink : C.muted, { size: M ? 16 : 18, w: bit(i) ? 700 : 400 }); ctx.restore();
    line(a, y, dx, y, C.line, 1, [4, 4]);
    ctx.save(); ctx.beginPath(); ctx.rect(a, y - amp - 24, dx - a, 2 * amp + 40); ctx.clip(); ctx.beginPath();
    for (let i = last; i >= first; i--) { const Y = y + (bit(i) ? -amp : amp); i === last ? ctx.moveTo(X(i), Y) : ctx.lineTo(X(i), Y); ctx.lineTo(X(i) + u, Y); } ctx.strokeStyle = C.rust; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
    for (let i = first; i <= last; i++) mid(bit(i) ? '1' : '0', X(i) + u / 2, y - amp - 12, C.faint, { size: 13 }); ctx.restore();
    const io = (x, name, on) => { box(x, y - 24, ew, 48, C.sheet); box(x, y - 24, ew, 48, alpha(C.plum, 0.2 + 0.2 * on), C.plum, 1.5, 5); mid(name, x + ew / 2, y, C.ink, { w: 600, size: M ? 13 : 15 }); }, ph = (t / this.dur) * n, tick = 1 - abs(((ph + 0.5) % 1) - 0.5) * 2; io(ex, 'Encoder', tick); io(dx, 'Decoder', tick);
    // the level that is being read now
    const at = Math.ceil((shift - dx) / u), v = bit(at); disc(dx, y + (v ? -amp : amp), 5, C.rust); line(dx, y + (v ? -amp : amp), dx, y + (v ? -24 : 24), C.rust, 1.5);
    const cy = y + amp + (M ? 44 : 42); text(tr('digital data', 'digital data'), M ? 8 : 90, M ? 88 : 72, 13, C.muted, { al: M ? 'left' : 'center' }); text('digital data', W - (M ? 8 : 90), M ? 88 : 72, 13, C.muted, { al: M ? 'right' : 'center' }); mid('digital signal', W / 2, M ? 58 : 42, C.muted, { size: 13 });
    text(tr('high voltage = 1, low voltage = 0', '높은 전압 = 1, 낮은 전압 = 0'), W / 2, cy, 13, C.muted, { al: 'center' }); arrow(W / 2 - 90, cy + 16, W / 2 + 90, cy + 16, C.faint, 1.5);
  },
};

/* ---------- simplex, half-duplex, full duplex ---------- */
const every = (a, n, d = 0.8) => Array.from({ length: n }, (_, i) => a + i * d), FLY = 1.6;
/** plan: departure times left → right and right → left; lanes: 1 or 2 */
const duplex = (names, plan, lanes, steps, note) => ({
  size: [[720, 250], [400, 260]],
  dur: 12.8, still: 6.4, steps,
  draw(t) {
    const { C, W, M } = g, w = M ? 82 : 118, h = 84, xl = w / 2 + (M ? 6 : 14), xr = W - xl, y = 60, a = xl + w / 2, b = xr - w / 2, col = [C.teal, C.plum], ly = (d) => (lanes === 2 ? y + (d ? 20 : -20) : y);
    for (let q = 0; q < lanes; q++) { const Y = ly(q); box(a, Y - 13, b - a, 26, alpha(C.line, 0.3)); line(a, Y - 13, b, Y - 13, C.line, 1); line(a, Y + 13, b, Y + 13, C.line, 1); if (lanes === 2) mid(tr(`pair ${q + 1}`, `pair ${q + 1}`), W / 2, Y + (q ? 24 : -24), C.muted, { size: 13 }); }
    const sending = plan.map((p) => p.some((s) => t >= s - 0.1 && t < s + FLY)), got = plan.map((p) => p.filter((s) => t >= s + FLY).length);
    plan.forEach((p, d) => p.forEach((s) => { const k = (t - s) / FLY; if (k <= 0 || k >= 1) return; const x = d ? lerp(b - 14, a + 14, k) : lerp(a + 14, b - 14, k), Y = ly(d), e = d ? -1 : 1; box(x - 12, Y - 8, 24, 16, col[d], C.sheet, 1, 3); line(x - 5 * e, Y, x + 4 * e, Y, C.sheet, 2); line(x + 5 * e, Y, x, Y - 4, C.sheet, 2); line(x + 5 * e, Y, x, Y + 4, C.sheet, 2); }));
    [xl, xr].forEach((x, d) => { const wait = note && plan[d].some((s) => t < s) && !sending[d] && sending[1 - d], n = got[1 - d], can = plan[1 - d].length; node(x, y, w, h, names[d], { on: sending[d] ? 1 : 0, col: col[d], sub: wait ? tr('waits', '대기') : can ? tr(`received ${n}`, `수신 ${n}개`) : tr('sends only', '송신만') }); });
    // who uses the medium, over time
    const x0 = M ? 62 : 96, x1 = W - (M ? 10 : 18), X = (s) => lerp(x0, x1, s / 12.8), top = 150, rh = 34;
    plan.forEach((p, d) => { const Y = top + d * rh; text(d ? `${M ? 'B → A' : names[1] + ' →'}` : `${M ? 'A → B' : names[0] + ' →'}`, M ? 10 : 14, Y + 13, 13, C.ink); box(x0, Y, x1 - x0, 20, C.sheet, C.line, 1, 3); p.forEach((s) => { if (t > s) box(X(s), Y + 3, X(min(t, s + 0.7)) - X(s), 14, col[d], null, 0, 2); }); if (!p.length) mid(tr('never used', '쓰이지 않음'), (x0 + x1) / 2, Y + 10.5, C.muted, { size: 13 }); });
    line(X(t), top - 6, X(t), top + 2 * rh - 8, C.ink, 1.5); text(tr('time', '시간'), x1, top + 2 * rh + 12, 13, C.muted, { al: 'right' }); if (M) text(tr(`A: ${names[0]}, B: ${names[1]}`, `A: ${names[0]}, B: ${names[1]}`), 10, top + 2 * rh + 12, 12.5, C.muted);
  },
});
export const simplex = duplex(['Sender', 'Receiver'], [every(0.6, 13), []], 1, [
  [0, 'Data moves in one direction only. One side always sends, the other always receives.', 'data는 한 방향으로만 이동합니다. 한쪽은 계속 송신하고 다른 쪽은 계속 수신합니다.'],
  [6, 'Radio and TV work like this: the station sends, and the listener has no way to answer.', '라디오와 TV가 이렇습니다. 방송국은 송신하고, 청자는 응답할 방법이 없습니다.'],
]);
export const fullDuplex = duplex(['Client', 'Server'], [every(0.6, 13), every(1, 12)], 2, [
  [0, 'The cable has several pairs. Each pair is reserved for one direction.', 'cable에는 여러 pair가 있고, 각 pair를 한 방향으로만 쓰도록 미리 정해 둡니다.'],
  [5, 'So both sides send at exactly the same time and neither has to wait.', '그래서 양쪽이 정확히 동시에 전송할 수 있고, 어느 쪽도 기다리지 않습니다.'],
]);
export const halfDuplex = duplex(['Client', 'Server'], [[...every(0.6, 3), ...every(8, 3)], every(4.3, 3)], 1, [
  [0, 'Both directions are possible, but only one at a time. While the client sends, the server waits.', '양방향 모두 가능하지만 한 번에 한 방향만 쓸 수 있습니다. client가 보내는 동안 server는 기다립니다.'],
  [4.2, 'The direction changes only when the line is free again.', '회선이 비어야 방향을 바꿀 수 있습니다.'],
  [8, 'In the same time, far fewer packets get through than with full duplex.', '같은 시간에 full duplex보다 훨씬 적은 packet만 전달됩니다.'],
], true);

/* ---------- from the desk through the wall to the patch panel ---------- */
export const patchPanel = {
  size: [[720, 270], [400, 380]],
  dur: 12, still: 3.4,
  steps: [
    [0, 'A cable runs from each desk to a port in the wall, and behind the wall to the patch panel.', '책상마다 cable이 벽의 network port로 가고, 벽 뒤를 지나 patch panel에 도달합니다.'],
    [2.6, 'The panel is only a container of ports. The signal passes straight through to the switch.', 'patch panel은 port를 모아 둔 container일 뿐입니다. 신호는 그대로 통과해 switch로 갑니다.'],
    [5.4, 'The switch decides where the data goes. It returns through the panel to another desk.', 'data가 어디로 갈지는 switch가 정합니다. data는 다시 panel을 지나 다른 책상으로 갑니다.'],
  ],
  draw(t) {
    const { C, M } = g, P = (a, b) => (M ? [b, a] : [a, b]);
    // a: along the cable, b: across it
    const desk = M ? [66, 200, 334] : [64, 134, 204], ports = 8, pb = (i) => (M ? 46 + i * 44 : 36 + i * 28), used = [1, 3, 6], da = M ? 50 : 70, wall = M ? 120 : 236, pa = M ? 220 : 426, sa = M ? 340 : 620, sb = M ? 200 : 134, sp = (i) => sb + (i - 1) * (M ? 44 : 34);
    const band = (a, w, b0, b1, ...r) => (M ? box(b0, a - w / 2, b1 - b0, w, ...r) : box(a - w / 2, b0, w, b1 - b0, ...r));
    band(wall, 12, M ? 6 : 24, M ? 394 : 246, alpha(C.line, 0.55)); M ? text(tr('wall', '벽'), 392, wall - 13, 13, C.muted, { al: 'right' }) : mid(tr('wall', '벽'), wall, 12, C.muted, { size: 13 });
    const path = used.map((u, i) => { const m1 = M ? 168 : 320, m2 = M ? 270 : 500; return [[da + (M ? 20 : 50), desk[i]], [wall, desk[i]], [m1, desk[i]], [m1, pb(u)], [pa, pb(u)], [m2, pb(u)], [m2, sp(i)], [sa - (M ? 24 : 64), sp(i)]].map(([a, b]) => P(a, b)); });
    path.forEach((p) => wire(p, C.faint, 2));
    band(pa, 34, M ? 18 : 14, M ? 382 : 256, C.sheet, C.ink, 1.5, 6); for (let i = 0; i < ports; i++) { const [x, y] = P(pa, pb(i)), on = used.includes(i); box(x - 9, y - 8, 18, 16, on ? alpha(C.ochre, 0.3) : C.sheet, on ? C.ochre : C.line, 1.25, 2); }
    M ? mid('Patch panel', 246, pa - 29, C.ink, { size: 13, w: 600 }) : text('Patch panel', pa + 26, 24, 14, C.ink, { w: 600 });
    desk.forEach((b, i) => { const [x, y] = P(da, b); node(x, y, 100, 40, tr(`Desk ${i + 1}`, `책상 ${i + 1}`), { on: i === 0 ? lit(t, 0.4, 1) : i === 2 ? S(t, 8.8, 9.1) * (1 - S(t, 11.5, 12)) : 0 }); const [X, Y] = P(wall, b); box(X - 8, Y - 8, 16, 16, C.sheet, C.ink, 1.5, 3); });
    M ? node(sb, sa, 150, 48, 'Switch', { on: lit(t, 4.6, 5.4) }) : node(sa, sb, 128, 110, 'Switch', { on: lit(t, 4.6, 5.4) });
    const pass = lit(t, 2.4, 3.1) || lit(t, 6.6, 7.3); if (pass > 0.05) { const [x, y] = P(pa, pb(t < 5 ? used[0] : used[2])); box(x - 13, y - 12, 26, 24, null, alpha(C.teal, pass), 2, 5); }
    const lin = (a, b, p) => { if (t >= a && t < b) packet(...along(p, (t - a) / (b - a)), tr('to desk 3', '책상 3으로'), C.teal, min(1, (t - a) * 6)); }; lin(0.7, 4.6, path[0]); lin(5.4, 9, back(path[2]));
  },
};

/* ---------- why pairs are twisted: noise from a neighbouring wire cancels ---------- */
/* Two strands at ±a around the axis of the pair, a noisy straight wire at distance D from the axis. Coupling falls with the
   square of the distance; the receiver sees the difference of the two strands, summed along the cable. */
const N = 400, TURNS = [0, 2.25, 9.25], strand = (n, u) => cos(2 * PI * n * u), coupled = (c) => 1 / (3 - c) ** 2 - 1 / (3 + c) ** 2;
const PICK = TURNS.map((n) => { const s = [0]; for (let i = 0; i < N; i++) s.push(s[i] + coupled(strand(n, (i + 0.5) / N)) / N / coupled(1)); return s; });
export const twistedPair = {
  size: [[720, 350], [400, 420]],
  dur: 13, still: 9.9,
  steps: [
    [0, 'A pulse in a neighbouring wire disturbs the pair as it passes. This is crosstalk.', '이웃한 wire의 pulse가 지나가면서 pair에 영향을 줍니다. 이것이 crosstalk입니다.'],
    [4, 'In a straight pair the near wire always picks up more, so the difference between the two wires keeps growing.', '꼬지 않은 pair에서는 가까운 wire가 늘 더 많은 영향을 받아 두 wire의 차이가 계속 커집니다.'],
    [8, 'Twisting swaps the near and the far wire, so the errors cancel. Tighter twists leave less noise.', '꼬아 두면 가까운 wire와 먼 wire가 번갈아 바뀌어 오차가 상쇄됩니다. 촘촘히 꼴수록 noise가 적습니다.'],
  ],
  draw(t) {
    const { C, ctx, W, M } = g, x0 = M ? 12 : 20, x1 = M ? W - 12 : 560, rh = M ? 138 : 114, k = clamp((t - 0.6) / 10.4), u = k, xp = lerp(x0, x1, u);
    const names = [tr('not twisted', '꼬지 않음'), tr('loosely twisted', '느슨하게 꼼'), tr('tightly twisted', '촘촘하게 꼼')];
    TURNS.forEach((n, r) => {
      const y = 8 + r * rh + (M ? 20 : 0), ya = y + 11, yc = y + 38, yb = y + 82, a = 8, pick = PICK[r], v = pick[round(k * N)], pct = `${abs(v * 100).toFixed(v > 0.995 || !v ? 0 : 1)} %`;
      if (M) { text(names[r], x0, y - 9, 13.5, C.ink, { w: 600 }); text(`noise ${pct}`, x1, y - 9, 13.5, C.rust, { w: 600, al: 'right' }); } else { text(names[r], 584, y + 24, 14, C.ink, { w: 600 }); text(pct, 584, y + 56, 24, C.rust, { w: 600 }); text(tr('noise received', '수신된 noise'), 584, y + 76, 13, C.muted); }
      line(x0, ya, x1, ya, C.faint, 1.5); ctx.beginPath(); for (let x = -26; x <= 26; x += 2) { const X = xp + x; if (X < x0 || X > x1) continue; ctx.lineTo(X, ya - 11 * Math.exp(-((x / 9) ** 2))); } ctx.strokeStyle = C.rust; ctx.lineWidth = 2.5; ctx.stroke();
      // the strand in front is drawn last on each quarter turn
      const path = (sg, col, from, to2) => { ctx.beginPath(); for (let i = from; i <= to2; i += 2) ctx.lineTo(lerp(x0, x1, i / N), yc - sg * a * strand(n, i / N)); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke(); }; path(1, C.teal, 0, N); path(-1, C.ochre, 0, N);
      if (k > 0 && k < 1) { const s = strand(n, u); for (const sg of [1, -1]) { const Y = yc - sg * a * s, near = 1 / (3 - sg * s) ** 2; line(xp, ya + 2, xp, Y, alpha(C.rust, near * 2.2), 1.5); disc(xp, Y, 2 + 11 * near, C.rust); } }
      // difference summed so far
      line(x0, yb, x1, yb, C.line, 1, [3, 4]); ctx.beginPath(); ctx.moveTo(x0, yb); const top = round(k * N); for (let i = 0; i <= top; i++) ctx.lineTo(lerp(x0, x1, i / N), yb - 24 * pick[i]); ctx.strokeStyle = C.rust; ctx.lineWidth = 2; ctx.stroke(); ctx.lineTo(lerp(x0, x1, top / N), yb); ctx.fillStyle = alpha(C.rust, 0.15); ctx.fill();
    });
  },
};
