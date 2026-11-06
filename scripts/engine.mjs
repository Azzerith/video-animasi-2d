// Shared engine: drawing kit, captions, label chip, compositor, encoder.
// A project's scenes.mjs imports from here and calls run(). Do not restyle captions/chip per video;
// they are what makes every video in the series look the same.
//
// Tools a scene can import:
//   Waktu    prog, lerp, clamp, easeOut, easeIO, back (pop-in), rng (seeded random), TAU
//   Warna    COLORS (cyan, yellow, orange, red, lime), grad
//   Dasar    newLayer (cache static art), rr, circle, glow, text, fitText (shrinks to fit), note (small caption)
//   Latar    darkBg, captionBand (darkens the caption area of a bright scene)
//   Bentuk   cloud, leaf, rain, motes
//   Aktor    mizar(c, x, floorY, { scale, pose: 'stand'|'sit', facing, t, serious, armTo: [x, y], jas, tie, peci }): the lead in every video;
//            jas: '#1d2431' puts him in a suit, tie: '#fff' a tie colour, peci: true a black peci (also on person())
//   Isi      badge(c, x, y, label, k, opts); person(c, x, floorY, { scale, facing, pose: 'stand'|'sit', shirt, pants, hair,
//            skin, tie, glasses, jas, peci, mood: 'smile'|'sad', armTo: [x, y], t }) where the head top is about 620*scale above the
//            floor standing and 470*scale sitting, and armTo is relative to the feet
//   Penutup  endTitle(c, t, s, title, sub)
//   Semi-3D  layer(fn, blur) caches one depth layer drawn in stage coordinates; a set is { back: [[layer, depth], ...],
//            front: [[layer, depth], ...] } with depth 0 = far sky, 1 = the actors' plane, >1 = blurred foreground.
//            stage(c, t, s, set, actors, { pan, push, dir, zoom }) draws the set with a slowly moving camera (parallax),
//            calls actors(c) on the plane, and darkens the caption area. Also: perspFloor (floor in perspective),
//            shadow (contact shadow under a character), skyFill, blurred, camera, depth.
//   Zoom     zoom: [{ t: s.caps[i].t0, x, y, z: 1.3 }, { t: ..., z: 1 }] in stage() pushes in on a point at a spoken word
//            and back out; zoomPath(c, t, keys) does the same for a scene drawn without stage(). It never shows past the edge.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

export const W = 1080, H = 1920, FPS = 30;
for (const [file, name] of [['seguibl', 'Black'], ['segoeuib', 'Bold'], ['segoeui', 'Reg'], ['consolab', 'Mono']])
  GlobalFonts.registerFromPath(`C:/Windows/Fonts/${file}.ttf`, name);

export const timing = JSON.parse(fs.readFileSync('build/timing.json', 'utf8'));

