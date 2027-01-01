// 3D зураглал (three.js): газар, далай, хот, сүнс, мангас. Нэр, эффектийг дээд талын 2D давхаргад зурна.
const gl = document.getElementById('gl'), cv = document.getElementById('map'), cx = cv.getContext('2d');
const cam = { x: CX, y: CY + 10, z: .7, yaw: 0, tilt: 0 }; let DPR = 1, VW = 800, VH = 600;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = Math.min(innerWidth, innerHeight) < 560;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (h, k, t = 0) => '#' + hex(h).map(v => Math.round(v + (t - v) * k).toString(16).padStart(2, '0')).join('');
const T3 = THREE; T3.ColorManagement.enabled = false;
const ren = new T3.WebGLRenderer({ canvas: gl, antialias: true, powerPreference: 'high-performance' }); ren.outputColorSpace = T3.LinearSRGBColorSpace;
const scene = new T3.Scene(), FOV = 36, camera = new T3.PerspectiveCamera(FOV, 1, 4, 9000), HAZE = '#1a4f8c'; scene.background = new T3.Color(HAZE); scene.fog = new T3.Fog(HAZE, 1800, 5200);
const LIGHT = new T3.Vector3(-.55, .72, -.42).normalize(); { const d = new T3.DirectionalLight('#fff4dc', 2.1); d.position.copy(LIGHT); scene.add(d, new T3.HemisphereLight('#cfe6ff', '#6b6a58', 1.65)); }

// ---------- Газрын өндөр ----------
const BW = W / 2, BH = H / 2, EB = new Float32Array(BW * BH), HB = new Float32Array(BW * BH), BB = new Uint8Array(BW * BH), RB = new Uint8Array(BW * BH), TB = new Float32Array(BW * BH), SB = new Float32Array(BW * BH).fill(1);
const lift = e => e < 0 ? e * 26 : 25 * Math.pow(e, 1.2), seaY = () => lift(G.sea) + .15;
function relief(e, x, y) { if (e < 0) return lift(e); const cl = smooth(.5, .62, noise(x / 42 + 5, y / 42)) * 8 * smooth(.02, .09, e); return lift(e) + cl + (e > .45 ? (e - .45) ** 1.35 * 42 : 0); }
function heightAt(x, y) { const fx = clamp(x / 2 - .5, 0, BW - 1.01), fy = clamp(y / 2 - .5, 0, BH - 1.01), i = fx | 0, j = fy | 0, a = fx - i, b = fy - j, n = j * BW + i; return (HB[n] * (1 - a) + HB[n + 1] * a) * (1 - b) + (HB[n + BW] * (1 - a) + HB[n + BW + 1] * a) * b; }
const ground = (x, y) => Math.max(heightAt(x, y), seaY());

// Тивийн будаг: биом бүр 3 хавтгай өнгөтэй
const PAL = [['#b9a77a', '#a58f66', '#c9b98a'], ['#cdb987', '#b7a071', '#dccb9b'], ['#f0dca0', '#e6cd8c', '#f7e8b9'], ['#f4f8fb', '#dfeaf2', '#ffffff'], ['#a9b48d', '#919f7a', '#c7ceb4'], ['#5b8a55', '#4a7649', '#719c5f'], ['#b5c055', '#9fac48', '#c9cf6c'], ['#86ba3f', '#74a738', '#9ccb4e'], ['#5fa03c', '#4f8c36', '#77b348'], ['#3f9440', '#33813c', '#55a84a'], ['#ecc46f', '#e0b25c', '#f5d68a'], ['#ccb350', '#b9a047', '#dac566'], ['#8d8a90', '#76737c', '#a9a6aa'], ['#5a3a3a', '#452b30', '#70463f'], ['#67c25a', '#54ae51', '#86d66c'], ['#9cc45a', '#8ab551', '#efb3c6']].map(r => r.map(hex));
const TS = small ? 1.5 : 2, tc = mk(W * TS, H * TS), tg = tc.getContext('2d'), texMap = new T3.CanvasTexture(tc); texMap.flipY = false; texMap.anisotropy = 8; texMap.generateMipmaps = true; texMap.minFilter = T3.LinearMipmapLinearFilter;
const terrC = mk(W, H), tt = terrC.getContext('2d'), texTerr = new T3.CanvasTexture(terrC); texTerr.flipY = false; texTerr.anisotropy = 4;
const hmData = new Uint16Array(BW * BH), texH = new T3.DataTexture(hmData, BW, BH, T3.RedFormat, T3.HalfFloatType); texH.minFilter = texH.magFilter = T3.LinearFilter;

const NOISE = `float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
const FOGF = `float fd=smoothstep(1800.,5200.,length(vW-cameraPosition));`;
const landMat = new T3.ShaderMaterial({
  uniforms: { map: { value: texMap }, terr: { value: texTerr }, show: { value: 1 }, snow: { value: 0 }, snowY: { value: 620 }, sea: { value: 0 }, L: { value: LIGHT }, haze: { value: new T3.Color(HAZE) } },
  vertexShader: `varying vec3 vW,vN;varying vec2 vU;void main(){vU=uv;vN=normal;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D map,terr;uniform float show,snow,snowY,sea;uniform vec3 L,haze;varying vec3 vW,vN;varying vec2 vU;${NOISE}
  void main(){if(distance(vW.xz,vec2(${ABYSS.x}.,${ABYSS.y}.))<${ABYSS.r}.)discard;vec3 n=normalize(vN);vec4 tx=texture2D(map,vU);vec3 c=tx.rgb;float st=1.-n.y,w=ns(vW.xz*.16),w2=ns(vW.xz*.5+vW.y*.3);
  vec3 warm=vec3(.66,.47,.33),cool=vec3(.49,.47,.49);vec3 rk=mix(cool,warm,smoothstep(.55,.8,c.r/(c.b+.25)*.5));float band=step(.5,fract(vW.y*.16+w*.9));rk*=.93+.07*band+.14*step(.55,w2);
  c=mix(c,rk,smoothstep(.3,.4,st+(w2-.5)*.14));
  vec4 t=texture2D(terr,vU);c=mix(c,t.rgb,t.a*show);
  float sn=snow*smoothstep(snowY,0.,vW.z+w*160.);c=mix(c,vec3(.95,.97,1.),sn*smoothstep(.55,.3,st));
  float wet=smoothstep(sea+1.6,sea+.2,vW.y);c=mix(c,vec3(.95,.87,.63),wet*.8*(1.-sn));
  float d=dot(n,L);float cel=.56+.2*smoothstep(.16,.24,d)+.17*smoothstep(.5,.58,d)+.13*smoothstep(.8,.88,d);vec3 sh=mix(vec3(.66,.72,1.),vec3(1.06,1.02,.95),cel);c*=cel*sh*1.06;
  ${FOGF}gl_FragColor=vec4(mix(c,haze,fd),1.);}` });
const seaMat = new T3.ShaderMaterial({
  uniforms: { hm: { value: texH }, sea: { value: 0 }, t: { value: 0 }, hole: { value: new T3.Vector3(ABYSS.x, ABYSS.y, ABYSS.r) }, size: { value: new T3.Vector2(W, H) }, haze: { value: new T3.Color(HAZE) } },
  vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform sampler2D hm;uniform float sea,t;uniform vec3 hole,haze;uniform vec2 size;varying vec3 vW;${NOISE}
  void main(){vec2 p=vW.xz;float hd=distance(p,hole.xy);if(hd<hole.z)discard;vec2 u=p/size;float e=texture2D(hm,clamp(u,.002,.998)).r;vec2 o=max(abs(u-.5)-.5,0.);float n=ns(p*.045+t*.05),n2=ns(p*.17-t*.12);float d=sea-e+(n-.5)*.16+(n2-.5)*.05+min(length(o)*9.,1.2);float raw=sea-e;
  vec3 c=vec3(.035,.14,.43);c=mix(c,vec3(.045,.21,.55),smoothstep(.86,.83,d));c=mix(c,vec3(.05,.33,.66),smoothstep(.6,.57,d));c=mix(c,vec3(.07,.49,.74),smoothstep(.39,.36,d));c=mix(c,vec3(.13,.67,.79),smoothstep(.23,.2,d));c=mix(c,vec3(.36,.83,.83),smoothstep(.11,.08,d));
  c+=.045*step(.74,ns(p*vec2(.05,.16)+vec2(t*.25,0.)))*step(.45,n2);
  float f=.02+.014*sin(t*1.1+n*14.);c=mix(c,vec3(.97,1.,1.),smoothstep(f+.012,f,raw));float r2=.1+.02*sin(t*.8+n*9.);c=mix(c,vec3(.8,.97,.97),.5*smoothstep(.013,.004,abs(raw-r2))*step(.42,n2));
  float rim=hd-hole.z;c=mix(c,vec3(.95,.99,1.),smoothstep(4.+n2*3.,1.5,rim));c=mix(c,vec3(.6,.86,.96),.55*smoothstep(26.,4.,rim)*step(.5,fract(atan(p.y-hole.y,p.x-hole.x)*5.+n*2.+rim*.02)));
  ${FOGF}gl_FragColor=vec4(mix(c,haze,fd),1.);}` });
