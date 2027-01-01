// Зураглал: газрын зураг, хот, сүнс, мангас, ид шид
const cv = document.getElementById('map'), cx = cv.getContext('2d');
const cam = { x: CX, y: CY + 10, z: .7 }; let DPR = 1, VW = 800, VH = 600;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (h, k, t = 0) => { const a = hex(h); return `rgb(${a.map(v => Math.round(v + (t - v) * k)).join()})`; };
const BC = ['#0b4a63', '#2b8f9e', '#ecd9a0', '#eef5f8', '#b4bfa6', '#4f7d5c', '#b7ba5e', '#86b24c', '#559247', '#1f7c48', '#e8c176', '#cdb05a', '#968c80', '#4b2e2e', '#62bf78', '#a9bf78'].map(hex);

const land = mk(W, H), lx = land.getContext('2d'), base = mk(W * 2, H * 2), bx = base.getContext('2d'), terr = mk(W / 2, H / 2), tx = terr.getContext('2d');
let EB = new Float32Array(W * H), BB = new Uint8Array(W * H), RB = new Uint8Array(W * H);
function bake() {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = terrain(x, y), n = y * W + x; EB[n] = o.e; BB[n] = o.b; RB[n] = o.rv; }
  const im = lx.createImageData(W, H), d = im.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = y * W + x, e = EB[n]; let r, g, b;
    if (e < 0) { const k = clamp(1 + e / .85), q = k * k, h = noise(x / 7, y / 4) * 7; r = 9 + q * 52 + h * .5; g = 66 + q * 100 + h; b = 92 + q * 82 + h; if (e > -.035) { r += 90; g += 70; b += 55; } }
    else {
      let R0 = 0, G0 = 0, B0 = 0; for (let j = 0; j < 4; j++) { const q = clamp(y + [-3, 3, -2, 2][j] + (noise(x / 5, y / 5 + j) - .5) * 8 | 0, 0, H - 1) * W + clamp(x + [-3, 2, 3, -2][j] + (noise(x / 5 + 9, y / 5 + j) - .5) * 8 | 0, 0, W - 1), c = BC[BB[q] < 2 ? BB[n] : BB[q]]; R0 += c[0]; G0 += c[1]; B0 += c[2]; }
      const xl = EB[y * W + Math.max(0, x - 2)], yu = EB[Math.max(0, y - 2) * W + x], sh = clamp(((e - xl) + (e - yu)) * 340, -46, 46) + (noise(x / 3, y / 3) - .5) * 12;
      r = R0 / 4 + sh; g = G0 / 4 + sh; b = B0 / 4 + sh * .85; if (BB[n] === 12 && e > 1.02) { r = 236 + sh; g = 241 + sh; b = 246 + sh; }
      if (BB[n] === 13) { const v = noise(x / 6, y / 6); if (v > .62) { r = 255; g = 110 * v; b = 30; } }
      if (RB[n]) { r = 62; g = 150; b = 176; }
    }
    const i = n * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
  }
  lx.putImageData(im, 0, 0); bx.imageSmoothingQuality = 'high'; bx.drawImage(land, 0, 0, W * 2, H * 2); decor();
}
function tri(c, x, y, w, h, f) { c.fillStyle = f; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x, y - h); c.lineTo(x + w, y); c.fill(); }
function blob(c, x, y, r, f, ry = r) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); }
function decor() {
  bx.save(); bx.scale(2, 2);
  const h = (a, b) => PERM[(a * 7919 + b * 104729) & 65535];
  for (let j = 2; j < H / 7; j++) for (let i = 2; i < W / 7; i++) {
    const q = h(i, j), q2 = h(j, i + 31), x = i * 7 + (q - .5) * 7, y = j * 7 + (q2 - .5) * 7, n = Math.floor(y) * W + Math.floor(x), b = BB[n], e = EB[n]; if (RB[n] || b < 2) continue;
    if (b === 12 || (e > .72 && b !== 13)) { if (q > .5) continue; const s = 7 + q2 * 9 + (e - .7) * 9; tri(bx, x + 2, y + 1, s * .95, s * .35, '#0002'); tri(bx, x, y, s * .72, s, mix('#8f8579', q2 * .25)); bx.fillStyle = '#4e4a55a0'; bx.beginPath(); bx.moveTo(x, y - s); bx.lineTo(x + s * .72, y); bx.lineTo(x + s * .1, y); bx.lineTo(x + s * .18, y - s * .4); bx.fill(); bx.fillStyle = '#f6fafc'; bx.beginPath(); bx.moveTo(x, y - s); bx.lineTo(x - s * .26, y - s * .62); bx.lineTo(x - s * .07, y - s * .7); bx.lineTo(x + s * .05, y - s * .56); bx.lineTo(x + s * .25, y - s * .65); bx.fill(); continue; }
    const s = 2.2 + q2 * 1.6;
    if (b === 5 && q < .6) { tri(bx, x, y, s * .8, s * 2.4, '#2c5a45'); tri(bx, x - .2, y - s * .8, s * .55, s * 1.8, '#3f7558'); }
    else if (b === 3 && q < .07) tri(bx, x, y, 4, 7, '#cfe3ee'); else if (b === 4 && q < .15) tri(bx, x, y, s * .6, s * 1.8, '#587a68');
    else if ((b === 8 && q < .62) || (b === 7 && q < .1)) { blob(bx, x + .8, y + .5, s, '#0003', s * .4); blob(bx, x, y - s * .7, s, '#3a7436'); blob(bx, x - .6, y - s, s * .6, '#6aa74f'); }
    else if (b === 9 && q < .75) { blob(bx, x, y, s * 1.2, '#135c37'); blob(bx, x - .5, y - s * .6, s * .9, q2 > .5 ? '#2c9455' : '#218049'); }
    else if (b === 15 && q < .55) { blob(bx, x, y - 1, s, '#d9809f'); blob(bx, x - .5, y - s * .8, s * .7, '#f7bccd'); }
    else if (b === 14 && q < .5) { blob(bx, x, y - 1, s * 1.1, '#2f8f5b'); blob(bx, x - .5, y - s * .8, s * .7, '#8fe08a'); }
    else if (b === 11 && q < .1) { bx.fillStyle = '#6b5630'; bx.fillRect(x - .3, y - 3, .7, 3); blob(bx, x, y - 3.4, 3, '#8a9440', 1); }
    else if (b === 10 && q < .2) { bx.strokeStyle = '#c99a5299'; bx.lineWidth = .8; bx.beginPath(); bx.moveTo(x - 6, y); bx.quadraticCurveTo(x, y - 4, x + 7, y); bx.stroke(); }
    else if (b === 6 && q < .14) { bx.strokeStyle = '#8b9340'; bx.lineWidth = .5; bx.beginPath(); for (let k = -1; k < 2; k++) { bx.moveTo(x + k, y); bx.lineTo(x + k * 1.8, y - 2.5); } bx.stroke(); }
  }
  // Галт уул
  const { x, y } = VOL; if (EB[Math.floor(y) * W + Math.floor(x)] > 0) { const g = bx.createLinearGradient(x - 30, 0, x + 30, 0); g.addColorStop(0, '#7b4b43'); g.addColorStop(1, '#2d1c22'); bx.fillStyle = g; bx.beginPath(); bx.moveTo(x - 32, y + 10); bx.quadraticCurveTo(x - 12, y, x - 8, y - 34); bx.lineTo(x + 8, y - 34); bx.quadraticCurveTo(x + 12, y, x + 34, y + 10); bx.fill(); blob(bx, x, y - 34, 8, '#ff8a35', 2.4); bx.strokeStyle = '#ff6a2b'; bx.lineWidth = 2; bx.beginPath(); bx.moveTo(x - 2, y - 33); bx.bezierCurveTo(x - 8, y - 18, x + 5, y - 12, x - 6, y + 6); bx.moveTo(x + 4, y - 33); bx.bezierCurveTo(x + 6, y - 20, x + 12, y - 8, x + 13, y + 5); bx.stroke(); }
  bx.restore();
}
// Улсын хилийг органик хэлбэрээр
let terrV = -1;
function bakeTerr() {
  terrV = R.ownerV; const w = W / 2, h = H / 2, im = tx.createImageData(w, h), d = im.data, o = new Int16Array(w * h), col = {};
  for (const k in G.nations) col[k] = hex(G.nations[k].col);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x * 2, Y = y * 2; if (EB[Y * W + X] < 0) { o[y * w + x] = -1; continue; } const sx = X + (noise(X / 9, Y / 9) - .5) * 15, sy = Y + (noise(X / 9 + 40, Y / 9) - .5) * 15; o[y * w + x] = R.owner[cellAt(sx, sy)]; }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const n = y * w + x, k = o[n]; if (k < 0) continue; const c = col[k], ed = o[n - 1] !== k || o[n + 1] !== k || o[n - w] !== k || o[n + w] !== k, ed2 = !ed && x > 2 && x < w - 3 && y > 2 && y < h - 3 && (o[n - 2] !== k || o[n + 2] !== k || o[n - 2 * w] !== k || o[n + 2 * w] !== k), i = n * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = ed ? 255 : ed2 ? 150 : 62; }
  tx.putImageData(im, 0, 0);
}
// Ертөнцийн мод
const tree = (() => {
  const c = mk(560, 620), x = c.getContext('2d'); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const gl = x.createRadialGradient(280, 240, 30, 280, 240, 275); gl.addColorStop(0, '#f4ffb080'); gl.addColorStop(1, '#f4ffb000'); x.fillStyle = gl; x.fillRect(0, 0, 560, 560);
  blob(x, 290, 560, 170, '#0a2f2a66', 30); x.lineCap = 'round';
  for (const [dx, w] of [[-150, 20], [-95, 28], [-40, 26], [50, 28], [105, 26], [160, 18]]) { x.strokeStyle = dx > 20 ? '#4a3328' : '#8a6444'; x.lineWidth = w; x.beginPath(); x.moveTo(280 + dx * .15, 440); x.quadraticCurveTo(280 + dx * .35, 545, 280 + dx, 562); x.stroke(); }
  const g = x.createLinearGradient(230, 0, 335, 0); g.addColorStop(0, '#b58a5c'); g.addColorStop(.5, '#7d5a3e'); g.addColorStop(1, '#402b27'); x.fillStyle = g; x.beginPath(); x.moveTo(222, 556); x.bezierCurveTo(262, 440, 250, 360, 236, 220); x.lineTo(324, 220); x.bezierCurveTo(308, 360, 302, 440, 342, 556); x.fill();
  for (const [a, b, w] of [[110, 230, 24], [450, 220, 24], [180, 130, 20], [380, 120, 20], [280, 90, 22]]) { x.strokeStyle = '#6d4e38'; x.lineWidth = w; x.beginPath(); x.moveTo(280, 340); x.quadraticCurveTo(280, 240, a, b); x.stroke(); }
  for (const [f, o, n, sz] of [['#155c46', 22, 46, 52], ['#1f8058', 6, 60, 42], ['#4fb567', -10, 60, 32], ['#a5e07a', -24, 46, 19]]) for (let i = 0; i < n; i++) { const a = r() * 6.28, q = Math.sqrt(r()), px = 280 + Math.cos(a) * q * 205 + o * .4, py = 205 + Math.sin(a) * q * 128 + o; if (py > 300 && Math.abs(px - 280) < 50) continue; blob(x, px, py, sz * (.6 + r() * .6), f, sz * (.5 + r() * .4)); }
  for (let i = 0; i < 46; i++) { const a = r() * 6.28, q = Math.sqrt(r()), px = 280 + Math.cos(a) * q * 215, py = 215 + Math.sin(a) * q * 140; blob(x, px, py, 8, '#fff6b040'); blob(x, px, py, 2.8, '#fffbd6'); }
  return c;
})();