// ---------- helpers ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const easeOut = k => 1 - (1 - k) ** 3;
export const easeIO = k => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
// overshoot pop; exactly 0 at k<=0 so `if (back(...) > 0)` really means "has started"
export const back = k => { if (k <= 0) return 0; const c = 1.70158; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
export const TAU = Math.PI * 2;
export const COLORS = { cyan: '#5fd8ff', yellow: '#ffd84d', orange: '#ff9d3c', red: '#ff5a52', lime: '#b4f04f' };
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export const newLayer = (w = W, h = H) => { const cv = createCanvas(w, h); return [cv, cv.getContext('2d')]; };
export function grad(c, y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
export function circle(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
export function glow(c, x, y, r, col, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, col.length === 7 ? col + '00' : 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
export function text(c, s, x, y, font, col, align = 'center') { c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); }
// Text that shrinks to stay inside maxW; use it for any label whose length you do not control.
export function fitText(c, s, x, y, size, family, col, maxW = 960, align = 'center') {
  c.font = `${size}px ${family}`; const w = c.measureText(s).width, sz = w > maxW ? Math.floor(size * maxW / w) : size;
  text(c, s, x, y, `${sz}px ${family}`, col, align);
}
// Small source line or disclaimer: lives directly above the caption area, safe from edges.
export function note(c, s, y = 1235, col = '#8ea6bd') { fitText(c, s, 540, y, 30, 'Reg', col, 980); }
// Darkens the caption area, for scenes with their own bright background that reach down past y=1150.
export function captionBand(c, y = 1150) { c.fillStyle = grad(c, y, y + 180, [[0, 'rgba(4,8,13,0)'], [1, 'rgba(4,8,13,0.96)']]); c.fillRect(0, y, W, 180); c.fillStyle = '#04080dF5'; c.fillRect(0, y + 180, W, H - y - 180); }
// Dark background that fades to near-black behind the caption band.
export function darkBg(c, top = '#142334', mid = '#0b1520') { c.fillStyle = grad(c, 0, H, [[0, top], [0.7, mid], [1, '#04080d']]); c.fillRect(0, 0, W, H); }

// ---------- reusable art ----------
export function cloud(c, x, y, s, col) {
  c.fillStyle = col; c.beginPath();
  for (const [dx, dy, r] of [[-70, 12, 44], [-24, -14, 58], [34, -4, 50], [78, 16, 36], [0, 22, 56]]) { c.moveTo(x + dx * s + r * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); }
  c.fill();
}
export function leaf(c, x, y, len, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(len * 0.25, -len * 0.3, len * 0.8, -len * 0.26, len, 0); c.bezierCurveTo(len * 0.8, len * 0.26, len * 0.25, len * 0.3, 0, 0); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.96, 0); c.stroke(); c.restore();
}
export function rain(c, t, n, seed, slant = 0.2, a = 0.28, len = 52) {
  const r = rng(seed); c.save(); c.strokeStyle = `rgba(210,230,245,${a})`; c.lineWidth = 2.2; c.beginPath();
  for (let i = 0; i < n; i++) {
    const x0 = r() * (W + 500) - 250, sp = 1100 + r() * 800, p = r();
    const y = ((p * (H + 200) + t * sp) % (H + 200)) - 100, x = x0 + y * slant * -1 + 200;
    c.moveTo(x, y); c.lineTo(x + slant * len, y + len);
  }
  c.stroke(); c.restore();
}
export function motes(c, t, seed, n, col) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * 1200, sp = 0.2 + r() * 0.6, ph = r() * TAU;
    glow(c, x + Math.sin(t * sp + ph) * 50, y + Math.cos(t * sp * 0.8 + ph) * 40, 9 + r() * 12, col, 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2 * sp + ph)));
  }
}
// Rounded pill that pops in on a beat, e.g. a name tag or a key number.
export function badge(c, x, y, label, k, { bg = '#e8473d', fg = '#fff', font = '50px Black', pad = 44, h = 96 } = {}) {
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(k, k); c.font = font; const w = c.measureText(label).width + pad * 2;
  c.fillStyle = bg; rr(c, -w / 2, -h / 2, w, h, h / 2); c.fill(); text(c, label, 0, -2, font, fg); c.restore();
}
// Flat side-on character, drawn from the feet up. `facing` -1 looks left, 1 looks right.
// armTo is a [x, y] hand position relative to the feet, in unscaled units.
export function person(c, x, floor, { scale = 1, facing = -1, pose = 'stand', t = 0, shirt = '#eef1ee', pants = '#2f3a4d', hair = '#3a3228', skin = '#e8b78e', tie = null, glasses = false, armTo = null, mood = 'smile', jas = null, peci = false } = {}) {
  c.save(); c.translate(x, floor); c.scale(scale * -facing, scale); c.lineCap = 'round'; c.lineJoin = 'round';
  const hip = pose === 'sit' ? -190 : -340;
  if (pose === 'sit') {
    c.fillStyle = pants; c.fillRect(-90, hip - 16, 130, 50); c.fillRect(-90, hip + 12, 42, 175);
    c.fillStyle = '#121418'; rr(c, -152, -24, 104, 26, 12); c.fill();
  } else {
    c.fillStyle = pants; c.fillRect(-52, hip, 46, 318); c.fillRect(2, hip, 46, 318);
    c.fillStyle = '#121418'; rr(c, -92, -24, 86, 24, 12); c.fill(); rr(c, -38, -24, 86, 24, 12); c.fill();
  }
  c.fillStyle = jas ?? shirt; rr(c, -70, hip - 270, 140, 280, 42); c.fill();
  if (jas) { c.fillStyle = shirt; c.beginPath(); c.moveTo(-68, hip - 262); c.lineTo(-20, hip - 262); c.lineTo(-56, hip - 120); c.lineTo(-70, hip - 150); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-20, hip - 262); c.lineTo(-56, hip - 120); c.lineTo(-58, hip); c.stroke(); }
  if (tie) { c.fillStyle = tie; c.beginPath(); c.moveTo(-58, hip - 260); c.lineTo(-32, hip - 260); c.lineTo(-40, hip - 110); c.lineTo(-66, hip - 100); c.fill(); }
  c.fillStyle = skin; c.fillRect(-26, hip - 315, 52, 66);
  const hb = Math.sin(t * 1.4) * 4, hy = hip - 360 + hb;
  circle(c, -6, hy, 84, skin); circle(c, -93, hy + 10, 13, skin);
  c.fillStyle = hair; c.beginPath(); c.arc(1, hy - 12, 86, Math.PI * 1.34, Math.PI * 0.42); c.lineTo(27, hy); c.quadraticCurveTo(-11, hy - 60, -51, hy - 78); c.closePath(); c.fill();
  if (peci) { c.fillStyle = '#0d0e11'; c.beginPath(); c.moveTo(-84, hy - 44); c.lineTo(-74, hy - 104); c.quadraticCurveTo(-6, hy - 116, 66, hy - 104); c.lineTo(82, hy - 40); c.quadraticCurveTo(-2, hy - 56, -84, hy - 44); c.fill(); c.fillStyle = 'rgba(255,255,255,0.1)'; c.fillRect(-70, hy - 98, 128, 6); }
  circle(c, 15, hy + 8, 15, '#d9a67e');
  if (glasses) { c.strokeStyle = '#1b1b1b'; c.lineWidth = 7; c.fillStyle = 'rgba(220,240,255,0.32)'; rr(c, -83, hy - 22, 50, 38, 9); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-33, hy - 8); c.lineTo(25, hy - 2); c.stroke(); }
  circle(c, -63, hy - 3, 6, '#1b1b1b');
  c.strokeStyle = hair; c.lineWidth = 7; c.beginPath(); c.moveTo(-87, hy - 34); c.lineTo(-41, hy - 42); c.stroke();
  c.strokeStyle = '#7d4d3c'; c.lineWidth = 6; c.beginPath();
  if (mood === 'sad') { c.moveTo(-83, hy + 52); c.quadraticCurveTo(-66, hy + 40, -51, hy + 50); } else { c.moveTo(-83, hy + 46); c.quadraticCurveTo(-66, hy + 56, -51, hy + 50); }
  c.stroke();
  const [hx, hy2] = armTo ?? [-14 + Math.sin(t * 1.2) * 6, hip - 18];
  c.strokeStyle = jas ?? shirt; c.lineWidth = 48; c.beginPath(); c.moveTo(2, hip - 220); c.lineTo((2 + hx) / 2 + 6, (hip - 220 + hy2) / 2 + 24); c.lineTo(hx, hy2); c.stroke();
  circle(c, hx - 4, hy2, 27, skin);
  c.restore();
}