const MS = small ? 4 : 3, gx = Math.floor(W / MS), gz = Math.floor(H / MS), landGeo = new T3.PlaneGeometry(1, 1, gx, gz); landGeo.setAttribute('uv', new T3.BufferAttribute(new Float32Array((gx + 1) * (gz + 1) * 2), 2));
const landMesh = new T3.Mesh(landGeo, landMat); landMesh.frustumCulled = false; scene.add(landMesh); const seaMesh = new T3.Mesh(new T3.PlaneGeometry(14000, 14000).rotateX(-Math.PI / 2), seaMat); seaMesh.position.set(CX, 0, CY); scene.add(seaMesh);

function bake(rc) {
  const x0 = rc ? clamp(rc[0] / 2 | 0, 0, BW) : 0, y0 = rc ? clamp(rc[1] / 2 | 0, 0, BH) : 0, x1 = rc ? clamp(rc[2] / 2 | 0, 0, BW) : BW, y1 = rc ? clamp(rc[3] / 2 | 0, 0, BH) : BH;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const X = x * 2 + 1, Y = y * 2 + 1, o = terrain(X, Y), n = y * BW + x; EB[n] = o.e; BB[n] = o.lb; RB[n] = o.rv; TB[n] = o.t; HB[n] = relief(o.e, X, Y) - (o.rv ? .5 : 0); hmData[n] = T3.DataUtils.toHalfFloat(o.e); }
  texH.needsUpdate = true;
  // уулын сүүдэр
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const n = y * BW + x; let s = 1; if (EB[n] > -.05) for (let k = 2; k < 30; k += 3) { const a = x - k * .8 | 0, b = y - k * .6 | 0; if (a < 0 || b < 0) break; if (HB[b * BW + a] > HB[n] + k * 2.05 + .6) { s = .66; break; } } SB[n] = s; }
  const tx0 = x0 * 2 * TS, ty0 = y0 * 2 * TS, tw = (x1 - x0) * 2 * TS, th = (y1 - y0) * 2 * TS, im = tg.createImageData(tw, th), d = im.data, riv = [62, 168, 205];
  for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) {
    const X = (tx0 + i) / TS, Y = (ty0 + j) / TS, jx = (noise(X / 6, Y / 6) - .5) * 9, jy = (noise(X / 6 + 40, Y / 6) - .5) * 9, n = clamp((Y + jy) / 2 | 0, 0, BH - 1) * BW + clamp((X + jx) / 2 | 0, 0, BW - 1), m = clamp(Y / 2 | 0, 0, BH - 1) * BW + clamp(X / 2 | 0, 0, BW - 1);
    const q = noise(X / 15, Y / 15) * .6 + noise(X / 5, Y / 5) * .4, P = PAL[BB[n]], e = EB[n]; let c = q < .4 ? P[1] : q > .62 ? P[2] : P[0];
    if (BB[n] === 12 && (TB[n] < .3 || e > 1.02)) c = q < .4 ? PAL[3][1] : PAL[3][0]; if (BB[n] === 13 && noise(X / 5, Y / 5) > .6) c = noise(X / 3, Y / 3) > .5 ? [255, 196, 70] : [255, 106, 38]; if (RB[m] && e > 0) c = riv;
    const s = SB[clamp((Y + jy * .3) / 2 | 0, 0, BH - 1) * BW + clamp((X + jx * .3) / 2 | 0, 0, BW - 1)], k = (j * tw + i) * 4; d[k] = c[0] * s; d[k + 1] = c[1] * (s < 1 ? s + .03 : 1); d[k + 2] = c[2] * (s < 1 ? s + .12 : 1); d[k + 3] = 255;
  }
  tg.putImageData(im, tx0, ty0);
  const p = landGeo.attributes.position, u = landGeo.attributes.uv; for (let j = 0, n = 0; j <= gz; j++) for (let i = 0; i <= gx; i++, n++) { const X = i / gx * W, Y = j / gz * H; p.setXYZ(n, X, heightAt(X, Y), Y); u.setXY(n, X / W, Y / H); } p.needsUpdate = u.needsUpdate = true;
  const N = landGeo.attributes.normal; for (let j = 0, n = 0; j <= gz; j++) for (let i = 0; i <= gx; i++, n++) { const X = i / gx * W, Y = j / gz * H, a = heightAt(X - 2.5, Y) - heightAt(X + 2.5, Y), b = heightAt(X, Y - 2.5) - heightAt(X, Y + 2.5), l = Math.hypot(a, 5, b); N.setXYZ(n, a / l, 5 / l, b / l); } N.needsUpdate = true;
  plant(); texMap.needsUpdate = true; terrV = -1; for (const [, t] of towns3) scene.remove(t.m); towns3.clear(); setSea(G.sea);
}
function setSea(v) { const y = lift(v) + .15; seaMesh.position.y = y; seaMat.uniforms.sea.value = v; landMat.uniforms.sea.value = y; statics.position.y = y; }

// ---------- Гео угсрагч ----------
const V3 = (x, y, z) => new T3.Vector3(x, y, z);
// хэсгүүд: [төрөл, x, y, z, хэмжээ..., өнгө] → нэг геометр
function build(parts) {
  const P = [], N = [], C = [];
  for (const q of parts) { const [k, x, y, z] = q, c = new T3.Color(q.at(-1)); let g; const a = q[4], b = q[5], d = q[6];
    if (k === 'b') g = new T3.BoxGeometry(a, b, d).translate(0, b / 2, 0); else if (k === 'c') g = new T3.ConeGeometry(a, b, d || 7).translate(0, b / 2, 0); else if (k === 'p') g = new T3.ConeGeometry(a * .7071, b, 4).rotateY(Math.PI / 4).scale(1, 1, (d || a) / a).translate(0, b / 2, 0); else if (k === 'y') g = new T3.CylinderGeometry(a * .92, a, b, d || 8).translate(0, b / 2, 0); else if (k === 's') g = new T3.IcosahedronGeometry(a, d || 1).scale(1, b || 1, 1); else if (k === 'd') g = new T3.SphereGeometry(a, 10, 5, 0, 7, 0, 1.58).scale(1, b || 1, 1); else if (k === 'r') { g = new T3.CylinderGeometry(a, a, b, 3, 1).rotateX(Math.PI / 2).rotateY(Math.PI / 2).scale(1, .62, d || 1).translate(0, a * .31, 0); } else if (k === 't') g = new T3.TorusGeometry(a, b, 6, 14, d || 6.29);
    if (q.ry) g.rotateY(q.ry); if (q.rz) g.rotateZ(q.rz); if (q.rx) g.rotateX(q.rx); g.translate(x, y, z); if (g.index) g = g.toNonIndexed(); P.push(g.attributes.position.array); N.push(g.attributes.normal.array); const n = g.attributes.position.count, ca = new Float32Array(n * 3); for (let i = 0; i < n; i++) { ca[i * 3] = c.r; ca[i * 3 + 1] = c.g; ca[i * 3 + 2] = c.b; } C.push(ca); }
  const j = A => { let l = 0; for (const a of A) l += a.length; const o = new Float32Array(l); l = 0; for (const a of A) { o.set(a, l); l += a.length; } return new T3.BufferAttribute(o, 3); }, g = new T3.BufferGeometry(); g.setAttribute('position', j(P)); g.setAttribute('normal', j(N)); g.setAttribute('color', j(C)); return g;
}
const rot = (q, o) => Object.assign(q, o), FM = new T3.MeshLambertMaterial({ vertexColors: true, flatShading: true }), IM = new T3.MeshLambertMaterial({ flatShading: true });
const inst = (g, n, m = IM) => { const q = new T3.InstancedMesh(g, m, n); q.frustumCulled = false; q.count = 0; q.setColorAt(0, new T3.Color('#fff')); scene.add(q); return q; };
const M4 = new T3.Matrix4(), QT = new T3.Quaternion(), UP = V3(0, 1, 0), SC = V3(1, 1, 1), PV = V3(0, 0, 0), CO3 = new T3.Color();
function put(m, x, y, z, s, c, ry = 0, sy = s) { const i = m.count; if (i >= m.instanceMatrix.count) return; M4.compose(PV.set(x, y, z), QT.setFromAxisAngle(UP, ry), SC.set(s, sy, s)); m.setMatrixAt(i, M4); m.setColorAt(i, CO3.set(c || '#fff')); m.count++; }
const flush = m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; };

