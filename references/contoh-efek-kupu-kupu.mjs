// Worked example: the "Efek Kupu-Kupu" video. Scene patterns to learn from, not to reuse as-is.
import { run, W, H, TAU, COLORS, clamp, lerp, prog, easeOut, easeIO, back, rng, newLayer, grad, rr, circle, glow, text, cloud, leaf, rain, motes } from './engine.mjs';

// ---------- reusable art ----------
function wingPaths(c, flip) {
  const f = flip; c.beginPath();
  c.moveTo(0, -0.08); c.bezierCurveTo(f * 0.35, -0.8, f * 1.0, -0.92, f * 1.08, -0.52); c.bezierCurveTo(f * 1.12, -0.18, f * 0.62, 0.04, 0, 0.05); c.closePath();
  c.moveTo(0, 0.03); c.bezierCurveTo(f * 0.52, 0.0, f * 0.9, 0.2, f * 0.78, 0.58); c.bezierCurveTo(f * 0.68, 0.9, f * 0.25, 0.78, 0, 0.24); c.closePath();
}
function butterfly(c, x, y, size, flap, rot = 0, tint = ['#35d0ff', '#0f55d8']) {
  // flap 0 = wings fully open, 1 = closed
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(size, size);
  const open = lerp(1, 0.16, flap);
  for (const f of [-1, 1]) {
    c.save(); c.scale(open, 1);
    wingPaths(c, f); c.fillStyle = '#0b1020'; c.fill();
    c.save(); c.scale(0.86, 0.86); c.translate(0, 0.01);
    wingPaths(c, f);
    const g = c.createRadialGradient(0, 0, 0.1, 0, 0, 1.05); g.addColorStop(0, tint[1]); g.addColorStop(0.55, tint[0]); g.addColorStop(1, tint[1]);
    c.fillStyle = g; c.fill(); c.restore();
    for (const [sx, sy, r] of [[0.92, -0.5, 0.045], [0.78, -0.66, 0.035], [0.98, -0.34, 0.03], [0.66, 0.48, 0.04], [0.5, 0.64, 0.03]]) circle(c, f * sx, sy, r, '#f5fbff');
    c.restore();
  }
  c.fillStyle = '#0b1020'; c.beginPath(); c.ellipse(0, 0.05, 0.05, 0.3, 0, 0, TAU); c.fill(); circle(c, 0, -0.27, 0.055, '#0b1020');
  c.strokeStyle = '#0b1020'; c.lineWidth = 0.018; c.lineCap = 'round';
  for (const f of [-1, 1]) { c.beginPath(); c.moveTo(f * 0.02, -0.3); c.quadraticCurveTo(f * 0.08, -0.5, f * 0.2, -0.56); c.stroke(); circle(c, f * 0.2, -0.56, 0.018, '#0b1020'); }
  c.restore();
}
function tornado(c, x, base, top, topW, t, grow = 1, shade = [62, 72, 78]) {
  const N = 40;
  for (let k = 0; k < N; k++) {
    const u = k / (N - 1); if (u > grow) break;
    const y = lerp(base, top, u), w = lerp(topW * 0.09, topW, u ** 1.5);
    const wob = Math.sin(t * 2.3 + u * 6) * 40 * u + Math.sin(t * 5 + u * 14) * 10;
    const l = 1 + 0.22 * Math.sin(u * 40 - t * 13);
    c.fillStyle = `rgb(${shade[0] * l | 0},${shade[1] * l | 0},${shade[2] * l | 0})`;
    c.beginPath(); c.ellipse(x + wob, y, w / 2, w * 0.13 + 7, 0, 0, TAU); c.fill();
  }
}
// ---------- jungle backdrop, shared by opening and ending ----------
function jungleBg(warm) {
  const [cv, c] = newLayer(W + 200, H + 200); const r = rng(11);
  c.fillStyle = grad(c, 0, H, warm ? [[0, '#17506b'], [0.34, '#4d9a95'], [0.56, '#f3c681'], [0.68, '#3a5b45'], [1, '#07130f']] : [[0, '#0c2a3f'], [0.34, '#1f6068'], [0.56, '#e6a05a'], [0.68, '#254436'], [1, '#050d0a']]);
  c.fillRect(0, 0, W + 200, H + 200);
  glow(c, 640, 1030, 620, warm ? '#ffe9b0' : '#ffc27a', 0.85);
  const layers = [['#2c6355', 960, 150], ['#1c4a3f', 1040, 180], ['#113229', 1130, 210]];
  for (const [col, base, amp] of layers) {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, H + 200);
    for (let x = 0; x <= W + 200; x += 26) c.lineTo(x, base + Math.sin(x * 0.009 + base) * amp * 0.35 + Math.sin(x * 0.033 + base * 2) * amp * 0.16 + r() * 18);
    c.lineTo(W + 200, H + 200); c.closePath(); c.fill();
  }
  // tall trunks + canopy
  for (const [x, w] of [[80, 74], [270, 40], [880, 52], [1040, 88]]) {
    c.fillStyle = '#0b211d'; c.fillRect(x, 0, w, 1300);
    for (let k = 0; k < 7; k++) leaf(c, x + w / 2, 80 + k * 90, 170 + r() * 90, (k % 2 ? 0.25 : Math.PI - 0.25) + r() * 0.2, '#0f2e27');
  }
  for (let i = 0; i < 26; i++) leaf(c, r() * (W + 200), r() * 130 - 20, 180 + r() * 150, r() * TAU, i % 2 ? '#0d2a24' : '#123a30');
  c.fillStyle = grad(c, 1150, H + 200, [[0, 'rgba(4,10,8,0)'], [0.3, 'rgba(4,10,8,0.92)'], [1, '#04090a']]); c.fillRect(0, 1150, W + 200, H);
  return cv;
}
const bgDusk = jungleBg(false), bgDawn = jungleBg(true);
function branch(c, sway) {
  c.save(); c.translate(0, sway);
  c.strokeStyle = '#2a1b12'; c.lineCap = 'round'; c.lineWidth = 34;
  c.beginPath(); c.moveTo(-40, 1060); c.bezierCurveTo(260, 1000, 480, 985, 730, 925); c.stroke();
  c.lineWidth = 14; c.beginPath(); c.moveTo(620, 955); c.quadraticCurveTo(780, 880, 910, 800); c.stroke();
  for (const [x, y, l, a] of [[140, 1030, 190, -0.9], [320, 1002, 170, 0.75], [770, 895, 160, -1.1], [880, 815, 130, 0.5], [560, 968, 170, 0.8]]) leaf(c, x, y, l, a, '#1d5a3c');
  for (const [x, y] of [[470, 975], [425, 985]]) { for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; circle(c, x + Math.cos(a) * 22, y - 24 + Math.sin(a) * 22, 15, '#f06a9c'); } circle(c, x, y - 24, 12, '#ffd84d'); }
  c.restore();
}
// ---------- scenes ----------
const S = {};
S.jungle = (c, t, s) => {
  const lt = t - s.t0, z = 1 + lt * 0.018; c.save(); c.translate(W / 2, 800); c.scale(z, z); c.translate(-W / 2, -800);
  c.drawImage(bgDusk, -100 - lt * 6, -100); motes(c, t, 3, 22, '#ffe7a8');
  branch(c, Math.sin(t * 0.9) * 4);
  const bt = s.caps[1].t0, flapping = prog(t, bt - 0.2, bt + 0.2);
  const f = flapping ? (0.5 + 0.5 * Math.sin(t * 16)) * flapping : 0.55 + 0.1 * Math.sin(t * 1.6);
  if (flapping) for (let k = 0; k < 5; k++) {
    const ph = ((t * 0.9 + k / 5) % 1), rad = 260 + ph * 620;
    c.strokeStyle = `rgba(150,235,255,${(1 - ph) * 0.42 * flapping})`; c.lineWidth = 7 * (1 - ph) + 1;
    for (const a of [Math.PI + 0.5, -0.5]) { c.beginPath(); c.arc(540, 760, rad, a - 0.42, a + 0.42); c.stroke(); }
  }
  butterfly(c, 540, 760 - flapping * (28 + Math.sin(t * 8) * 18), 295, f, Math.sin(t * 1.3) * 0.03);
  leaf(c, 1120, 1240, 520, Math.PI + 0.55 + Math.sin(t * 0.8) * 0.02, '#07170f'); leaf(c, -60, 1240, 430, -0.5 + Math.sin(t * 0.7) * 0.02, '#07170f');
  c.restore();
};
const texasBg = (() => {
  const [cv, c] = newLayer(); const r = rng(5);
  c.fillStyle = grad(c, 0, 1090, [[0, '#141a24'], [0.42, '#5d7178'], [0.8, '#a3ad80'], [1, '#c9c283']]); c.fillRect(0, 0, W, 1090);
  c.fillStyle = grad(c, 1040, H, [[0, '#5d5a30'], [0.2, '#2f3020'], [0.6, '#0d0f0c'], [1, '#07080a']]); c.fillRect(0, 1040, W, H - 1040);
  // farmhouse + windmill + fence
  c.fillStyle = '#20262a'; c.fillRect(800, 950, 170, 100); c.beginPath(); c.moveTo(780, 950); c.lineTo(885, 880); c.lineTo(990, 950); c.fill();
  c.fillStyle = '#e6b95f'; c.fillRect(830, 980, 34, 34); c.fillRect(905, 980, 34, 34);
  c.strokeStyle = '#1a1f22'; c.lineWidth = 7; c.beginPath(); c.moveTo(120, 1052); c.lineTo(160, 800); c.lineTo(200, 1052); c.stroke();
  for (let x = 30; x < W; x += 106) { c.fillStyle = '#16190f'; c.fillRect(x, 1090, 10, 56); }
  c.fillStyle = '#16190f'; c.fillRect(0, 1104, W, 5); c.fillRect(0, 1124, W, 5);
  for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(190,180,100,0.1)'; c.fillRect(r() * W, 1120 + r() * 240, 3, 16 + r() * 14); }
  return cv;
})();
S.texas = (c, t, s) => {
  const lt = t - s.t0, grow = easeOut(prog(t, s.caps[1].t0 - 0.5, s.caps[1].t0 + 0.8));
  c.drawImage(texasBg, 0, 0);
  // windmill blades
  c.save(); c.translate(160, 800); c.rotate(t * 7); c.fillStyle = '#1a1f22'; for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.fillRect(-7, 0, 14, 62); } c.restore();
  tornado(c, 500, 1090, 300, 560, t, grow, [34, 40, 46]);
  // dust at the base
  const r = rng(9);
  for (let i = 0; i < 28; i++) {
    const a = r() * TAU + t * (1.5 + r()), d = 40 + r() * 170;
    circle(c, 500 + Math.cos(a) * d, 1085 + Math.sin(a) * d * 0.22 - r() * 30, 18 + r() * 24, `rgba(120,108,68,${0.4 * grow})`);
  }
  for (let i = 0; i < 26; i++) { // debris
    const a = r() * TAU + t * (2 + r() * 2), u = (r() + t * 0.2) % 1, y = lerp(1060, 480, u), rad = lerp(70, 300, u);
    c.fillStyle = `rgba(20,24,24,${0.85 * grow})`; c.fillRect(500 + Math.sin(t * 2.3 + u * 6) * 40 * u + Math.cos(a) * rad, y, 8 + r() * 12, 5 + r() * 7);
  }
  for (let i = 0; i < 16; i++) {
    const x = (i * 97 + t * 40) % 1400 - 180;
    cloud(c, x, 130 + (i % 4) * 66, 3 - (i % 3) * 0.6, i % 2 ? '#1a2029' : '#222a33');
  }
  rain(c, t, 170, 4, 0.34, 0.3);
  for (const at of [0.9, 2.45]) { const f = 1 - prog(lt, at, at + 0.32); if (f < 1 && lt >= at) {
    c.fillStyle = `rgba(230,240,255,${f * 0.38})`; c.fillRect(0, 0, W, H);
    c.strokeStyle = `rgba(255,255,255,${f})`; c.lineWidth = 7; c.beginPath(); const x0 = at < 1 ? 840 : 170; c.moveTo(x0, 200); c.lineTo(x0 - 40, 380); c.lineTo(x0 + 26, 490); c.lineTo(x0 - 32, 700); c.stroke();
  } }
};
const labBg = (() => {
  const [cv, c] = newLayer();
  c.fillStyle = grad(c, 0, 1130, [[0, '#29464d'], [1, '#3f6163']]); c.fillRect(0, 0, W, 1130);
  c.fillStyle = 'rgba(255,255,255,0.03)'; for (let x = 0; x < W; x += 90) c.fillRect(x, 0, 45, 1130);
  c.fillStyle = '#112131'; rr(c, 660, 220, 300, 300, 10); c.fill(); c.strokeStyle = '#8c7a56'; c.lineWidth = 16; c.stroke();
  for (let k = 0; k < 8; k++) { c.fillStyle = 'rgba(195,175,130,0.36)'; c.fillRect(668, 228 + k * 36, 284, 15); }
  c.fillStyle = grad(c, 1120, H, [[0, '#30373a'], [0.25, '#14191c'], [1, '#070a0d']]); c.fillRect(0, 1120, W, H - 1120);
  return cv;
})();
S.lab = (c, t, s) => {
  const lt = t - s.t0, z = 1 + lt * 0.012; c.save(); c.translate(W / 2, 800); c.scale(z, z); c.translate(-W / 2, -800);
  c.drawImage(labBg, 0, 0);
  // computer cabinet
  c.fillStyle = '#c9bfa0'; rr(c, 50, 330, 470, 800, 18); c.fill(); c.fillStyle = '#a79c7d'; c.fillRect(50, 1060, 470, 70);
  c.fillStyle = '#10201d'; rr(c, 100, 390, 370, 270, 26); c.fill();
  c.strokeStyle = '#7dffb0'; c.lineWidth = 5; c.beginPath();
  for (let x = 0; x <= 330; x += 6) { const px = 120 + x, u = x / 330 * 7 + t * 2; const y = 525 + (Math.sin(u) + 0.5 * Math.sin(u * 2.3)) * 66; if (x) c.lineTo(px, y); else c.moveTo(px, y); } c.stroke();
  c.fillStyle = '#2d3336'; rr(c, 100, 690, 370, 150, 12); c.fill();
  const lr = rng(Math.floor(t * 7));
  for (let row = 0; row < 3; row++) for (let col = 0; col < 8; col++) circle(c, 138 + col * 42, 725 + row * 40, 11, lr() > 0.5 ? (row % 2 ? '#ffc94d' : '#ff6b5e') : '#454c50');
  // paper coming out of the printer
  c.fillStyle = '#2d3336'; c.fillRect(100, 870, 370, 30);
  const paperH = 70 + easeOut(prog(lt, 0, 6)) * 140;
  c.fillStyle = '#f2ecd8'; c.fillRect(135, 884, 300, paperH);
  c.fillStyle = '#5f6e6a'; for (let k = 0; k * 22 < paperH - 18; k++) c.fillRect(158, 898 + k * 22, 130 + (k * 57 % 110), 7);
  // desk
  c.fillStyle = '#6f4e32'; c.fillRect(470, 925, 560, 30); c.fillStyle = '#513823'; c.fillRect(490, 955, 28, 180); c.fillRect(985, 955, 28, 180);
  c.fillStyle = '#2d3336'; rr(c, 545, 893, 215, 32, 8); c.fill(); c.fillStyle = '#596268'; for (let k = 0; k < 9; k++) c.fillRect(556 + k * 22, 901, 16, 15);
  // chair + scientist, side on, facing the machine
  c.fillStyle = '#23262b'; rr(c, 900, 680, 42, 280, 18); c.fill(); c.fillRect(800, 960, 130, 26); c.fillRect(858, 985, 16, 130); c.fillRect(800, 1110, 130, 12);
  c.fillStyle = '#2f3a4d'; c.fillRect(780, 945, 130, 50); c.fillRect(780, 965, 42, 165); c.fillStyle = '#121418'; rr(c, 720, 1110, 102, 26, 12); c.fill();
  c.fillStyle = '#eef1ee'; rr(c, 775, 680, 140, 280, 42); c.fill();
  c.fillStyle = '#9c2f2f'; c.beginPath(); c.moveTo(790, 690); c.lineTo(815, 690); c.lineTo(808, 840); c.lineTo(782, 850); c.fill();
  c.fillStyle = '#e8b78e'; c.fillRect(815, 635, 52, 66);
  const hb = Math.sin(t * 1.4) * 4;
  c.save(); c.translate(0, hb);
  circle(c, 835, 590, 84, '#e8b78e'); circle(c, 748, 600, 13, '#e8b78e');
  c.fillStyle = '#3a3228'; c.beginPath(); c.arc(842, 578, 86, Math.PI * 1.34, Math.PI * 0.42); c.lineTo(868, 590); c.quadraticCurveTo(830, 530, 790, 512); c.closePath(); c.fill();
  circle(c, 856, 598, 15, '#d9a67e');
  c.strokeStyle = '#1b1b1b'; c.lineWidth = 7; c.fillStyle = 'rgba(220,240,255,0.32)'; rr(c, 758, 568, 50, 38, 9); c.fill(); c.stroke(); c.beginPath(); c.moveTo(808, 582); c.lineTo(866, 588); c.stroke();
  circle(c, 778, 587, 6, '#1b1b1b');
  c.strokeStyle = '#3a3228'; c.lineWidth = 7; c.beginPath(); c.moveTo(754, 556); c.lineTo(800, 548); c.stroke();
  c.strokeStyle = '#7d4d3c'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(758, 636); c.lineTo(790, 640); c.stroke();
  c.restore();
  const tap = Math.abs(Math.sin(t * 9)) * 13;
  c.strokeStyle = '#dfe3e0'; c.lineWidth = 48; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(838, 740); c.lineTo(790, 862); c.lineTo(690, 884 - tap); c.stroke();
  circle(c, 668, 884 - tap, 27, '#e8b78e');
  // name tag on its beat
  const n = back(prog(t, s.caps[2].t0, s.caps[2].t0 + 0.3));
  if (n > 0) { c.save(); c.translate(790, 410); c.scale(n, n); c.fillStyle = '#ffd84d'; rr(c, -180, -44, 360, 88, 20); c.fill(); c.beginPath(); c.moveTo(-20, 42); c.lineTo(20, 42); c.lineTo(0, 72); c.fill(); text(c, 'Edward Lorenz', 0, -2, '46px Black', '#17202b'); c.restore(); }
  c.restore();
};
S.number = (c, t, s) => {
  c.fillStyle = grad(c, 0, H, [[0, '#101b2a'], [0.7, '#0b131f'], [1, '#05080e']]); c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(95,216,255,0.05)'; for (let y = 0; y < 1250; y += 56) c.fillRect(0, y, W, 2);
  const typedAll = '0,506', origAll = '0,506127';
  const card = (y, label, col, str, cursor) => {
    c.fillStyle = '#f1ead6'; rr(c, 90, y, 900, 280, 26); c.fill(); c.fillStyle = col; rr(c, 90, y, 900, 62, [26, 26, 0, 0]); c.fill();
    text(c, label, 130, y + 32, '36px Black', '#0d1420', 'left');
    c.font = '162px Mono'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#17202b'; const x0 = 140; c.fillText(str, x0, y + 172);
    if (cursor && Math.floor(t * 4) % 2) { c.fillRect(x0 + c.measureText(str).width + 8, y + 104, 12, 132); }
  };
  const ty = prog(t, s.caps[1].t0, s.caps[3].t1 - 0.2), typed = typedAll.slice(0, Math.ceil(ty * typedAll.length));
  const a2 = easeOut(prog(t, s.caps[4].t0 - 0.25, s.caps[4].t0 + 0.2));
  card(330, 'YANG DIKETIK', COLORS.orange, typed, ty < 1);
  c.save(); c.globalAlpha = a2; c.translate(0, (1 - a2) * 60); card(690, 'ANGKA ASLI', COLORS.cyan, origAll, false);
  // call out the discarded digits
  const h = prog(t, s.caps[5].t0 + 0.5, s.caps[5].t0 + 1); c.font = '162px Mono'; const w0 = c.measureText('0,506').width, w1 = c.measureText('127').width;
  c.strokeStyle = `rgba(232,62,54,${h})`; c.lineWidth = 8; rr(c, 140 + w0 - 6, 690 + 96, w1 + 12, 152, 14); c.stroke();
  c.restore();
  const b = back(prog(t, s.caps[5].t0 + 0.7, s.caps[5].t0 + 1.05));
  if (b > 0) { c.save(); c.translate(540, 1080); c.scale(b, b); c.fillStyle = '#e8473d'; rr(c, -330, -48, 660, 96, 48); c.fill(); text(c, 'selisih cuma 0,000127', 0, -2, '50px Black', '#fff'); c.restore(); }
};

