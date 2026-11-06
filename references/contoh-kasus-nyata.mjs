// "Dunning-Kruger Effect": question, an everyday "bayangin kamu" with Bang Mizar, the term, then the true story and the study.
import { run, W, H, TAU, COLORS, clamp, lerp, prog, easeOut, easeIO, back, rng, newLayer, grad, rr, circle, glow, text, fitText, note, person, mizar, darkBg, badge, endTitle } from './engine.mjs';

// ---------- shared art ----------
const room = (() => {
  const [cv, c] = newLayer();
  c.fillStyle = grad(c, 0, 1130, [[0, '#d8c9a7'], [1, '#ecdfc0']]); c.fillRect(0, 0, W, 1130);
  c.fillStyle = '#b89a6d'; c.fillRect(0, 1120, W, 26);
  c.fillStyle = grad(c, 1140, H, [[0, '#6d5a45'], [0.14, '#241f1b'], [0.5, '#090b0e'], [1, '#05070a']]); c.fillRect(0, 1140, W, H - 1140);
  return cv;
})();
// Stock-style line that rises or falls through the given points, drawn up to u.
function stockLine(c, pts, u, col) {
  c.strokeStyle = col; c.lineWidth = 12; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  const n = (pts.length - 1) * clamp(u), last = Math.floor(n);
  pts.slice(0, last + 1).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (last < pts.length - 1) { const f = n - last, [a, b] = pts[last], [d, e] = pts[last + 1]; c.lineTo(lerp(a, d, f), lerp(b, e, f)); }
  c.stroke();
}
function trophy(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#ffd84d'; c.beginPath(); c.moveTo(-60, -80); c.lineTo(60, -80); c.quadraticCurveTo(60, 20, 0, 34); c.quadraticCurveTo(-60, 20, -60, -80); c.fill();
  c.strokeStyle = '#ffd84d'; c.lineWidth = 14; c.beginPath(); c.arc(-60, -44, 28, Math.PI / 2, -Math.PI / 2); c.moveTo(60, -72); c.arc(60, -44, 28, -Math.PI / 2, Math.PI / 2); c.stroke();
  c.fillStyle = '#d4a92a'; c.fillRect(-13, 30, 26, 44); rr(c, -48, 72, 96, 22, 7); c.fill(); c.restore();
}
function phone(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#10151b'; rr(c, -150, -270, 300, 540, 34); c.fill(); c.fillStyle = '#16263a'; rr(c, -134, -252, 268, 504, 20); c.fill(); c.restore();
}
function lemon(c, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#ffe14d'; c.beginPath(); c.ellipse(0, 0, 66, 48, 0, 0, TAU); c.fill(); circle(c, 66, 0, 12, '#ffe14d'); circle(c, -66, 0, 12, '#ffe14d');
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-16, -20, 18, 8, -0.4, 0, TAU); c.fill(); c.restore();
}
const bank = (() => {
  const [cv, c] = newLayer();
  c.fillStyle = grad(c, 0, 1130, [[0, '#7fb5d4'], [1, '#d6e6e6']]); c.fillRect(0, 0, W, 1130);
  c.fillStyle = '#d7cdb8'; c.fillRect(70, 470, 940, 660); c.fillStyle = '#c2b69c'; c.beginPath(); c.moveTo(40, 470); c.lineTo(540, 300); c.lineTo(1040, 470); c.fill();
  text(c, 'BANK', 540, 410, '62px Black', '#5b4f3a');
  c.fillStyle = '#ece4d2'; for (const x of [120, 300, 690, 870]) c.fillRect(x, 500, 90, 630);
  c.fillStyle = '#3c4a52'; rr(c, 440, 720, 200, 410, [90, 90, 0, 0]); c.fill();
  c.fillStyle = '#9b9486'; c.fillRect(0, 1120, W, 26);
  c.fillStyle = grad(c, 1140, H, [[0, '#55524a'], [0.14, '#1d1c1a'], [0.5, '#090b0e'], [1, '#05070a']]); c.fillRect(0, 1140, W, H - 1140);
  return cv;
})();