// ---------- Ургамал, чулуу ----------
const NT = small ? 5000 : 11000, tRound = inst(new T3.IcosahedronGeometry(1, 0).scale(1, .9, 1).translate(0, .95, 0), NT), tCone = inst(new T3.ConeGeometry(.8, 2.9, 6).translate(0, 1.3, 0), NT), tPalm = inst(build([['y', 0, 0, 0, .16, 2.4, 4, '#8a6238'], ['c', 0, 2, 0, 1.5, .8, 5, '#58a63f']]), 1500, FM), rock = inst(new T3.DodecahedronGeometry(1, 0).scale(1, 1.5, 1), 900), stump = null;
function plant() {
  for (const m of [tRound, tCone, tPalm, rock]) m.count = 0; const st = small ? 9.5 : 6.6, h = (a, b) => PERM[(a * 7919 + b * 104729) & 65535]; tg.save(); tg.scale(TS, TS); tg.fillStyle = '#1b3b3a4d';
  const shd = (x, y, r) => { tg.beginPath(); tg.ellipse(x + r * .7, y + r * .5, r * 1.15, r * .8, .6, 0, 7); tg.fill(); };
  for (let j = 2; j < H / st - 2; j++) for (let i = 2; i < W / st - 2; i++) {
    const q = h(i, j), q2 = h(j, i + 31), x = (i + q - .5) * st, y = (j + q2 - .5) * st, n = clamp(y / 2 | 0, 0, BH - 1) * BW + clamp(x / 2 | 0, 0, BW - 1), e = EB[n], b = BB[n]; if (RB[n] || Math.hypot(x - CX, y - CY) < 26 || G.towns.some(t => Math.abs(t.x - x) < 24 && Math.hypot(t.x - x, t.y - y) < 24)) continue; const es = e - G.sea; if (es < .05 || e > .62) { if (es < -.02 && es > -.14 && q < .035) put(rock, x, heightAt(x, y) + 1, y, 1.5 + q2 * 4, '#8d8078', q * 90); continue; }
    const H0 = heightAt(x, y), sl = Math.abs(heightAt(x + 2, y) - heightAt(x - 2, y)) + Math.abs(heightAt(x, y + 2) - heightAt(x, y - 2)); if (sl > 3.6) continue; const clump = noise(x / 26 + 90, y / 26), s = 1.9 + q2 * 1.7, go = (m, c, k = 1) => { put(m, x, H0 - .3, y, s * k, c, q * 60); shd(x, y, s * k); }; const r = h(i + 77, j);
    if (b === 5) { if (r < .2 + clump * .75) go(tCone, ['#2f6a4c', '#3b7a55', '#275a45'][r * 97 % 3 | 0], 1.05); } else if (b === 4) { if (r < .1) go(tCone, '#5d8467', .8); } else if (b === 3) { if (r < .07) go(tCone, '#c5dbe6', .9); } else if (b === 8) { if (r < .1 + clump * .85) go(tRound, ['#4c9038', '#3f7f35', '#68a83f'][r * 97 % 3 | 0], 1.1); } else if (b === 7) { if (r < (clump > .62 ? .6 : .05)) go(tRound, r * 97 % 2 < 1 ? '#5b9c3a' : '#74b043', .95); } else if (b === 9) { if (r < .88) go(r < .09 ? tPalm : tRound, r < .09 ? '#fff' : ['#2a7f3c', '#1f6e38', '#459b43'][r * 97 % 3 | 0], 1.2); } else if (b === 15) { if (r < .62) go(tRound, r * 97 % 3 < 2 ? '#f6a9c2' : '#ffd0de', 1); } else if (b === 14) { if (r < .5) go(tRound, ['#58c264', '#8fe07a', '#37a35c'][r * 97 % 3 | 0], 1.1); } else if (b === 11) { if (r < .1) go(tRound, '#93a13e', .9); } else if (b === 2 && TB[n] > .55) { if (r < .09) go(tPalm, '#fff', 1); } else if (b === 10 && r < .03) put(rock, x, H0, y, 1 + q2 * 2.5, '#c8894e', q * 90); else if (b === 6 && r < .012) put(rock, x, H0, y, 1 + q2, '#a8a08c', q * 90);
  }
  tg.restore(); for (const m of [tRound, tCone, tPalm, rock]) flush(m);
}

// ---------- Ертөнцийн гайхамшгууд ----------
const statics = new T3.Group(); scene.add(statics); const wt = new T3.Group(); scene.add(wt); let leaves, skyG, turtle, falls, fallsT;
{ // Ертөнцийн мод
  let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, P = [['y', 0, -6, 0, 13, 30, 9, '#8d6444'], ['y', 0, 20, 0, 9.5, 48, 9, '#7d573c']]; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; P.push(rot(['c', Math.cos(a) * 15, -5, Math.sin(a) * 15, 5.5, 26, 5, '#76523a'], { rx: 0 })); } for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + .3, g = ['y', 0, 0, 0, 3.4, 40, 6, '#7d573c']; g.rz = -.95; const q = build([g]).rotateY(a).translate(0, 52 + i % 3 * 5, 0); wt.add(new T3.Mesh(q, FM)); } wt.add(new T3.Mesh(build(P), FM));
  leaves = inst(new T3.IcosahedronGeometry(1, 1), 150); for (let i = 0; i < 120; i++) { const a = r() * 6.28, q = Math.sqrt(r()), y = 84 + (1 - q * q) * 34 * (.3 + r() * .7) - q * 12; put(leaves, CX + Math.cos(a) * q * 54, y, CY + Math.sin(a) * q * 54, 9 + r() * 9, ['#3c9e57', '#4fb55c', '#7bd067', '#2f8a52', '#b0e57c'][i % 5], r() * 6, 7 + r() * 5); } flush(leaves);
  const gl2 = inst(new T3.IcosahedronGeometry(1, 0), 70, new T3.MeshBasicMaterial()); for (let i = 0; i < 64; i++) { const a = r() * 6.28, q = .5 + r() * .6; put(gl2, CX + Math.cos(a) * q * 60, 62 + r() * 62, CY + Math.sin(a) * q * 60, .8 + r() * .8, '#fff7b5'); } flush(gl2); wt.userData = { leaves, gl2 };
}
{ // Ёроолгүй хүрхрээ
  falls = new T3.ShaderMaterial({ side: T3.BackSide, uniforms: { t: { value: 0 } }, vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `uniform float t;varying vec2 u;${NOISE}void main(){float n=ns(vec2(u.x*90.,u.y*3.+t*1.6)),m=ns(vec2(u.x*34.,u.y*1.4+t*.9));vec3 c=mix(vec3(.18,.5,.78),vec3(.95,.99,1.),step(.5,n*.6+m*.4));c=mix(vec3(.01,.02,.06),c,smoothstep(.05,.85,u.y+(m-.5)*.3));gl_FragColor=vec4(c,1.);}` });
  const c = new T3.Mesh(new T3.CylinderGeometry(ABYSS.r, ABYSS.r * .86, 70, 48, 1, true), falls); c.position.set(ABYSS.x, -35.1, ABYSS.y); const b = new T3.Mesh(new T3.CircleGeometry(ABYSS.r, 32).rotateX(-1.5708), new T3.MeshBasicMaterial({ color: '#02040f' })); b.position.set(ABYSS.x, -69, ABYSS.y); statics.add(c, b);
}
{ // Өвгөдийн гүүр
  const P = [], [ax, ay] = BRIDGE.a, [bx, by] = BRIDGE.b, L = Math.hypot(bx - ax, by - ay), n = Math.round(L / 11); for (let i = 0; i <= n; i++) { const x = i / n * L; P.push(['b', x, -30, 0, 3.4, 40, 6, '#cfc4ae'], ['b', x, 10, 0, 4.4, 2, 8, '#b6a98f']); if (i < n) P.push(['b', x + L / n / 2, 8.5, 0, L / n, 2.6, 5, '#ded3bb']); if (i % 4 === 2) P.push(['b', x, 11, 0, 5, 8, 7, '#d6cab2'], ['p', x, 19, 0, 7.5, 6, 9, '#3f6f9c']); } const g = new T3.Mesh(build(P), FM); g.position.set(ax, 0, ay); g.rotation.y = -Math.atan2(by - ay, bx - ax); statics.add(g);
}
{ // Тэнгэрийн арал
  skyG = new T3.Group(); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, P = [['y', 0, -4, 0, 30, 6, 11, '#7cc04a'], rot(['c', 0, 4, 0, 28, 44, 9, '#857468'], { rx: Math.PI }), rot(['c', 13, 3, 8, 13, 28, 7, '#75665c'], { rx: Math.PI }), rot(['c', -14, 3, -6, 12, 32, 7, '#94826f'], { rx: Math.PI }), ['y', 0, 2, 0, 9, 3, 8, '#e9dfc5'], ['y', 0, 5, 0, 6, 12, 8, '#f6eed8'], ['c', 0, 17, 0, 8, 11, 8, '#e8b53e'], ['y', 11, 2, -8, 2.5, 12, 7, '#f6eed8'], ['c', 11, 14, -8, 3.6, 7, 7, '#e8b53e'], ['y', -11, 2, -7, 2.5, 9, 7, '#f6eed8'], ['c', -11, 11, -7, 3.6, 7, 7, '#e8b53e']]; for (let i = 0; i < 26; i++) { const a = r() * 6.28, q = 14 + r() * 13; P.push(['s', Math.cos(a) * q, 4, Math.sin(a) * q, 2 + r() * 1.5, .9, 0, i % 3 ? '#4f9b3c' : '#82c14c']); } for (let i = 0; i < 20; i++) { const a = r() * 6.28, q = 26 + r() * 20; P.push(['s', Math.cos(a) * q, -12 - r() * 6, Math.sin(a) * q, 7 + r() * 7, .55, 1, '#ffffff']); } skyG.add(new T3.Mesh(build(P), FM)); skyG.position.set(SKY.x, SKY.h, SKY.y); scene.add(skyG);
  fallsT = new T3.Mesh(new T3.PlaneGeometry(5, SKY.h - 2, 1, 1), new T3.ShaderMaterial({ transparent: true, side: T3.DoubleSide, uniforms: falls.uniforms, vertexShader: falls.vertexShader, fragmentShader: `uniform float t;varying vec2 u;${NOISE}void main(){float n=ns(vec2(u.x*6.,u.y*16.+t*3.));gl_FragColor=vec4(mix(vec3(.45,.78,.95),vec3(1.),step(.5,n)),.85*smoothstep(0.,.25,u.y));}` })); fallsT.position.set(0, -SKY.h / 2 + 1, 28); skyG.add(fallsT);
}
{ // Аварга мэлхий: нуруун дээрээ арал үүрсэн
  turtle = new T3.Group(); const P = [['d', 0, 1, 0, 19, .62, 0, '#6f7f4d'], ['y', 0, -2, 0, 20, 4, 12, '#55633e'], ['s', 25, 3, 0, 6, .85, 1, '#8fa068'], ['s', 28.5, 4.5, 3, 1, 1, 0, '#16201a'], ['s', 28.5, 4.5, -3, 1, 1, 0, '#16201a'], ['y', 0, 11, 0, 9, 2.5, 9, '#84bd4b'], ['b', 1, 13, 1, 4, 4, 4, '#f0e4cb'], ['p', 1, 17, 1, 6.5, 4, 6.5, '#c9513d'], ['b', -5, 12.5, -2, 3, 3, 3, '#f0e4cb'], ['p', -5, 15.5, -2, 5, 3, 5, '#c9513d']]; for (const [a, b] of [[12, 17], [12, -17], [-12, 16], [-12, -16]]) P.push(['s', a, 0, b, 7, .3, 1, '#8fa068']); for (let i = 0; i < 9; i++) P.push(['s', Math.cos(i * .7) * 7, 14, Math.sin(i * .7) * 7, 2.2, 1, 0, '#4e963b']); turtle.add(new T3.Mesh(build(P), FM)); scene.add(turtle);
}
const TPATH = [[1040, 560], [1060, 740], [960, 860], [740, 1060], [690, 760], [690, 560], [730, 440], [900, 400], [1010, 440]]; function turtleAt(t) { const k = (t * .012) % TPATH.length, i = Math.floor(k), f = k - i, p = o => TPATH[(i + o + TPATH.length) % TPATH.length], cr = j => { const a = p(-1)[j], b = p(0)[j], c = p(1)[j], d = p(2)[j]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }; return { x: cr(0), y: cr(1) }; }
const puff = inst(new T3.IcosahedronGeometry(1, 1), 160, new T3.MeshLambertMaterial({ color: '#fff', transparent: true, opacity: .82, flatShading: false })), CL = [...Array(small ? 9 : 17)].map((_, i) => ({ x: i * 431 % (W + 900), y: (i * 677 + 50) % (H + 300) - 150, s: 15 + i * 7 % 16, h: 150 + i * 31 % 60 }));
const smoke = inst(new T3.IcosahedronGeometry(1, 0), 24, new T3.MeshLambertMaterial({ transparent: true, opacity: .7 }));