const vignetteLayer = (() => {
  const [cv, c] = newLayer(); const g = c.createRadialGradient(W / 2, H * 0.44, H * 0.3, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); c.fillStyle = g; c.fillRect(0, 0, W, H); return cv;
})();

// ---------- overlays ----------
function chip(c, s, label, brand, icon, alpha = 1) {
  c.save(); c.globalAlpha = 0.9 * alpha; c.font = '48px Black'; const lw = c.measureText(label).width; c.font = '24px Bold'; const w = Math.max(360, lw + 56, c.measureText(brand).width + (icon ? 86 : 50));
  c.fillStyle = '#080d15e6'; rr(c, 44, 66, w, 126, 20); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 2; c.stroke();
  c.globalAlpha = alpha; if (icon) icon(c, 80, 100);
  text(c, brand, icon ? 106 : 70, 100, '24px Bold', '#a9c2d8', 'left'); text(c, label, 70, 146, '48px Black', '#ffffff', 'left');
  c.restore();
}
function caption(c, t, s) {
  const caps = s.caps;
  let i = -1;
  for (let k = 0; k < caps.length; k++) if (t >= caps[k].t0 - 0.04) i = k;
  if (i < 0) return;
  const cap = caps[i], next = caps[i + 1], hold = next ? next.t0 - 0.04 : cap.t1 + 0.45;
  if (t > Math.max(hold, cap.t1 + 0.2)) return;
  const a = prog(t, cap.t0 - 0.04, cap.t0 + 0.12), sc = lerp(0.72, 1, back(a));
  const size = 92, words = cap.text.split(' ');
  c.font = `${size}px Black`;
  const sp = c.measureText(' ').width, lines = [[]]; let w = 0;
  for (const wd of words) { const ww = c.measureText(wd).width; if (w + ww > 960 && lines.at(-1).length) { lines.push([]); w = 0; } lines.at(-1).push(wd); w += ww + sp; }
  c.save(); c.translate(540, 1385); c.scale(sc, sc); c.globalAlpha = clamp(0.4 + a * 2); // never fully transparent, or each change blinks for a frame
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
  const lh = size * 1.14;
  lines.forEach((ln, li) => {
    const lw = ln.reduce((v, wd) => v + c.measureText(wd).width, 0) + sp * (ln.length - 1);
    let x = -lw / 2; const y = (li - (lines.length - 1) / 2) * lh;
    for (const wd of ln) {
      c.strokeStyle = '#05080e'; c.lineWidth = 18; c.strokeText(wd, x, y + 3);
      c.fillStyle = cap.h.includes(wd) ? COLORS[cap.c] : '#ffffff'; c.fillText(wd, x, y);
      x += c.measureText(wd).width + sp;
    }
  });
  c.restore();
}
// Narration loudness at time t (0-1), for a talking character's mouth.
export const mouthAt = t => timing.mulut?.[Math.round(t * FPS)] ?? 0;
// Bang Mizar, the series' main actor: use him for "kamu" and every lead role, in the same flat style as the scenes.
// His traits: black swept hair, white opaque glasses, white long-sleeve tee, dark trousers. Drawn front-on from the feet up.
// Standing he is about 800*scale tall, sitting about 650*scale. armTo moves his right hand, relative to the feet.
export function mizar(c, x, floor, { scale = 1, pose = 'stand', facing = 1, t = 0, open = null, serious = false, armTo = null, jas = null, tie = null, peci = false } = {}) {
  const mouth = open ?? mouthAt(t), hip = pose === 'sit' ? -190 : -340, top = hip - 280;
  c.save(); c.translate(x, floor); c.scale(scale * facing, scale); c.lineCap = 'round'; c.lineJoin = 'round';
  // legs
  c.fillStyle = '#2a2d35';
  if (pose === 'sit') { rr(c, -76, hip - 12, 152, 62, 22); c.fill(); c.fillRect(-72, hip + 30, 56, 138); c.fillRect(16, hip + 30, 56, 138); }
  else { c.fillRect(-62, hip - 8, 56, 320); c.fillRect(6, hip - 8, 56, 320); }
  c.fillStyle = '#121418'; rr(c, -82, -26, 72, 26, 12); c.fill(); rr(c, 10, -26, 72, 26, 12); c.fill();
  // tee and arms
  const armL = [-108, hip + 8], armR = armTo ?? [108, hip + 8];
  for (const [hx, hy, sx] of [[armL[0], armL[1], -62], [armR[0], armR[1], 62]]) {
    c.strokeStyle = jas ?? '#d5d9dd'; c.lineWidth = 48; c.beginPath(); c.moveTo(sx, top + 44); c.quadraticCurveTo((sx + hx) / 2 + (sx < 0 ? -18 : 18), (top + 44 + hy) / 2, hx, hy); c.stroke();
    if (jas) circle(c, hx, hy - 8, 22, '#f1f3f4');
    circle(c, hx, hy + 6, 26, '#ffd4b5');
  }
  if (jas) {
    c.fillStyle = jas; rr(c, -84, top, 168, 300, 48); c.fill();
    c.fillStyle = '#c9d3dc'; c.beginPath(); c.moveTo(-34, top + 2); c.lineTo(34, top + 2); c.lineTo(0, top + 170); c.closePath(); c.fill();
    if (tie) { c.fillStyle = tie; c.beginPath(); c.moveTo(-11, top + 6); c.lineTo(11, top + 6); c.lineTo(7, top + 26); c.lineTo(15, top + 150); c.lineTo(0, top + 172); c.lineTo(-15, top + 150); c.lineTo(-7, top + 26); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 3; c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.08)'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 36, top); c.lineTo(sx * 64, top + 30); c.lineTo(sx * 40, top + 70); c.lineTo(sx * 58, top + 84); c.lineTo(sx * 4, top + 180); c.lineTo(sx * 2, top + 168); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, top + 172); c.lineTo(0, hip + 10); c.stroke();
    for (const by of [top + 200, top + 244]) circle(c, 10, by, 6, '#0b0d12');
  } else {
    c.fillStyle = '#f1f3f4'; rr(c, -84, top, 168, 290, 48); c.fill();
    c.fillStyle = '#d5d9dd'; rr(c, -84, hip - 28, 168, 38, [0, 0, 26, 26]); c.fill();
  }
  // head, built around its own centre; 1.4 x the unit shapes
  c.translate(0, top - 58 + Math.sin(t * 2.1) * 3 - mouth * 3); c.rotate(Math.sin(t * 1.3) * 0.02); c.scale(1.4, 1.4);
  c.fillStyle = '#eeb896'; c.fillRect(-17, 34, 34, 34);
  circle(c, -56, -10, 11, '#ffd4b5'); circle(c, 56, -10, 11, '#ffd4b5');
  c.fillStyle = '#ffd4b5'; c.beginPath(); c.moveTo(-56, -30); c.quadraticCurveTo(-58, 34, 0, 52); c.quadraticCurveTo(58, 34, 56, -30); c.closePath(); c.fill(); c.beginPath(); c.ellipse(0, -30, 56, 40, 0, 0, TAU); c.fill();
  c.fillStyle = '#16181d'; c.beginPath(); c.moveTo(-66, -4); c.quadraticCurveTo(-74, -36, -58, -58); c.quadraticCurveTo(-46, -84, -12, -88); c.quadraticCurveTo(-2, -100, 12, -90); c.quadraticCurveTo(50, -86, 62, -50);
  c.quadraticCurveTo(68, -28, 60, -8); c.quadraticCurveTo(52, -22, 46, -36); c.quadraticCurveTo(14, -30, -8, -46); c.quadraticCurveTo(-18, -24, -40, -28); c.quadraticCurveTo(-52, -18, -66, -4); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.ellipse(20, -68, 28, 8, 0.25, 0, TAU); c.fill();
  if (peci) { c.fillStyle = '#0d0e11'; c.beginPath(); c.moveTo(-60, -44); c.lineTo(-54, -104); c.quadraticCurveTo(0, -112, 54, -104); c.lineTo(60, -44); c.quadraticCurveTo(0, -54, -60, -44); c.fill(); c.fillStyle = 'rgba(255,255,255,0.1)'; c.fillRect(-52, -98, 104, 5); }
  c.fillStyle = '#16181d'; c.fillRect(-8, -10, 16, 5);
  for (const gx of [-30, 30]) { c.fillStyle = '#16181d'; rr(c, gx - 25, -24, 50, 36, 11); c.fill(); c.fillStyle = '#fff'; rr(c, gx - 20, -19, 40, 26, 7); c.fill(); }
  c.translate(0, 28);
  if (mouth < 0.1) { c.strokeStyle = '#7d4d3c'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(-11, 0); c.quadraticCurveTo(0, serious ? -2 : 8, 11, serious ? 1 : -1); c.stroke(); }
  else {
    const hw = 9 + mouth * 5, down = 3 + mouth * 13;
    c.fillStyle = '#6d1420'; c.beginPath(); c.moveTo(-hw, -2); c.quadraticCurveTo(0, serious ? -4 : 0, hw, -2); c.quadraticCurveTo(hw * 0.7, down * 1.2, 0, down); c.quadraticCurveTo(-hw * 0.7, down * 1.2, -hw, -2); c.fill();
    if (down > 8) { c.fillStyle = '#e04a5a'; c.beginPath(); c.ellipse(0, down - 2, hw * 0.55, 3.5, 0, 0, TAU); c.fill(); }
  }
  c.restore();
}
// Closing title: call at the end of the last scene. Sits in the caption band, after the last caption ends.
export function endTitle(c, t, s, title, sub) {
  const last = s.caps.at(-1).t1, k = easeOut(prog(t, last + 0.25, last + 0.8));
  if (k <= 0) return;
  c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * 30); fitText(c, title, 540, 1370, 92, 'Black', '#ffffff'); if (sub) fitText(c, sub, 540, 1456, 50, 'Bold', COLORS.cyan); c.restore();
}

