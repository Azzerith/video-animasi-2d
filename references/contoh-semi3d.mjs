// Semi-3D sets, camera motion and zoom (portrait 1080x1920). The pattern every new video follows:
//   1. build each backdrop once as cached layers at different depths (sky 0.05, far 0.3, middle 0.6, floor 1, foreground 1.3)
//   2. draw each scene with stage(): the camera pans and pushes slowly, so the layers slide past each other (parallax)
//   3. put actors on the plane with a contact shadow, and zoom in on what is being said at that moment
// A full landscape (YouTube) video built this way: C:/Programs/Animasi AI/butterfly-effect-youtube/scenes.mjs.
import { run, W, H, TAU, COLORS, prog, back, easeIO, lerp, rng, grad, rr, circle, glow, text, leaf, mizar, person, badge, endTitle, layer, skyFill, perspFloor, shadow, stage } from './engine.mjs';

const P = (t, s, i, d = 0.3) => back(prog(t, s.caps[i].t0, s.caps[i].t0 + d));

// ---------- sets: cached once, each layer at its own depth ----------
const SETS = {};
SETS.street = {
  back: [
    [layer(c => { skyFill(c, [[0, '#6fb2d8'], [0.6, '#cfe6ea'], [1, '#e8efe6']]); for (const [x, y] of [[200, 260], [820, 180]]) for (const [dx, dy, r] of [[-60, 10, 40], [-20, -12, 52], [30, -4, 46], [70, 14, 32]]) circle(c, x + dx, y + dy, r, 'rgba(255,255,255,0.85)'); }), 0.05],
    // far skyline, blurred: reads as distance
    [layer(c => { const r = rng(4); for (let i = 0; i < 10; i++) { const w = 120 + r() * 80, h = 380 + r() * 380, x = -160 + i * 140; c.fillStyle = ['#9fb4c4', '#aebfcb'][i % 2]; c.fillRect(x, 1000 - h, w, h + 20); } }, 3), 0.3],
    // middle buildings, sharp
    [layer(c => { const r = rng(8); for (let i = 0; i < 6; i++) { const w = 240 + r() * 60, h = 420 + r() * 260, x = -160 + i * 260; c.fillStyle = ['#d9c3a8', '#c9b79a', '#e0cfb6'][i % 3]; c.fillRect(x, 1040 - h, w, h); c.fillStyle = '#8fb3c9'; for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) c.fillRect(x + 22 + j * (w - 44) / 3, 1070 - h + k * 80, (w - 44) / 3 - 16, 46); } }), 0.6],
    // road in perspective
    [layer(c => { perspFloor(c, 1080, '#5a5f66', '#2d3035', { lines: 16, lineCol: 'rgba(255,255,255,0.05)' }); c.fillStyle = '#9b9486'; c.fillRect(-160, 1050, W + 320, 36); }), 1],
  ],
  // blurred lamp post in front: the strongest depth cue
  front: [[layer(c => { c.fillStyle = '#2b3440'; c.fillRect(980, -160, 30, 1400); circle(c, 900, 120, 30, '#fff2c0'); c.fillRect(890, 100, 110, 16); }, 5), 1.3]],
};
SETS.room = {
  back: [
    [layer(c => { skyFill(c, [[0, '#f6c98a'], [1, '#ffe8c4']]); glow(c, 760, 420, 260, '#fff4d0', 0.9); }), 0.05],
    [layer(c => { c.fillStyle = '#e7d7c2'; c.fillRect(-160, -160, W + 320, 1240); c.fillStyle = '#d8c3a8'; rr(c, 560, 220, 400, 420, 10); c.fill(); c.clearRect(580, 240, 360, 380); }), 0.45],
    [layer(c => { perspFloor(c, 1080, '#b48a62', '#7a5a3e', { lines: 14, lineCol: 'rgba(0,0,0,0.08)' }); }), 1],
  ],
  front: [[layer(c => { for (let i = 0; i < 6; i++) leaf(c, 60, 1180, 280, -Math.PI / 2 + 0.6 - i * 0.25, i % 2 ? '#3f6b3a' : '#4f8a4a'); }, 6), 1.3]],
};

// ---------- scenes ----------
const S = {};
// Something is on screen from the first frame (Bang Mizar, the set, the bus); new elements pop in on their words.
S.halte = (c, t, s) => stage(c, t, s, SETS.street, c => {
  const go = easeIO(prog(t, s.caps[1].t0 - 0.2, s.caps[1].t1));
  shadow(c, lerp(760, 1500, go * go), 1130, 260);
  c.fillStyle = '#2f8f6a'; rr(c, lerp(500, 1240, go * go), 860, 520, 240, 30); c.fill();
  shadow(c, 300, 1130, 90);
  mizar(c, 300, 1130, { t, scale: 0.8, serious: go > 0.2 });
  badge(c, 300, 380, 'Telat 5 menit', P(t, s, 0), { bg: COLORS.yellow, fg: '#17202b', font: '46px Black', h: 84, pad: 30 });
}, { pan: 80, push: 0.05 });
// Zoom: push in on the clock when it is named, back out on the next beat. Keys use caption times, never fixed seconds.
S.kamar = (c, t, s) => stage(c, t, s, SETS.room, c => {
  shadow(c, 420, 1130, 90); mizar(c, 420, 1130, { t, scale: 0.8 });
  c.fillStyle = '#8a6a4a'; rr(c, 700, 900, 220, 230, 10); c.fill();
  circle(c, 810, 840, 62, '#e8473d'); circle(c, 810, 840, 50, '#fdf8ee');
  text(c, '07.05', 810, 700, '64px Mono', '#e8473d');
}, { pan: 60, push: 0.04, zoom: [{ t: s.caps[1].t0, x: 810, y: 780, z: 1.35 }, { t: s.caps[2].t0, z: 1 }] });
// Diagram scenes have no set to slide; give them depth with a floor in perspective and motion in the drawing itself.