// ---------- Хот: соёл бүрийн архитектур ----------
const ST = {
  ger: c => [['y', 0, 0, 0, 7, 4.4, 12, '#f6f1e4'], ['c', 0, 4.4, 0, 7.6, 3.6, 12, '#fffaf0'], ['y', 0, 3.4, 0, 7.25, 1, 12, c], ['y', 0, 7, 0, 1.4, 1, 8, '#c8502f'], ['b', 0, 0, 6.6, 2.4, 3.3, 1, '#d2552f']],
  pagoda: c => [0, 1, 2].flatMap(i => [['b', 0, i * 6, 0, 9 - i * 2, 5, 9 - i * 2, '#f0dcb6'], ['p', 0, 4 + i * 6, 0, 15 - i * 3, 3.6, 15 - i * 3, c]]).concat([['y', 0, 19, 0, .5, 5, 5, '#f2c84b']]),
  torii: c => [['b', 0, 0, 0, 13, 4, 11, '#8a817a'], ...[0, 1, 2].flatMap(i => [['b', 0, 4 + i * 5, 0, 9 - i * 2, 4, 8 - i * 2, '#fdf8ee'], ['p', 0, 7 + i * 5, 0, 14 - i * 3, 3, 12 - i * 2.5, '#414a63']]), ['y', 9, 0, 9, .7, 9, 6, '#e0452c'], ['y', 15, 0, 9, .7, 9, 6, '#e0452c'], ['b', 12, 9, 9, 10, 1, 1.4, '#e0452c'], ['b', 12, 6.6, 9, 7, .7, 1, '#e0452c']],
  longhouse: c => [['b', 0, 0, 0, 17, 3, 7.5, '#7a5236'], ['r', 0, 2.4, 0, 5.6, 19, .95, '#a98a55'], ['b', 9.5, 3, 0, .8, 8, .8, '#4a2f1c'], ['b', -9.5, 3, 0, .8, 8, .8, '#4a2f1c'], ['y', 0, 1.2, 4, 1.6, .6, 9, c]],
  castle: c => [['b', 0, 0, 0, 13, 6, 11, '#efe5d2'], ...[[-7, -6], [7, -6], [-7, 6], [7, 6]].flatMap(([a, b]) => [['y', a, 0, b, 2.4, 9, 8, '#f8f0df'], ['c', a, 9, b, 3.4, 6, 8, c]]), ['y', 0, 0, 0, 3.6, 15, 8, '#fff8e8'], ['c', 0, 15, 0, 5, 9, 8, c]],
  keep: c => [['b', 0, 0, 0, 15, 4.5, 13, '#a9a59d'], ['b', 0, 0, 0, 8, 13, 8, '#c2bdb3'], ...[[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2], [3.2, 3.2]].map(([a, b]) => ['b', a, 13, b, 2, 2, 2, '#c2bdb3']), ['b', 0, 5, 4.2, 3, 6, .4, c], ...[[-7.5, -6.5], [7.5, -6.5], [-7.5, 6.5], [7.5, 6.5]].map(([a, b]) => ['y', a, 0, b, 2, 8, 7, '#98948c'])],
  onion: c => [['b', 0, 0, 0, 12, 6, 11, '#f7eddd'], ...[[0, 0, 9, 4, '#f2bb3c'], [-5.5, 4, 5, 2.6, '#3f8fc4'], [5.5, 4, 5, 2.6, '#47a36b'], [-5.5, -4, 5, 2.6, '#c9473d'], [5.5, -4, 5, 2.6, '#3f8fc4']].flatMap(([a, b, h, r, k]) => [['y', a, 4, b, r * .7, h, 8, '#fffaf0'], ['s', a, 4 + h + r * .6, b, r, .95, 1, k], ['c', a, 4 + h + r * 1.25, b, r * .45, r * 1.5, 7, k]])],
  steppyr: c => [0, 1, 2, 3].map(i => ['b', 0, i * 3.6, 0, 20 - i * 4.4, 3.8, 20 - i * 4.4, ['#b9a37c', '#c9b38b', '#d6c19b', '#e2cfab'][i]]).concat([['b', 0, 14, 0, 5, 3.6, 5, c], ['b', 0, 0, 7.5, 4, 8, 6, '#9a825b'], ['c', 0, 17.6, 0, 1.4, 3, 5, '#ff8a35']]),
  temple: c => [['b', 0, 0, 0, 18, 1.6, 12, '#e6e0d2'], ['b', 0, 1.6, 0, 9, 6.6, 5, '#f2ecdf'], ...[-7, -3.5, 0, 3.5, 7].flatMap(a => [['y', a, 1.6, 4.6, .8, 6.6, 7, '#fffcf4'], ['y', a, 1.6, -4.6, .8, 6.6, 7, '#fffcf4']]), ['b', 0, 8.2, 0, 17, 1.2, 11.5, '#efe8da'], ['r', 0, 9, 0, 6.4, 17, 1, c]],
  pyramid: c => [['p', 0, 0, 0, 21, 15, 21, '#ecd08d'], ['p', 0, 11.6, 0, 5, 3.9, 5, '#fff3bf'], ['p', 13, 0, 9, 9, 6.4, 9, '#e0c07a'], ['y', -10, 0, 11, .9, 9, 4, c]],
  dome: c => [['b', 0, 0, 0, 12, 6, 12, '#f3e4c4'], ['s', 0, 7.6, 0, 5, .95, 1, c], ['c', 0, 11.5, 0, 1.6, 4, 7, '#f2c84b'], ...[[-8, -8], [8, -8], [-8, 8], [8, 8]].flatMap(([a, b]) => [['y', a, 0, b, 1.1, 13, 7, '#faeed6'], ['c', a, 13, b, 1.7, 3.6, 7, c]])],
  forge: c => [['b', 0, 0, 0, 16, 5.5, 13, '#626068'], ['b', 0, 0, 0, 7, 14, 7, '#737179'], ['p', 0, 14, 0, 9, 8, 9, '#26262c'], ...[[-7, -5], [7, -5], [-7, 5], [7, 5]].map(([a, b]) => ['y', a, 0, b, 1.6, 13, 7, '#4b4950']), ['b', 0, 5, 3.7, 3, 7, .4, '#c42727'], ['b', -5, 1, 6.6, 2.4, 2.4, .4, '#ff9a3c'], ['b', 5, 1, 6.6, 2.4, 2.4, .4, '#ff9a3c']],
  tree: c => [['y', 0, 0, 0, 2, 13, 7, '#8d6444'], ['s', 0, 15, 0, 7.5, .72, 1, '#3b9a58'], ['s', -3, 18, 1, 5, .72, 1, '#86d870'], ['b', 2.6, 6, 2, 4.4, 3.4, 4.4, '#f3e7c8'], ['p', 2.6, 9.4, 2, 7, 3.4, 7, '#d7f0a0']],
  gate: c => [rot(['s', 0, 2, -4, 11, .95, 1, '#8b7d70'], {}), ['b', 0, 0, 5, 11, 10, 3, '#a39484'], ['b', 0, 0, 6.3, 5, 7, 1, '#ffb347'], ['y', -6, 0, 6, 1.7, 13, 6, '#8f8172'], ['y', 6, 0, 6, 1.7, 13, 6, '#8f8172'], ['b', -6, 7, 7.6, 1.6, 4, .4, c], ['b', 6, 7, 7.6, 1.6, 4, .4, c]],
  spike: c => [['c', 0, 0, 0, 7.5, 11, 7, '#7b3f2b'], ['y', 0, 10, 0, .7, 4, 5, '#efe6cf'], ...[0, 1, 2, 3, 4, 5].map(i => rot(['c', Math.cos(i * 1.05) * 10, 0, Math.sin(i * 1.05) * 10, 1, 7, 5, '#efe6cf'], {})), ['b', 0, 2, 7, 3, 4, .6, c]],
  hut: c => [['y', 0, 0, 0, 4.6, 4.4, 9, '#b98b55'], ['c', 0, 3.6, 0, 7.6, 8, 9, '#dfb258'], ['y', 9, 0, 2, 3, 3, 8, '#b98b55'], ['c', 9, 2.6, 2, 5, 5.5, 8, '#dfb258'], ['b', 0, 0, 4.4, 2, 3, .6, c]],
  volc: c => [[0, 0, 4, 21], [-6, 3, 2.8, 13], [6, 2, 2.8, 14], [1, -6, 2.6, 11]].flatMap(([a, b, r, h]) => [['c', a, 0, b, r, h, 5, '#40303a'], ['s', a, h * .42, b + r * .5, .9, 1.4, 0, '#ff7a35']]),
};
const HOUSE = { ger: ['#f6f1e4', '#fffaf0', 1], pagoda: ['#eadbbd', '#b9402f'], torii: ['#f3ead9', '#4a5068'], longhouse: ['#8b6544', '#a98a55'], castle: ['#f2e9d8', '#5a74c9'], keep: ['#d8d0c2', '#8d4a44'], onion: ['#9a6b45', '#6a8f63'], steppyr: ['#d9c49d', '#a8783f'], temple: ['#faf5ea', '#d9774a'], pyramid: ['#e8cf96', '#d4b473'], dome: ['#f1e0bd', '#e3cd9f'], forge: ['#8b888e', '#3a3a42'], tree: ['#e9dcb8', '#7cc36a'], gate: ['#a99a8a', '#77695c'], spike: ['#8a5336', '#6b3524'], hut: ['#b98b55', '#dfb258', 1], volc: ['#54404a', '#2e2129'] };
const towns3 = new Map(), lvl = t => t.id === nat(t.k).cap ? 2 : t.folk > 6000 ? 1 : 0;
function town3(t) {
  const n = nat(t.k), l = lvl(t), key = t.k + ':' + l, o = towns3.get(t.id); if (o?.key === key) return; if (o) { scene.remove(o.m); o.m.geometry.dispose(); }
  const st = CULT[t.c].style, sc = [.62, .82, 1.12][l], y0 = heightAt(t.x, t.y), P = [], [wall, roof, round] = HOUSE[st], tint = mix(roof, .3, 128);
  for (const q of ST[st](n.col)) { const c = q.slice(); c[1] *= sc; c[2] = c[2] * sc + y0 - .4; c[3] *= sc; if (c[0] === 's' || c[0] === 'd') c[4] *= sc; else if (c[0] === 'r') { c[4] *= sc; c[5] *= sc; } else { c[4] *= sc; c[5] *= sc; if (c[0] === 'b' || c[0] === 'p') c[6] *= sc; } P.push(Object.assign(c, { rx: q.rx, rz: q.rz, ry: q.ry })); }
  P.push(['y', 0, y0 - 5, 0, 15 * sc, 5, 14, '#cdbb92']);
  let m = 0; const N = [9, 17, 30][l]; for (let i = 0; i < N * 3 && m < N; i++) { const a = i * 2.4 + t.id, r = 11 * sc + 5 + Math.sqrt(i) * 3.5, x = Math.cos(a) * r, z = Math.sin(a) * r, X = t.x + x, Y = t.y + z; if (biomeAt(X, Y) < 2 || heightAt(X, Y) < seaY() + .6) continue; const h = heightAt(X, Y); if (Math.abs(h - heightAt(X + 2, Y)) > 2.2) continue; const k = .8 + (i * 37 % 10) / 20; if (round) P.push(['y', x, h - .5, z, 1.7 * k, 2.2, 7, wall], ['c', x, h + 1.6, z, 2 * k, 1.5, 7, roof]); else P.push(rot(['b', x, h - .7, z, 2.8 * k, 2.7, 2.4 * k, wall], { ry: 0 }), ['p', x, h + 2, z, 3.9 * k, 1.9, 3.5 * k, i % 4 ? roof : tint]); m++; }
  const fy = y0 + (ST[st] ? 20 : 0) * sc; P.push(['y', 9 * sc, y0, -6 * sc, .35, 22 * sc, 5, '#3a2a22'], ['b', 9 * sc + 3.4 * sc, y0 + 17 * sc, -6 * sc, 6.5 * sc, 4 * sc, .3, n.col]);
  const mesh = new T3.Mesh(build(P), FM); mesh.position.set(t.x, 0, t.y); scene.add(mesh); towns3.set(t.id, { key, m: mesh, h: y0 + 24 * sc });
}
// ---------- Мангас, арми ----------
const MG = {
  dragon: () => build([['s', 0, 0, 0, 4.4, .8, 1, '#d6402b'], ['s', 6, 2.4, 0, 2.6, .9, 1, '#e8543a'], ['c', 8, 1.6, 0, 1.3, 2.4, 5, '#e8543a'], ['s', 3.5, 1, 0, 3, .8, 1, '#d6402b'], ['s', -5, 0, 0, 3, .7, 1, '#c03424'], ['s', -9, .6, 0, 2, .7, 0, '#c03424'], ['s', -12, 1.4, 0, 1.3, .7, 0, '#a82b1f'], ['c', 5.4, 4, 1.2, .5, 2.6, 4, '#ffe3b0'], ['c', 5.4, 4, -1.2, .5, 2.6, 4, '#ffe3b0'], ['s', 7.4, 3.3, 1.7, .5, 1, 0, '#ffe25e'], ['s', 7.4, 3.3, -1.7, .5, 1, 0, '#ffe25e']]),
  worm: () => build([['y', 0, -6, 0, 6, 12, 9, '#a97a44'], ['y', 1, 5, 0, 5.6, 7, 9, '#bf9054'], ['y', 2.6, 11, 0, 5.2, 7, 9, '#a97a44'], ['y', 5, 16.5, 0, 5.4, 5, 9, '#c99b60'], ['y', 5, 21, 0, 4.2, .6, 9, '#5a1f1f'], ...[0, 1, 2, 3, 4, 5].map(i => ['c', 5 + Math.cos(i * 1.05) * 4.4, 21, Math.sin(i * 1.05) * 4.4, .9, 3, 4, '#f5ead0']), ['y', 0, -1, 0, 11, 1.6, 12, '#e0b873']]),
  kraken: () => build([['s', 0, 4, 0, 7, 1.15, 1, '#93598f'], ['s', 3.6, 4, 4, 1.5, 1, 0, '#ffe28a'], ['s', -3.6, 4, 4, 1.5, 1, 0, '#ffe28a'], ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => { const a = i * .9, x = Math.cos(a) * 13, z = Math.sin(a) * 13; return [['y', x, -4, z, 1.7, 12, 6, '#7a4a78'], ['y', x * .92, 7, z * .92, 1.2, 6, 6, '#93598f'], ['s', x * .84, 13, z * .84, 1.5, 1, 0, '#c58bbd']]; })]),
  giant: () => build([['b', -2.6, 0, 0, 3.4, 7, 3.6, '#a9cfe2'], ['b', 2.6, 0, 0, 3.4, 7, 3.6, '#a9cfe2'], ['b', 0, 6.5, 0, 10, 9, 6, '#cbe6f2'], ['b', -6.6, 4, 0, 3, 10.5, 3.2, '#b5d8ea'], ['b', 6.6, 4, 0, 3, 10.5, 3.2, '#b5d8ea'], ['s', 0, 18, 0, 3.2, 1, 1, '#e4f4fb'], ['s', 1.2, 18.4, 2.8, .5, 1, 0, '#1c5a86'], ['s', -1.2, 18.4, 2.8, .5, 1, 0, '#1c5a86'], ['c', 0, 20, 0, 2.4, 4, 5, '#fff']]),
  curse: () => build([['s', 0, 6, 0, 5, 1.3, 1, '#46207a'], ['c', -4, 1, 2, 2, 8, 5, '#35185f'], ['c', 4, 1, 2, 2, 8, 5, '#35185f'], ['c', 0, 11, 0, 2.6, 6, 5, '#5a2a98'], ['s', 1.9, 7.5, 4.3, 1.1, 1, 0, '#ff4a6b'], ['s', -1.9, 7.5, 4.3, 1.1, 1, 0, '#ff4a6b'], ['y', 0, 0, 0, 7, .8, 9, '#1f0d38']]),
  demon: () => build([['c', 0, 0, 0, 10, 24, 8, '#1d0a2b'], ['s', 0, 23, 0, 5, 1.1, 1, '#2b1040'], ['s', 2, 23.5, 4.3, 1, 1, 0, '#ff3355'], ['s', -2, 23.5, 4.3, 1, 1, 0, '#ff3355'], ...[0, 1, 2, 3, 4].map(i => ['c', Math.cos(i * 1.26) * 3.6, 27, Math.sin(i * 1.26) * 3.6, 1, 6, 4, '#d8b04a']), ['y', 0, 0, 0, 16, .8, 12, '#12061d'], ['b', 10, 6, 0, 1.2, 24, 2.4, '#8a4fff']]),
}, WING = build([['b', 0, 0, 7, 7, .5, 14, '#8f2318'], ['b', -2, 0, 13, 3, .5, 6, '#a52a1c']]), mons3 = new Map(), arm3 = new Map();
function mon3(m) { let o = mons3.get(m.id); if (o && o.ty !== m.type) { scene.remove(o.g); o = null; } if (!o) { const g = new T3.Group(); g.add(new T3.Mesh(MG[m.type].g ||= MG[m.type](), FM)); if (m.type === 'dragon') for (const s of [1, -1]) { const w = new T3.Mesh(WING, FM); w.scale.z = s; w.position.y = 1.5; g.add(w); } scene.add(g); mons3.set(m.id, o = { g, ty: m.type, x: m.x, y: m.y }); } return o; }
const ARMG = {}; function army3(a) { let o = arm3.get(a.id); if (!o) { const c = nat(a.k).col, P = []; for (let i = 0; i < 12; i++) { const x = (i % 4 - 1.5) * 3.4, z = ((i / 4 | 0) - 1) * 3.6; P.push(['y', x, 0, z, 1.1, 3.4, 6, i % 2 ? c : mix(c, .22)], ['s', x, 4.2, z, .9, 1, 0, '#e9c7a0'], ['y', x + 1.3, 0, z, .18, 7, 4, '#dfe5e8']); } P.push(['y', 0, 0, 0, .35, 15, 5, '#3a2a22'], ['b', 4, 10.5, 0, 8, 4.6, .3, c]); const g = new T3.Mesh(ARMG[c] ||= build(P), FM); scene.add(g); arm3.set(a.id, o = { g, x: a.x, y: a.y }); } return o; }
// ---------- Сүнснүүд ----------
const NP = 1500, pB = inst(new T3.ConeGeometry(1.25, 4.2, 7).translate(0, 2.1, 0), NP), pH = inst(new T3.IcosahedronGeometry(.95, 1).translate(0, 4.7, 0), NP), pHair = inst(new T3.SphereGeometry(1.04, 7, 4, 0, 7, 0, 1.35).translate(0, 4.85, 0), NP), pCrown = inst(build([['y', 0, 5.6, 0, .8, .7, 7, '#ffd34d'], ...[0, 1, 2, 3].map(i => ['c', Math.cos(i * 1.57) * .65, 6.2, Math.sin(i * 1.57) * .65, .28, 1, 4, '#ffd34d'])]), 60, FM), pHat = inst(new T3.ConeGeometry(1.4, 2.6, 7).translate(0, 6.3, 0), 500), pSword = inst(new T3.BoxGeometry(.3, 4.4, .3).translate(1.6, 3, 0), 700), ships = inst(build([['b', 0, -.4, 0, 9, 2, 3.4, '#7a4a2b'], ['c', 4.6, -.4, 0, 1.7, 2, 4, '#7a4a2b'], ['y', 0, 1, 0, .3, 9, 5, '#4a2f1c'], ['b', 0, 3.4, 0, .5, 5, 5.6, '#fbf4e2']]), 500, FM), sFlag = inst(new T3.BoxGeometry(2.6, 1.3, .2).translate(-1.3, 10.2, 0), 500);
const HAIR = ['#2c1f1a', '#6b4226', '#d9b45b', '#8c8c94', '#a3402a'];