// ---------- semi-3D (parallax) and zoom kit ----------
// Flat art gets depth from layers that move at different speeds under a slowly moving camera, a floor in perspective,
// contact shadows, a blurred foreground and the occasional zoom onto what is being said.
const MARGIN = 160;
export const STAGE_BAND = H > W ? 1150 : 845; // where the caption darkening starts
export function blurred(cv, px) { if (!px) return cv; const [o, c] = newLayer(cv.width, cv.height); c.filter = `blur(${px}px)`; c.drawImage(cv, 0, 0); c.filter = 'none'; return o; }
// A cached layer, drawn in stage coordinates with a margin on every side so the camera can move without showing an edge.
export function layer(fn, blur = 0) { const [cv, c] = newLayer(W + 2 * MARGIN, H + 2 * MARGIN); c.translate(MARGIN, MARGIN); fn(c); return blurred(cv, blur); }
export function skyFill(c, stops) { c.fillStyle = grad(c, -MARGIN, H + MARGIN, stops); c.fillRect(-MARGIN, -MARGIN, W + 2 * MARGIN, H + 2 * MARGIN); }
// Camera over the scene: a pan of `pan` px (dir 1 = to the right) and a push-in of `push` (0.05 = 5%), eased over the scene.
export function camera(t, s, { pan = 60, push = 0.05, dir = 1, y = 0 } = {}) {
  const k = easeIO(clamp((t - s.t0) / Math.max(1, s.t1 - s.t0)));
  return { x: dir * lerp(-pan / 2, pan / 2, k), y: y * k, z: 1 + push * k };
}
// Draws a cached layer (or a draw function) at depth d: far layers barely move, near layers move more than the camera.
export function depth(c, cam, d, art) {
  c.save(); c.translate(W / 2, H * 0.62); const z = 1 + (cam.z - 1) * d; c.scale(z, z); c.translate(-W / 2 - cam.x * d, -H * 0.62 - cam.y * d);
  if (typeof art === 'function') art(c); else c.drawImage(art, -MARGIN, -MARGIN);
  c.restore();
}
export function shadow(c, x, y, w, a = 0.35) { c.save(); c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.ellipse(x, y, w, w * 0.16, 0, 0, TAU); c.fill(); c.restore(); }
// Floor from the horizon down, with lines converging on a vanishing point and optional cross bands.
export function perspFloor(c, horizon, colTop, colBot, { lines = 14, lineCol = 'rgba(255,255,255,0.06)', vx = W / 2, bands = 0 } = {}) {
  c.fillStyle = grad(c, horizon, H, [[0, colTop], [1, colBot]]); c.fillRect(-MARGIN, horizon, W + 2 * MARGIN, H - horizon + MARGIN);
  c.strokeStyle = lineCol; c.lineWidth = 2;
  for (let i = -lines; i <= lines; i++) { c.beginPath(); c.moveTo(vx + i * 30, horizon); c.lineTo(vx + i * 260, H + MARGIN); c.stroke(); }
  for (let k = 1; k <= bands; k++) { const y = horizon + (H - horizon) * (k / bands) ** 2; c.beginPath(); c.moveTo(-MARGIN, y); c.lineTo(W + MARGIN, y); c.stroke(); }
}
// Zoom keys [{ t, x, y, z, dur }]: from each key's time the view eases (over dur, default 0.7 s) to centre x,y at zoom z.
// z: 1 without x,y returns to the full frame. The view is clamped so the frame never shows beyond the stage.
export function zoomPath(c, t, keys = [], dur = 0.7) {
  const ax = W / 2, ay = H * 0.42; let x = ax, y = ay, z = 1;
  for (const k of keys) {
    const e = easeIO(prog(t, k.t, k.t + (k.dur ?? dur))); if (e <= 0) break;
    const tz = k.z ?? 1; z = lerp(z, tz, e); x = lerp(x, k.x ?? ax, e); y = lerp(y, k.y ?? ay, e);
  }
  if (z <= 1.0001) { x = lerp(ax, x, clamp((z - 1) * 50)); y = lerp(ay, y, clamp((z - 1) * 50)); }
  x = clamp(x, ax / z, W - (W - ax) / z); y = clamp(y, ay / z, H - (H - ay) / z);
  c.translate(ax, ay); c.scale(z, z); c.translate(-x, -y);
}
// One semi-3D scene: set layers behind, actors on the plane, foreground in front, all under camera + zoom, then the
// caption area darkened. Pass the zoom keys in opts.zoom.
export function stage(c, t, s, set, actors, opts = {}) {
  const cam = camera(t, s, opts);
  c.save(); zoomPath(c, t, opts.zoom);
  for (const [art, d] of set.back || []) depth(c, cam, d, art);
  depth(c, cam, 1, actors);
  for (const [art, d] of set.front || []) depth(c, cam, d, art);
  c.restore();
  captionBand(c, STAGE_BAND);
}

