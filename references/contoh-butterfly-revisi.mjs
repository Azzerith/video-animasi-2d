// Contoh tambahan: halte, bus, percabangan, peta, domino, penghitung, papan daftar. contoh-art.mjs di proyek aslinya bernama art.mjs.
// Revisi "Efek Kupu-Kupu": question hook, an imagined everyday example, the term, then true case studies.
import { run, W, H, TAU, COLORS, clamp, lerp, prog, easeOut, easeIO, back, rng, newLayer, grad, rr, circle, glow, text, cloud, person, mizar, darkBg, badge, endTitle } from './engine.mjs';
import { butterfly, branch, bgDusk, bgDawn, leaf, motes } from './art.mjs';

// ---------- Sarajevo ----------
const streetFar = (() => {
  const [cv, c] = newLayer(W * 2, H); const r = rng(14);
  c.fillStyle = grad(c, 0, 1100, [[0, '#7fb0c9'], [1, '#f2dcb1']]); c.fillRect(0, 0, W * 2, 1100);
  for (let x = -20; x < W * 2; ) {
    const w = 190 + r() * 130, h = 480 + r() * 300, col = ['#c79a68', '#b97f5c', '#d3b184', '#a9774f'][Math.floor(r() * 4)];
    c.fillStyle = col; c.fillRect(x, 1040 - h, w, h);
    c.fillStyle = '#6d3f2c'; c.beginPath(); c.moveTo(x - 10, 1040 - h); c.lineTo(x + w / 2, 1040 - h - 70); c.lineTo(x + w + 10, 1040 - h); c.fill();
    for (let wy = 1040 - h + 40; wy < 900; wy += 130) for (let wx = x + 26; wx < x + w - 50; wx += 78) { c.fillStyle = '#3b3f4a'; rr(c, wx, wy, 44, 80, [22, 22, 0, 0]); c.fill(); }
    x += w + 8;
  }
  c.fillStyle = '#8c8577'; c.fillRect(0, 1040, W * 2, 40);
  c.fillStyle = grad(c, 1080, H, [[0, '#4b4840'], [0.22, '#1d1c1a'], [1, '#07080a']]); c.fillRect(0, 1080, W * 2, H - 1080);
  return cv;
})();
function car(c, x, y, s, t, moving) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const bob = moving ? Math.sin(t * 18) * 2 : 0;
  c.save(); c.translate(0, bob);
  c.fillStyle = '#35574a'; rr(c, -200, -95, 400, 80, 18); c.fill();
  c.fillStyle = '#44695a'; c.beginPath(); c.moveTo(-200, -95); c.lineTo(-290, -75); c.lineTo(-290, -18); c.lineTo(-200, -15); c.fill();
  c.fillStyle = '#d8c98d'; circle(c, -292, -58, 15, '#ffe9a8');
  c.strokeStyle = '#c9b56b'; c.lineWidth = 7; c.beginPath(); c.moveTo(-170, -100); c.lineTo(-150, -165); c.stroke();
  c.lineWidth = 8; c.strokeStyle = '#0d1411'; c.beginPath(); c.moveTo(-40, -92); c.lineTo(-58, -160); c.stroke();
  for (const [px, col] of [[-110, '#2a2d33'], [60, '#2f4f7f'], [140, '#efe7da']]) {
    c.fillStyle = col; rr(c, px - 28, -170, 56, 80, 14); c.fill(); circle(c, px, -188, 25, '#e0ae86');
    c.fillStyle = px === 60 ? '#1a2a4a' : '#1d1d20'; rr(c, px - 26, -212, 52, 18, 7); c.fill();
    if (px === 60) { c.fillStyle = '#3d9a5f'; c.beginPath(); c.moveTo(px + 6, -212); c.quadraticCurveTo(px + 20, -252, px + 36, -240); c.quadraticCurveTo(px + 24, -224, px + 22, -210); c.fill(); }
    if (px === 140) { c.fillStyle = '#f7f1e7'; c.beginPath(); c.ellipse(px, -210, 42, 11, 0, 0, TAU); c.fill(); }
  }
  c.restore();
  for (const wx of [-175, 165]) {
    circle(c, wx, -8, 48, '#0d0f11'); circle(c, wx, -8, 22, '#b8a56b');
    c.save(); c.translate(wx, -8); c.rotate(moving ? t * 14 : 0); c.strokeStyle = '#6d6243'; c.lineWidth = 5; for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 40); c.stroke(); } c.restore();
  }
  c.restore();
}
const S = {};
S.nyata = (c, t, s) => {
  const lt = t - s.t0;
  c.drawImage(streetFar, -((lt * 240) % W), 0);
  car(c, 560, 1128, 1.3, t, true);
  // dark band keeps the opening moody, and a red turn arrow hints at the mistake
  c.fillStyle = 'rgba(8,12,20,0.34)'; c.fillRect(0, 0, W, 1090);
  const k = back(prog(t, s.caps[0].t0, s.caps[0].t0 + 0.4));
  if (k > 0) {
    c.save(); c.translate(540, 620); c.scale(k, k); c.strokeStyle = '#0a111a'; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [col, w] of [['#0a111a', 72], ['#ff4d45', 46]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-190, 150); c.lineTo(50, 150); c.quadraticCurveTo(130, 150, 130, 60); c.lineTo(130, -60); c.stroke(); }
    c.fillStyle = '#0a111a'; c.beginPath(); c.moveTo(38, -38); c.lineTo(222, -38); c.lineTo(130, -176); c.fill();
    c.fillStyle = '#ff4d45'; c.beginPath(); c.moveTo(66, -52); c.lineTo(194, -52); c.lineTo(130, -146); c.fill();
    c.restore();
  }
};
S.belok = (c, t, s) => {
  darkBg(c, '#1c2b3a', '#0d1620');
  const R = 780, X = 560; // quay road height, side street x
  c.fillStyle = '#26394a';
  for (const [x, y, w, h] of [[60, 330, 420, 370], [640, 330, 400, 370]]) { rr(c, x, y, w, h, 18); c.fill(); }
  c.fillStyle = '#2c6f95'; c.fillRect(0, 880, W, 170);
  c.fillStyle = 'rgba(255,255,255,0.2)'; for (let k = 0; k < 9; k++) c.fillRect(((k * 170 + t * 30) % 1200) - 80, 910 + (k % 3) * 42, 70, 4);
  text(c, 'Sungai Miljacka', 540, 1016, 'italic 34px Bold', '#a9d8ef');
  c.fillStyle = '#6c7680'; c.fillRect(0, R - 46, W, 92); c.fillRect(X - 46, 240, 92, R - 240);
  text(c, 'Jalan tepi sungai', 200, R + 76, '30px Bold', '#b8c6d2');
  text(c, 'Rute seharusnya →', 870, R - 86, '32px Bold', COLORS.lime);
  c.strokeStyle = COLORS.lime; c.lineWidth = 9; c.setLineDash([26, 22]); c.beginPath(); c.moveTo(X + 60, R); c.lineTo(W, R); c.stroke(); c.setLineDash([]);
  // the car's actual path
  const turn = s.caps[3].t0, stop = s.caps[4].t0 + 0.35;
  const u1 = prog(t, s.t0 + 0.3, turn), u2 = easeOut(prog(t, turn, stop));
  const path = [[0, R], [X, R]], cx = lerp(0, X, u1), cy = lerp(R, 500, u2);
  c.strokeStyle = COLORS.red; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, R); c.lineTo(cx, R); if (u2 > 0) c.lineTo(X, cy); c.stroke();
  const stopped = prog(t, stop - 0.05, stop + 0.2);
  if (stopped > 0) { const a = 1 - ((t * 0.9) % 1); c.strokeStyle = `rgba(255,90,82,${a})`; c.lineWidth = 6; c.beginPath(); c.arc(X, cy, 40 + (1 - a) * 80, 0, TAU); c.stroke(); }
  circle(c, cx, cy, 25, '#0a111a'); circle(c, cx, cy, 18, '#ffd84d');
  badge(c, X + 8, 395, 'BERHENTI', back(prog(t, stop - 0.05, stop + 0.25)), { font: '42px Black', h: 80, pad: 34 });
  text(c, 'Peta sederhana', 540, 1110, '28px Reg', '#7f94a8');
};
S.henti = (c, t, s) => {
  c.drawImage(streetFar, -640, 0);
  const lt = t - s.t0, dark = prog(t, s.caps[1].t0 - 0.1, s.caps[1].t0 + 0.5);
  car(c, 400, 1128, 1.15, t, false);
  c.fillStyle = `rgba(4,7,13,${0.62 * dark})`; c.fillRect(0, 0, W, 1200);
  glow(c, 860, 860, 420, '#ffd98a', 0.75 * dark);
  person(c, 860, 1070, { t, scale: 0.86, shirt: '#2a2d33', pants: '#1a1c20', hair: '#17140f', facing: -1, mood: 'sad' });
  badge(c, 820, 330, 'Gavrilo Princip', back(prog(t, s.caps[1].t0, s.caps[1].t0 + 0.3)), { bg: COLORS.yellow, fg: '#17202b', font: '46px Black', h: 88, pad: 34 });
};
S.perang = (c, t, s) => {
  darkBg(c, '#2a1516', '#120a0c');
  const names = ['AUSTRIA-HUNGARIA', 'SERBIA', 'RUSIA', 'JERMAN', 'PRANCIS', 'INGGRIS'], t0 = s.caps[1].t0 - 0.1, base = 1085, gap = 150;
  c.fillStyle = '#2d2020'; c.fillRect(0, base, W, 22);
  for (let i = names.length - 1; i >= 0; i--) {
    const u = easeIO(prog(t, t0 + i * 0.3, t0 + i * 0.3 + 0.42)), x = 40 + i * gap;
    c.save(); c.translate(x + 92, base); c.rotate(u * (i < names.length - 1 ? 0.3 : 0.5));
    c.fillStyle = '#efe6d2'; rr(c, -92, -600, 92, 600, 14); c.fill(); c.fillStyle = u > 0.02 ? '#d94b42' : '#b9ad96'; rr(c, -92, -600, 92, 82, [14, 14, 0, 0]); c.fill();
    c.translate(-46, -280); c.rotate(-Math.PI / 2); text(c, names[i], 0, 0, i === 0 ? '36px Black' : '46px Black', '#201818'); c.restore();
  }
  text(c, '1914', 540, 310, '128px Black', 'rgba(255,255,255,0.14)');
};