// ---------- Камер ----------
const VP = new Map(); let sel = null, follow = 0, hover = null, tool = null, terrV = -1, terrAt = 0;
const dist3 = () => VH / (2 * Math.tan(FOV * Math.PI / 360) * cam.z), tiltOf = () => clamp(1.02 - smooth(.6, 3.4, cam.z) * .42 + cam.tilt, .28, 1.5);
function aim() { const D = dist3(), t = tiltOf(), g = R.ready ? Math.max(0, heightAt(cam.x, cam.y)) * smooth(1, 3, cam.z) : 0, c = Math.cos(t) * D; camera.position.set(cam.x + Math.sin(cam.yaw) * c, g + Math.sin(t) * D, cam.y + Math.cos(cam.yaw) * c); if (R.ready) { const m = ground(camera.position.x, camera.position.z) + 8; if (camera.position.y < m) camera.position.y = m; } camera.lookAt(cam.x, g, cam.y); camera.updateMatrixWorld(); scene.fog.near = 1800; }
const ray = new T3.Raycaster(), nd = new T3.Vector2();
function toW(px, py) { nd.set(px / VW * 2 - 1, 1 - py / VH * 2); ray.setFromCamera(nd, camera); const o = ray.ray.origin, d = ray.ray.direction, y = seaY(); if (d.y > -.02) return { x: cam.x, y: cam.y }; const t = (y - o.y) / d.y; return { x: o.x + d.x * t, y: o.z + d.z * t }; }
function hit(px, py) { nd.set(px / VW * 2 - 1, 1 - py / VH * 2); ray.setFromCamera(nd, camera); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -.02) return null; let t = Math.max(0, (90 - o.y) / d.y); const s = 3; for (let i = 0; i < 400; i++, t += s) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y <= ground(x, z)) return { x, y: z }; } return toW(px, py); }
const pv = V3(0, 0, 0); function proj(x, y, h) { pv.set(x, h, y); const d = pv.distanceTo(camera.position); pv.project(camera); return { x: (pv.x + 1) / 2 * VW, y: (1 - pv.y) / 2 * VH, k: VH / (2 * Math.tan(FOV * Math.PI / 360) * d), ok: pv.z < 1 && pv.x > -1.15 && pv.x < 1.15 && pv.y > -1.15 && pv.y < 1.15 }; }
function resize() { const r = cv.getBoundingClientRect(); DPR = Math.min(small ? 1.75 : 2, devicePixelRatio || 1); VW = Math.max(50, r.width); VH = Math.max(50, r.height); cv.width = VW * DPR; cv.height = VH * DPR; ren.setPixelRatio(DPR); ren.setSize(VW, VH, false); camera.aspect = VW / VH; camera.updateProjectionMatrix(); }
const fitZ = () => Math.min(VW / 1640, VH / 900);
function clampCam() { cam.z = clamp(cam.z, fitZ() * .75, 9); cam.x = clamp(cam.x, 40, W - 40); cam.y = clamp(cam.y, 40, H - 20); }

