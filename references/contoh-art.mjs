import { W, H, TAU, lerp, rng, newLayer, grad, circle, glow, leaf, motes } from './engine.mjs';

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
export { butterfly, branch, bgDusk, bgDawn, leaf, motes, lorenz };