// ---------- opening: question, then "bayangkan kamu" ----------
const streetDay = (() => {
  const [cv, c] = newLayer();
  c.fillStyle = grad(c, 0, 1090, [[0, '#6fb2d6'], [1, '#d9eef0']]); c.fillRect(0, 0, W, 1090);
  for (const [x, w, h, col] of [[-20, 240, 520, '#8fa4b5'], [230, 190, 380, '#a7b4bf'], [430, 260, 610, '#95a8b8'], [700, 200, 440, '#aab7c2'], [910, 200, 560, '#8d9fb0']]) { c.fillStyle = col; c.fillRect(x, 1040 - h, w, h); c.fillStyle = 'rgba(255,255,255,0.32)'; for (let y = 1060 - h; y < 980; y += 70) for (let wx = x + 22; wx < x + w - 34; wx += 58) c.fillRect(wx, y, 32, 40); }
  c.fillStyle = '#b9b5a8'; c.fillRect(0, 1040, W, 40);
  c.fillStyle = grad(c, 1080, H, [[0, '#454a4e'], [0.22, '#191c1f'], [1, '#06080b']]); c.fillRect(0, 1080, W, H - 1080);
  return cv;
})();
function bus(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#e8574a'; rr(c, -360, -300, 720, 280, 34); c.fill(); c.fillStyle = '#fff3e0'; c.fillRect(-360, -106, 720, 26);
  c.fillStyle = '#20313f'; for (let k = 0; k < 5; k++) { rr(c, -330 + k * 134, -270, 114, 130, 10); c.fill(); }
  circle(c, -220, -12, 54, '#14171a'); circle(c, -220, -12, 24, '#b4bbc0'); circle(c, 220, -12, 54, '#14171a'); circle(c, 220, -12, 24, '#b4bbc0');
  c.restore();
}
S.tanya = (c, t, s) => {
  darkBg(c, '#1c2f47', '#0d1622');
  const shake = Math.sin(t * 40) * 7, r = rng(5);
  for (let i = 0; i < 9; i++) { const a = r() * TAU, d = 400 + r() * 60, k = back(prog(t, s.caps[2].t0 + i * 0.05, s.caps[2].t0 + i * 0.05 + 0.25)); if (k > 0) { c.save(); c.translate(540 + Math.cos(a) * d, 680 + Math.sin(a) * d * 1.1); c.scale(k, k); text(c, '?', 0, Math.sin(t * 3 + i) * 10, '110px Black', i % 2 ? COLORS.yellow : COLORS.orange); c.restore(); } }
  c.save(); c.translate(540 + shake, 680); c.rotate(shake * 0.006);
  for (const dx of [-160, 160]) circle(c, dx, -250, 84, '#d94b42');
  c.fillStyle = '#20262c'; c.fillRect(-180, 240, 36, 90); c.fillRect(144, 240, 36, 90);
  circle(c, 0, 0, 300, '#d94b42'); circle(c, 0, 0, 258, '#fbf6e8');
  for (let k = 0; k < 12; k++) { c.fillStyle = '#17202b'; c.save(); c.rotate(k / 12 * TAU); c.fillRect(-5, -240, 10, k % 3 ? 22 : 40); c.restore(); }
  // minute hand sweeps the five minutes while "telat lima menit" is spoken
  const m = prog(t, s.caps[1].t0, s.caps[1].t0 + 0.8) * TAU * (5 / 60);
  c.strokeStyle = '#17202b'; c.lineCap = 'round'; c.lineWidth = 22; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(TAU * 7 / 12) * 130, -Math.cos(TAU * 7 / 12) * 130); c.stroke();
  c.lineWidth = 13; c.strokeStyle = COLORS.red; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(m) * 205, -Math.cos(m) * 205); c.stroke(); circle(c, 0, 0, 22, '#17202b');
  c.restore();
  mizar(c, 850, 1250, { t, scale: 0.62, serious: true, armTo: [150, -620] });
};
S.halte = (c, t, s) => {
  c.drawImage(streetDay, 0, 0);
  c.fillStyle = '#2f3a44'; c.fillRect(120, 720, 16, 330); c.fillStyle = '#2b78c5'; rr(c, 70, 650, 116, 92, 12); c.fill(); text(c, 'BUS', 128, 696, '40px Black', '#fff');
  const go = easeIO(prog(t, s.caps[1].t0, s.caps[2].t0 + 0.5));
  bus(c, lerp(620, 1560, go), 1100, 1.05);
  const lt = t - s.t0, run = easeOut(prog(lt, 0, 1.6)), px = lerp(-120, 500, run);
  mizar(c, px, 1095, { t, scale: 0.72, serious: true, armTo: [150, -640 + Math.sin(t * 13) * 26 * (1 - run * 0.8)] });
  badge(c, 820, 330, '07.05', back(prog(t, s.caps[2].t0, s.caps[2].t0 + 0.3)), { bg: COLORS.red, font: '60px Mono', h: 104, pad: 36 });
};
S.bus = (c, t, s) => {
  c.fillStyle = grad(c, 0, H, [[0, '#d9d4c5'], [0.56, '#b7b1a0'], [0.63, '#2c3136'], [1, '#07090c']]); c.fillRect(0, 0, W, H);
  const off = (t * 300) % 300;
  c.fillStyle = '#7fbad8'; rr(c, 50, 240, 980, 400, 26); c.fill();
  c.save(); rr(c, 50, 240, 980, 400, 26); c.clip();
  for (let k = -1; k < 6; k++) { c.fillStyle = k % 2 ? '#8fa4b5' : '#a7b4bf'; c.fillRect(50 + k * 300 - off, 400 - (k % 3) * 40, 240, 300); }
  c.restore();
  c.fillStyle = '#d9d4c5'; c.fillRect(530, 240, 22, 400);
  c.fillStyle = '#b13e35'; for (const x of [150, 700]) { rr(c, x, 760, 260, 280, 26); c.fill(); }
  mizar(c, 300, 1130, { t, scale: 0.9, pose: 'sit' });
  person(c, 800, 1130, { t, scale: 0.9, pose: 'sit', shirt: '#2b8a6b', hair: '#1b1712', facing: -1, glasses: true });
  const k = back(prog(t, s.caps[2].t0, s.caps[2].t0 + 0.3));
  if (k > 0) { c.save(); c.translate(600, 340); c.scale(k, k); c.fillStyle = '#fff'; rr(c, -300, -74, 600, 148, 34); c.fill(); c.beginPath(); c.moveTo(70, 68); c.lineTo(170, 68); c.lineTo(160, 126); c.fill(); text(c, 'Eh, mau kerja bareng?', 0, 0, '42px Black', '#17202b'); c.restore(); }
  badge(c, 330, 430, 'Teman lama!', back(prog(t, s.caps[1].t0, s.caps[1].t0 + 0.3)) * (1 - prog(t, s.caps[2].t0 - 0.1, s.caps[2].t0)), { bg: COLORS.lime, fg: '#17202b', font: '42px Black', h: 80, pad: 30 });
};
S.cabang = (c, t, s) => {
  darkBg(c, '#1a2a3e', '#0c1520');
  const u = easeOut(prog(t, s.t0 + 0.1, s.caps[0].t1)), O = [120, 760];
  const hi = v => [lerp(O[0], 960, v), O[1] - (v ** 1.7) * 490], lo = v => [lerp(O[0], 960, v), O[1] + v * 240];
  for (const [fn, col, w] of [[lo, '#71808e', 12], [hi, COLORS.yellow, 18]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let v = 0; v <= u; v += 0.02) { const [x, y] = fn(v); v ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  circle(c, O[0], O[1], 34, '#fff'); text(c, '5 menit', O[0] + 20, O[1] + 74, '38px Black', '#fff');
  for (const [v, lab] of [[0.35, 'Pekerjaan baru'], [0.68, 'Kota baru'], [1, 'Hidup baru']]) { const k = back(prog(u, v - 0.12, v)); if (k <= 0) continue; const [x, y] = hi(v); circle(c, x, y, 22 * k, COLORS.yellow); text(c, lab, Math.min(x - 130, 760), y - 56, '42px Black', '#fff', 'center'); }
  if (u > 0.9) { const [x, y] = lo(1); text(c, 'Hari biasa', x - 110, y + 60, '40px Bold', '#9aa8b5'); }
};

// ---------- CrowdStrike ----------
function laptop(c, x, y, s, screen) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#2d343c'; rr(c, -300, -220, 600, 390, 22); c.fill(); c.fillStyle = screen; rr(c, -278, -198, 556, 346, 8); c.fill();
  c.fillStyle = '#505a64'; c.beginPath(); c.moveTo(-340, 170); c.lineTo(340, 170); c.lineTo(390, 216); c.lineTo(-390, 216); c.fill();
  c.restore();
}
S.update = (c, t, s) => {
  darkBg(c, '#172a3d', '#0c1622');
  const bad = prog(t, s.caps[2].t0, s.caps[2].t0 + 0.2);
  laptop(c, 540, 760, 1.15, bad > 0.5 ? '#16345e' : '#20446b');
  const drop = easeOut(prog(t, s.caps[1].t0, s.caps[1].t0 + 0.5)), a = drop;
  if (drop > 0) {
    c.save(); c.globalAlpha = a; c.translate(540, lerp(420, 700, drop));
    c.fillStyle = bad > 0.5 ? COLORS.red : '#eef3f8'; c.beginPath(); c.moveTo(-74, -96); c.lineTo(36, -96); c.lineTo(74, -56); c.lineTo(74, 96); c.lineTo(-74, 96); c.fill();
    text(c, bad > 0.5 ? '!' : '↓', 0, 6, '110px Black', bad > 0.5 ? '#fff' : '#17202b'); c.restore();
  }
  text(c, 'Pembaruan perangkat lunak', 540, 880, '40px Bold', drop > 0 ? '#d9e8f5' : 'rgba(0,0,0,0)');
  const k = back(prog(t, s.caps[4].t0, s.caps[4].t0 + 0.3));
  if (k > 0) {
    c.save(); c.translate(840, 390); c.scale(k, k); circle(c, 0, 0, 104, '#0a111a'); circle(c, 0, 0, 90, '#f1ead6');
    c.strokeStyle = '#17202b'; c.lineCap = 'round'; c.lineWidth = 11; const m = (t - s.caps[4].t0) * 3.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(m) * 70, -Math.cos(m) * 70); c.stroke(); c.lineWidth = 15; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(m / 12) * 44, -Math.cos(m / 12) * 44); c.stroke(); c.restore();
  }
};
S.crash = (c, t, s) => {
  darkBg(c, '#141c28', '#0a0f17');
  const cols = 7, rows = 9, cw = 132, ch = 90, gx = 12, gy = 12, x0 = (W - cols * cw - (cols - 1) * gx) / 2, y0 = 340;
  const sw = prog(t, s.caps[0].t0, s.caps[1].t1), r = rng(77);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const on = r() * 0.85 + 0.05 < sw, px = x0 + x * (cw + gx), py = y0 + y * (ch + gy);
    c.fillStyle = '#2d343c'; rr(c, px, py, cw, ch, 8); c.fill();
    c.fillStyle = on ? '#1566d6' : '#3f6d4f'; rr(c, px + 7, py + 7, cw - 14, ch - 14, 4); c.fill();
    if (on) { c.fillStyle = 'rgba(255,255,255,0.9)'; c.fillRect(px + 20, py + 26, 36, 6); c.fillRect(px + 20, py + 42, 72, 5); c.fillRect(px + 20, py + 54, 54, 5); }
  }
  const v = Math.round(easeOut(sw) * 8500000).toLocaleString('id-ID');
  text(c, v, 540, 268, '92px Mono', sw > 0.98 ? COLORS.red : '#fff');
};
const FLIGHTS = [['07.15', 'SINGAPURA'], ['07.40', 'TOKYO'], ['08.05', 'SYDNEY'], ['08.30', 'LONDON'], ['08.55', 'DUBAI'], ['09.20', 'AMSTERDAM'], ['09.45', 'NEW YORK']];
S.bandara = (c, t, s) => {
  darkBg(c, '#1c2430', '#0e141c');
  c.fillStyle = '#0a0d12'; rr(c, 50, 250, 980, 640, 22); c.fill();
  text(c, 'KEBERANGKATAN', 96, 306, '40px Black', '#ffd84d', 'left');
  const flip = prog(t, s.caps[0].t0, s.caps[0].t1 + 0.1);
  FLIGHTS.forEach(([jam, kota], i) => {
    const y = 382 + i * 72, on = flip > i / FLIGHTS.length;
    c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(80, y - 30, 920, 60);
    text(c, jam, 96, y, '32px Mono', '#ffd84d', 'left'); text(c, kota, 228, y, '32px Mono', '#e8eef2', 'left');
    text(c, on ? 'DIBATALKAN' : 'TEPAT WAKTU', 985, y, '32px Mono', on ? COLORS.red : COLORS.lime, 'right');
  });
  const cards = [['+', 'Rumah sakit', 280], ['Rp', 'Bank', 800]];
  for (const [ic, lab, x] of cards) {
    const k = back(prog(t, s.caps[1].t0, s.caps[1].t0 + 0.3)); if (k <= 0) continue;
    c.save(); c.translate(x, 1040); c.scale(k, k); c.fillStyle = '#26303d'; rr(c, -190, -92, 380, 184, 24); c.fill(); c.strokeStyle = COLORS.orange; c.lineWidth = 5; c.stroke();
    text(c, ic, -116, 0, '76px Black', COLORS.orange); text(c, lab, 42, 0, lab === 'Bank' ? '46px Black' : '38px Black', '#fff'); c.restore();
  }
};