// ---------- Хил, зам ----------
function bakeTerr() {
  terrV = R.ownerV; terrAt = performance.now(); const w = W / 2, h = H / 2, im = tt.createImageData(w, h), d = im.data, o = new Int16Array(w * h), col = {}; for (const k in G.nations) col[k] = hex(G.nations[k].col);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x * 2, Y = y * 2; if (EB[y * BW + x] < G.sea) { o[y * w + x] = -2; continue; } const sx = X + (noise(X / 9, Y / 9) - .5) * 15, sy = Y + (noise(X / 9 + 40, Y / 9) - .5) * 15; o[y * w + x] = R.owner[cellAt(sx, sy)]; }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const n = y * w + x, k = o[n]; if (k < 0) continue; const c = col[k], ne = q => o[q] !== k && o[q] !== -2, ed = ne(n - 1) || ne(n + 1) || ne(n - w) || ne(n + w), i = n * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = ed ? 235 : 46; }
  const s = bakeTerr.c ||= mk(w, h); s.getContext('2d').putImageData(im, 0, 0); tt.clearRect(0, 0, W, H); tt.imageSmoothingEnabled = true; tt.drawImage(s, 0, 0, W, H);
  tt.strokeStyle = '#f2e3b4'; tt.lineWidth = 1.7; tt.lineCap = 'round'; const done = new Set(); for (const t of G.towns) { const q = G.towns.filter(z => z !== t && z.k === t.k).sort((a, b) => dist(a, t) - dist(b, t)).slice(0, 2); for (const z of q) { const key = Math.min(t.id, z.id) + '-' + Math.max(t.id, z.id), L = dist(t, z); if (L > 150 || done.has(key)) continue; done.add(key); tt.beginPath(); let on = 0; for (let i = 0; i <= L; i += 3) { const f = i / L, w2 = Math.sin(f * 3.14), x = t.x + (z.x - t.x) * f + (noise(i / 16 + t.id, 3) - .5) * 26 * w2, y = t.y + (z.y - t.y) * f + (noise(i / 16, t.id) - .5) * 26 * w2; if (biomeAt(x, y) < 2) { on = 0; continue; } on ? tt.lineTo(x, y) : tt.moveTo(x, y); on = 1; } tt.stroke(); } }
  texTerr.needsUpdate = true;
}
function visPos(s) { let p = VP.get(s.id), hx = s.x, hy = s.y; const t = town(s.home); if (t && !s.lead && dist(s, t) < 14) { const a = s.id * 2.4, r = 20 + s.id * 7 % 17 + lvl(t) * 7; hx = t.x + Math.cos(a) * r; hy = t.y + Math.sin(a) * r; if (!isLand(hx, hy)) { hx = t.x + Math.cos(a) * 12; hy = t.y + Math.sin(a) * 12; } } if (!p) VP.set(s.id, p = { x: hx, y: hy }); const dx = hx - p.x, dy = hy - p.y; if (Math.abs(dx) + Math.abs(dy) > .6) p.a = Math.atan2(-dy, dx); p.x += dx * R.lerp; p.y += dy * R.lerp; return p; }
function label(t, x, y, px, c, w = 4) { cx.font = `${px}px "Yeseva One", Georgia, serif`; cx.lineWidth = w; cx.strokeStyle = '#06203fe0'; cx.lineJoin = 'round'; cx.strokeText(t, x, y); cx.fillStyle = c; cx.fillText(t, x, y); }