// ---------- scenes ----------
const S = {};
S.tanya = (c, t, s) => {
  darkBg(c, '#23304a', '#0d1622');
  const k = back(prog(t, s.caps[2].t0, s.caps[2].t0 + 0.35));
  if (k > 0) { glow(c, 540, 330, 330, '#ffe89a', 0.5 * k); trophy(c, 540, 320, 1.45 * k); }
  mizar(c, 540, 1130, { t, scale: 0.8, armTo: [130, -560 + Math.sin(t * 7) * 18 * k] });
  const b = back(prog(t, s.caps[1].t0, s.caps[1].t0 + 0.3));
  badge(c, 200, 700, '7 hari', b, { bg: COLORS.cyan, fg: '#0d1420', font: '50px Black', h: 92, pad: 30 });
};
S.saham = (c, t, s) => {
  c.drawImage(room, 0, 0);
  mizar(c, 780, 1130, { t, scale: 0.84, armTo: [-120, -520] });
  phone(c, 300, 690, 1.15);
  const v = Math.min(3, Math.floor(prog(t, s.caps[1].t0, s.caps[1].t1) * 3.99));
  for (let i = 0; i < 3; i++) {
    const y = 470 + i * 195, on = i < v;
    c.fillStyle = on ? '#25496c' : '#1c2b3b'; rr(c, 165, y, 270, 165, 14); c.fill();
    if (on) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(280, y + 52); c.lineTo(280, y + 112); c.lineTo(330, y + 82); c.fill(); }
  }
  if (v) stockLine(c, [[165, 430], [240, 410], [320, 415], [435, 375]], 1, COLORS.lime);
};
S.ajar = (c, t, s) => {
  c.drawImage(room, 0, 0);
  person(c, 800, 1130, { t, scale: 0.86, facing: -1, shirt: '#55708a', hair: '#9b9a95', glasses: true, mood: 'sad' });
  mizar(c, 310, 1130, { t, scale: 0.86, armTo: [140, -600 + Math.sin(t * 9) * 26] });
  const b = back(prog(t, s.caps[1].t0, s.caps[1].t0 + 0.3));
  if (b > 0) { c.save(); c.translate(380, 290); c.scale(b, b); c.fillStyle = '#fff'; rr(c, -270, -76, 540, 152, 34); c.fill(); c.beginPath(); c.moveTo(-90, 70); c.lineTo(10, 70); c.lineTo(-70, 130); c.fill(); text(c, 'Gini lho, Om!', 0, 0, '58px Black', '#17202b'); c.restore(); }
  badge(c, 800, 330, '20 tahun', back(prog(t, s.caps[2].t0, s.caps[2].t0 + 0.3)), { bg: COLORS.yellow, fg: '#17202b', font: '46px Black', h: 88, pad: 28 });
};
S.rugi = (c, t, s) => {
  darkBg(c, '#2b1a20', '#120b0f');
  c.fillStyle = '#1b2230'; rr(c, 60, 240, 960, 520, 22); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 2; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(60, 240 + k * 104); c.lineTo(1020, 240 + k * 104); c.stroke(); }
  const u = easeIO(prog(t, s.t0 + 0.1, s.caps[0].t1 + 0.2));
  stockLine(c, [[90, 310], [240, 290], [340, 370], [480, 350], [610, 510], [720, 480], [850, 660], [990, 720]], u, COLORS.red);
  mizar(c, 540, 1140, { t, scale: 0.46, serious: true, armTo: [40, -500] });
  badge(c, 780, 300, 'Rugi!', back(prog(t, s.caps[0].t0 + 0.3, s.caps[0].t0 + 0.6)), { font: '56px Black', h: 100, pad: 34 });
};
S.istilah = (c, t, s) => {
  darkBg(c);
  const k = back(prog(t, s.caps[1].t0, s.caps[1].t0 + 0.3));
  if (k > 0) { c.save(); c.translate(540, 285); c.scale(k, k); fitText(c, 'DUNNING-KRUGER EFFECT', 0, 0, 86, 'Black', COLORS.yellow, 980); c.restore(); }
  mizar(c, 275, 1130, { t, scale: 0.8 });
  const base = 1085, a = easeOut(prog(t, s.caps[2].t0, s.caps[2].t1)), b = easeOut(prog(t, s.caps[3].t0, s.caps[3].t1));
  for (const [x, v, col, lab] of [[590, 200 * a, COLORS.cyan, 'Kemampuan'], [840, 620 * b, COLORS.orange, 'Rasa yakin']]) {
    if (v <= 0) continue;
    c.fillStyle = col; rr(c, x - 88, base - v, 176, v, [14, 14, 0, 0]); c.fill();
    text(c, lab, x, base + 32, '32px Bold', '#d9e4ee');
  }
};
S.lemon = (c, t, s) => {
  c.drawImage(bank, 0, 0);
  const n = back(prog(t, s.caps[2].t0, s.caps[2].t0 + 0.3));
  // a generic figure with a name tag, not a likeness of the real man
  person(c, 300, 1130, { t, scale: 0.9, facing: 1, shirt: '#3d4752', pants: '#20252b', hair: '#1c1712' });
  badge(c, 300, 340, 'McArthur Wheeler', n, { bg: COLORS.cyan, fg: '#0d1420', font: '40px Black', h: 80, pad: 26 });
  badge(c, 830, 270, '1995', back(prog(t, s.caps[1].t0, s.caps[1].t0 + 0.3)), { bg: COLORS.yellow, fg: '#17202b', font: '56px Mono', h: 94, pad: 28 });
  const l = back(prog(t, s.caps[5].t0, s.caps[5].t0 + 0.3));
  if (l > 0) { lemon(c, 530, 500, 1.7 * l, Math.sin(t * 3) * 0.15); for (let i = 0; i < 5; i++) { const u = (t * 0.8 + i / 5) % 1; circle(c, 400 + i * 12 - u * 40, 540 + u * 90, 9 * (1 - u), '#ffe14d'); } }
  const f = prog(t, s.caps[5].t0 + 0.2, s.caps[5].t0 + 0.7);
  if (f > 0) { c.fillStyle = `rgba(255,225,77,${0.35 * f})`; c.beginPath(); c.ellipse(300, 490, 80, 76, 0, 0, TAU); c.fill(); }
};
S.kamera = (c, t, s) => {
  darkBg(c, '#181f29', '#0b0f15');
  c.fillStyle = '#0a0d12'; rr(c, 90, 260, 900, 740, 28); c.fill(); c.fillStyle = '#54606a'; rr(c, 118, 288, 844, 684, 10); c.fill();
  c.save(); rr(c, 118, 288, 844, 684, 10); c.clip();
  person(c, 540, 1160, { t, scale: 1, facing: 1, shirt: '#3d4752', pants: '#20252b', hair: '#1c1712' });
  c.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = 288; y < 980; y += 8) c.fillRect(118, y, 844, 2);
  c.restore();
  if (Math.floor(t * 2) % 2) circle(c, 160, 330, 13, COLORS.red);
  text(c, 'KAMERA 2', 190, 330, '32px Mono', '#fff', 'left');
  badge(c, 540, 1090, 'Kelihatan jelas!', back(prog(t, s.t0 + 0.3, s.t0 + 0.6)), { font: '54px Black', h: 100, pad: 36 });
};
S.uji = (c, t, s) => {
  darkBg(c);
  badge(c, 180, 285, '1999', back(prog(t, s.caps[0].t0, s.caps[0].t0 + 0.3)), { bg: COLORS.yellow, fg: '#17202b', font: '56px Mono', h: 92, pad: 26 });
  fitText(c, 'Persentil: posisi dibanding orang lain', 620, 285, 34, 'Bold', '#b9cbdb', 640);
  const base = 1090, top = 400, a = easeOut(prog(t, s.caps[3].t0, s.caps[4].t1)), b = easeOut(prog(t, s.caps[5].t0, s.caps[5].t0 + 0.8));
  c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 3; c.setLineDash([12, 10]); const mid = lerp(base, top, 0.5); c.beginPath(); c.moveTo(120, mid); c.lineTo(960, mid); c.stroke(); c.setLineDash([]);
  text(c, 'rata-rata', 120, mid - 26, '30px Bold', '#b9cbdb', 'left');
  for (const [x, v, col, lab, num] of [[330, 12 * a, COLORS.cyan, 'Posisi asli', 12], [750, 62 * b, COLORS.red, 'Perkiraan sendiri', 62]]) {
    const h = (base - top) * v / 100;
    if (h > 0) { c.fillStyle = col; rr(c, x - 110, base - h, 220, h, [14, 14, 0, 0]); c.fill(); text(c, String(Math.round(v)), x, base - h - 48, '76px Black', col); }
    text(c, lab, x, base + 34, '36px Bold', '#d9e4ee');
  }
  badge(c, 540, 500, 'David Dunning & Justin Kruger', back(prog(t, s.caps[1].t0, s.caps[1].t0 + 0.3)) * (1 - prog(t, s.caps[3].t0 - 0.1, s.caps[3].t0)), { bg: COLORS.cyan, fg: '#0d1420', font: '42px Black', h: 84, pad: 30 });
  note(c, 'Kelompok nilai terendah. Kruger & Dunning, 1999', 1185);
};
S.lurus = (c, t, s) => {
  c.drawImage(room, 0, 0);
  mizar(c, 540, 1130, { t, scale: 0.86 });
  const a = back(prog(t, s.caps[1].t0, s.caps[1].t0 + 0.3)), f = 1 - prog(t, s.caps[2].t0 - 0.1, s.caps[2].t0 + 0.1);
  if (a > 0 && f > 0) { c.save(); c.globalAlpha = f; badge(c, 540, 300, 'Sombong', a, { bg: '#55606a', font: '56px Black', h: 100, pad: 36 }); c.strokeStyle = COLORS.red; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(370, 340); c.lineTo(710, 260); c.stroke(); c.restore(); }
  badge(c, 540, 300, 'Sebagian karena cara hitung?', back(prog(t, s.caps[2].t0, s.caps[2].t0 + 0.3)) * (1 - prog(t, s.caps[5].t0 - 0.1, s.caps[5].t0)), { bg: COLORS.cyan, fg: '#0d1420', font: '40px Black', h: 90, pad: 30 });
  badge(c, 540, 300, 'Kita semua bisa kena', back(prog(t, s.caps[5].t0, s.caps[5].t0 + 0.3)), { bg: COLORS.lime, fg: '#17202b', font: '48px Black', h: 96, pad: 34 });
};
S.ending = (c, t, s) => {
  c.fillStyle = grad(c, 0, 1140, [[0, '#2d5d80'], [1, '#e8c58c']]); c.fillRect(0, 0, W, 1140);
  c.fillStyle = '#5a7f7a'; c.beginPath(); c.moveTo(-40, 1140); c.lineTo(520, 310); c.lineTo(1120, 1140); c.fill(); c.fillStyle = '#f3f6f8'; c.beginPath(); c.moveTo(520, 310); c.lineTo(445, 420); c.lineTo(510, 395); c.lineTo(560, 430); c.lineTo(600, 420); c.fill();
  c.fillStyle = grad(c, 1120, H, [[0, '#3b3a33'], [0.14, '#191917'], [0.5, '#090b0e'], [1, '#05070a']]); c.fillRect(0, 1120, W, H - 1120);
  mizar(c, 200, 1130, { t, scale: 0.56 });
  badge(c, 250, 610, 'Kamu di sini', back(prog(t, s.caps[2].t0, s.caps[2].t0 + 0.3)), { bg: COLORS.lime, fg: '#17202b', font: '42px Black', h: 80, pad: 28 });
  endTitle(c, t, s, 'DUNNING-KRUGER EFFECT', 'Baru tahu sedikit, rasanya sudah tahu semua');
};

const LABEL = { tanya: 'COBA PIKIR', saham: 'BAYANGIN', ajar: 'BAYANGIN', rugi: 'BAYANGIN', istilah: 'NAMA FENOMENANYA', lemon: 'KISAH NYATA', kamera: 'KISAH NYATA', uji: 'PERCOBAAN NYATA', lurus: 'PERLU DIINGAT', ending: 'INTINYA' };
const icon = (c, x, y) => trophy(c, x, y + 2, 0.2);
await run({ scenes: S, labels: LABEL, brand: 'DUNNING-KRUGER EFFECT', icon, output: 'output/dunning-kruger-effect.mp4' });