// ---------- Хотын дүрс ----------
const SP = {};
function spr(style, col, lv) {
  const key = style + col + lv; if (SP[key]) return SP[key]; const c = mk(200, 180), x = c.getContext('2d'); x.translate(100, 150); const D = mix(col, .4), L = mix(col, .35, 255), n = [1, 3, 5][lv];
  const box = (a, b, w, h, f) => { x.fillStyle = f; x.fillRect(a, b - h, w, h); x.fillStyle = '#0003'; x.fillRect(a + w * .62, b - h, w * .38, h); }, roof = (a, b, w, h, f) => { tri(x, a, b, w, h, f); x.fillStyle = '#0003'; x.beginPath(); x.moveTo(a, b - h); x.lineTo(a + w, b); x.lineTo(a + w * .2, b); x.fill(); };
  const flag = (a, b) => { x.fillStyle = '#2b2026'; x.fillRect(a - 1, b - 20, 2.4, 20); x.fillStyle = col; x.beginPath(); x.moveTo(a + 1, b - 20); x.lineTo(a + 17, b - 15); x.lineTo(a + 1, b - 9); x.fill(); };
  blob(x, 4, 4, 30 + lv * 17, '#0004', 9 + lv * 3);
  const one = {
    ger(a, b, k) { x.fillStyle = '#f4efe2'; x.beginPath(); x.moveTo(a - 19 * k, b); x.lineTo(a - 19 * k, b - 12 * k); x.quadraticCurveTo(a, b - 31 * k, a + 19 * k, b - 12 * k); x.lineTo(a + 19 * k, b); x.fill(); x.fillStyle = '#0002'; x.fillRect(a + 6 * k, b - 15 * k, 13 * k, 15 * k); x.fillStyle = col; x.fillRect(a - 19 * k, b - 13 * k, 38 * k, 3.4 * k); x.fillStyle = '#d2552f'; x.fillRect(a - 4 * k, b - 10 * k, 8 * k, 10 * k); blob(x, a, b - 23 * k, 4 * k, D, 2 * k); },
    pagoda(a, b, k) { for (let i = 0; i < 3; i++) { const w = (20 - i * 4) * k, y = b - i * 15 * k; box(a - w * .6, y, w * 1.2, 11 * k, '#e9d3b0'); x.fillStyle = col; x.beginPath(); x.moveTo(a - w * 1.15, y - 8 * k); x.quadraticCurveTo(a - w * .5, y - 11 * k, a - w * .4, y - 17 * k); x.lineTo(a + w * .4, y - 17 * k); x.quadraticCurveTo(a + w * .5, y - 11 * k, a + w * 1.15, y - 8 * k); x.fill(); } x.fillStyle = '#f2c84b'; x.fillRect(a - 1, b - 55 * k, 2.5, 10 * k); },
    torii(a, b, k) { if (k < .75) { box(a - 11 * k, b, 22 * k, 12 * k, '#f3ead9'); roof(a, b - 11 * k, 17 * k, 12 * k, '#3c4150'); return; } box(a - 17 * k, b, 34 * k, 14 * k, '#7d756f'); for (let i = 0; i < 3; i++) { const w = (17 - i * 4) * k, y = b - (14 + i * 12) * k; box(a - w * .7, y, w * 1.4, 9 * k, '#fbf6ec'); x.fillStyle = '#3c4150'; x.beginPath(); x.moveTo(a - w * 1.2, y - 7 * k); x.lineTo(a - w * .4, y - 14 * k); x.lineTo(a + w * .4, y - 14 * k); x.lineTo(a + w * 1.2, y - 7 * k); x.fill(); } x.fillStyle = '#e0452c'; x.fillRect(a + 23 * k, b - 21 * k, 3, 23 * k); x.fillRect(a + 37 * k, b - 21 * k, 3, 23 * k); x.fillRect(a + 18 * k, b - 24 * k, 27 * k, 4); x.fillRect(a + 22 * k, b - 17 * k, 19 * k, 3); },
    longhouse(a, b, k) { box(a - 22 * k, b, 44 * k, 9 * k, '#7a5236'); x.fillStyle = '#9c7a4f'; x.beginPath(); x.moveTo(a - 26 * k, b - 7 * k); x.quadraticCurveTo(a, b - 31 * k, a + 26 * k, b - 7 * k); x.fill(); x.strokeStyle = '#513522'; x.lineWidth = 2.5 * k; x.beginPath(); x.moveTo(a - 29 * k, b - 15 * k); x.quadraticCurveTo(a, b - 24 * k, a + 29 * k, b - 15 * k); x.stroke(); blob(x, a, b - 9 * k, 5 * k, col); blob(x, a, b - 9 * k, 1.8 * k, '#eee'); },
    castle(a, b, k) { box(a - 19 * k, b, 38 * k, 19 * k, '#ece2d0'); for (const q of [-18, 18]) { box(a + q * k - 6 * k, b, 12 * k, 29 * k, '#f5ecdc'); roof(a + q * k, b - 28 * k, 8.5 * k, 17 * k, col); } box(a - 7 * k, b, 14 * k, 37 * k, '#fff6e6'); roof(a, b - 36 * k, 10 * k, 20 * k, col); x.fillStyle = '#5a3b2b'; x.fillRect(a - 4 * k, b - 9 * k, 8 * k, 9 * k); },
    keep(a, b, k) { box(a - 22 * k, b, 44 * k, 17 * k, '#a7a39c'); for (let i = -22; i < 20; i += 9) { x.fillStyle = '#a7a39c'; x.fillRect(a + i * k, b - 21 * k, 5 * k, 5 * k); } box(a - 10 * k, b, 20 * k, 35 * k, '#bdb8af'); for (let i = -10; i < 9; i += 8) x.fillRect(a + i * k, b - 39 * k, 4 * k, 5 * k); x.fillStyle = col; x.fillRect(a - 4 * k, b - 30 * k, 8 * k, 14 * k); },
    onion(a, b, k) { box(a - 18 * k, b, 36 * k, 15 * k, '#f2e7d6'); const on = (q, h, r, f) => { box(a + q * k - r * .6 * k, b, r * 1.2 * k, h * k, '#fbf3e6'); x.fillStyle = f; x.beginPath(); x.moveTo(a + q * k, b - (h + r * 2.8) * k); x.bezierCurveTo(a + (q + r * .3) * k, b - (h + r * 1.7) * k, a + (q + r * 1.5) * k, b - (h + r) * k, a + (q + r * .6) * k, b - h * k); x.lineTo(a + (q - r * .6) * k, b - h * k); x.bezierCurveTo(a + (q - r * 1.5) * k, b - (h + r) * k, a + (q - r * .3) * k, b - (h + r * 1.7) * k, a + q * k, b - (h + r * 2.8) * k); x.fill(); }; on(-14, 19, 6, '#3f8fc4'); on(14, 19, 6, '#47a36b'); on(0, 27, 9, '#f0b93a'); },
    steppyr(a, b, k) { for (let i = 0; i < 4; i++) box(a - (26 - i * 6) * k, b - i * 8 * k, (52 - i * 12) * k, 8.4 * k, ['#b9a37c', '#c6b089', '#d2bd97', '#decaa6'][i]); x.fillStyle = '#8d7651'; x.fillRect(a - 4 * k, b - 32 * k, 8 * k, 32 * k); box(a - 6 * k, b - 32 * k, 12 * k, 8 * k, col); tri(x, a, b - 40 * k, 3.4 * k, 8 * k, '#ff8a35'); },
    temple(a, b, k) { x.fillStyle = '#d9d3c6'; x.fillRect(a - 24 * k, b - 4 * k, 48 * k, 4 * k); for (let i = 0; i < 6; i++) { x.fillStyle = i > 3 ? '#cfc8bb' : '#fbf8f0'; x.fillRect(a + (-20 + i * 7.4) * k, b - 21 * k, 4 * k, 17 * k); } x.fillStyle = '#efe9dc'; x.fillRect(a - 23 * k, b - 25 * k, 46 * k, 4 * k); tri(x, a, b - 25 * k, 25 * k, 11 * k, col); },
    pyramid(a, b, k) { tri(x, a, b, 27 * k, 36 * k, '#ecd08d'); x.fillStyle = '#b48e50'; x.beginPath(); x.moveTo(a, b - 36 * k); x.lineTo(a + 27 * k, b); x.lineTo(a + 7 * k, b); x.fill(); tri(x, a, b - 27 * k, 6.8 * k, 9 * k, '#fff3bf'); },
    dome(a, b, k) { box(a - 17 * k, b, 34 * k, 15 * k, '#f0e0bf'); x.fillStyle = col; x.beginPath(); x.moveTo(a - 13 * k, b - 15 * k); x.bezierCurveTo(a - 19 * k, b - 30 * k, a - 3 * k, b - 32 * k, a, b - 40 * k); x.bezierCurveTo(a + 3 * k, b - 32 * k, a + 19 * k, b - 30 * k, a + 13 * k, b - 15 * k); x.fill(); for (const q of [-21, 21]) { box(a + q * k - 2 * k, b, 4.4 * k, 31 * k, '#f8ecd2'); tri(x, a + q * k, b - 31 * k, 3.6 * k, 9 * k, L); } },
    forge(a, b, k) { box(a - 22 * k, b, 44 * k, 17 * k, '#5b5960'); box(a - 9 * k, b, 18 * k, 32 * k, '#6b6970'); roof(a, b - 31 * k, 12 * k, 19 * k, '#26262c'); for (const q of [-17, 16]) { box(a + q * k - 3 * k, b, 7 * k, 29 * k, '#46444b'); blob(x, a + q * k + 3 * k, b - 35 * k, 5 * k, '#9993'); blob(x, a + q * k + 7 * k, b - 42 * k, 7 * k, '#9992'); } x.fillStyle = '#c42727'; x.fillRect(a - 3.5 * k, b - 29 * k, 7 * k, 15 * k); x.fillStyle = '#ff9a3c'; x.fillRect(a - 16 * k, b - 8 * k, 6 * k, 5 * k); x.fillRect(a + 10 * k, b - 8 * k, 6 * k, 5 * k); },
    tree(a, b, k) { x.fillStyle = '#7d5a3e'; x.fillRect(a - 3 * k, b - 21 * k, 6 * k, 21 * k); blob(x, a, b - 27 * k, 17 * k, '#2f8f5b', 13 * k); blob(x, a - 3 * k, b - 32 * k, 11 * k, '#7fd07a', 8 * k); box(a - 6 * k, b - 17 * k, 12 * k, 8 * k, '#f3e7c8'); roof(a, b - 24 * k, 9 * k, 8 * k, '#d7f0a0'); },
    gate(a, b, k) { x.fillStyle = '#84786c'; x.beginPath(); x.moveTo(a - 30 * k, b); x.lineTo(a - 12 * k, b - 34 * k); x.lineTo(a + 3 * k, b - 25 * k); x.lineTo(a + 14 * k, b - 38 * k); x.lineTo(a + 31 * k, b); x.fill(); x.fillStyle = '#4b433f'; x.beginPath(); x.moveTo(a - 11 * k, b); x.lineTo(a - 11 * k, b - 15 * k); x.arc(a, b - 15 * k, 11 * k, Math.PI, 0); x.lineTo(a + 11 * k, b); x.fill(); x.fillStyle = '#ffb347'; x.fillRect(a - 7 * k, b - 15 * k, 14 * k, 15 * k); x.fillStyle = col; x.fillRect(a - 1 * k, b - 24 * k, 2.5 * k, 24 * k); },
    spike(a, b, k) { roof(a, b, 18 * k, 25 * k, '#7b3f2b'); x.fillStyle = '#2a1c18'; x.beginPath(); x.moveTo(a, b - 15 * k); x.lineTo(a - 5 * k, b); x.lineTo(a + 5 * k, b); x.fill(); x.strokeStyle = '#efe6cf'; x.lineWidth = 2.6 * k; x.beginPath(); for (const q of [-1, 1]) { x.moveTo(a + q * 19 * k, b); x.quadraticCurveTo(a + q * 27 * k, b - 15 * k, a + q * 17 * k, b - 23 * k); } x.stroke(); blob(x, a, b - 26 * k, 4 * k, '#efe6cf'); },
    hut(a, b, k) { box(a - 11 * k, b, 22 * k, 12 * k, '#b98b55'); x.fillStyle = '#d9a94e'; x.beginPath(); x.moveTo(a - 18 * k, b - 9 * k); x.quadraticCurveTo(a - 4 * k, b - 15 * k, a, b - 32 * k); x.quadraticCurveTo(a + 4 * k, b - 15 * k, a + 18 * k, b - 9 * k); x.fill(); x.fillStyle = '#3b2719'; x.fillRect(a - 3 * k, b - 9 * k, 6 * k, 9 * k); },
    volc(a, b, k) { for (const [q, h, w] of [[-16, 28, 8], [14, 24, 8], [0, 48, 11]]) { x.fillStyle = '#3a2730'; x.beginPath(); x.moveTo(a + (q - w) * k, b); x.lineTo(a + (q - 3) * k, b - h * k); x.lineTo(a + q * k, b - (h - 5) * k); x.lineTo(a + (q + 4) * k, b - (h + 6) * k); x.lineTo(a + (q + w) * k, b); x.fill(); x.fillStyle = '#ff7a35'; x.fillRect(a + (q - 1.5) * k, b - h * .55 * k, 3 * k, 6 * k); } },
  }[style];
  const P = [[0, 0, 1]], P3 = [[-34, -5, .6], [33, -3, .62]], P5 = [[-20, 9, .55], [24, 12, .58]];
  const list = [...(n > 1 ? P3 : []), ...P, ...(n > 3 ? P5 : [])].map(([a, b, k]) => [a, b, k * (k === 1 ? .8 + lv * .22 : 1)]); for (const [a, b, k] of list) one(a, b, k); flag(12, lv ? -38 - lv * 8 : -22); return SP[key] = c;
}
// ---------- Мангасын дүрс ----------
function monSpr(x, m, t) {
  const f = calm ? 0 : Math.sin(t / 260 + m.id);
  if (m.type === 'dragon') { const w = f * 7; x.fillStyle = '#7d1f1a'; x.beginPath(); x.moveTo(-2, -12); x.quadraticCurveTo(-18, -28 - w, -33, -15 - w); x.quadraticCurveTo(-22, -14, -18, -7); x.quadraticCurveTo(-10, -11, -2, -6); x.moveTo(2, -12); x.quadraticCurveTo(18, -28 - w, 33, -15 - w); x.quadraticCurveTo(22, -14, 18, -7); x.quadraticCurveTo(10, -11, 2, -6); x.fill(); x.strokeStyle = '#d6402b'; x.lineCap = 'round'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, -17); x.bezierCurveTo(7, -7, -7, -4, 2, 6); x.stroke(); x.lineWidth = 2.6; x.beginPath(); x.moveTo(2, 6); x.quadraticCurveTo(8, 14, 16, 9); x.stroke(); blob(x, 0, -19, 4.5, '#e8543a', 5); x.fillStyle = '#ffd75e'; x.fillRect(-2.6, -20, 1.6, 1.6); x.fillRect(1, -20, 1.6, 1.6); }
  else if (m.type === 'worm') { blob(x, 0, 3, 17, '#b9853f88', 5); x.strokeStyle = '#a97a44'; x.lineWidth = 11; x.lineCap = 'butt'; x.beginPath(); x.moveTo(-4, 3); x.bezierCurveTo(-9, -15, 4, -24 - f * 2, 13, -18); x.stroke(); x.strokeStyle = '#d8ad6c'; x.lineWidth = 2; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-11 + i * 1.8, -2 - i * 5); x.lineTo(1 + i * 1.5, -1 - i * 4); x.stroke(); } blob(x, 14, -18, 6.5, '#3d1a1a'); blob(x, 14, -18, 3.5, '#e85b3a'); }
  else if (m.type === 'kraken') { x.strokeStyle = '#7a4a78'; x.lineWidth = 3.4; x.lineCap = 'round'; for (let i = -2; i < 3; i++) { x.beginPath(); x.moveTo(i * 4, 2); x.bezierCurveTo(i * 9, -7, i * 11 + f * 4, -11, i * 8 + f * 5, -20 + Math.abs(i) * 4); x.stroke(); } blob(x, 0, -4, 9, '#93598f', 10); blob(x, -3, -4, 1.8, '#ffe28a'); blob(x, 3, -4, 1.8, '#ffe28a'); blob(x, 0, 4, 19, '#2b8f9eaa', 4); }
  else if (m.type === 'giant') { x.fillStyle = '#a9cfe2'; x.fillRect(-7, -7, 5, 9); x.fillRect(2, -7, 5, 9); x.fillStyle = '#cbe6f2'; x.beginPath(); x.moveTo(-10, -22); x.lineTo(10, -22); x.lineTo(7, -5); x.lineTo(-7, -5); x.fill(); blob(x, 0, -25, 5, '#e4f4fb'); x.strokeStyle = '#a9cfe2'; x.lineWidth = 4; x.beginPath(); x.moveTo(-9, -20); x.lineTo(-14, -8 + f * 2); x.moveTo(9, -20); x.lineTo(14, -8 - f * 2); x.stroke(); x.fillStyle = '#1c5a86'; x.fillRect(-3, -26, 2, 2); x.fillRect(1, -26, 2, 2); }
  else { const k = m.type === 'demon' ? 1.9 : 1, c = m.type === 'demon' ? '#1d0a2b' : '#46207a'; x.scale(k, k); blob(x, 0, 2, 12, '#0005', 3); x.fillStyle = c; x.beginPath(); x.moveTo(-10, 2); x.bezierCurveTo(-15, -13 - f, -6, -23, 0, -20 - f * 2); x.bezierCurveTo(7, -25, 14, -11 + f, 10, 2); x.lineTo(5, -2); x.lineTo(1, 3); x.lineTo(-4, -2); x.fill(); blob(x, -3.5, -11, 2, '#ff4a6b'); blob(x, 3.5, -11, 2, '#ff4a6b'); if (k > 1) { x.fillStyle = '#d8b04a'; x.beginPath(); x.moveTo(-6, -18); x.lineTo(-7, -27); x.lineTo(-2, -22); x.lineTo(0, -29); x.lineTo(2, -22); x.lineTo(7, -27); x.lineTo(6, -18); x.fill(); } }
}
function person(x, s, big) {
  const c = nat(s.k)?.col || '#888', r = race(s), sea = biomeAt(s.x, s.y) < 2, k = s.job === 'child' ? .65 : s.r === 'dwarf' ? .78 : s.r === 'orc' || s.r === 'dragon' ? 1.15 : 1; x.save(); x.scale(k, k);
  if (sea) { x.fillStyle = '#6b4128'; x.beginPath(); x.moveTo(-6, -1); x.quadraticCurveTo(0, 4, 6, -1); x.fill(); x.fillStyle = '#f4ecd8'; x.beginPath(); x.moveTo(0, -11); x.quadraticCurveTo(6, -7, 0, -2); x.fill(); x.fillStyle = c; x.fillRect(-.4, -12, .9, 11); x.restore(); return; }
  blob(x, 0, 0, 2.6, '#0004', .9); x.fillStyle = c; x.beginPath(); x.moveTo(-2.3, 0); x.lineTo(-1, -4.6); x.lineTo(1, -4.6); x.lineTo(2.3, 0); x.fill(); x.fillStyle = '#0003'; x.beginPath(); x.moveTo(.3, -4.6); x.lineTo(1, -4.6); x.lineTo(2.3, 0); x.lineTo(.5, 0); x.fill(); blob(x, 0, -5.8, 1.5, r.skin);
  x.fillStyle = r.skin; if (s.r === 'elf') { x.fillRect(-2.5, -6.2, 5, .6); } if (s.r === 'beast') { tri(x, -1.1, -6.8, .7, 1.5, '#8d5626'); tri(x, 1.1, -6.8, .7, 1.5, '#8d5626'); } if (s.r === 'dragon') { tri(x, -1, -6.8, .4, 2, '#3a1820'); tri(x, 1, -6.8, .4, 2, '#3a1820'); }
  x.fillStyle = s.r === 'dwarf' ? '#b5542b' : s.r === 'orc' ? '#26301a' : ['#2c1f1a', '#6b4226', '#d9b45b', '#8c8c94', '#a3402a'][s.id % 5]; x.beginPath(); x.arc(0, -6.1, 1.55, Math.PI, 0); x.fill(); if (s.r === 'dwarf') { x.beginPath(); x.moveTo(-1.3, -5.6); x.lineTo(1.3, -5.6); x.lineTo(0, -2.6); x.fill(); }
  if (s.job === 'ruler') { x.fillStyle = '#ffd34d'; x.beginPath(); x.moveTo(-1.6, -7); x.lineTo(-1.8, -9.2); x.lineTo(-.7, -8.1); x.lineTo(0, -9.6); x.lineTo(.7, -8.1); x.lineTo(1.8, -9.2); x.lineTo(1.6, -7); x.fill(); } else if (s.job === 'warrior' || s.job === 'adventurer') { x.fillStyle = '#e8eef2'; x.fillRect(2.3, -6.5, .6, 5); } else if (s.job === 'mage') { tri(x, 0, -6.8, 2, 3, ELEM[s.el].c); } else if (s.job === 'outlaw') { x.fillStyle = '#1b1416'; x.fillRect(-1.6, -6.2, 3.2, .8); }
  x.restore();
}

