// Газар зүй: таван хошуут тив, уур амьсгал, гол мөрөн
let G = null;                       // хадгалагдах төлөв
const R = { byId: new Map(), byHome: new Map() }; // дахин тооцоологддог кэш
const rad = d => d * Math.PI / 180, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function rnd() { let t = G.rs = (G.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)], chance = p => rnd() < p;
const polar = (a, r) => ({ x: CX + Math.cos(rad(a)) * r, y: CY + Math.sin(rad(a)) * r });

let PERM = new Float32Array(65536);
function seedNoise(seed) { let s = seed | 0; for (let i = 0; i < 65536; i++) { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; s ^= s >>> 12; PERM[i] = (s >>> 0) / 4294967296; } }
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const h = (a, b) => PERM[(a * 251 + b * 9973 + ((a * b) << 1)) & 65535], a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function fbm(x, y, o) { let v = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { v += noise(x + i * 37.7, y + i * 17.3) * a; t += a; x *= 2.03; y *= 2.03; a *= .5; } return v / t; }

const ISL = ISLES.map(([a, r, s]) => ({ ...polar(a, r), s }));
// нэг цэгийн газар зүйг out руу бичнэ: e өндөр, t дулаан, m чийг, b биом, rv гол
const out = { e: 0, t: 0, m: 0, b: 0, rv: 0 };
function terrain(x, y) {
  const wx = (fbm(x / 95, y / 95, 3) - .5) * 90, wy = (fbm(x / 95 + 50, y / 95 + 50, 3) - .5) * 90;
  const px = x + wx - CX, py = y + wy - CY, r0 = Math.hypot(x - CX, y - CY), r = Math.hypot(px, py), a = Math.atan2(py, px) * 180 / Math.PI;
  let q = ((a + 90) / 72 % 1 + 1) % 1; const k = Math.abs(q - .5) * 2;
  const edge = 268 + 262 * Math.pow(k, 1.9);
  let land = (edge - r) / 95; const main = land;
  for (const i of ISL) { const d = Math.hypot(x + wx * .5 - i.x, y + wy * .5 - i.y); if (d < i.s * 2.2) { const l = (i.s - d) / 42; if (l > land) land = l; } }
  const f = fbm(x / 38, y / 38, 4) - .5;
  let e = clamp(land, -1.4, .42) + f * .5;
  // уулс: төв цагираг + хойд/баруун нуруу + галт уул
  const ridge = 1 - Math.abs(fbm(x / 60 + 9, y / 60 + 9, 4) - .5) * 5;
  let mt = Math.exp(-(((r - 168) / 34) ** 2)) * .85 + Math.exp(-(((r - 330) / 50) ** 2)) * k * .45;
  const vx = x - VOL.x, vy = y - VOL.y, vd = Math.hypot(vx, vy);
  if (e > .05) { const mm = ridge * mt; if (mm > 0) e += mm * .95; if (vd < 75) e += (1 - vd / 75) * .55; }
  // таван их мөрөн: Ертөнцийн модноос хөндийгөөр далай руу
  let rv = 0;
  if (e > 0 && r0 > 30 && land === main) {
    const a0 = Math.atan2(y - CY, x - CX) * 180 / Math.PI, mean = Math.sin(r0 / 31) * 6 + Math.sin(r0 / 13 + 2) * 2.4;
    let da = ((a0 - mean + 54) % 72 + 72) % 72; da = Math.min(da, 72 - da);
    const dr = rad(da) * r0, w = 1.5 + r0 / 110;
    if (dr < w) rv = 1; else if (dr < 22) { e -= (1 - dr / 22) * .35 * Math.min(1, e); if (e < .02) e = .02; }
  }
  if (r0 < 44 && r0 > 31) { const w = 37 + Math.sin(a / 20) * 2; if (Math.abs(r0 - w) < 4) rv = 1; }
  for (const d of G.edits) { const q = Math.hypot(x - d.x, y - d.y) / d.r; if (q < 1) { const s = 1 - q * q; e += d.v * s; if (d.v > 0 && e > .05) rv = 0; } }
  // уур амьсгал
  const arm = ((Math.round((a + 90) / 72) % 5) + 5) % 5;
  const t = clamp((y - 60) / (H - 160) + (fbm(x / 110 + 30, y / 110, 2) - .5) * .28 - Math.max(0, e - .35) * .35);
  let m = fbm(x / 80 + 70, y / 80 + 20, 3) + [0, .12, .24, -.34, .06][arm] * clamp((r - 120) / 110);
  let b;
  const mg = Math.hypot(x - R.steppe.x, y - R.steppe.y);
  if (e < 0) b = e < -.28 ? 0 : 1; else if (vd < 34 && e > .2) b = 13; else if (e > .86) b = 12; else if (e < .05 && t > .22) b = 2;
  else if (r0 < 108) b = 14; else if (t < .17) b = 3; else if (t < .25) b = 4;
  else if (Math.hypot(x - R.sakura.x, y - R.sakura.y) < 105) b = m > .42 ? 15 : 7;
  else if (mg < 120 && m < .7) b = 6; else if (t < .38) b = m > .44 ? 5 : 6;
  else if (t < .66) b = m > .58 ? 8 : m > .36 ? 7 : m > .2 ? 6 : 11; else b = m > .56 ? 9 : m > .44 ? 7 : m > .3 ? 11 : 10;
  out.e = e; out.t = t; out.m = m; out.b = b; out.rv = rv; out.arm = arm; out.r = r0; return out;
}
const VOL = polar(127, 490); R.steppe = polar(-46, 220); R.sakura = polar(-38, 525);

const CS = 8, GW = W / CS, GH = H / CS;
function buildCells() {
  R.biome = new Uint8Array(GW * GH); R.elev = new Float32Array(GW * GH); R.temp = new Float32Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const o = terrain(i * CS + 4, j * CS + 4), n = j * GW + i; R.biome[n] = o.b; R.elev[n] = o.e; R.temp[n] = o.t; }
}
const cellAt = (x, y) => clamp(Math.floor(y / CS), 0, GH - 1) * GW + clamp(Math.floor(x / CS), 0, GW - 1);
const biomeAt = (x, y) => R.biome[cellAt(x, y)], isLand = (x, y) => x > 0 && y > 0 && x < W && y < H && biomeAt(x, y) > 1;
function fertAt(x, y) { let s = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) s += BIOME[biomeAt(x + i * CS, y + j * CS)][1]; return s / 25; }
const coastal = (x, y) => { for (let a = 0; a < 8; a++) if (biomeAt(x + Math.cos(a * .785) * 22, y + Math.sin(a * .785) * 22) < 2) return true; return false; };

function rebuildOwner() {
  const o = R.owner = new Int16Array(GW * GH).fill(-1), best = new Float32Array(GW * GH).fill(1);
  for (const s of G.towns) {
    const r = townR(s), c = Math.ceil(r / CS), ci = Math.floor(s.x / CS), cj = Math.floor(s.y / CS);
    for (let j = Math.max(0, cj - c); j <= Math.min(GH - 1, cj + c); j++) for (let i = Math.max(0, ci - c); i <= Math.min(GW - 1, ci + c); i++) {
      const n = j * GW + i; if (R.biome[n] < 2) continue; const d = Math.hypot(i * CS + 4 - s.x, j * CS + 4 - s.y) / r; if (d < best[n]) { best[n] = d; o[n] = s.k; }
    }
  }
  R.ownerV = (R.ownerV || 0) + 1; G.dirty = 0;
}
const townR = s => 42 + Math.sqrt(s.folk) * .16 + (s.cap ? 14 : 0);