// ---------- compositor ----------
export async function run({ scenes: S, labels, brand, icon, output = 'output/video.mp4' }) {
  const scenes = timing.scenes, problems = [];
  for (const s of scenes) {
    if (!S[s.id]) problems.push(`scene "${s.id}" has no drawing function`);
    if (!labels[s.id]) problems.push(`scene "${s.id}" has no chip label`);
    for (const cap of s.caps) if (!COLORS[cap.c]) problems.push(`unknown color "${cap.c}" on "${cap.text}"`);
    for (const cap of s.caps) for (const h of cap.h) if (!cap.text.split(' ').includes(h)) problems.push(`highlight "${h}" is not a word of "${cap.text}" (must match exactly, with punctuation)`);
  }
  if (!scenes.at(-1).caps.at(-1).text.includes('KITA BAHAS APA LAGI?')) problems.push('the last line of every video must be "Next, kita bahas apa lagi?"');
  if (problems.length) { console.error('Script problems:\n- ' + problems.join('\n- ')); process.exit(1); }

  const [frameCv, F] = newLayer(), [layerA, A] = newLayer(), [layerB, B] = newLayer();
  const XF = 0.35;
  const renderFrame = t => {
    const idx = Math.max(0, scenes.findIndex(s => t >= s.t0 && t < s.t1));
    const s = t >= timing.total ? scenes.at(-1) : scenes[idx], next = scenes[scenes.indexOf(s) + 1];
    const draw = (scene, ctx) => {
      try { S[scene.id](ctx, t, scene); } catch (e) {
        // usually a s.caps[i] left over after the script was shortened
        console.error(`Scene "${scene.id}" failed at t=${t.toFixed(2)}s. It has ${scene.caps.length} captions (s.caps[0..${scene.caps.length - 1}]).`); throw e;
      }
    };
    draw(s, A); F.drawImage(layerA, 0, 0);
    const mixK = next && t > s.t1 - XF ? easeIO(prog(t, s.t1 - XF, s.t1)) : 0;
    if (next && t > s.t1 - XF) { draw(next, B); F.save(); F.globalAlpha = mixK; F.drawImage(layerB, 0, 0); F.restore(); }
    F.drawImage(vignetteLayer, 0, 0);
    if (labels[s.id] === labels[next?.id] || mixK === 0) chip(F, s, labels[s.id], brand, icon);
    else { chip(F, s, labels[s.id], brand, icon, 1 - mixK); chip(F, next, labels[next.id], brand, icon, mixK); }
    caption(F, t, s);
    const inA = 1 - prog(t, 0, 0.7), outA = prog(t, timing.total - 1.1, timing.total - 0.15);
    if (inA > 0 || outA > 0) { F.fillStyle = `rgba(0,0,0,${Math.max(inA, outA)})`; F.fillRect(0, 0, W, H); }
  };

  const atArg = process.argv.indexOf('--at');
  if (atArg > 0) {
    // "auto" = one still per caption, enough to review every beat of every scene
    const spec = process.argv[atArg + 1];
    const times = spec === 'auto' ? scenes.flatMap(s => s.caps.map(c => (c.t0 + c.t1) / 2)).concat(timing.total - 1.2) : spec.split(',').map(Number);
    fs.rmSync('build/stills', { recursive: true, force: true }); fs.mkdirSync('build/stills', { recursive: true });
    for (const v of times) { renderFrame(v); fs.writeFileSync(`build/stills/t${v.toFixed(2).padStart(6, '0')}.png`, frameCv.toBuffer('image/png')); }
    console.log(`${times.length} stills in build/stills`);
    return;
  }
  fs.mkdirSync('output', { recursive: true });
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-i', 'build/mix.wav',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', output], { stdio: ['pipe', 'inherit', 'inherit'] });
  const total = Math.floor(timing.total * FPS), begun = Date.now();
  for (let f = 0; f < total; f++) {
    renderFrame(f / FPS);
    const raw = F.getImageData(0, 0, W, H).data;
    if (!ff.stdin.write(Buffer.from(raw.buffer, raw.byteOffset, raw.byteLength))) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`frame ${f}/${total} ${((Date.now() - begun) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  const code = await new Promise(r => ff.on('close', r));
  if (code !== 0) { console.error('ffmpeg failed with code', code); process.exit(1); }
  console.log('done', output, ((Date.now() - begun) / 1000).toFixed(0) + 's');
}