// ---------- Кадр ----------
function draw(now) {
  const z = cam.z, T = now / 1000; if (terrV !== R.ownerV && now - terrAt > 800) bakeTerr(); R.lerp = Math.min(1, .08 + speed * .02);
  if (follow) { const s = soul(follow); if (s) { const p = VP.get(s.id) || s; cam.x += (p.x - cam.x) * .12; cam.y += (p.y - cam.y) * .12; } else follow = 0; }
  aim(); if (!calm) { seaMat.uniforms.t.value = T; falls.uniforms.t.value = T; } landMat.uniforms.show.value = ui.terr ? 1 : 0;
  const wm = moy(), wk = G.winter ? .9 : wm < 2 || wm > 10 ? .55 : 0; landMat.uniforms.snow.value += (wk - landMat.uniforms.snow.value) * .03; landMat.uniforms.snowY.value = G.winter ? 1000 : 560;
  // хот
  const live = new Set(); let made = 0; for (const t of G.towns) { live.add(t.id); if (made < 12) { const k = towns3.get(t.id)?.key; town3(t); if (towns3.get(t.id).key !== k) made++; } } for (const [id, o] of towns3) if (!live.has(id)) { scene.remove(o.m); towns3.delete(id); }
  // сүнс ба хөлөг
  for (const m of [pB, pH, pHair, pCrown, pHat, pSword, ships, sFlag]) m.count = 0; const close = z > .95, sy = seaY(), ps = clamp(1.7 / z, .62, 1.5), R0 = VW / z * .9 + 60;
  for (const s of G.souls) { if (s.dead) continue; const p = visPos(s), sea = biomeAt(p.x, p.y) < 2, c = nat(s.k).col; if (sea) { const k = clamp(1.25 / z, .8, 2.1); put(ships, p.x, sy + (calm ? 0 : Math.sin(T * 2 + s.id) * .4), p.y, k, null, p.a || 0); put(sFlag, p.x, sy, p.y, k, c, p.a || 0); continue; }
    if (!close && s.job !== 'ruler' && s.fame < 45 && dist(s, town(s.home) || s) < 14) continue; if (Math.abs(p.x - cam.x) > R0 || Math.abs(p.y - cam.y) > R0) continue;
    const mv = Math.hypot(s.x - p.x, s.y - p.y) > 2, h = heightAt(p.x, p.y) + (mv && !calm ? Math.abs(Math.sin(T * 9 + s.id)) * .7 * ps : 0), k = ps * (s.job === 'child' ? .62 : s.r === 'dwarf' ? .78 : s.r === 'orc' || s.r === 'dragon' ? 1.18 : 1), a = p.a || 0; put(pB, p.x, h, p.y, k, s.fame > 60 ? mix(ELEM[s.el].c, .15) : c, a); put(pH, p.x, h, p.y, k, RACES[s.r].skin); put(pHair, p.x, h, p.y, k, s.r === 'dwarf' ? '#b5542b' : s.r === 'orc' ? '#26301a' : s.r === 'elf' ? '#f3e6a0' : s.r === 'dragon' ? '#3a1820' : HAIR[s.id % 5]);
    if (s.job === 'ruler') put(pCrown, p.x, h, p.y, k * 1.25, null); else if (s.job === 'mage') put(pHat, p.x, h, p.y, k, ELEM[s.el].c); else if (s.job === 'warrior' || s.job === 'adventurer') put(pSword, p.x, h, p.y, k, '#e8eef2', a); }
  for (const m of [pB, pH, pHair, pCrown, pHat, pSword, ships, sFlag]) flush(m);
  // мангас
  const mi = new Set(); for (const m of G.mons) { mi.add(m.id); const o = mon3(m), k = .1 + speed * .01, dx = m.x - o.x, dy = m.y - o.y; o.x += dx * Math.min(1, k); o.y += dy * Math.min(1, k); if (Math.abs(dx) + Math.abs(dy) > 1) o.g.rotation.y = Math.atan2(-dy, dx) + (m.type === 'dragon' ? 0 : 1.57); const fly = m.type === 'dragon', s = clamp(1.15 / z, .75, 1.9) * (fly ? 1.5 : 1); o.g.scale.setScalar(s); o.h = ground(o.x, o.y) + (fly ? 34 + (calm ? 0 : Math.sin(T * 1.5 + m.id) * 4) : 0); o.g.position.set(o.x, o.h, o.y); if (fly && !calm) { const f = Math.sin(T * 5 + m.id) * .55; o.g.children[1].rotation.x = -f; o.g.children[2].rotation.x = f; } } for (const [id, o] of mons3) if (!mi.has(id)) { scene.remove(o.g); mons3.delete(id); }
  const ai = new Set(); for (const a of G.armies) { ai.add(a.id); const o = army3(a); o.x += (a.x - o.x) * R.lerp; o.y += (a.y - o.y) * R.lerp; o.g.position.set(o.x, ground(o.x, o.y), o.y); o.g.scale.setScalar(clamp(1.1 / z, .75, 1.8) * clamp(.75 + a.sz / 5000, .8, 1.35)); } for (const [id, o] of arm3) if (!ai.has(id)) { scene.remove(o.g); arm3.delete(id); }
  // гайхамшгууд
  const g0 = heightAt(CX, CY); wt.position.set(CX, g0, CY); leaves.position.y = g0; wt.userData.gl2.position.y = g0 + (calm ? 0 : Math.sin(T) * 1.5); if (!calm) skyG.position.y = SKY.h + Math.sin(T * .5) * 2.5; const tp = turtleAt(G.t), tq = turtleAt(G.t + 1); R.tp ||= { ...tp }; R.tp.x += (tp.x - R.tp.x) * .05; R.tp.y += (tp.y - R.tp.y) * .05; turtle.position.set(R.tp.x, sy + (calm ? 0 : Math.sin(T * .9) * .8), R.tp.y); turtle.rotation.y = Math.atan2(-(tq.y - tp.y), tq.x - tp.x);
  puff.count = 0; if (z < 2.6) for (const c of CL) { const x = (c.x + (calm ? 0 : T * 3.2)) % (W + 900) - 450; for (const [a, b, k] of [[0, 0, 1], [1, .2, .72], [-1, .1, .68], [.4, -.5, .6], [-1.7, .1, .4], [1.7, .2, .42]]) put(puff, x + a * c.s, c.h + k * 4, c.y + b * c.s, c.s * k, null, 0, c.s * k * .42); } flush(puff);
  smoke.count = 0; const vy = heightAt(VOL.x + 9, VOL.y); if (vy > 0) for (let i = 0; i < 12; i++) { const f = ((calm ? 0 : T * .12) + i / 12) % 1; put(smoke, VOL.x + f * 26 + Math.sin(i * 9) * 4, vy + f * 62, VOL.y - f * 9, 3 + f * 9, f < .12 ? '#ff9a4a' : f < .4 ? '#77676d' : '#a89ca2'); } flush(smoke);
  ren.render(scene, camera); overlay(now);
}
function overlay(now) {
  const z = cam.z, x = cx; x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, VW, VH); x.textAlign = 'center'; const used = [], fits = (q, w, h) => { const r = [q.x - w / 2, q.y - h, q.x + w / 2, q.y + 3]; if (used.some(u => r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1])) return false; used.push(r); return true; }, kS = small ? .82 : 1;
  const lab = (t, a, b, h, px, c, force) => { const q = proj(a, b, h); if (!q.ok) return; px *= kS; if (!fits(q, t.length * px * .58, px) && !force) return; label(t, q.x, q.y, px, c); return q; };
  const sl = sel?.t === 'soul' && soul(sel.id), st = sel?.t === 'town' && town(sel.id); if (sl) { const p = VP.get(sl.id) || sl; circle(p.x, p.y, 5); lab(titleOf(sl) + full(sl), p.x, p.y, ground(p.x, p.y) + 12, 15, '#fff', 1); } if (st) circle(st.x, st.y, 24);
  if (z < 1.25) for (const a of LANDS) { if (VW < 560 && !['Исгаард', 'Аврелион', 'Хангал', 'Шочитлан', 'Сахрем'].includes(a.n)) continue; const q = proj(a.at[0], a.at[1], 6); if (!q.ok) continue; const px = (VW < 560 ? 12 : 19) * clamp(z / .62, .8, 1.5); if (fits(q, a.n.length * px * .6, px)) label(a.n, q.x, q.y, px, ELEM[a.e].c, 4); }
  for (const m of G.mons) { const o = mons3.get(m.id); if (o && (z > 1 || m.type === 'demon')) lab(m.n, o.x, o.y, o.h + 24, 12.5, '#ffc2b0'); }
  for (const a of G.armies) { const o = arm3.get(a.id); if (o) lab(Math.round(a.sz).toLocaleString('en'), o.x, o.y, ground(o.x, o.y) + 26 * clamp(1.1 / z, .75, 1.8), 14, '#fff', 1); }
  const ts = G.towns.slice().sort((a, b) => lvl(b) - lvl(a) || b.folk - a.folk); for (const t of ts) { const n = nat(t.k), c = t.id === n.cap; if (!c && z < 1.15) continue; const h = towns3.get(t.id)?.h || 20; lab(z < 1.5 && c ? n.short : t.n, t.x, t.y, h + 5, c ? (z < .5 ? 12 : 16) : 13, c ? '#fff3cf' : '#fff'); if (t.sor > 50 || t.sg > 0) { const q = proj(t.x, t.y, h + 2); if (q.ok) { x.fillStyle = t.sg > 0 ? '#ff7a3c' : '#9a5cff'; x.beginPath(); x.arc(q.x, q.y + 5, 4, 0, 7); x.fill(); } } }
  if (z > .8) { for (const d of G.dung) lab(d.n, d.x, d.y, ground(d.x, d.y) + 12, 12.5, '#e2c6ff'); } lab(ABYSS.n, ABYSS.x, ABYSS.y - ABYSS.r, 8, 13, '#cfeeff'); lab(SKY.n, SKY.x, SKY.y, SKY.h + 34, 13, '#fff'); if (z > .6) { lab(ATOLL.n, ATOLL.x, ATOLL.y - ATOLL.r, 8, 13, '#cfeeff'); lab('Алдан мэлхий', R.tp.x, R.tp.y, 26, 13, '#dff5b5'); lab(BRIDGE.n, (BRIDGE.a[0] + BRIDGE.b[0]) / 2, (BRIDGE.a[1] + BRIDGE.b[1]) / 2, 24, 13, '#fff'); }
  if (z < 1.4 && VW > 560) for (const [n, a, b] of SEAS) { const q = proj(a, b, 0); if (q.ok && fits(q, n.length * 9, 14)) { x.globalAlpha = .8; x.font = `italic ${15 * clamp(z / .6, .8, 1.4)}px "Alegreya Sans", sans-serif`; x.fillStyle = '#bfe4ff'; x.fillText(n, q.x, q.y); x.globalAlpha = 1; } }
  if (z > 1.9) { const near = []; for (const s of G.souls) { if (s.dead) continue; const p = VP.get(s.id); if (p && Math.abs(p.x - cam.x) < 260 / z * 2 && Math.abs(p.y - cam.y) < 260 / z * 2) near.push([s, p]); } near.sort((a, b) => (b[0].job === 'ruler') - (a[0].job === 'ruler') || b[0].fame - a[0].fame); for (const [s, p] of near.slice(0, z > 3.5 ? 70 : 28)) lab(titleOf(s) + s.n, p.x, p.y, ground(p.x, p.y) + 9 * clamp(1.7 / z, .62, 1.5), 12.5, s.fame > 45 ? '#ffe9a3' : '#fff'); }
  for (const d of G.relics) if (!d.o && !d.d && d.x) { const q = proj(d.x, d.y, ground(d.x, d.y) + 3); if (q.ok) { x.fillStyle = '#ffe9a399'; x.beginPath(); x.arc(q.x, q.y, 7, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(q.x, q.y, 2.5, 0, 7); x.fill(); } }
  effects(x, now); if (tool && hover) circle(hover.x, hover.y, GOD[tool]?.r || 30, 1);
}
function circle(a, b, r, dash) { cx.strokeStyle = '#ff6b4a'; cx.lineWidth = 3; if (dash) cx.setLineDash([8, 6]); cx.beginPath(); for (let i = 0; i <= 36; i++) { const t = i / 36 * 6.2832, X = a + Math.cos(t) * r, Y = b + Math.sin(t) * r, q = proj(X, Y, ground(X, Y) + .5); i ? cx.lineTo(q.x, q.y) : cx.moveTo(q.x, q.y); } cx.stroke(); cx.setLineDash([]); }
function tri(c, x, y, w, h, f) { c.fillStyle = f; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x, y - h); c.lineTo(x + w, y); c.fill(); }
function blob(c, x, y, r, f, ry = r) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); }
function effects(x, now) {
  if (R.fx.length > 70) R.fx.splice(0, R.fx.length - 70); R.fx = R.fx.filter(f => now - f.t < 1600);
  for (const f of R.fx) { const k = clamp((now - f.t) / (f.type === 'clash' || f.type === 'bolt' ? 600 : 1600)); if (k >= 1) continue; const q = proj(f.x, f.y, ground(f.x, f.y) + 2); if (!q.ok) continue; x.save(); x.translate(q.x, q.y); const s = Math.max(.55, q.k); x.scale(s, s); x.globalAlpha = 1 - k;
    if (f.type === 'glow') { const g = x.createLinearGradient(0, -160, 0, 0); g.addColorStop(0, '#fff0'); g.addColorStop(1, f.c); x.fillStyle = g; x.fillRect(-14 * (1 - k * .5), -160, 28 * (1 - k * .5), 160); x.strokeStyle = f.c; x.lineWidth = 2; x.beginPath(); x.ellipse(0, 0, 50 * k, 26 * k, 0, 0, 7); x.stroke(); }
    else if (f.type === 'clash') { x.strokeStyle = f.c; x.lineWidth = 1.8; x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3; x.moveTo(Math.cos(a) * 3, -5 + Math.sin(a) * 3); x.lineTo(Math.cos(a) * (6 + k * 10), -5 + Math.sin(a) * (6 + k * 10)); } x.stroke(); }
    else if (f.type === 'fire') { for (let i = 0; i < 5; i++) tri(x, -12 + i * 6, 0, 3.4, 8 + ((i * 7) % 5) + k * 14, f.c || '#ff7a3c'); }
    else if (f.type === 'bolt') { x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(22, -190); x.lineTo(-8, -110); x.lineTo(10, -95); x.lineTo(0, 0); x.stroke(); blob(x, 0, 0, 14 * (1 - k), '#dff4ff'); }
    else if (f.type === 'rain') { x.strokeStyle = '#a8e2ff'; x.lineWidth = .9; x.beginPath(); for (let i = 0; i < 50; i++) { const a = (i * 37 % 100 - 50), b = ((i * 61 + k * 400) % 100) - 90; x.moveTo(a, b); x.lineTo(a - 2, b + 8); } x.stroke(); blob(x, 0, -95, 50, '#dfeaf0', 14); }
    else if (f.type === 'meteor') { if (k < .35) { const p = k / .35; x.strokeStyle = '#ff7a3c'; x.lineWidth = 7; x.beginPath(); x.moveTo(200 * (1 - p), -300 * (1 - p)); x.lineTo(200 * (1 - p) + 40, -300 * (1 - p) - 60); x.stroke(); blob(x, 200 * (1 - p), -300 * (1 - p), 9, '#ffb35c'); } else { blob(x, 0, 0, 70 * k, '#ff8a3caa', 42 * k); blob(x, 0, 0, 40 * k, '#fff3c4aa', 24 * k); } }
    else if (f.type === 'dark') blob(x, 0, 0, 46 * k, '#4a1d78', 26 * k);
    x.restore(); }
}
