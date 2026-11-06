// Starter scenes. Replace with the video's own scenes; one S.<id> per scene id in script.json.
// A scene draws its whole frame for time t (seconds, global) from scratch: no state between frames.
// s.t0/s.t1 are scene bounds; s.caps[i].t0 is when caption i is spoken, so sync visual beats to those.
import { run, W, H, COLORS, prog, easeOut, back, lerp, TAU, grad, rr, circle, text, cloud, rain, motes, person, mizar, darkBg, badge, endTitle, newLayer } from './engine.mjs';

// Expensive static art goes in a cached layer, built once.
const streetBg = (() => {
  const [cv, c] = newLayer();
  c.fillStyle = grad(c, 0, 1130, [[0, '#14253a'], [0.7, '#35566b'], [1, '#c58a5a']]); c.fillRect(0, 0, W, 1130);
  c.fillStyle = '#20313f'; for (const [x, w, h] of [[40, 200, 420], [270, 170, 300], [720, 300, 480]]) c.fillRect(x, 1130 - h, w, h);
  c.fillStyle = grad(c, 1120, H, [[0, '#262e33'], [0.25, '#10161a'], [1, '#05080c']]); c.fillRect(0, 1120, W, H - 1120);
  return cv;
})();

const S = {};
S.pembuka = (c, t, s) => {
  const lt = t - s.t0, z = 1 + lt * 0.015; // slow push-in keeps a held shot alive
  c.save(); c.translate(W / 2, 800); c.scale(z, z); c.translate(-W / 2, -800);
  c.drawImage(streetBg, 0, 0); motes(c, t, 3, 14, '#ffe7a8');
  mizar(c, 540, 1130, { t, scale: 1 });
  c.restore();
  rain(c, t, 120, 4);
};
S.angka = (c, t, s) => {
  darkBg(c);
  const k = back(prog(t, s.caps[1].t0, s.caps[1].t0 + 0.35));
  c.save(); c.translate(540, 720); c.scale(k, k);
  c.fillStyle = '#f1ead6'; rr(c, -420, -180, 840, 360, 26); c.fill();
  text(c, '25%', 0, 0, '220px Mono', '#17202b');
  c.restore();
  badge(c, 540, 1040, 'angka kunci', back(prog(t, s.caps[1].t0 + 0.5, s.caps[1].t0 + 0.8)));
};
S.penutup = (c, t, s) => {
  c.drawImage(streetBg, 0, 0);
  for (let i = 0; i < 4; i++) cloud(c, ((i * 330 + t * 26) % 1500) - 200, 200 + i * 150, 1.4, 'rgba(255,255,255,0.1)');
  mizar(c, 540, 1130, { t, scale: 1 });
  endTitle(c, t, s, 'JUDUL VIDEO', 'Subjudul singkat');
};

const LABEL = { pembuka: 'PEMBUKA', angka: 'ANGKA', penutup: 'INTINYA' };
// icon is optional: draw one small motif from the topic at (x, y), about 36px wide
await run({ scenes: S, labels: LABEL, brand: 'NAMA TOPIK', output: 'output/video.mp4' });
