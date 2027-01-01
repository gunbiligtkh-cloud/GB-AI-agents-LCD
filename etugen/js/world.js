// Газар зүй: тив, арлууд, далай, уур амьсгал, гол мөрөн
let G = null;                       // хадгалагдах төлөв
const R = { byId: new Map(), byHome: new Map() }; // дахин тооцоологддог кэш
const rad = d => d * Math.PI / 180, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function rnd() { let t = G.rs = (G.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)], chance = p => rnd() < p;

let PERM = new Float32Array(65536);
function seedNoise(seed) { let s = seed | 0; for (let i = 0; i < 65536; i++) { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; s ^= s >>> 12; PERM[i] = (s >>> 0) / 4294967296; } }
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const h = (a, b) => PERM[(a * 251 + b * 9973 + ((a * b) << 1)) & 65535], a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function fbm(x, y, o) { let v = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { v += noise(x + i * 37.7, y + i * 17.3) * a; t += a; x *= 2.03; y *= 2.03; a *= .5; } return v / t; }

const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const seg = (x, y, r) => { const dx = r[2] - r[0], dy = r[3] - r[1], t = clamp(((x - r[0]) * dx + (y - r[1]) * dy) / (dx * dx + dy * dy)); return Math.hypot(x - r[0] - dx * t, y - r[1] - dy * t); };
const VOL = { x: 846, y: 932 }; R.steppe = { x: 1120, y: 285 }; R.sakura = { x: 1560, y: 365 };
let ISL = [], RIV = null; const RW = W / 2, RH = H / 2;
// Жижиг арлууд ба голын голдрилыг үрээс (seed) нэг удаа гаргана
function prepare() {
  ISL = []; const h = i => PERM[(i * 7919 + 13) & 65535];
  for (let i = 0; i < 900 && ISL.length < 46; i++) { const x = 45 + h(i * 3) * (W - 90), y = 50 + h(i * 3 + 1) * (H - 100), s = 9 + h(i * 3 + 2) ** 2 * 26; if (LANDS.some(l => l.bl.some(b => Math.hypot((x - b[0]) / (b[2] + s + 22), (y - b[1]) / (b[3] + s + 22)) < 1)) || ISL.some(q => Math.hypot(q.x - x, q.y - y) < q.s + s + 24) || Math.hypot(x - ABYSS.x, y - ABYSS.y) < 90 || Math.hypot(x - ATOLL.x, y - ATOLL.y) < 95) continue; ISL.push({ x, y, s }); }
  RIV = new Float32Array(RW * RH).fill(99);
  for (const r of RIVERS) { const L = Math.hypot(r[2] - r[0], r[3] - r[1]), nx = -(r[3] - r[1]) / L, ny = (r[2] - r[0]) / L; for (let i = 0; i <= L; i += 1) { const t = i / L, o = (fbm(i / 42 + r[0], r[1], 3) - .5) * 75 * Math.sin(Math.min(1, t * 3) * 1.57) + Math.sin(i / 17) * 4, x = r[0] + (r[2] - r[0]) * t + nx * o, y = r[1] + (r[3] - r[1]) * t + ny * o, w = 1.1 + t * 2.4; for (let j = -7; j <= 7; j++) for (let k = -7; k <= 7; k++) { const X = (x / 2 | 0) + k, Y = (y / 2 | 0) + j; if (X < 0 || Y < 0 || X >= RW || Y >= RH) continue; const d = Math.hypot(X * 2 + 1 - x, Y * 2 + 1 - y) / w; if (d < RIV[Y * RW + X]) RIV[Y * RW + X] = d; } } }
}
// нэг цэгийн газар зүй: e өндөр (0 = анхны далайн түвшин), t дулаан, m чийг, b биом, lb далайгүй үеийн биом, rv гол
const out = { e: 0, t: 0, m: 0, b: 0, lb: 0, rv: 0, arm: 0 };
function terrain(x, y) {
  const wx = (fbm(x / 80, y / 80, 3) - .5) * 105, wy = (fbm(x / 80 + 50, y / 80 + 50, 3) - .5) * 105, px = x + wx, py = y + wy;
  let land = -1.5, arm = 0, near = -9;
  for (let i = 0; i < LANDS.length; i++) for (const b of LANDS[i].bl) { const q = 1 - Math.hypot((px - b[0]) / b[2], (py - b[1]) / b[3]), l = q * Math.min(b[2], b[3]) / 62; if (q > near) { near = q; arm = i; } if (l > land) land = l; }
  let isle = 0; for (const i of ISL) { const d = Math.hypot(x + wx * .35 - i.x, y + wy * .35 - i.y); if (d < i.s * 3 + 30) { const l = (i.s - d) / 30; if (l > land) { land = l; isle = 1; } } }
  const at = Math.abs(Math.hypot(x - ATOLL.x, y - ATOLL.y) - ATOLL.r); if (at < 34) { const l = (8 - at) / 32 + (noise(x / 13, y / 13) - .5) * .22; if (l > land) land = l; }
  if (land < 0) land *= .55; const bd = Math.min(x, y, W - x, H - y); if (bd < 34) land -= (1 - bd / 34) * 1.2;
  let e = clamp(land, -1.45, .4) + (fbm(x / 34, y / 34, 4) - .5) * .46;
  const ridge = 1 - Math.abs(fbm(x / 52 + 9, y / 52 + 9, 4) - .5) * 4.6; let mt = 0;
  for (const r of RANGES) { const d = seg(px, py, r); if (d < r[4] * 2.6) mt = Math.max(mt, Math.exp(-((d / r[4]) ** 2)) * r[5]); }
  if (e > .02) { const mm = (ridge * .62 + .38) * mt; if (mm > 0) e += mm * 1.05 * Math.min(1, e * 5); }
  const vd = Math.hypot(x - VOL.x, y - VOL.y); if (vd < 62) { e = Math.max(e, .1) + ((1 - vd / 62) ** 1.5) * 1.5; if (vd < 10) e -= (1 - vd / 10) * .7; }
  const tr = Math.hypot(x - CX, y - CY); if (tr < 60) e += (.3 - e) * (1 - tr / 60);
  const ab = Math.hypot(x - ABYSS.x, y - ABYSS.y); if (ab < 70) e = Math.min(e, -1 - (1 - ab / 70) * .6);
  let rv = 0, lava = 0, pb = 0; const rd = RIV[clamp(y / 2 | 0, 0, RH - 1) * RW + clamp(x / 2 | 0, 0, RW - 1)];
  for (const d of editsAt(x, y)) { if (d.fl != null) { e = flatTo(d, x, y, e); continue; } if (x - d.x > d.r || d.x - x > d.r || y - d.y > d.r || d.y - y > d.r) continue; const q = Math.hypot(x - d.x, y - d.y) / d.r; if (q < 1) { if (d.b && q < .8 + (noise(x / 7, y / 7) - .5) * .4) pb = d.b; e += d.v * (1 - q * q); if (d.lava && q < .42) lava = 1; if (d.lava && q < .16) e -= (1 - q / .16) * .6; } }
  const es = e - G.sea; if (rd < 3.4 && es > 0) { if (rd < 1) rv = 1; e -= (1 - rd / 3.4) * Math.min(.2, es * .7); }
  // уур амьсгал
  const L = LANDS[arm], li = isle ? 0 : clamp(near * 2.5 + .6), t = clamp((y - 50) / (H - 170) + L.dt * li + (fbm(x / 110 + 30, y / 110, 2) - .5) * .24 - Math.max(0, e - .4) * .3), m = fbm(x / 80 + 70, y / 80 + 20, 3) + L.dm * li + (isle ? .1 : 0);
  let b; const ez = es > 0 ? es : .2;
  if ((lava || vd < 26) && e > .2) b = 13; else if (e > .84) b = 12; else if (ez < .055 && t > .2) b = 2; else if (tr < 122 && arm === 5) b = 14; else if (t < .17) b = 3; else if (t < .25) b = 4;
  else if (Math.hypot(x - R.sakura.x, y - R.sakura.y) < 150 && arm === 8) b = m > .42 ? 15 : 7; else if (Math.hypot(x - R.steppe.x, y - R.steppe.y) < 125 && m < .74) b = 6; else if (t < .38) b = m > .46 ? 5 : m > .36 ? 7 : 6;
  else if (t < .68) b = m > .58 ? 8 : m > .35 ? 7 : m > .2 ? 6 : 11; else b = m > .55 ? 9 : m > .43 ? 7 : m > .28 ? 11 : 10;
  if (pb && b !== 13 && b !== 12) b = pb; out.e = e; out.t = t; out.m = m; out.lb = b; out.b = es < 0 ? (es < -.28 ? 0 : 1) : b; out.rv = rv; out.arm = arm; return out;
}