// ---------- the term ----------
S.istilah = (c, t, s) => {
  const lt = t - s.t0, z = 1 + lt * 0.018; c.save(); c.translate(W / 2, 800); c.scale(z, z); c.translate(-W / 2, -800);
  c.drawImage(bgDusk, -100 - lt * 6, -100); motes(c, t, 3, 22, '#ffe7a8'); branch(c, Math.sin(t * 0.9) * 4);
  const f = 0.5 + 0.5 * Math.sin(t * 16);
  for (let k = 0; k < 5; k++) { const ph = (t * 0.9 + k / 5) % 1, rad = 260 + ph * 620; c.strokeStyle = `rgba(150,235,255,${(1 - ph) * 0.42})`; c.lineWidth = 7 * (1 - ph) + 1; for (const a of [Math.PI + 0.5, -0.5]) { c.beginPath(); c.arc(540, 760, rad, a - 0.42, a + 0.42); c.stroke(); } }
  butterfly(c, 540, 730 + Math.sin(t * 8) * 18, 295, f, Math.sin(t * 1.3) * 0.03);
  leaf(c, 1120, 1240, 520, Math.PI + 0.55, '#07170f'); leaf(c, -60, 1240, 430, -0.5, '#07170f');
  c.restore();
};
// ---------- honest caveat, personal close ----------
const ripples = (() => { const r = rng(52); return Array.from({ length: 30 }, () => ({ x: 70 + r() * 940, y: 240 + r() * 900, ph: r(), big: false })); })();
const FINAL = [[250, 420], [770, 330], [540, 730], [230, 950], [830, 980]];
S.lurus = (c, t, s) => {
  c.fillStyle = grad(c, 0, H, [[0, '#123447'], [0.62, '#0a1f2d'], [1, '#04080d']]); c.fillRect(0, 0, W, H);
  const gone = prog(t, s.caps[3].t0, s.caps[3].t1), q = prog(t, s.caps[4].t0, s.caps[5].t0);
  for (const p of ripples) {
    for (const off of [0, 0.5]) { const u = (t * 0.45 + p.ph + off) % 1; c.strokeStyle = `rgba(190,235,255,${(1 - u) * 0.65 * (1 - gone)})`; c.lineWidth = 4; c.beginPath(); c.ellipse(p.x, p.y, 16 + u * 86, (16 + u * 86) * 0.42, 0, 0, TAU); c.stroke(); }
  }
  for (const [x, y] of FINAL) {
    const k = back(q); if (k <= 0) continue;
    c.strokeStyle = 'rgba(255,216,77,0.65)'; c.lineWidth = 5; const u = (t * 0.45 + x * 0.003) % 1; c.beginPath(); c.ellipse(x, y, 60 + u * 80, (60 + u * 80) * 0.42, 0, 0, TAU); c.stroke();
    c.save(); c.translate(x, y); c.scale(k, k); circle(c, 0, 0, 46, '#17202b'); text(c, '?', 0, 2, '64px Black', COLORS.yellow); c.restore();
  }
};
S.ending = (c, t, s) => {
  const lt = t - s.t0, dur = s.t1 - s.t0, z = 1 + lt * 0.006;
  c.save(); c.translate(W / 2, 800); c.scale(z, z); c.translate(-W / 2, -800);
  c.drawImage(bgDawn, -100 - lt * 3, -100); motes(c, t, 8, 30, '#fff3c0'); branch(c, Math.sin(t * 0.9) * 4);
  const fly = easeIO(prog(lt, 0.8, dur - 2.5));
  const path = u => [lerp(540, 800, u) + Math.sin(u * 8.5) * 330 * (1 - u * 0.55), lerp(760, 240, u)];
  const [bx, by] = path(fly), [ax] = path(fly + 0.005);
  if (fly > 0) for (let k = 1; k < 28; k++) { const u = fly - k * 0.012; if (u < 0) break; const [x, y] = path(u); circle(c, x, y, 7 * (1 - k / 28) + 1, `rgba(255,255,255,${0.6 * (1 - k / 28)})`); }
  butterfly(c, bx, by, lerp(295, 92, easeOut(prog(lt, 0.5, dur - 3))), 0.5 + 0.5 * Math.sin(t * (lt < 0.6 ? 2 : 15)), fly > 0 ? clamp((ax - bx) * 0.2, -0.5, 0.5) : 0);
  mizar(c, 240, 1260, { t, scale: 0.6 });
  leaf(c, 1120, 1240, 520, Math.PI + 0.55, '#07170f');
  c.restore();
  endTitle(c, t, s, 'EFEK KUPU-KUPU', 'The Butterfly Effect');
};

const LABEL = { tanya: 'COBA PIKIR', halte: 'BAYANGKAN', bus: 'BAYANGKAN', cabang: 'BAYANGKAN', nyata: 'KASUS NYATA', belok: 'SARAJEVO, 1914', henti: 'SARAJEVO, 1914', perang: 'AWAL PERANG', update: 'JULI 2024', crash: 'GANGGUAN GLOBAL', bandara: 'GANGGUAN GLOBAL', istilah: 'NAMA FENOMENANYA', lurus: 'PERLU DIINGAT', ending: 'INTINYA' };
await run({ scenes: S, labels: LABEL, brand: 'EFEK KUPU-KUPU', icon: (c, x, y) => butterfly(c, x, y, 18, 0.12), output: 'output/efek-kupu-kupu-suara-bang-mizar.mp4' });