// ---------- Кадр ----------
const VP = new Map(); let sel = null, follow = 0, hover = null, tool = null;
const toW = (px, py) => ({ x: (px - VW / 2) / cam.z + cam.x, y: (py - VH / 2) / cam.z + cam.y });
function resize() { const r = cv.getBoundingClientRect(); DPR = Math.min(2, devicePixelRatio || 1); VW = r.width; VH = r.height; cv.width = VW * DPR; cv.height = VH * DPR; }
const fitZ = () => Math.min(VW / 1130, VH / 1090);
function clampCam() { cam.z = clamp(cam.z, fitZ() * .75, 9); cam.x = clamp(cam.x, 60, W - 60); cam.y = clamp(cam.y, 40, H - 40); }
function label(t, x, y, px, c, w = 3) { cx.font = `${px}px "Yeseva One", Georgia, serif`; cx.lineWidth = w; cx.strokeStyle = '#04222bd0'; cx.lineJoin = 'round'; cx.strokeText(t, x, y); cx.fillStyle = c; cx.fillText(t, x, y); }
const lvl = t => t.id === nat(t.k).cap ? 2 : t.folk > 6000 ? 1 : 0;
function visPos(s) { let p = VP.get(s.id), hx = s.x, hy = s.y; const t = town(s.home); if (t && !s.lead && dist(s, t) < 14) { const a = s.id * 2.4, r = 17 + s.id * 7 % 17 + lvl(t) * 5; hx = t.x + Math.cos(a) * r; hy = t.y + 5 + Math.sin(a) * r * .55; if (!isLand(hx, hy)) { hx = t.x + Math.cos(a) * 9; hy = t.y + 8; } } if (!p) VP.set(s.id, p = { x: hx, y: hy }); const k = R.lerp; p.x += (hx - p.x) * k; p.y += (hy - p.y) * k; return p; }
function draw(now) {
  const z = cam.z, x = cx; if (terrV !== R.ownerV) bakeTerr(); R.lerp = Math.min(1, .08 + speed * .02);
  if (follow) { const s = soul(follow); if (s) { const p = VP.get(s.id) || s; cam.x += (p.x - cam.x) * .12; cam.y += (p.y - cam.y) * .12; } else follow = 0; }
  x.setTransform(DPR, 0, 0, DPR, 0, 0); x.fillStyle = '#094259'; x.fillRect(0, 0, VW, VH);
  x.setTransform(DPR * z, 0, 0, DPR * z, DPR * (VW / 2 - cam.x * z), DPR * (VH / 2 - cam.y * z)); x.imageSmoothingQuality = 'high';
  x.drawImage(base, 0, 0, W, H); if (ui.terr) { x.globalAlpha = .9; x.drawImage(terr, 0, 0, W, H); x.globalAlpha = 1; }
  const A = toW(-60, -60), B = toW(VW + 60, VH + 90), vis = o => o.x > A.x && o.x < B.x && o.y > A.y && o.y < B.y;
  const wm = moy(), wk = G.winter ? .5 : wm < 2 || wm > 10 ? .3 : 0; R.snow = (R.snow || 0) + (wk - (R.snow || 0)) * .03; if (R.snow > .01) { const g = x.createLinearGradient(0, 0, 0, G.winter ? 1000 : 620); g.addColorStop(0, `rgba(240,248,255,${R.snow})`); g.addColorStop(1, 'rgba(240,248,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  x.textAlign = 'center';
  if (z < 1.5) for (const a of ARMS) { const p = polar(a.a, a.e === 'air' || a.e === 'earth' ? 505 : 560); x.globalAlpha = .95; label(a.n, clamp(p.x, 130, W - 130), clamp(p.y, 26, H - 26) + (a.e === 'light' ? 90 : 0), 15 / Math.max(.75, z), ELEM[a.e].c, 3); x.globalAlpha = 1; }
  for (const d of G.dung) if (vis(d)) { x.fillStyle = '#2a2230'; x.beginPath(); x.moveTo(d.x - 6, d.y); x.lineTo(d.x - 5, d.y - 9); x.lineTo(d.x - 2, d.y - 7); x.lineTo(d.x + 1, d.y - 12); x.lineTo(d.x + 5, d.y - 8); x.lineTo(d.x + 6, d.y); x.fill(); x.fillStyle = '#c77dff'; x.fillRect(d.x - 1.4, d.y - 5, 2.8, 5); if (z > 1.6) label(d.n, d.x, d.y + 7 + 4 / z, 10 / z + 1, '#e2c6ff', 2.5 / z); }
  for (const r of G.relics) if (!r.o && !r.d && r.x) { const k = calm ? 1 : .7 + Math.sin(now / 400) * .3; blob(x, r.x, r.y, 5 * k, '#ffe9a355'); blob(x, r.x, r.y, 1.8, '#fff3c4'); }
  const list = []; for (const t of G.towns) if (vis(t)) list.push([t.y + 4, 0, t]); list.push([CY + 20, 1]); if (z > 1.35) for (const s of G.souls) if (!s.dead && (vis(s) || s.id === follow)) { const p = visPos(s); list.push([p.y, 2, s, p]); } for (const m of G.mons) if (vis(m)) list.push([m.y, 3, m]); for (const a of G.armies) if (vis(a)) list.push([a.y, 4, a]); list.sort((a, b) => a[0] - b[0]);
  if (z <= 1.35) for (const s of G.souls) { if (s.dead) continue; const p = visPos(s), big = s.fame > 45 || s.job === 'ruler'; if (dist(s, town(s.home) || s) < 14 && !big) continue; x.fillStyle = '#05202a'; const q = (big ? 2.6 : 1.7) / Math.max(z, .6); x.fillRect(p.x - q, p.y - q, q * 2, q * 2); x.fillStyle = big ? ELEM[s.el].c : nat(s.k).col; const r = q * .68; x.fillRect(p.x - r, p.y - r, r * 2, r * 2); }
  for (const [, k, o, p] of list) {
    if (k === 1) { const w = 142, hh = w * 620 / 560; x.drawImage(tree, CX - w / 2, CY + 22 - hh, w, hh); continue; }
    if (k === 0) { const n = nat(o.k), l = lvl(o), w = 46 + l * 8; x.drawImage(spr(CULT[o.c].style, n.col, l), o.x - w / 2, o.y - w * .74, w, w * .9); if (o.sor > 45) { x.globalAlpha = (o.sor - 40) / 90; blob(x, o.x, o.y - 8, 18, '#3c1466', 10); x.globalAlpha = 1; } if (o.sg > 0 && warsOf(n).length) blob(x, o.x + 8, o.y - 14, 4, '#ff7a3c'); if (sel?.t === 'town' && sel.id === o.id) ring(o.x, o.y, 22); continue; }
    if (k === 2) { x.save(); x.translate(p.x, p.y); if (o.fame > 60 || o.st === 5) { x.globalAlpha = .35; blob(x, 0, -3, 6, ELEM[o.el].c); x.globalAlpha = 1; } person(x, o); x.restore(); if (sel?.t === 'soul' && sel.id === o.id) ring(p.x, p.y, 5); if (z > 3.4 || o.id === follow || (z > 2 && (o.fame > 50 || o.job === 'ruler'))) label(titleOf(o) + o.n, p.x, p.y + 11 / z + 1, 10.5 / z, '#fff', 2.6 / z); continue; }
    if (k === 3) { x.save(); x.translate(o.x, o.y); const s = o.type === 'dragon' ? 1.15 : 1; x.scale(s, s); monSpr(x, o, now); x.restore(); if (z > 1.1) label(o.n, o.x, o.y + 8 + 9 / z, 11 / z, '#ffc2b0', 2.6 / z); continue; }
    const c = nat(o.k).col; x.save(); x.translate(o.x, o.y); blob(x, 0, 1, 12, '#0004', 4); for (let i = 0; i < 9; i++) { const a = (i % 5 - 2) * 4.2 + (i > 4 ? 2 : 0), b = i > 4 ? 2.5 : -2; x.fillStyle = '#dfe5e8'; x.fillRect(a + 1.2, b - 9, .7, 8); x.fillStyle = i % 2 ? mix(c, .2) : c; x.fillRect(a - 1, b - 5, 2.6, 5); blob(x, a, b - 6, 1.3, '#e9c7a0'); } x.fillStyle = '#2b2026'; x.fillRect(-.6, -24, 1.3, 20); x.fillStyle = c; x.fillRect(.6, -24, 13, 8); x.fillStyle = '#fff8'; x.fillRect(.6, -21, 13, 1.6); x.restore(); label(Math.round(o.sz).toLocaleString('en'), o.x, o.y + 6 + 8 / z, 11 / z + 1, '#fff', 3 / z);
  }
  for (const t of G.towns) { if (!vis(t)) continue; const n = nat(t.k), cap = t.id === n.cap; if (cap && z < 1.7) label(n.short, t.x, t.y + 9 + 7 / z, (n.orig ? 15 : 13) / Math.max(z, .5), '#fff8e8', 3.6 / z); else if (z > 1.25) label(t.n, t.x, t.y + 10 + 6 / z, (cap ? 14 : 11.5) / z, cap ? '#ffe9a3' : '#fff', 3 / z); }
  effects(x, now); clouds(x, now);
  if (tool && hover) { const r = GOD[tool]?.r || 30; x.strokeStyle = '#ff6b4a'; x.lineWidth = 2 / z; x.setLineDash([6 / z, 4 / z]); x.beginPath(); x.arc(hover.x, hover.y, r, 0, 7); x.stroke(); x.setLineDash([]); }
}
function ring(x, y, r) { cx.strokeStyle = '#ff6b4a'; cx.lineWidth = 2 / cam.z; cx.beginPath(); cx.ellipse(x, y, r, r * .5, 0, 0, 7); cx.stroke(); }
const CL = [...Array(7)].map((_, i) => ({ x: i * 231 % W, y: (i * 377 + 90) % H, s: 50 + i * 13 % 40 }));
function clouds(x, now) { if (calm || cam.z > 2.2) return; x.globalAlpha = .13; for (const c of CL) { const px = (c.x + now * .003) % (W + 200) - 100; blob(x, px, c.y, c.s, '#fff', c.s * .28); blob(x, px + c.s * .4, c.y - 8, c.s * .6, '#fff', c.s * .25); blob(x, px - c.s * .4, c.y + 5, c.s * .55, '#fff', c.s * .2); } x.globalAlpha = 1; }
function effects(x, now) {
  if (R.fx.length > 70) R.fx.splice(0, R.fx.length - 70); R.fx = R.fx.filter(f => now - f.t < 1600);
  for (const f of R.fx) { const k = clamp((now - f.t) / (f.type === 'clash' || f.type === 'bolt' ? 600 : 1600)); if (k >= 1) continue; x.globalAlpha = 1 - k;
    if (f.type === 'glow') { const g = x.createLinearGradient(0, f.y - 160, 0, f.y); g.addColorStop(0, '#fff0'); g.addColorStop(1, f.c); x.fillStyle = g; x.fillRect(f.x - 14 * (1 - k * .5), f.y - 160, 28 * (1 - k * .5), 160); x.strokeStyle = f.c; x.lineWidth = 2; x.beginPath(); x.ellipse(f.x, f.y, 50 * k, 24 * k, 0, 0, 7); x.stroke(); }
    else if (f.type === 'clash') { x.strokeStyle = f.c; x.lineWidth = 1.6; x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3; x.moveTo(f.x + Math.cos(a) * 3, f.y - 4 + Math.sin(a) * 3); x.lineTo(f.x + Math.cos(a) * (5 + k * 9), f.y - 4 + Math.sin(a) * (5 + k * 9)); } x.stroke(); }
    else if (f.type === 'fire') { for (let i = 0; i < 5; i++) tri(x, f.x - 12 + i * 6, f.y, 3, 6 + ((i * 7) % 5) + k * 12, f.c); }
    else if (f.type === 'bolt') { x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(f.x + 22, f.y - 190); x.lineTo(f.x - 8, f.y - 110); x.lineTo(f.x + 10, f.y - 95); x.lineTo(f.x, f.y); x.stroke(); blob(x, f.x, f.y, 14 * (1 - k), '#dff4ff'); }
    else if (f.type === 'rain') { x.strokeStyle = '#a8e2ff'; x.lineWidth = .9; x.beginPath(); for (let i = 0; i < 50; i++) { const a = (i * 37 % 100 - 50), b = ((i * 61 + k * 400) % 100) - 90; x.moveTo(f.x + a, f.y + b); x.lineTo(f.x + a - 2, f.y + b + 8); } x.stroke(); blob(x, f.x, f.y - 95, 50, '#dfeaf0', 14); }
    else if (f.type === 'meteor') { if (k < .35) { const q = k / .35; blob(x, f.x + 200 * (1 - q), f.y - 300 * (1 - q), 9, '#ffb35c'); x.strokeStyle = '#ff7a3c'; x.lineWidth = 7; x.beginPath(); x.moveTo(f.x + 200 * (1 - q), f.y - 300 * (1 - q)); x.lineTo(f.x + 200 * (1 - q) + 40, f.y - 300 * (1 - q) - 60); x.stroke(); } else { blob(x, f.x, f.y, 70 * k, '#ff8a3caa', 46 * k); blob(x, f.x, f.y, 40 * k, '#fff3c4aa', 26 * k); } }
    else if (f.type === 'dark') { blob(x, f.x, f.y, 46 * k, '#4a1d78', 24 * k); }
    x.globalAlpha = 1; }
}