// Lorenz 1963 system, actually integrated (RK4); both runs differ only by the rounding in x0.
function lorenz(x0, tEnd, dt = 0.002, every = 5) {
  let x = x0, y = 1, z = 1; const out = [];
  const f = (x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - (8 / 3) * z]; const N = Math.round(tEnd / dt);
  for (let i = 0; i <= N; i++) {
    if (i % every === 0) out.push([x, y, z]);
    const k1 = f(x, y, z), k2 = f(x + k1[0] * dt / 2, y + k1[1] * dt / 2, z + k1[2] * dt / 2), k3 = f(x + k2[0] * dt / 2, y + k2[1] * dt / 2, z + k2[2] * dt / 2), k4 = f(x + k3[0] * dt, y + k3[1] * dt, z + k3[2] * dt);
    x += (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) * dt / 6; y += (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) * dt / 6; z += (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]) * dt / 6;
  }
  return out;
}
const SIM_DT = 0.01, SIM_END = 60;
const runA = lorenz(0.506127, SIM_END), runB = lorenz(0.506, SIM_END);
const divergeAt = runA.findIndex((p, i) => Math.abs(p[0] - runB[i][0]) > 2.5) * SIM_DT;

S.graph = (c, t, s) => {
  c.fillStyle = grad(c, 0, H, [[0, '#0d1826'], [0.7, '#0a121e'], [1, '#04070c']]); c.fillRect(0, 0, W, H);
  const X0 = 90, X1 = 1000, Y0 = 400, Y1 = 1100, span = divergeAt + 9;
  c.fillStyle = '#121f30'; rr(c, 50, 340, 980, 820, 26); c.fill();
  c.strokeStyle = 'rgba(180,210,235,0.11)'; c.lineWidth = 2;
  for (let k = 0; k <= 6; k++) { const y = lerp(Y0, Y1, k / 6); c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); }
  for (let k = 0; k <= 8; k++) { const x = lerp(X0, X1, k / 8); c.beginPath(); c.moveTo(x, Y0); c.lineTo(x, Y1); c.stroke(); }
  text(c, 'waktu →', X1, Y1 + 28, '30px Bold', '#8ea6bd', 'right');
  // legend
  for (const [x, col, lab] of [[90, COLORS.cyan, '0,506127'], [420, COLORS.orange, '0,506']]) { c.fillStyle = col; rr(c, x, 262, 60, 12, 6); c.fill(); text(c, lab, x + 76, 268, '44px Mono', col, 'left'); }
  text(c, 'Simulasi persamaan Lorenz (1963)', 540, 1215, '30px Reg', '#7f94a8');
  const split = s.caps[5].t0, head = t < split ? lerp(0, divergeAt, prog(t, s.t0 + 0.3, split)) : lerp(divergeAt, span, prog(t, split, s.t1 - 0.5));
  const n = Math.floor(head / SIM_DT);
  const px = i => lerp(X0, X1, (i * SIM_DT) / span), py = v => lerp(Y0 + 40, Y1 - 40, (v + 20) / 40);
  if (n > 1) {
    const iDiv = Math.floor(divergeAt / SIM_DT);
    if (n > iDiv) {
      c.fillStyle = 'rgba(255,90,82,0.16)'; c.beginPath(); c.moveTo(px(iDiv), py(runA[iDiv][0]));
      for (let i = iDiv; i <= n; i += 2) c.lineTo(px(i), py(runA[i][0]));
      for (let i = n; i >= iDiv; i -= 2) c.lineTo(px(i), py(runB[i][0]));
      c.fill();
    }
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const [run, col, w] of [[runA, COLORS.cyan, 10], [runB, COLORS.orange, 4.5]]) { // thick under thin so overlap reads as two lines
      c.strokeStyle = col; c.lineWidth = w; c.beginPath();
      for (let i = 0; i <= n; i += 2) i ? c.lineTo(px(i), py(run[i][0])) : c.moveTo(px(0), py(run[0][0]));
      c.stroke();
    }
    glow(c, px(n), py(runA[n][0]), 42, COLORS.cyan); glow(c, px(n), py(runB[n][0]), 42, COLORS.orange);
    circle(c, px(n), py(runA[n][0]), 11, '#fff'); circle(c, px(n), py(runB[n][0]), 8, '#fff');
  }
  const b = back(prog(t, s.caps[7].t0, s.caps[7].t0 + 0.3));
  if (b > 0) { c.save(); c.translate(px(Math.floor(divergeAt / SIM_DT)) , Y0 - 2); c.scale(b, b); c.fillStyle = COLORS.red; rr(c, -130, -40, 260, 74, 20); c.fill(); text(c, 'mulai pecah', 0, -4, '36px Black', '#fff'); c.restore(); }
};
S.attractor = (c, t, s) => {
  c.fillStyle = grad(c, 0, H, [[0, '#0b0f24'], [0.65, '#070a18'], [1, '#03040a']]); c.fillRect(0, 0, W, H);
  const r = rng(17); for (let i = 0; i < 90; i++) circle(c, r() * W, r() * 1300, r() * 2.2 + 0.5, `rgba(220,230,255,${0.15 + r() * 0.4})`);
  const lt = t - s.t0, ang = Math.sin(lt * 0.12) * 0.22;
  const proj = p => [540 + (p[0] * Math.cos(ang) + p[1] * Math.sin(ang)) * 19.5, 1205 - p[2] * 20];
  const hit = s.caps[4].t0, head = t < hit ? lerp(0, divergeAt + 1, easeIO(prog(t, s.t0 + 0.3, hit))) : lerp(divergeAt + 1, SIM_END, prog(t, hit, s.t1 - 0.4));
  const n = Math.min(runA.length - 1, Math.floor(head / SIM_DT));
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; c.lineCap = 'round';
  for (const [run, col, w] of [[runA, 'rgba(95,216,255,0.62)', 3.2], [runB, 'rgba(255,157,60,0.62)', 3.2]]) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath();
    for (let i = 0; i <= n; i += 2) { const [x, y] = proj(run[i]); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
  }
  c.restore();
  for (const [run, col] of [[runA, COLORS.cyan], [runB, COLORS.orange]]) { const [x, y] = proj(run[n]); glow(c, x, y, 60, col); circle(c, x, y, 12, '#fff'); }
  // reveal a butterfly over the pattern on the "sayap" beat
  const wing = prog(t, s.caps[7].t0, s.caps[7].t0 + 0.6);
  if (wing > 0) {
    const fade = 1 - prog(t, s.t1 - 0.5, s.t1);
    c.save(); c.globalAlpha = 0.9 * wing * fade; butterfly(c, 540, 760, 66 + easeOut(wing) * 14, 0.2 + 0.2 * Math.sin(t * 5), 0, ['#ffffff', '#c8e8ff']); c.restore();
  }
};
S.notcause = (c, t, s) => {
  c.fillStyle = grad(c, 0, H, [[0, '#1c3346'], [0.65, '#10202e'], [1, '#04080d']]); c.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) cloud(c, ((i * 330 + t * 26) % 1500) - 200, 200 + i * 240, 1.5, 'rgba(255,255,255,0.05)');
  const lt = t - s.t0;
  const a = easeOut(prog(lt, 0.05, 0.45));
  butterfly(c, 540, 400 + (1 - a) * 40, 170, 0.5 + 0.5 * Math.sin(t * 13), 0);
  tornado(c, 540, 1190, 800, 360, t, a, [100, 114, 122]);
  // dashed cause arrow
  const ar = prog(t, s.caps[0].t0 + 0.2, s.caps[1].t0 + 0.1), y0 = 545, y1 = 770, yh = lerp(y0, y1, ar);
  c.strokeStyle = '#d9e4ee'; c.lineWidth = 11; c.lineCap = 'round'; c.setLineDash([26, 24]); c.beginPath(); c.moveTo(540, y0); c.lineTo(540, yh); c.stroke(); c.setLineDash([]);
  if (ar > 0.02) { c.fillStyle = '#d9e4ee'; c.beginPath(); c.moveTo(506, yh - 12); c.lineTo(574, yh - 12); c.lineTo(540, yh + 34); c.fill(); }
  // the X stamps across the arrow when "tidak" is said
  const x = back(prog(t, s.caps[1].t0, s.caps[1].t0 + 0.26));
  if (x > 0) {
    c.save(); c.translate(540, 660); c.scale(x, x); c.strokeStyle = '#0a111a'; c.lineCap = 'round'; c.lineWidth = 62;
    for (const col of ['#0a111a', '#ff4d45']) { c.strokeStyle = col; c.lineWidth = col === '#0a111a' ? 66 : 44; c.beginPath(); c.moveTo(-108, -108); c.lineTo(108, 108); c.moveTo(108, -108); c.lineTo(-108, 108); c.stroke(); }
    c.restore();
  }
};
const skyBg = (() => {
  const [cv, c] = newLayer(); const r = rng(23);
  c.fillStyle = grad(c, 0, 1160, [[0, '#2f7fc0'], [0.65, '#83c6e6'], [1, '#d8eff0']]); c.fillRect(0, 0, W, 1160);
  glow(c, 880, 240, 300, '#fff6c9', 0.9); circle(c, 880, 240, 66, '#fff3b0');
  c.fillStyle = '#6a84a0'; c.beginPath(); c.moveTo(0, 1080); c.lineTo(200, 800); c.lineTo(300, 910); c.lineTo(450, 730); c.lineTo(690, 1060); c.fill();
  c.fillStyle = '#f2f6fa'; c.beginPath(); c.moveTo(450, 730); c.lineTo(404, 790); c.lineTo(440, 780); c.lineTo(460, 802); c.lineTo(497, 795); c.fill();
  c.fillStyle = '#3f7d5a'; c.fillRect(0, 1040, 620, 130);
  c.fillStyle = '#2d78a6'; c.fillRect(600, 1060, 480, 110);
  c.fillStyle = 'rgba(255,255,255,0.32)'; for (let i = 0; i < 18; i++) c.fillRect(620 + r() * 440, 1075 + r() * 80, 40 + r() * 40, 4);
  for (let i = 0; i < 12; i++) { const h = 40 + r() * 120; c.fillStyle = i % 2 ? '#39506a' : '#4e6882'; c.fillRect(20 + i * 42, 1060 - h, 38, h); }
  c.fillStyle = grad(c, 1160, H, [[0, '#17303e'], [0.2, '#0c1a24'], [1, '#04080d']]); c.fillRect(0, 1160, W, H - 1160);
  c.fillStyle = '#17303e'; c.fillRect(0, 1160, W, 14);
  return cv;
})();
const swirls = (() => { const r = rng(31); return Array.from({ length: 80 }, () => ({ x: 30 + r() * 1020, y: 220 + r() * 900, at: r(), sz: 9 + r() * 11, sp: r() * TAU, dir: r() > 0.5 ? 1 : -1 })); })();
S.sky = (c, t, s) => {
  const lt = t - s.t0, dur = s.t1 - s.t0; c.drawImage(skyBg, 0, 0);
  for (let i = 0; i < 6; i++) cloud(c, ((i * 240 + t * (18 + i * 3)) % 1500) - 200, 300 + (i * 137) % 340, 1 + (i % 3) * 0.35, 'rgba(255,255,255,0.82)');
  // smoke, plane + contrail, birds, butterfly
  const r = rng(2); for (let k = 0; k < 8; k++) { const u = ((t * 0.25 + k / 8) % 1); circle(c, 230 + u * 90 + Math.sin(u * 8) * 12, 960 - u * 240, 8 + u * 26, `rgba(235,235,235,${0.55 * (1 - u)})`); }
  const px = ((t * 95) % 1500) - 200; c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 6; c.beginPath(); c.moveTo(px - 300, 300); c.lineTo(px, 276); c.stroke();
  c.fillStyle = '#eef3f8'; rr(c, px - 10, 262, 94, 22, 11); c.fill(); c.beginPath(); c.moveTo(px + 25, 274); c.lineTo(px + 4, 310); c.lineTo(px + 30, 274); c.fill();
  c.strokeStyle = '#27323d'; c.lineWidth = 4; for (let k = 0; k < 5; k++) { const bx = 300 + k * 56 + t * 34, by = 590 + (k % 2) * 26, f = 10 * Math.sin(t * 8 + k); c.beginPath(); c.moveTo(bx - 18, by - f); c.lineTo(bx, by); c.lineTo(bx + 18, by - f); c.stroke(); }
  butterfly(c, 780 + Math.sin(t) * 26, 880 + Math.cos(t * 1.3) * 18, 52, 0.5 + 0.5 * Math.sin(t * 14));
  // weather stations: only a handful of the disturbances ever get measured
  const meas = prog(t, s.caps[3].t0, s.caps[3].t0 + 0.35);
  for (const [x, y] of [[120, 500], [660, 700], [940, 950]]) {
    c.strokeStyle = '#27323d'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + 40); c.lineTo(x, y + 84); c.stroke();
    c.fillStyle = '#27323d'; rr(c, x - 15, y + 82, 30, 22, 4); c.fill();
    c.fillStyle = '#fafcff'; c.beginPath(); c.arc(x, y - 4, 36, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - 30, y + 14); c.lineTo(x + 30, y + 14); c.lineTo(x, y + 44); c.fill();
    c.strokeStyle = '#b8c6d2'; c.lineWidth = 3; c.stroke();
    if (meas > 0) { c.save(); c.globalAlpha = meas; c.fillStyle = '#17202b'; rr(c, x - 66, y - 138, 132, 42, 10); c.fill(); text(c, 'sensor', x, y - 118, '30px Bold', COLORS.lime); c.restore(); }
    if (meas > 0) { c.strokeStyle = `rgba(180,240,79,${meas})`; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 58 + 26 * meas, 0, TAU); c.stroke(); }
  }
  const pop = prog(t, s.caps[0].t0, s.caps[2].t1);
  for (const q of swirls) {
    if (q.at > pop) continue;
    const a = back(clamp((pop - q.at) * 14)); const rot = t * 2.4 * q.dir + q.sp;
    c.strokeStyle = 'rgba(20,50,80,0.6)'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.arc(q.x, q.y, q.sz * a, rot, rot + 4.3); c.stroke();
  }
  if (meas > 0) for (const [x, y] of [[290, 400], [500, 330], [830, 560], [420, 620], [150, 840], [610, 900]]) {
    c.save(); c.globalAlpha = meas; c.translate(x, y); c.scale(meas, meas); circle(c, 0, 0, 40, '#17202b'); text(c, '?', 0, 1, '56px Black', COLORS.yellow); c.restore();
  }
};
function weatherIcon(c, x, y, kind) {
  if (kind === 0) { for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; c.strokeStyle = '#ffd84d'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); c.lineTo(x + Math.cos(a) * 42, y + Math.sin(a) * 42); c.stroke(); } circle(c, x, y, 23, '#ffd84d'); return; }
  if (kind === 1) { circle(c, x + 18, y - 14, 19, '#ffd84d'); cloud(c, x, y + 6, 0.33, '#e8eef4'); return; }
  cloud(c, x, y - 6, 0.34, '#a9b7c5'); c.strokeStyle = '#5fd8ff'; c.lineWidth = 6; c.lineCap = 'round'; for (const dx of [-20, 0, 20]) { c.beginPath(); c.moveTo(x + dx, y + 22); c.lineTo(x + dx - 6, y + 40); c.stroke(); }
}
S.forecast = (c, t, s) => {
  c.fillStyle = grad(c, 0, H, [[0, '#142334'], [0.7, '#0b1520'], [1, '#04080d']]); c.fillRect(0, 0, W, H);
  const lt = t - s.t0, dur = s.t1 - s.t0, kinds = [0, 1, 0, 2, 1, 1, 0, 2, 1, 0];
  text(c, 'PRAKIRAAN 14 HARI', 540, 268, '54px Black', '#e8f1f9');
  const cw = 136, ch = 216, gap = 12, x0 = (W - (cw * 7 + gap * 6)) / 2, reveal = prog(lt, 0.15, dur * 0.72);
  for (let d = 0; d < 14; d++) {
    const col = d % 7, row = Math.floor(d / 7), x = x0 + col * (cw + gap), y = 350 + row * (ch + gap), a = back(clamp(reveal * 14 - d * 0.92));
    if (a <= 0) continue;
    const late = d >= 10;
    c.save(); c.translate(x + cw / 2, y + ch / 2); c.scale(a, a);
    c.fillStyle = late ? '#2b1f28' : '#21364a'; rr(c, -cw / 2, -ch / 2, cw, ch, 20); c.fill();
    if (late) { c.strokeStyle = 'rgba(255,90,82,0.65)'; c.lineWidth = 4; c.setLineDash([12, 9]); rr(c, -cw / 2 + 2, -ch / 2 + 2, cw - 4, ch - 4, 18); c.stroke(); c.setLineDash([]); }
    text(c, String(d + 1), 0, -70, '42px Black', late ? '#ff8f88' : '#cfe0ee');
    if (late) text(c, '?', Math.sin(t * 3 + d) * 4, 24, '96px Black', COLORS.red);
    else weatherIcon(c, 0, 24, kinds[d]);
    c.restore();
  }
  // confidence meter, falling as the days go out
  const by = 930, bx = 90, bw = 900, m = easeOut(prog(t, s.caps[2].t0, s.caps[4].t0 + 0.5));
  text(c, 'Keandalan prakiraan', bx, by - 42, '40px Bold', '#b9cbdb', 'left');
  c.fillStyle = '#1c2a39'; rr(c, bx, by, bw, 46, 23); c.fill();
  c.save(); rr(c, bx, by, bw * m, 46, 23); c.clip();
  const g = c.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#7fe35a'); g.addColorStop(0.5, '#ffd84d'); g.addColorStop(0.71, '#ff9d3c'); g.addColorStop(1, '#ff4d45'); c.fillStyle = g; c.fillRect(bx, by, bw, 46); c.restore();
  const mk = back(prog(t, s.caps[4].t0, s.caps[4].t0 + 0.3));
  if (mk > 0.001) { const px = bx + bw * (10 / 14); c.save(); c.translate(px, by + 23); c.scale(mk, mk); c.fillStyle = '#fff'; rr(c, -5, -46, 10, 92, 5); c.fill(); c.restore(); text(c, 'hari ke-10', px, by + 104, '38px Black', COLORS.yellow); }
};
S.ending = (c, t, s) => {
  const lt = t - s.t0, dur = s.t1 - s.t0, z = 1 + lt * 0.006;
  c.save(); c.translate(W / 2, 800); c.scale(z, z); c.translate(-W / 2, -800);
  c.drawImage(bgDawn, -100 - lt * 3, -100); motes(c, t, 8, 30, '#fff3c0'); branch(c, Math.sin(t * 0.9) * 4);
  const fly = easeIO(prog(lt, 0.8, dur - 2.5));
  const path = u => [lerp(540, 800, u) + Math.sin(u * 8.5) * 330 * (1 - u * 0.55), lerp(760, 190, u)];
  const [bx, by] = path(fly), [ax, ay] = path(fly + 0.005);
  if (fly > 0) for (let k = 1; k < 28; k++) { const u = fly - k * 0.012; if (u < 0) break; const [x, y] = path(u); circle(c, x, y, 7 * (1 - k / 28) + 1, `rgba(255,255,255,${0.6 * (1 - k / 28)})`); }
  const size = lerp(295, 92, easeOut(prog(lt, 0.5, dur - 3)));
  butterfly(c, bx, by, size, 0.5 + 0.5 * Math.sin(t * (lt < 0.6 ? 2 : 15)), fly > 0 ? clamp((ax - bx) * 0.2, -0.5, 0.5) : 0);
  leaf(c, 1120, 1240, 520, Math.PI + 0.55, '#07170f'); leaf(c, -60, 1240, 430, -0.5, '#07170f');
  c.restore();
  const last = s.caps[s.caps.length - 1].t1, tt = easeOut(prog(t, last + 0.25, last + 0.8));
  if (tt > 0) { c.save(); c.globalAlpha = tt; c.translate(0, (1 - tt) * 30); text(c, 'EFEK KUPU-KUPU', 540, 1370, '92px Black', '#ffffff'); text(c, 'The Butterfly Effect', 540, 1456, '50px Bold', COLORS.cyan); c.restore(); }
};

const LABEL = { jungle: 'BRASIL', texas: 'TEXAS, AS', lab: 'TAHUN 1961', number: 'PEMBULATAN', graph: 'HASIL SIMULASI', attractor: 'PERSAMAAN LORENZ', notcause: 'PERLU DILURUSKAN', sky: 'ATMOSFER', forecast: 'BATAS PRAKIRAAN', ending: 'INTINYA' };
await run({ scenes: S, labels: LABEL, brand: 'EFEK KUPU-KUPU', icon: (c, x, y) => butterfly(c, x, y, 18, 0.12), output: 'output/efek-kupu-kupu.mp4' });