const CS = 8, GW = W / CS, GH = H / CS;
function buildCells() {
  if (R.pseed !== G.seed) { prepare(); R.pseed = G.seed; }
  R.biome = new Uint8Array(GW * GH); R.elev = new Float32Array(GW * GH); R.temp = new Float32Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const o = terrain(i * CS + 4, j * CS + 4), n = j * GW + i; R.biome[n] = o.b; R.elev[n] = o.e - G.sea; R.temp[n] = o.t; }
}
const cellAt = (x, y) => clamp(Math.floor(y / CS), 0, GH - 1) * GW + clamp(Math.floor(x / CS), 0, GW - 1);
const biomeAt = (x, y) => R.biome[cellAt(x, y)], isLand = (x, y) => x > 0 && y > 0 && x < W && y < H && biomeAt(x, y) > 1;
function fertAt(x, y) { let s = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) s += BIOME[biomeAt(x + i * CS, y + j * CS)][1]; return s / 25; }
const coastal = (x, y) => { for (let a = 0; a < 8; a++) if (biomeAt(x + Math.cos(a * .785) * 22, y + Math.sin(a * .785) * 22) < 2) return true; return false; };

function rebuildOwner() {
  const o = R.owner = new Int16Array(GW * GH).fill(-1), ot = R.ownerT = new Int32Array(GW * GH).fill(0), best = new Float32Array(GW * GH).fill(1);
  for (const s of G.towns) {
    const r = townR(s), c = Math.ceil(r / CS), ci = Math.floor(s.x / CS), cj = Math.floor(s.y / CS);
    for (let j = Math.max(0, cj - c); j <= Math.min(GH - 1, cj + c); j++) for (let i = Math.max(0, ci - c); i <= Math.min(GW - 1, ci + c); i++) {
      const n = j * GW + i; if (R.biome[n] < 2) continue; const d = Math.hypot(i * CS + 4 - s.x, j * CS + 4 - s.y) / r; if (d < best[n]) { best[n] = d; o[n] = s.k; ot[n] = s.id; }
    }
  }
  R.ownerV = (R.ownerV || 0) + 1; G.dirty = 0;
}
const townR = s => 42 + Math.sqrt(s.folk) * .16 + (s.cap ? 14 : 0);
