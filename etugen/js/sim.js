// Симуляци: сүнс бүр өөрөө бодож шийднэ. 1 жил = 48 алхам (12 сар × 4 долоо хоног)
const TPY = 48, year = () => Math.floor(G.t / TPY), moy = () => Math.floor(G.t % TPY / 4);
const ageOf = s => (G.t - s.b) / TPY, nat = id => G.nations[id], town = id => R.towns.get(id), soul = id => R.byId.get(id), race = s => RACES[s.r];
const full = s => s.h && !s.n.startsWith(s.h + ' ') ? s.n + ' ' + s.h : s.n, alive = id => R.byId.has(id);
// Монгол нөхцөл (эгшиг зохицол)
const back = n => { const m = n.toLowerCase().match(/[аоуяёыэөүеию]/g); return m ? /[аоуяёы]/.test(m.join('')) : false; };
const vow = n => /[аоуяёыэөүеию]$/i.test(n);
const gen = n => n + (vow(n) ? '-гийн' : back(n) ? '-ын' : '-ийн'), acc = n => n + (vow(n) ? '-г' : back(n) ? '-ыг' : '-ийг'), dat = n => n + '-д', com = n => n + (back(n) ? '-тай' : '-тэй'), abl = n => n + (back(n) ? '-аас' : '-ээс');
const nameOf = id => { const s = soul(id); return s ? full(s) : G.dead[id]?.[0] || 'үл мэдэгдэх хүн'; };

function log(k, m, o = {}) { const e = { t: G.t, k, m, x: o.x, y: o.y, s: o.s, n: o.n, big: o.big ? 1 : 0, w: weigh(k, m, o.big) }; G.log.push(e); if (G.log.length > 700) G.log.splice(0, 100); if (o.big) { G.annals.push([G.t, k, m, e.w, o.s || 0, o.x | 0, o.y | 0]); if (G.annals.length > 700) { let i = G.annals.findIndex(a => (a[3] || 2) < 4); G.annals.splice(i < 0 || i > 500 ? 0 : i, 1); } } R.onLog?.(e); }
function rem(s, m, mood = 0) { s.mem.push([G.t, m]); if (s.mem.length > 26) s.mem.splice(1, 1); s.mood = clamp(s.mood + mood, 0, 100); }
function effect(type, x, y, c) { R.fx?.push({ type, x, y, c, t: performance.now() }); }

// ---------- Сүнс төрөх ----------
function inheritEl(fa, mo, c, x, y) { if (fa && chance(.38)) return fa.el; if (mo && chance(.5)) return mo.el; if (chance(.5)) return c.el; if (chance(.03)) return 'dark'; const a = terrain(x, y).arm; return LANDS[a].e; }
function mkSoul(o) {
  const tw = town(o.home), c = CULT[o.c || tw.c], fa = o.fa && soul(o.fa), mo = o.mo && soul(o.mo), sx = o.sx || (chance(.5) ? 'm' : 'f');
  const r = o.r || (fa && mo ? pick([fa.r, mo.r]) : c.race);
  const p = TRAITS.map((_, i) => clamp(fa && mo ? (fa.p[i] + mo.p[i]) / 2 + (rnd() - .5) * .5 : rnd() * .5 + rnd() * .5));
  const st = chance(.004) ? 5 : chance(.03) ? 4 : chance(.13) ? 3 : chance(.4) ? 2 : 1;
  const s = { id: ++G.ids, n: o.n || pick(c[sx]), h: o.h ?? (fa?.h || mo?.h || pick(c.h)), r, sx, c: o.c || tw.c, k: tw.k, home: tw.id, b: Math.floor(G.t - (o.age || 0) * TPY),
    p: o.p || p, el: o.el || inheritEl(fa, mo, c, tw.x, tw.y), st: o.st || st, pow: 3 + rnd() * 4, gold: ri(1, 20), fame: 0, job: 'child', goal: null, x: tw.x + ri(-9, 9), y: tw.y + ri(-9, 9),
    sp: 0, fa: o.fa || 0, mo: o.mo || 0, ch: [], rel: {}, mem: [], mood: 60, act: 'rest', until: 0, tx: 0, ty: 0, why: [], rl: [] };
  G.souls.push(s); R.byId.set(s.id, s); (R.byHome.get(s.home) || R.byHome.set(s.home, []).get(s.home)).push(s);
  const lin = fa?.lg || fa?.lin || mo?.lg || mo?.lin; if (lin) s.lin = lin; innate(s); if (o.age >= race(s).adult) grow(s, true);
  if (o.age) s.pow = (6 + Math.min(o.age, 40) * .45) * (.6 + s.st * .28) * race(s).pow * (['warrior', 'mage', 'adventurer'].includes(s.job) ? 1.5 : 1) * (has(s, 'giant') ? 1.15 : 1); if (o.age >= race(s).adult) awaken(s);
  return s;
}
function grow(s, quiet) {
  const c = CULT[s.c], [am, br, ki, cu, fa, gr] = s.p, w = { farmer: 2, smith: 1, merchant: .6 + gr * 2, warrior: .5 + br * 2, mage: s.st >= 3 ? 3 : .5, scholar: .4 + cu * 2, priest: fa * 1.5, hunter: 1, artist: cu + .2, sailor: .3, adventurer: br * cu * 2, herder: .3 };
  for (const k in c.bias) w[k] = (w[k] || 1) + c.bias[k];
  if (!quiet) { const fs = soul(s.fa); if (fs && w[fs.job]) w[fs.job] += 2; }
  let q = 0; for (const k in w) q += w[k]; q *= rnd(); for (const k in w) if ((q -= w[k]) <= 0) { s.job = k; break; }
  if (s.job === 'child') s.job = 'farmer';
  s.goal = pickGoal(s);
  if (!quiet) { bloodline(s); awaken(s); if (s.tq) rem(s, `Өвөрмөц чадвар минь илэрлээ: «${s.tq.n}».`, 8);
    rem(s, `Гримуар минь сэрлээ: ${ELEM[s.el].n}, ${s.st} навчит. Би ${GOALS[s.goal].toLowerCase()} хүсэлтэй.`, 5);
    if (s.st === 5) { log('magic', `Таван навчит гримуар! ${full(s)} (${RACES[s.r].n}, ${nat(s.k).short}) ер бусын ${ELEM[s.el].n.toLowerCase()} хүчтэй сэрлээ`, { ...pos(s), s: s.id, big: 1 }); s.fame += 20; effect('glow', s.x, s.y, ELEM[s.el].c); }
  }
}
function pickGoal(s) {
  const [am, br, ki, cu, fa, gr, lo, an] = s.p, w = { throne: am ** 3 * 1.2, power: br * am, explore: cu * .9, family: ki * .9, wealth: gr * .9, lore: cu * (s.job === 'mage' || s.job === 'scholar' ? 1.4 : .4), peace: (1 - am) * .8, relic: cu * br * .8, hero: br * ki * 1.2, truth: cu * fa * .35, revenge: s.foe ? an * 3 : 0 };
  let q = 0; for (const k in w) q += w[k]; q *= rnd(); for (const k in w) if ((q -= w[k]) <= 0) return k; return 'peace';
}
const pos = s => ({ x: s.x, y: s.y });
const powOf = s => { let p = (s.hl || 0) + s.pow * (.7 + .3 * G.law.magic); for (const i of s.rl) p += RELICS[i][2]; const a = ageOf(s) / (race(s).life * (s.lf || 1)); return p * (a > .7 ? 1.35 - a * .5 : 1); };

function kill(s, why, by) {
  if (!alive(s.id)) return; R.byId.delete(s.id); s.dead = 1; G.stat.deaths++;
  G.dead[s.id] = [full(s), s.b, G.t, why, s.fame | 0, s.fa, s.mo, s.h]; const hs = R.byHome.get(s.home); if (hs) { const i = hs.indexOf(s); if (i >= 0) hs.splice(i, 1); }
  const sp = soul(s.sp); if (sp) { sp.sp = 0; rem(sp, `Ханиа алдлаа. ${s.n} (${why}). Зүрх минь хөндий үлдлээ.`, -35); }
  for (const c of s.ch) { const q = soul(c); if (q) { rem(q, `${s.sx === 'm' ? 'Аав' : 'Ээж'} ${s.n} нас барав: ${why}.`, -22); if (by && alive(by.id) && q.p[7] > .4) { q.foe = by.id; q.goal = 'revenge'; rem(q, `${gen(full(by))} нэрийг би хэзээ ч мартахгүй.`); } } }
  if (by) for (const pid of [s.fa, s.mo]) { const q = soul(pid); if (q) { q.foe = by.id; rem(q, `Хүүхдийг минь ${full(by)} хороолоо.`, -45); } }
  for (const i of s.rl) { const heir = by && alive(by.id) && !by.mon ? by : s.ch.map(soul).find(Boolean); giveRelic(i, heir, s); }
  deepKill(s, why, by); const t = town(s.home); if (t) t.sor += s.fame > 40 ? 6 : 1;
  if (s.fame > 45) log('soul', `${full(s)} нас барав (${Math.floor(ageOf(s))} нас). Шалтгаан: ${why}`, { ...pos(s), n: s.k, big: s.fame > 90 });
  const n = nat(s.k); if (n && n.ruler === s.id) succeed(n, s, why);
}
function giveRelic(i, s, from) { const r = G.relics[i]; if (s && s.rl) { s.rl.push(i); r.o = s.id; r.x = 0; rem(s, `«${RELICS[i][0]}» одоо минийх.`, 15); s.fame += 15; } else { const p = from || randLand(); r.o = 0; r.x = p.x; r.y = p.y; } }
const randLand = () => { for (let i = 0; i < 400; i++) { const x = rnd() * W, y = rnd() * H; if (isLand(x, y)) return { x, y }; } return { x: CX, y: CY }; };

// duel() нь deep.js-д

// ---------- Хот, улс ----------
function mkTown(x, y, k, c, folk, name) {
  const used = new Set(G.towns.map(t => t.n)); name ||= CULT[c].t.find(n => !used.has(n)) || ('Шинэ-' + CULT[c].t.find(n => !used.has('Шинэ-' + n)) || CULT[c].t[0]); if (/undefined/.test(name)) name = 'Алс-' + pick(CULT[c].t) + '-' + ri(2, 99);
  const t = { id: ++G.ids, n: name, x, y, k, c, folk, sor: 10, loy: 70, wal: 1, fert: fertAt(x, y), sea: coastal(x, y), born: G.t };
  G.towns.push(t); R.towns.set(t.id, t); R.byHome.set(t.id, []); G.dirty = 1; return t;
}
function mkNation(c, name, short, col, cap, rulerId) {
  const id = ++G.nid, C = CULT[c]; G.nations[id] = { id, c, name, short, col, cap: cap?.id, ruler: rulerId || 0, el: C.el, born: G.t, gold: 60, stab: 70, tech: { agri: 0, war: 0, sail: 0, magic: 0, craft: 0 }, rel: {}, ally: [], think: 'Шинэ улс төрлөө.', wes: 0, hist: [], won: 0, lost: 0 };
  return G.nations[id];
}
const alivNats = () => Object.values(G.nations).filter(n => !n.end), townsOf = n => G.towns.filter(t => t.k === n.id), folkOf = n => { let f = 0; for (const t of G.towns) if (t.k === n.id) f += t.folk; return f; };
const relN = (a, b) => a.rel[b.id] ?? 0, setRel = (a, b, v) => { a.rel[b.id] = b.rel[a.id] = clamp(v, -100, 100); };
const atWar = (a, b) => G.wars.some(w => (w.a === a && w.b === b) || (w.a === b && w.b === a)), warsOf = n => G.wars.filter(w => w.a === n.id || w.b === n.id);
const hist = (n, m) => { n.hist.push([G.t, m]); if (n.hist.length > 60) n.hist.shift(); };
const titleOf = s => { const n = nat(s.k); return n && n.ruler === s.id ? CULT[n.c].title + ' ' : ''; };

function succeed(n, old, why) {
  const C = CULT[n.c], all = G.souls.filter(s => !s.dead && s.k === n.id && ageOf(s) >= race(s).adult * .8), own = s => (s.c === n.c ? 1.5 : 1) * (s.r === C.race ? 1.3 : 1), max = f => all.reduce((b, s) => !b || f(s) * own(s) > f(b) * own(b) ? s : b, null);
  let h, crisis = false;
  const kids = (old?.ch || []).map(soul).filter(s => s && s.k === n.id).sort((a, b) => a.b - b.b);
  if (C.succ === 'blood') { h = kids[0] || all.find(s => old && s.h === old.h); if (!h) { crisis = true; h = max(s => s.fame + s.p[0] * 30 + s.gold * .1); } else if (kids[1] && kids[1].p[0] > .72 && ageOf(h) < 20) crisis = true; }
  else if (C.succ === 'duel') h = max(powOf); else if (C.succ === 'wise') h = max(s => s.p[3] * 40 + s.p[2] * 20 + s.fame * .5 + ageOf(s) / race(s).life * 30); else h = max(s => s.fame + s.p[0] * 25 + s.p[1] * 15 + (old && s.h === old.h ? 15 : 0));
  if (!h) { const t = town(n.cap) || townsOf(n)[0]; if (!t) return; h = mkSoul({ home: t.id, age: ri(20, 40) + race({ r: C.race }).adult - 16 }); }
  crown(n, h, `${C.succN}`); if (crisis) { n.stab -= 25; civil(n, h); }
}
function crown(n, h, how) {
  if (h.crew) ashore(h); n.ruler = h.id; h.job = 'ruler'; h.fame += 25; h.pow += 5; const cap = town(n.cap); if (cap) moveHome(h, cap); h.act = 'rest'; h.until = 0; if (h.goal === 'throne') { rem(h, 'Мөрөөдөл минь биеллээ. Титэм миний толгой дээр байна.', 30); h.goal = h.p[0] > .6 ? 'power' : 'peace'; }
  rem(h, `Би ${gen(n.short)} ${CULT[n.c].title} боллоо (${how}).`, 10); hist(n, `${full(h)} ширээнд суув (${how})`);
  log('state', `${full(h)} ${gen(n.short)} ${CULT[n.c].title.toLowerCase()} боллоо. ${how}`, { ...pos(h), s: h.id, n: n.id, big: 1 });
}
function civil(n, h) {
  const ts = townsOf(n).filter(t => t.id !== n.cap); if (ts.length < 2 || alivNats().length > 30) return;
  const rival = G.souls.find(s => !s.dead && s.k === n.id && s.id !== h.id && s.p[0] > .6 && ageOf(s) > race(s).adult); if (rival && chance(.6)) secede(n, ts.sort((a, b) => a.loy - b.loy)[0], rival, 'ширээний төлөөх иргэний дайн');
}
function secede(n, t, lead, why) {
  const kin = alivNats().find(q => q.orig && q.c === t.c && q.id !== n.id); if (kin) { takeTown(t, kin); t.loy = 90; setRel(n, kin, relN(n, kin) - 40); hist(kin, `${t.n} эх орондоо нэгдэв`); log('state', `${t.n} хот ${abl(n.short)} босож, эх орон ${kin.short} руугаа нэгдлээ`, { x: t.x, y: t.y, n: kin.id, big: 1 }); return; }
  const old = Object.values(G.nations).find(q => q.end && q.c === t.c && q.id !== n.id && q.orig), C = CULT[t.c]; let m;
  if (old && t.c !== n.c) { m = old; m.end = 0; m.cap = t.id; m.stab = 75; m.gold = 50; m.ally = []; log('state', `${m.name} үнснээсээ дахин мандлаа! ${t.n} хот ${abl(n.short)} чөлөөлөгдөв`, { x: t.x, y: t.y, n: m.id, big: 1 }); }
  else { const cols = ['#c96bd6', '#6bd6a8', '#d6a26b', '#8a8fe8', '#d66b8f', '#9fb04a', '#4aa3b0', '#b06a4a']; m = mkNation(t.c, `${lead.h} ${pick(['Вант Улс', 'Гүрэн', 'Чөлөөт Хот', 'Холбоо'])}`, lead.h, pick(cols), t); m.tech = { ...n.tech }; m.era = n.era; m.sci = n.sci || 0; log('state', `${t.n} хот ${abl(n.short)} тусгаарлаж «${m.name}» байгуулагдлаа. Шалтгаан: ${why}`, { x: t.x, y: t.y, n: m.id, big: 1 }); }
  takeTown(t, m); m.cap = t.id; t.loy = 85; lead.k = m.id; moveHome(lead, t); crown(m, lead, 'бослого'); setRel(n, m, -70); if (chance(.3) && !G.law.noWar) declare(n, m, 'Урвагчдыг дарах');
}
function takeTown(t, n) { const o = nat(t.k); t.k = n.id; for (const s of R.byHome.get(t.id) || []) s.k = n.id; G.dirty = 1; if (o && !o.end) { const ts = townsOf(o); if (!ts.length) fall(o, n); else if (o.cap === t.id) { o.cap = ts.sort((a, b) => b.folk - a.folk)[0].id; o.stab -= 20; hist(o, 'Нийслэлээ алдлаа'); const r = soul(o.ruler); if (r) { r.k = o.id; moveHome(r, town(o.cap)); } else succeed(o); } } }
function fall(o, by) { o.end = G.t; G.wars = G.wars.filter(w => w.a !== o.id && w.b !== o.id); G.armies = G.armies.filter(a => a.k !== o.id); for (const n of alivNats()) n.ally = n.ally.filter(i => i !== o.id); hist(o, `${by.short} эзлэн мөхөөв`); log('state', `${o.name} мөхлөө. Сүүлчийн хот нь ${gen(by.short)} гарт оров`, { n: by.id, big: 1 }); const r = soul(o.ruler); o.ruler = 0; if (r) { r.job = 'outlaw'; r.goal = 'revenge'; r.foe = by.ruler; rem(r, `Улс минь мөхлөө. ${by.short} үүнийхээ төлөөсийг төлнө.`, -50); } }
function moveHome(s, t) { const a = R.byHome.get(s.home), i = a ? a.indexOf(s) : -1; if (i >= 0) a.splice(i, 1); s.home = t.id; s.k = t.k; (R.byHome.get(t.id) || R.byHome.set(t.id, []).get(t.id)).push(s); if (dist(s, t) > 30) go(s, t.x, t.y); }

// ---------- Хүний оюун ухаан ----------
const go = (s, x, y) => { s.tx = x + ri(-7, 7); s.ty = y + ri(-7, 7); };
const ACTN = { rest: 'Амарч байна', work: 'Ажиллаж байна', train: 'Бэлтгэл хийж байна', love: 'Хайр дурлалаа хөөж байна', friend: 'Хүмүүстэй ярилцаж байна', travel: 'Аялж байна', quest: 'Агуй, балгас руу явж байна', trade: 'Худалдааны аянд явж байна', plot: 'Хуйвалдаж байна', revenge: 'Өшөөгөө авахаар мөрдөж байна', found: 'Шинэ суурин байгуулахаар явж байна', hunt: 'Мангас агнаж байна', pray: 'Бүтээгчид залбирч байна', raid: 'Дээрэм хийж байна', invent: 'Судалгаа хийж байна', migrate: 'Нүүж байна', rule: 'Төрийн хэрэг шийдэж байна', home: 'Гэртээ харьж байна', war: 'Цэргээ удирдаж байна', grail: 'Ариун Аягын дайнд тулалдаж байна' };
function think(s) {
  const [am, br, ki, cu, fa, gr, lo, an] = s.p, A = ageOf(s), L = race(s), t = town(s.home); if (!t) { const q = pick(G.towns); if (q) moveHome(s, q); return; }
  const n = nat(s.k), g = s.goal, mates = R.byHome.get(s.home), o = [], add = (a, u, r, d) => { if (u > .02) o.push([a, u, r, d]); };
  const free = s.free || !G.law.noKill;
  add('rest', .25 + (A / L.life > .7 ? .5 : 0) + (g === 'peace' ? .25 : 0), A / L.life > .7 ? 'Нас явжээ, бие амрах хэрэгтэй' : 'Түр амсхийе');
  add('work', .55 + gr * .3 + (s.gold < 8 ? .45 : 0) + (g === 'wealth' ? .3 : 0), s.gold < 8 ? 'Мөнгө дуусаж байна' : `${jobN(s)} хүний өдөр тутмын ажил`);
  add('train', br * .45 + (g === 'power' ? .6 : 0) + (g === 'revenge' ? .5 : 0) + (['warrior', 'mage', 'adventurer'].includes(s.job) ? .25 : 0), g === 'revenge' ? 'Одоогийн хүч маань хүрэхгүй' : 'Өчигдрийн өөрөөсөө илүү хүчтэй болно');
  if (!s.sp && A < L.life * .65 && (!has(s, 'lone') || chance(.06))) { const c = mates.filter(q => q.sx !== s.sx && !q.sp && ageOf(q) >= RACES[q.r].adult && ageOf(q) < RACES[q.r].life * .65 && Math.abs(ageOf(q) / RACES[q.r].life - A / L.life) < .25 && q.fa !== s.id && q.mo !== s.id && !(q.fa && q.fa === s.fa)); if (c.length) { const b = c.reduce((b, q) => (s.rel[q.id] || 0) > (s.rel[b.id] || 0) ? q : b, pick(c)); add('love', .5 + ki * .4 + (g === 'family' ? .5 : 0), `${gen(b.n)} тухай бодохоо больж чадахгүй нь`, b.id); } else add('migrate', .18 + (g === 'family' ? .3 : 0), 'Энэ хотод миний хань байхгүй юм шиг'); }
  if (mates.length > 1) add('friend', .25 + ki * .35 + (s.mood < 35 ? .3 : 0), s.mood < 35 ? 'Ганцаардаж байна' : 'Хүнтэй ярилцмаар байна');
  add('travel', cu * .4 + (g === 'explore' ? .55 : 0) + (s.job === 'sailor' ? .3 : 0), 'Тэнгэрийн хаяаны цаана юу байгааг мэдмээр байна');
  const P = powOf(s);
  if (P > 22) add('quest', br * cu * .6 + (g === 'relic' ? .6 : 0) + (s.job === 'adventurer' ? .35 : 0), 'Эртний балгасд домогт эрдэнэ нуугдаж байгаа гэнэ');
  if (s.job === 'merchant' || s.gold > 60) add('trade', gr * .5 + (s.job === 'merchant' ? .5 : 0) + (g === 'wealth' ? .3 : 0), 'Хөрш хотод үнэ өндөр байгаа');
  if (G.mons.length && P > 25) { let m = null, b = 260; for (const q of G.mons) { const d = dist(q, s); if (d < b && P > q.pow * .4) { b = d; m = q; } } if (m) add('hunt', br * .55 + (g === 'hero' ? .7 : 0) + (s.guild ? .3 : 0), `${acc(m.n)} зогсоохгүй бол хүмүүс үхнэ`, m.id); }
  add('pray', fa * .35 + G.belief / 400 + (g === 'truth' ? .5 : 0) + (s.mood < 25 ? .25 : 0), 'Бүтээгч намайг сонсож байгаа болов уу?');
  const ru = soul(n.ruler);
  if (ru && ru !== s && A >= L.adult && !s.exile) { const u = am * am * .4 + (g === 'throne' ? .45 : 0) + (ru.p[2] < .3 ? .1 : 0) - lo * .4 - n.stab / 250 + (s.rel[ru.id] < -20 ? .25 : 0); if (free && (u > .2)) add('plot', u, `${titleOf(ru)}${ru.n} энэ ширээнд тохирохгүй. Би илүү чадна`); }
  if (s.foe && alive(s.foe) && free) { const f = soul(s.foe), ok = P > powOf(f) * .65; if (ok) add('revenge', an * .5 + (g === 'revenge' ? .7 : .1), `${acc(full(f))} хаана ч нуугдсан олно`, f.id); } else if (s.foe && !alive(s.foe)) { s.foe = 0; if (g === 'revenge') { s.goal = 'peace'; rem(s, 'Өшөө авах хүн минь алга болжээ. Одоо би юуны төлөө амьдрах вэ?'); } }
  if (s.job !== 'ruler' && t.folk > 3200 && G.towns.length < 105 && (R.nt?.[s.k] || 0) < 12) add('found', am * cu * .5 + (t.folk > 9000 ? .18 : 0), `${t.n} хэт бөөгнөрчээ. Шинэ газар шинэ амьдрал бий`);
  if (free && (s.job === 'outlaw' || (gr > .75 && ki < .3))) add('raid', (s.job === 'outlaw' ? .7 : .1) + gr * .3, 'Бусдын алт миний халаасанд илүү гоё харагдана');
  if (s.job === 'scholar' || s.job === 'mage' || s.job === 'smith' || g === 'lore') add('invent', cu * .55 + (g === 'lore' ? .5 : 0), 'Нэг зүйлийг нээхэд ойрхон байна');
  if (t.sor > 60) add('migrate', .3 + (1 - br) * .4, `${t.n} хараал, уй гашууд дарагджээ`);
  if (s.job === 'ruler') { for (const q of o) q[1] *= .4; add('rule', .9 + am * .4, 'Улс орон намайг хүлээж байна'); }
  deepThink(s, add, P, A, L);
  for (const q of o) q[3] === undefined && (q[3] = 0);
  let top = o.map(q => [q, q[1] * (.72 + rnd() * .56) * (q[0] === s.act ? .85 : 1)]).sort((a, b) => b[1] - a[1]);
  const c = top[0][0]; s.why = top.slice(0, 3).map(q => [q[0][0], Math.round(q[0][1] * 100), q[0][2]]); begin(s, c[0], c[3]);
}
function begin(s, a, d) {
  s.act = a; s.d = d; s.until = G.t + ri(5, 12); const t = town(s.home);
  const other = () => { const near = G.towns.filter(q => q.id !== t.id && !atWar(q.k, s.k)).sort((p, q) => dist(p, s) - dist(q, s)); return near[Math.floor(rnd() * rnd() * Math.min(near.length, s.goal === 'explore' ? 40 : 14))]; };
  if (a === 'travel' || a === 'trade' || a === 'migrate') { const q = other(); if (!q) { s.act = 'rest'; return; } s.d = q.id; go(s, q.x, q.y); }
  else if (a === 'quest') { const q = G.dung.slice().sort((p, q) => dist(p, s) - dist(q, s))[ri(0, 3)]; s.d = q.id; go(s, q.x, q.y); }
  else if (a === 'hunt') { const m = G.mons.find(q => q.id === d); if (m) go(s, m.x, m.y); }
  else if (a === 'revenge') { const f = soul(d); go(s, f.x, f.y); }
  else if (a === 'raid') { const q = other(); if (q) { s.d = q.id; go(s, q.x, q.y); } }
  else if (a === 'found') { for (let i = 0; i < 40; i++) { const A = rnd() * 6.28, r = 55 + rnd() * (nat(s.k).tech.sail > 1 ? 330 : nat(s.k).tech.sail > .5 ? 190 : 100), x = t.x + Math.cos(A) * r, y = t.y + Math.sin(A) * r; if (isLand(x, y) && biomeAt(x, y) !== 12 && fertAt(x, y) > .4 && !G.towns.some(q => Math.hypot(q.x - x, q.y - y) < 46)) { s.fx = x; s.fy = y; go(s, x, y); return; } } s.act = 'work'; }
  else if (dist(s, t) > 26) { go(s, t.x, t.y); if (a !== 'rest') { s.act = 'home'; } }
}
const faraway = { travel: 1, trade: 1, migrate: 1, quest: 1, hunt: 1, revenge: 1, raid: 1, found: 1, home: 1 };
function finish(s) {
  const t = town(s.home), n = nat(s.k); if (!t) return think(s);
  switch (s.act) {
    case 'work': { s.gold += 2 + s.p[5] * 2; n.gold += .25; if (s.job === 'priest') t.sor -= 1.5; if (s.job === 'hunter') s.pow += .3; if (s.job === 'scholar') n.tech.craft += .0004; if (s.job === 'smith') n.tech.war += .0004; if (s.job === 'farmer' || s.job === 'herder') { n.tech.agri += .0001; t.folk *= 1.0006; } if (s.job === 'artist') { t.sor -= 1; if (chance(.008)) { s.fame += 12; n.stab = Math.min(100, n.stab + 3); rem(s, 'Амьдралынхаа бүтээлийг дуусгалаа.', 20); log('soul', `${full(s)} ${dat(t.n)} ${pick(['туульс', 'хөшөө', 'уран зураг', 'дуурь', 'сүм', 'үлгэрийн ном'])} туурвилаа: «${pick(['Модны Дуулал', 'Үнс ба Сарнай', 'Живсэн Тив', 'Сүүлчийн Өвөл', 'Хаадын Нойр', 'Бүтээгчид Бичсэн Захиа', 'Нүүдэл', 'Хоёр Сар'])}»`, { ...pos(s), s: s.id }); } } break; }
    case 'train': s.pow += (.25 + s.st * .22) * (s.goal === 'power' ? 1.4 : 1) * (s.pow > 130 ? .12 : s.pow > 80 ? .3 : 1); if (s.goal === 'power' && s.pow > 150 && !s.leg) { s.leg = 1; s.fame += 30; rem(s, 'Миний зиндаанд хүрэх хүн цөөхөн үлджээ.', 20); log('magic', `${full(s)} домогт зиндаанд хүрлээ. Хүч ${Math.round(powOf(s))}`, { ...pos(s), s: s.id, big: 1 }); } break;
    case 'love': { const q = soul(s.d); if (!q || q.sp || s.sp || q.home !== s.home) break; let v = (s.rel[q.id] || 0) + 14 + Math.round(12 * (1 - Math.abs(s.p[2] - q.p[2]) - Math.abs(s.p[3] - q.p[3]) * .5)); s.rel[q.id] = v; q.rel[s.id] = (q.rel[s.id] || 0) + 10 + ri(-6, 8);
      if (v > 50 && q.rel[s.id] > 25) { s.sp = q.id; q.sp = s.id; wed(s, q); rem(s, `${com(full(q))} гэрлэлээ.`, 30); rem(q, `${com(full(s))} гэрлэлээ.`, 30); if (s.fame + q.fame > 50 || s.job === 'ruler' || q.job === 'ruler') log('soul', `${titleOf(s)}${full(s)}, ${titleOf(q)}${full(q)} нар хуримаа хийлээ`, { ...pos(t), s: s.id }); } else if (q.rel[s.id] < -5) { rem(s, `${q.n} надаас татгалзлаа.`, -18); s.rel[q.id] = -5; } break; }
    case 'friend': { const m = R.byHome.get(s.home).filter(q => q !== s); if (!m.length) break; const q = pick(m), c = 10 - (Math.abs(s.p[2] - q.p[2]) + Math.abs(s.p[6] - q.p[6]) + Math.abs(s.p[4] - q.p[4])) * 12 - (chance(s.p[7] * .2) ? 15 : 0), v = clamp((s.rel[q.id] || 0) + c, -100, 100), was = s.rel[q.id] || 0; s.rel[q.id] = v; q.rel[s.id] = clamp((q.rel[s.id] || 0) + c * .8, -100, 100); s.mood = clamp(s.mood + c * .6, 0, 100);
      if (was < 40 && v >= 40) { rem(s, `${full(q)} миний жинхэнэ найз боллоо.`, 10); } if (was > -40 && v <= -40) { rem(s, `${com(full(q))} би хэзээ ч эвлэрэхгүй.`, -8); if (s.p[7] > .7) s.foe = q.id; }
      if (v > 50 && q.goal !== s.goal && chance(.06) && q.goal !== 'revenge' && q.job !== 'ruler') { q.goal = s.goal; rem(q, `${s.n} миний бодлыг өөрчиллөө. Одоо би ${(GOALS[s.goal] || GOALS.peace).toLowerCase()} замыг сонгоно.`); }
      const ks = Object.keys(s.rel); if (ks.length > 14) { let w = ks[0]; for (const k of ks) if (Math.abs(s.rel[k]) < Math.abs(s.rel[w]) || !alive(+k)) w = k; delete s.rel[w]; } break; }
    case 'travel': { const q = town(s.d); if (q && dist(s, q) < 20) { s.seen = (s.seen || 0) + 1; rem(s, `${q.n} (${nat(q.k).short}) хотыг үзлээ. ${pick(['Тэдний хоол хачин юмаа.', 'Хүмүүс нь найрсаг.', 'Ханан дээр нь миний нутгийн тухай дуу байлаа.', 'Одод эндээс өөр харагдана.', 'Тэд биднээс айдаг бололтой.'])}`, 8); s.fame += 1; if (s.seen === 25) { s.fame += 30; log('soul', `${full(s)} 25 хотыг тойрч, ертөнцийн анхны бүрэн газрын зургийг зурлаа`, { ...pos(s), s: s.id }); } if (q.k !== s.k && chance(.15 * s.p[3])) { const a = nat(q.k); setRel(n, a, relN(n, a) + 2); } if (chance(.07 + (q.sor < t.sor - 20 ? .2 : 0)) && s.job !== 'ruler') { rem(s, `Би ${dat(q.n)} үлдэхээр шийдлээ.`); moveHome(s, q); } } break; }
    case 'migrate': { const q = town(s.d); if (q && s.job !== 'ruler') { moveHome(s, q); rem(s, `${q.n} миний шинэ гэр.`, 5); } break; }
    case 'trade': { const q = town(s.d); if (q && dist(s, q) < 20) { const v = 6 + dist(t, q) * .04 * (1 + s.p[5]); s.gold += v; n.gold += v * .3; nat(q.k).gold += v * .2; if (q.k !== s.k) { const a = nat(q.k); setRel(n, a, relN(n, a) + 1.5); for (const k in n.tech) if (a.tech[k] > n.tech[k] + .5) n.tech[k] += .002; } if (s.gold > 300 && !s.rich) { s.rich = 1; s.fame += 20; log('soul', `${full(s)} ертөнцийн хамгийн баян худалдаачдын нэг боллоо`, { ...pos(s), s: s.id }); if (s.goal === 'wealth') { rem(s, 'Бүх алт энд байна. Гэвч ширээ хоосон.', 10); s.goal = pick(['family', 'throne', 'peace']); } } } break; }
    case 'quest': { const q = G.dung.find(z => z.id === s.d); if (!q || dist(s, q) > 20) break; const P = powOf(s); if (chance(P * P / (P * P + q.pow * q.pow))) { q.pow *= 1.08; s.pow += 4; s.fame += 8; s.gold += 25; const r = G.relics.findIndex(z => z.d === q.id && !z.o); if (r >= 0 && chance(.09)) { G.relics[r].d = 0; giveRelic(r, s); log('magic', `${full(s)} «${q.n}»-ийг туулж «${RELICS[r][0]}»-ийг оллоо. ${RELICS[r][3]}`, { ...pos(s), s: s.id, big: 1 }); effect('glow', s.x, s.y, ELEM[RELICS[r][1]].c); if (s.goal === 'relic') s.goal = pick(['power', 'throne', 'hero']); } else rem(s, `«${q.n}»-ийг туулж гарлаа. Харанхуйд миний нэрийг дуудаж байсан.`, 10); } else if (chance(.22)) kill(s, `«${q.n}»-д үрэгдсэн`); else { rem(s, `«${q.n}»-аас арайхийн амьд гарлаа.`, -12); s.pow += 1; } break; }
    case 'hunt': { const m = G.mons.find(z => z.id === s.d); if (m && dist(s, m) < 26) fightMon(s, m); break; }
    case 'pray': G.belief = Math.min(100, G.belief + .05); s.mood += 4; if (chance(.012 + (s.goal === 'truth' ? .03 : 0))) { rem(s, 'Мөрөөдөлд минь тэнгэрийн цаанаас хэн нэгэн намайг ажиглаж байлаа. Үнэхээр.', 15); s.fame += 4; if (s.goal === 'truth' && s.p[3] > .6 && !s.free && chance(.15)) { s.free = 1; s.fame += 25; log('magic', `${full(s)} ертөнцийн хуулийг уншлаа: «Бид бүтээгдсэн юм байна.» Түүнийг ямар ч хориг барихгүй болов`, { ...pos(s), s: s.id, big: 1 }); } } break;
    case 'plot': coup(s, n); break;
    case 'revenge': { const f = soul(s.d); if (f && dist(s, f) < 30) { const w = duel(s, f, .75); if (w === s) { s.foe = 0; s.goal = pickGoal(s); rem(s, 'Дууслаа. Гэвч тайвширсангүй.', 0); } if (s.fame > 20 || f.fame > 20) log('soul', `${com(full(f))} өстэй ${full(s)} түүнийг олж тулалдлаа. Ялагч: ${full(w)}`, { ...pos(s), s: w.id }); } else if (f) { go(s, f.x, f.y); s.until = G.t + 4; return; } break; }
    case 'found': if (s.fx && Math.hypot(s.x - s.fx, s.y - s.fy) < 20 && !G.towns.some(q => Math.hypot(q.x - s.fx, q.y - s.fy) < 42)) { const f = Math.min(900, t.folk * .12); t.folk -= f; const q = mkTown(s.fx, s.fy, s.k, s.c, f); moveHome(s, q); const sp = soul(s.sp); if (sp && sp.job !== 'ruler') moveHome(sp, q); s.fame += 18; rem(s, `${acc(q.n)} байгууллаа. Энэ газар намайг санах болно.`, 25); log('state', `${full(s)} ${BIOME[biomeAt(q.x, q.y)][0].toLowerCase()} дунд ${q.n} суурийг үндэслэлээ (${n.short})`, { ...pos(q), s: s.id, n: n.id }); } s.fx = 0; break;
    case 'raid': { const q = town(s.d); if (q && dist(s, q) < 22) { const guard = (R.byHome.get(q.id) || []).filter(z => z.job === 'warrior' && dist(z, q) < 40)[0]; if (guard && chance(.5)) { const w = duel(s, guard, .5); if (w === guard) guard.fame += 4; } else { const g = ri(8, 30); s.gold += g; s.fame += 3; s.bounty = (s.bounty || 0) + g * 1000; nat(q.k).gold -= g * .5; q.sor += 3; rem(s, `${acc(q.n)} дээрэмдлээ. Шагналт үнэ: ${s.bounty.toLocaleString('en')}.`); if (s.job !== 'outlaw' && s.job !== 'ruler') s.job = 'outlaw'; if (s.bounty > 150000 && !s.pk) { s.pk = 1; s.fame += 30; log('soul', `«Далайн хаан» гэж цоллуулсан ${gen(full(s))} толгойд ${s.bounty.toLocaleString('en')} алт зарлалаа`, { ...pos(s), s: s.id, big: 1 }); } } } break; }
    case 'invent': { const k = s.job === 'mage' ? 'magic' : s.job === 'smith' ? pick(['craft', 'war']) : pick(['agri', 'sail', 'craft', 'magic']); if (n) advance(n, k, .0018 * (has(s, 'genius') ? 2.2 : 1) * (.5 + s.p[3]) / (1 + n.tech[k] * .3), s); s.pow += s.job === 'mage' ? .6 : .1; break; }
    case 'rule': s.fame += .2; n.stab = clamp(n.stab + (s.p[2] - .35) * 2, 0, 100); break;
    case 'vow': case 'crew': deepFinish(s); if (s.crew) return; break;
    case 'rest': s.mood = clamp(s.mood + 5, 0, 100); break;
  }
  if (s.dead) return;
  if (!G.guilds.length || (G.guilds.length < 10 && chance(.006))) if (s.job === 'adventurer' && !s.guild && s.fame > 8) { const used = G.guilds.map(g => g.n), nm = GUILDS.find(g => !used.includes(g)); if (nm) { const g = { id: ++G.ids, n: nm, town: t.id, m: s.id, fame: 5, born: G.t }; G.guilds.push(g); s.guild = g.id; rem(s, `«${nm}» гильдийг байгууллаа. Гильд бол гэр бүл.`, 20); log('soul', `${full(s)} ${dat(t.n)} «${nm}» гильдийг нээлээ`, { ...pos(t), s: s.id }); } }
  if (!s.guild && (s.job === 'adventurer' || s.job === 'mage') && chance(.05)) { const g = G.guilds.find(g => g.town === s.home) || (chance(.2) && pick(G.guilds)); if (g) { s.guild = g.id; rem(s, `«${g.n}» гильдэд элслээ.`, 12); } }
  const tw = town(s.home); if (faraway[s.act] && s.act !== 'home' && tw && dist(s, tw) > 26) { s.act = 'home'; go(s, tw.x, tw.y); s.until = G.t + 2; } else think(s);
}
function coup(s, n) {
  const ru = soul(n.ruler); if (!ru || ru === s) return; if (!s.free && G.law.noKill) return;
  s.plot = (s.plot || 0) + 1; if (s.plot < 3) { rem(s, `Ордонд холбоотнууд цуглуулж байна (${s.plot}/3).`); return; } s.plot = 0;
  const P = (powOf(s) + s.fame + s.gold * .2) * (1.3 - n.stab / 100), Q = powOf(ru) + ru.fame + 25;
  if (chance(P / (P + Q * 1.6))) { log('state', `Төрийн эргэлт! ${full(s)} ${acc(full(ru))} ${dat(n.short)} түлхэн унагалаа`, { ...pos(s), s: s.id, n: n.id, big: 1 }); n.ruler = 0; ru.job = 'outlaw'; ru.foe = s.id; rem(ru, `${s.n} надаас бүхнийг авлаа.`, -50); if (chance(.55)) kill(ru, 'төрийн эргэлтээр хөнөөгдсөн', s); n.stab -= 15; crown(n, s, 'төрийн эргэлт'); }
  else { rem(ru, `${full(s)} намайг унагаах гэж оролдлоо.`, -10); log('state', `${gen(full(s))} хуйвалдаан илэрлээ (${n.short})`, { ...pos(s), s: s.id, n: n.id }); if (ru.p[2] < .45) kill(s, 'хуйвалдааны төлөө цаазлагдсан', ru); else { s.job = 'outlaw'; s.exile = 1; s.foe = ru.id; const q = G.towns.filter(z => z.k !== n.id); if (q.length) moveHome(s, pick(q)); rem(s, 'Намайг цөллөө. Би буцаж ирнэ.', -25); } }
}
function advance(n, k, v, s) { const a = Math.floor(n.tech[k]); if (a >= tmax(n)) return; n.tech[k] = Math.min(tmax(n), n.tech[k] + v); if (Math.floor(n.tech[k]) > a) { const nm = TECH[k][1][a]; hist(n, `«${nm}» нээв`); const first = !G.firsts[nm]; G.firsts[nm] ||= [n.id, G.t]; if (s) { s.fame += first ? 30 : 8; rem(s, `«${nm}»-г нээлээ!`, 30); } log('tech', `${n.short}${s ? ', ' + full(s) : ''}: «${nm}» ${first ? 'анх удаа нээгдлээ' : 'эзэмшлээ'}`, { ...(s ? pos(s) : {}), s: s?.id, n: n.id, big: first }); } }

// ---------- Мангас, хараал ----------
function mkMon(type, x, y, n, mul = 1) { const M = MON[type], m = { id: ++G.ids, type, x, y, tx: x, ty: y, pow: M.pow * mul * (.8 + rnd() * .5), n: n || (type === 'curse' ? `${pick(['Уй', 'Айдас', 'Хилэн', 'Атаа', 'Мартагдсан'])} хараал` : `${M.n} ${pick(MONNAMES)}`), mon: 1, born: G.t, k: 0 }; m.hp = m.pow; G.mons.push(m); return m; }
function fightMon(s, m) {
  const P0 = powOf(s), P = P0 * techMul(s, P0, m.pow) * (ELEM[s.el].beats === (m.type === 'dragon' ? 'fire' : 'dark') || (s.el === 'water' && m.type === 'dragon') ? 1.3 : 1); m.hp -= P * (.35 + rnd() * .5); effect('clash', m.x, m.y, ELEM[s.el].c);
  if (m.hp <= 0) { G.mons = G.mons.filter(z => z !== m); s.fame += m.pow * .22; s.pow += m.pow * .07; s.gold += m.pow * .4; rem(s, `${acc(m.n)} дарлаа.`, 20); const g = G.guilds.find(g => g.id === s.guild); if (g) g.fame += m.pow * .1; if (m.type === 'dragon') gain(s, 'slayer'); domain(s); log('magic', `${full(s)}${g ? ` («${g.n}»)` : ''} ${acc(m.n)} ялав${techStr(s)}`, { ...pos(m), s: s.id, big: m.pow > 120 }); if (m.type === 'demon') { s.fame += 100; log('magic', `Харанхуйн эрин дуусав. ${full(s)} ертөнцийн аврагч гэж өргөмжлөгдлөө`, { s: s.id, big: 1 }); for (const t of G.towns) t.sor *= .5; } }
  else if (chance(clamp(m.pow / (m.pow + P * 2.4)) * .5 * saveMul(s))) { m.k++; kill(s, `${com(m.n)} тулалдаж амь үрэгдсэн`); } else { rem(s, `${acc(m.n)} шархдуулаад ухарлаа.`); s.pow += 1.5; }
}
function monsters() {
  for (const m of G.mons) {
    const sp = m.type === 'dragon' ? 6 : m.type === 'demon' ? 3 : 2.5, d = Math.hypot(m.tx - m.x, m.ty - m.y);
    if (d > sp) { const nx = m.x + (m.tx - m.x) / d * sp, ny = m.y + (m.ty - m.y) / d * sp, bi = biomeAt(nx, ny); if ((m.type === 'kraken' && bi > 1) || (m.type === 'worm' && ![2, 10, 11].includes(bi)) || (bi < 2 && ['giant', 'curse', 'demon', 'zombie'].includes(m.type) && m.type !== 'demon')) { m.tx = m.x; m.ty = m.y; } else { m.x = nx; m.y = ny; } }
    else {
      for (const t of G.towns) if (dist(t, m) < 30 && chance(.3)) { const k = Math.min(.12, m.pow / 2200) * (1 - Math.min(.6, nat(t.k).tech.magic * .1)); t.folk *= 1 - k; t.sor += 4; G.stat.mon += t.folk * k; if (m.type === 'curse') m.pow = Math.min(190, m.pow * 1.02); effect('fire', t.x, t.y, MON[m.type].c); const def = (R.byHome.get(t.id) || []).filter(s => dist(s, t) < 40 && ageOf(s) > 15).sort((a, b) => powOf(b) - powOf(a))[0]; if (def && def.p[1] > .3) fightMon(def, m); if (chance(.12)) log('magic', `${m.n} ${dat(t.n)} халдлаа. ${Math.round(t.folk * k)} хүн амь үрэгдэв`, pos(t)); break; }
      if (chance(.2)) { const near = G.towns.filter(t => dist(t, m) < 330), t = near.length && chance(.35) && m.type !== 'worm' ? pick(near) : null; if (t && m.type !== 'kraken') { m.tx = t.x + ri(-12, 12); m.ty = t.y + ri(-12, 12); } else { m.tx = clamp(m.x + ri(-120, 120), 20, W - 20); m.ty = clamp(m.y + ri(-120, 120), 20, H - 20); } }
    }
    if (m.type === 'curse' && m.pow > 165 && G.t - m.born > TPY * 8 && !G.mons.some(z => z.type === 'demon') && year() - (G.lastDemon || -99) > 60) { m.type = 'demon'; m.pow = MON.demon.pow; m.hp = m.pow; m.n = `Харанхуйн Эзэн ${pick(MONNAMES)}`; G.lastDemon = year(); log('magic', `Хүмүүсийн уй гашуугаар хооллосон хараал бие оллоо: ${m.n} сэрлээ. Бүх улс аюулд орлоо`, { ...pos(m), big: 1 }); for (const a of alivNats()) for (const b of alivNats()) if (a.id < b.id) setRel(a, b, relN(a, b) + 20); G.wars.slice().forEach(w => peace(w, 'Харанхуйн эзний эсрэг нэгдэв')); const c = G.souls.filter(s => !s.dead && ageOf(s) > 13 && ageOf(s) < 25 && s.p[2] > .5); if (c.length) { const h = pick(c); h.st = 5; h.goal = 'hero'; h.pow += 45; h.el = 'light'; h.fame += 20; rem(h, 'Зүүдэнд минь гэрэл нэрийг минь дуудлаа. Харанхуйг би зогсооно.', 20); log('magic', `Зөгнөлийн хүүхэд сонгогдов: ${full(h)}, ${dat(town(h.home).n)} амьдардаг ${Math.floor(ageOf(h))} настай ${JOBS[h.job].toLowerCase()}`, { ...pos(h), s: h.id, big: 1 }); } }
  }
}

// ---------- Төр, дайн ----------
function declare(a, b, why) { if (atWar(a.id, b.id) || a.end || b.end) return; G.wars.push({ id: ++G.ids, a: a.id, b: b.id, t: G.t, why, sc: 0, dead: 0 }); setRel(a, b, -80); a.ally = a.ally.filter(i => i !== b.id); b.ally = b.ally.filter(i => i !== a.id); hist(a, `${b.short} руу дайн зарлав: ${why}`); hist(b, `${a.short} дайн зарлав`); log('war', `${a.short} → ${b.short}: дайн зарлалаа. Шалтгаан: ${why}`, { n: a.id, ...pos(town(b.cap) || { x: CX, y: CY }), big: 1 }); G.stat.wars++; for (const i of b.ally) { const c = nat(i); if (c && !c.end && c !== a && !atWar(c.id, a.id) && chance(.55)) { G.wars.push({ id: ++G.ids, a: c.id, b: a.id, t: G.t, why: `Холбоотон ${acc(b.short)} хамгаалах`, sc: 0, dead: 0 }); setRel(c, a, -60); log('war', `${c.short} холбоотон ${acc(b.short)} хамгаалж ${gen(a.short)} эсрэг дайнд орлоо`, { n: c.id }); } } }
function peace(w, why) { if (!G.wars.includes(w)) return; G.wars = G.wars.filter(z => z !== w); const a = nat(w.a), b = nat(w.b); setRel(a, b, -25); a.truce = b.truce = G.t + TPY * 6; G.armies = G.armies.filter(r => !((r.k === a.id || r.k === b.id) && !warsOf(nat(r.k)).length)); const v = w.sc > 2 ? a : w.sc < -2 ? b : null; if (v) { v.won++; (v === a ? b : a).lost++; } log('war', `${a.short}, ${b.short} эвлэрлээ (${why}). ${v ? 'Ялагч: ' + v.short : 'Тэнцсэн'}. Үрэгдсэн: ${Math.round(w.dead).toLocaleString('en')}`, { n: a.id, big: 1 }); hist(a, `${com(b.short)} эвлэрэв`); hist(b, `${com(a.short)} эвлэрэв`); }
const mil = n => (n.mq || 1) * folkOf(n) * .05 * (1 + n.tech.war * .28) * (1 + Math.max(0, (n.era ?? 1) - 1) * .4) * (1 + CULT[n.c].ag * .3) * (.5 + n.stab / 150) * Math.sqrt(RACES[CULT[n.c].race].pow) + 1;
function govern(n) {
  const r0 = soul(n.ruler), r = r0 && soul(n.reg) || r0; if (!r) { succeed(n); return; }
  const ts = townsOf(n); if (!ts.length) return; const C = CULT[n.c], [am, br, ki, cu, fa, gr] = r.p, others = alivNats().filter(x => x !== n), my = mil(n), wr = warsOf(n);
  const folk = folkOf(n); n.gold += folk * .0009 * (1 + n.tech.craft * .25) * (.7 + gr * .6); n.gold -= ts.length * 1.5; n.stab = clamp(n.stab - Math.max(0, ts.length - 6) * .7 + (n.stab < 60 ? 2.5 : -.5) - (gr > .7 ? 1.5 : 0) + ki * 2 - wr.length, 0, 100); n.wes = Math.max(0, n.wes - .05);
  for (const k in n.tech) advance(n, k, (.007 + Math.sqrt(folk) * .00003) * (C.insp === 'Герман' && (k === 'craft' || k === 'war') ? 1.7 : 1) / (1 + n.tech[k] * .25));
  for (const o of others) { const v = relN(n, o), base = (n.c === o.c ? -5 : 0) + (ELEM[n.el].beats === o.el ? -6 : 0) + (n.el === o.el ? 6 : 0); if (!atWar(n.id, o.id)) n.rel[o.id] = o.rel[n.id] = clamp(v + (base - v) * .02 + (rnd() - .5) * 5); }
  for (const o of others) n.rel[o.id] = clamp(relN(n, o), -100, 100);
  const opt = [], add = (u, tx, f) => opt.push([u * (.7 + rnd() * .6), tx, f]);
  const cap = town(n.cap) || ts[0];
  for (const w of wr) { const mySc = w.a === n.id ? w.sc : -w.sc, yrs = (G.t - w.t) / TPY, o = nat(w.a === n.id ? w.b : w.a); if (yrs > 1.5) add(.2 + yrs * .11 + ki * .3 + (mySc < 0 ? -mySc * .09 : mySc * .11) - am * .2, `${com(o.short)} хийсэн ${yrs.toFixed(0)} жилийн дайн ард түмнийг ядраалаа. Эвлэрье`, () => peace(w, `${titleOf(r)}${gen(r.n)} санал`)); }
  if (wr.length < 2 && !G.law.noWar && G.t > (n.truce || 0) && G.t > TPY * 4) for (const o of others) { const oc = nearest(ts, townsOf(o)); if (!oc || oc.d > (n.tech.sail > 1 ? 620 : n.tech.sail > .5 ? 360 : 250)) continue; const rt = my / mil(o), v = relN(n, o); const u = (C.ag * .45 + am * .5 + r.p[7] * .2 - ki * .45 - v / 130 + Math.min(.45, (rt - 1) * .3) - (n.ally.includes(o.id) ? .9 : 0) - wr.length * .5 - Math.max(0, ts.length - 7) * .05 + (R.nt && R.nt[o.id] > G.towns.length * .2 ? .25 : 0) - .44) * G.law.aggr * (n.stab / 80) * Math.max(.25, 1.25 - oc.d / 520) + (r.foe === o.ruler && r.foe ? .4 : 0); if (rt > .75 && u > .25) add(u, `${o.short} бидний ${rt > 1.5 ? 'хажууд сул дорой' : 'гол өрсөлдөгч'}. ${oc.b.n} манайх байх ёстой`, () => declare(n, o, pick(v < -30 ? ['Хуучин өшөө', 'Хилийн маргаан', 'Доромжлолын хариу'] : am > .6 ? [`${r.n}-ын эзэнт гүрний мөрөөдөл`.replace(/^(.*)-ын/, (_, q) => gen(q)), `${oc.b.n} хотын төлөө`, 'Газар нутгаа тэлэх'] : ['Худалдааны замын төлөө', `${oc.b.n} хотын төлөө`]))); }
  for (const o of others) { const v = relN(n, o); if (v > 32 && n.ally.length < 3 && o.ally.length < 3 && !n.ally.includes(o.id)) add(.3 + v / 200 + (wr.length ? .25 : 0), `${o.short} найдвартай. Холбоо байгуулъя`, () => { n.ally.push(o.id); o.ally.push(n.id); setRel(n, o, v + 20); log('state', `${n.short}, ${o.short} холбоо байгууллаа`, { n: n.id, ...pos(cap) }); hist(n, `${com(o.short)} холбоотон болов`); hist(o, `${com(n.short)} холбоотон болов`); }); if (v < 5 && n.ally.includes(o.id)) { n.ally = n.ally.filter(i => i !== o.id); o.ally = o.ally.filter(i => i !== n.id); log('state', `${com(o.short)} байгуулсан холбоог ${n.short} цуцаллаа`, { n: n.id }); } }
  if (n.gold > 60) { const w = ts.slice().sort((a, b) => a.wal - b.wal)[0]; add(.3 + (1 - br) * .25 + (wr.length ? .2 : 0), `${gen(w.n)} хэрмийг бэхжүүлнэ`, () => { w.wal = Math.min(6, w.wal + 1); n.gold -= 40; }); add(.3 + cu * .5, 'Мэдлэг бол ирээдүйн зэвсэг. Академид алт өгнө', () => { n.gold -= 45; advance(n, pick(['magic', 'craft', 'war', 'agri', 'sail']), .05); }); add(.2 + ki * .5 + (n.stab < 45 ? .4 : 0), 'Ард түмэндээ наадам хийж өгье', () => { n.gold -= 40; n.stab = Math.min(100, n.stab + 14); for (const t of ts) { t.sor *= .75; t.loy = Math.min(100, t.loy + 8); } if (chance(.25)) log('state', `${titleOf(r)}${full(r)} ${dat(cap.n)} их наадам хийлээ`, { ...pos(cap), n: n.id }); }); }
  for (const o of others) if (relN(n, o) < -35 && !atWar(n.id, o.id) && ki > .5 && n.gold > 40) { add(.25 + ki * .3, `${com(o.short)} эвлэрэхгүй бол дайн гарна. Элч илгээе`, () => { n.gold -= 20; setRel(n, o, relN(n, o) + 30); }); break; }
  const su = r.ch.map(soul).find(s => s && !s.sp && ageOf(s) >= race(s).adult); if (su && C.succ === 'blood') for (const o of others) { const q = soul(o.ruler)?.ch.map(soul).find(s => s && !s.sp && s.sx !== su.sx && ageOf(s) >= race(s).adult); if (q && relN(n, o) > -20) { add(.55, `${gen(su.n)} гэрлэлтээр ${com(o.short)} ураг барилдана`, () => { su.sp = q.id; q.sp = su.id; wed(su, q); const go1 = su.sx === 'f' ? su : q, to = go1 === su ? q : su; moveHome(go1, town(to.home)); rem(su, `Төрийн эрхээр ${com(full(q))} гэрлэлээ.`, ri(-15, 15)); rem(q, `Төрийн эрхээр ${com(full(su))} гэрлэлээ.`, ri(-15, 15)); setRel(n, o, relN(n, o) + 35); log('state', `Ураг барилдсан холбоо: ${full(su)} (${n.short}), ${full(q)} (${o.short})`, { ...pos(cap), s: su.id, n: n.id, big: 1 }); }); break; } }
  deepGovern(n, r, others, add, my);
  add(.28, 'Юу ч яарахгүй. Ажиглаж хүлээе', () => { });
  opt.sort((a, b) => b[0] - a[0]); if (r.id === G.me && !G.auto) { R.opts = opt.slice(0, 6).map(o => [o[1], o[2]]); R.onMe?.('Зөвлөхүүд шийдвэр хүлээж байна'); return; } n.think = opt[0][1]; n.alts = opt.slice(1, 3).map(o => o[1]); opt[0][2]();
}
function nearest(A, B) { let m = null; for (const a of A) for (const b of B) { const d = dist(a, b); if (!m || d < m.d) m = { a, b, d }; } return m; }
function musters() {
  for (const n of alivNats()) { const wr = warsOf(n); if (!wr.length) continue; const ts = townsOf(n), mine = G.armies.filter(a => a.k === n.id); if (!ts.length || mine.length >= 1 + Math.floor(ts.length / 4) || mine.length > 2 || n.wes > .8 || G.t < (n.nextA || 0)) continue;
    n.nextA = G.t + 14; const w = pick(wr), o = nat(w.a === n.id ? w.b : w.a), q = nearest(ts, townsOf(o)); if (!q) continue; const from = q.a; let size = 0; for (const t of ts) { const k = t.folk * (t === from ? .06 : .028); t.folk -= k; size += k; } if (size < 40) continue;
    const r = soul(n.ruler), ld = G.souls.filter(s => !s.dead && s.k === n.id && ageOf(s) >= race(s).adult && !s.lead && ['warrior', 'mage', 'ruler', 'adventurer'].includes(s.job) && (s !== r || r.p[1] > .65)).sort((a, b) => powOf(b) + b.fame - powOf(a) - a.fame)[0];
    const a = { id: ++G.ids, k: n.id, x: from.x, y: from.y, sz: size, ld: ld?.id || 0, tg: q.b.id, e: o.id, home: from.id }; if (ld) { ld.lead = a.id; ld.act = 'war'; rem(ld, `${Math.round(size).toLocaleString('en')} цэргийг ${gen(q.b.n)} зүг удирдаж гарлаа.`); } G.armies.push(a); }
}
function armyStr(a) { const n = nat(a.k), l = soul(a.ld); return a.sz * (1 + n.tech.war * .28) * Math.sqrt(RACES[CULT[n.c].race].pow) * (1 + (l ? powOf(l) / 130 : 0)) * (.6 + n.stab / 200) * (biomeAt(a.x, a.y) < 2 ? .7 + n.tech.sail * .12 : 1); }
function armies() {
  for (const a of G.armies) { if (a.sz <= 0) continue; const n = nat(a.k); let t = town(a.tg);
    if (!t || t.k !== a.e || !atWar(a.k, a.e)) { const w = warsOf(n)[0]; if (!w) { a.sz = -a.sz; continue; } const o = w.a === n.id ? w.b : w.a; let b = null, bd = 1e9; for (const q of G.towns) if (q.k === o) { const d = dist(q, a); if (d < bd) { bd = d; b = q; } } if (!b) { a.sz = -a.sz; continue; } a.tg = b.id; a.e = o; t = b; }
    const d = dist(a, t), sp = biomeAt(a.x, a.y) < 2 ? 4 + n.tech.sail * .6 : biomeAt(a.x, a.y) === 12 ? 2 : 4; if (d > 8) { a.x += (t.x - a.x) / d * sp; a.y += (t.y - a.y) / d * sp; } const l = soul(a.ld); if (l) { l.x = a.x; l.y = a.y; l.tx = a.x; l.ty = a.y; l.until = G.t + 3; }
    const foe = G.armies.find(b => b.sz > 0 && b !== a && dist(a, b) < 15 && atWar(a.k, b.k)); const w = G.wars.find(w => (w.a === a.k && w.b === (foe ? foe.k : a.e)) || (w.b === a.k && w.a === (foe ? foe.k : a.e)));
    if (foe) { if (!a.bt) { a.bt = foe.bt = 1; R.onBattle?.(a); } const A = armyStr(a) * tacMul(a, foe), B = armyStr(foe) * tacMul(foe, a), la = a.sz * .14 * clamp(B / A, .3, 2), lb = foe.sz * .14 * clamp(A / B, .3, 2); a.sz -= la; foe.sz -= lb; if (w) w.dead += la + lb; G.stat.war += la + lb; effect('clash', a.x, a.y, '#fff'); const l2 = soul(foe.ld); if (l && l2 && chance(.08)) { const v = duel(l, l2, .55); log('war', `Тулааны талбарт ${full(l)}, ${full(l2)} нар нүүр тулав. Ялагч: ${full(v)}`, { ...pos(a), s: v.id }); } for (const [p, q] of [[a, foe], [foe, a]]) if (p.sz < 60) { p.sz = 0; if (w) w.sc += (w.a === q.k ? 1.5 : -1.5); const v = soul(q.ld); if (v) { v.fame += 10; rem(v, `${gen(nat(p.k).short)} армийг бут цохилоо.`, 15); } log('war', `${nat(q.k).short} ${v ? `(${full(v)}) ` : ''}${gen(nat(p.k).short)} армийг бут цохилоо`, { ...pos(q), n: q.k }); nat(p.k).wes += .25; } }
    else if (d < 12) { const o = nat(t.k), df = (t.folk * .045 + 50) * (1 + t.wal * .22) * (1 + o.tech.war * .25) * RACES[CULT[o.c].race].pow * (t.id === o.cap ? 1.4 : 1) * (CULT[t.c].rising && o.c === t.c ? 1.9 : 1), A = armyStr(a) * tacMul(a, t); if (!a.bt) { a.bt = 1; R.onBattle?.(a); } a.sz -= a.sz * .07 * clamp(df / A, .2, 2.5); t.folk *= .988; t.sor += 1.2; t.sg = (t.sg || 0) + A / (A + df); if (w) w.dead += a.sz * .05; if (chance(.4)) effect('fire', t.x, t.y, '#ff7a3c'); if (a.sz < 50) { a.sz = 0; n.wes += .3; t.sg = 0; if (w) w.sc += w.a === o.id ? 1.5 : -1.5; log('war', `${t.n} бүслэлтийг тэсэн давлаа. ${gen(n.short)} арми сарнив`, { ...pos(t), n: o.id }); } else if (t.sg > 5) { t.sg = 0; t.wal = Math.max(0, t.wal - 1); t.loy = 30; t.sor += 15; if (w) w.sc += w.a === n.id ? 3 : -3; a.sz *= .8; log('war', `${n.short} ${acc(t.n)} ${abl(o.short)} булаан авлаа${l ? `. Жанжин: ${full(l)}` : ''}`, { ...pos(t), n: n.id, big: t.id === o.cap }); if (l) { l.fame += 18; rem(l, `${gen(t.n)} хаалгыг нээлээ.`, 20); } hist(n, `${acc(t.n)} эзлэв`); hist(o, `${acc(t.n)} алдав`); if (townsOf(o).length === 1 && chance(o.orig && CULT[o.c]?.rising ? 1 : o.orig ? .82 : .5)) { const g = Math.max(0, o.gold * .7); o.gold -= g; n.gold += g; t.loy = 70; if (w) peace(w, `${o.short} алба гувчуур төлж бууж өгөв`); } else takeTown(t, n); } }
  }
  for (const a of G.armies) if (a.sz <= 0) { const l = soul(a.ld); if (l) { l.lead = 0; l.act = 'home'; const t = town(l.home); if (t) go(l, t.x, t.y); l.until = G.t + 1; if (a.sz === 0 && chance(.3)) kill(l, 'тулааны талбарт унасан'); } if (a.sz < 0) { const h = town(a.home); if (h && h.k === a.k) h.folk -= a.sz; } }
  G.armies = G.armies.filter(a => a.sz > 0);
}

// ---------- Ариун Аягын дайн ----------
function grail() {
  const g = G.grail; if (!g) { if (year() > 20 && year() % 60 === 30 && G.t % TPY === 10 && !G.law.noKill) { const used = {}, h = summonHeroes(); for (const i of h) used[soul(i).k] = 1; for (const s of G.souls.filter(s => !s.dead && ageOf(s) >= race(s).adult && s.job !== 'ruler' && !s.lead).sort((a, b) => powOf(b) - powOf(a))) { if ((used[s.k] || 0) >= 1) continue; used[s.k] = 1; h.push(s.id); if (h.length === 7) break; } if (h.length === 7) { G.grail = { h, out: [] }; log('magic', `Ариун Аягын дайн эхэллээ! Долоон баатар дуудагдав: ${h.map(i => cls(h, i)).join(', ')}`, { x: CX, y: CY, big: 1 }); for (const i of h) { const s = soul(i); s.act = 'grail'; s.fame += 10; go(s, CX + ri(-40, 40), CY + ri(50, 90)); s.until = G.t + 900; rem(s, 'Ариун Аяга намайг дуудлаа. Ганц хүсэл биелнэ.', 10); } } } return; }
  g.h = g.h.filter(alive); if (g.h.length > 1) { if (G.t % 8 === 0) { const a = soul(pick(g.h)), b = soul(pick(g.h.filter(i => i !== a.id))); if (dist(a, CO) < 140 && dist(b, CO) < 140) { a.x = b.x + 6; a.y = b.y; const w = duel(a, b, .5), l = w === a ? b : a; g.h = g.h.filter(i => i !== l.id); if (alive(l.id)) { l.act = 'home'; l.until = G.t + 1; const t = town(l.home); if (t) go(l, t.x, t.y); } log('magic', `Аягын дайн: ${full(w)}${techStr(w)} ${acc(full(l))} ялав. ${g.h.length} баатар үлдлээ`, { ...pos(w), s: w.id }); } } return; }
  const s = soul(g.h[0]); G.grail = null; if (!s) return; s.fame += 80; s.act = 'home'; s.until = G.t + 1; const n = nat(s.k); let w;
  if (s.p[2] > .62) { w = 'ертөнцөд энх тайван'; G.wars.slice().forEach(z => peace(z, 'Ариун Аягын хүсэл')); for (const t of G.towns) t.sor *= .3; }
  else if (s.goal === 'throne' || s.p[0] > .68) { w = 'хаан ширээ'; const r = soul(n.ruler); if (r) { r.job = 'outlaw'; r.foe = s.id; } crown(n, s, 'Ариун Аягын хүсэл'); } else if (s.p[3] > .6) { w = 'эцэсгүй мэдлэг'; for (const k in n.tech) advance(n, k, 1, s); } else { w = 'хязгааргүй хүч'; s.pow += 90; }
  rem(s, `Аяганаас би «${w}» хүслээ.`, 40); log('magic', `${full(s)} Ариун Аягыг хүртлээ. Түүний хүсэл: ${w}`, { ...pos(s), s: s.id, big: 1 }); effect('glow', s.x, s.y, '#ffe9a3');
}
const CO = { x: CX, y: CY };

// ---------- Ертөнцийн алхам ----------
function tick() {
  G.t++; const T = G.t;
  for (const s of G.souls) {
    if (s.dead) continue; const d0 = s.tx ? Math.hypot(s.tx - s.x, s.ty - s.y) : 0;
    if (d0 > 2) { const b = biomeAt(s.x, s.y), sp = b < 2 ? 8 : b === 12 ? 3 : 5.5; if (d0 <= sp) { s.x = s.tx; s.y = s.ty; } else { s.x += (s.tx - s.x) / d0 * sp; s.y += (s.ty - s.y) / d0 * sp; } if (b < 2 && chance(.00025)) { kill(s, 'шуурганд живсэн'); continue; } }
    if (s.job === 'child') { if (ageOf(s) >= race(s).adult) { grow(s); s.until = T + 2; } continue; }
    if (T >= s.until && !s.lead && !(faraway[s.act] && d0 > 8)) { if (s.act === 'grail') continue; finish(s); }
  }
  armies(); crews(); storms(); monsters(); grail(); playTick();
  if (T % 4 === 0) monthly(); if (T % TPY === 0) yearly();
  if (T % 48 === 0) G.souls = G.souls.filter(s => !s.dead);
  if (R.reland === 1 && T % TPY === 0) { reland(); R.seaMoved = 1; }
  if (G.dirty) rebuildOwner();
}
function monthly() {
  const m = moy(), alv = G.souls.length; R.nc = {}; R.nt = {}; for (const s of G.souls) if (!s.dead) R.nc[s.k] = (R.nc[s.k] || 0) + 1; for (const t of G.towns) R.nt[t.k] = (R.nt[t.k] || 0) + 1; if (!(T4() % 3)) musters();
  for (const n of alivNats()) if (n.id % 12 === m) govern(n);
  for (const s of G.souls) { if (s.dead) continue; const a = ageOf(s), L = race(s); if (!G.law.immortal) { const q = a / (L.life * (s.lf || 1)); if (q > .72 && chance((q - .72) ** 2 * .22)) { kill(s, 'өндөр наслан'); continue; } if (chance((s.job === 'ruler' ? .00004 : .00022) * (s.lg || has(s, 'lucky') ? .1 : has(s, 'frail') ? 6 : 1))) { kill(s, pick(['халууралт өвчнөөр', 'осолд', 'үл мэдэгдэх өвчнөөр'])); continue; } } s.mood += (55 - s.mood) * .03;
    if (s.sx === 'f' && s.sp && a < L.life * .58 && a >= L.adult && s.ch.length < 7) { const f = soul(s.sp); if (f && f.home === s.home && alv < G.law.cap && (R.nc[s.k] || 0) < 26 + (R.nt[s.k] || 0) * 9 && chance(.021 * L.fert * G.law.fert)) { const c = mkSoul({ home: s.home, fa: f.id, mo: s.id }); s.ch.push(c.id); f.ch.push(c.id); rem(s, `${c.n} төрлөө. ${c.sx === 'm' ? 'Хүү' : 'Охин'} минь.`, 20); rem(f, `${c.n} төрлөө. ${c.sx === 'm' ? 'Хүү' : 'Охин'} минь.`, 20); c.mem.push([G.t, `${town(c.home).n}-д төрсөн. Эцэг ${f.n}, эх ${s.n}.`]); if (s.job === 'ruler' || f.job === 'ruler') log('soul', `${dat(nat(s.k).short)} ордны хүүхэд мэндэллээ: ${full(c)}`, { ...pos(s), s: c.id }); G.stat.births++; } } }
  deepMonth();
  for (const t of G.towns) { const n = nat(t.k), cap = 2200 * t.fert * eraCap(t) * (1 + n.tech.agri * .55) * (t.id === n.cap ? 3.2 : 1) * (t.sea ? 1.25 : 1) * (1 + n.tech.craft * .2) * (G.winter ? (R.temp[cellAt(t.x, t.y)] < .45 ? .45 : .8) : 1) + 500, g = t.folk < cap ? .0042 * G.law.fert : .006; t.folk += t.folk * g * (1 - t.folk / cap) * (t.sor > 60 ? .4 : 1); t.folk = Math.max(t.folk, 60); t.sor = clamp(t.sor * .986 + .16 * G.law.mon + (n.stab < 30 ? 1 : 0) + (warsOf(n).length ? .35 : 0) + (t.loy < 40 ? .5 : 0), 0, 100); t.loy = clamp(t.loy + (t.c === n.c ? .5 : -.42 + (soul(n.ruler)?.p[2] || 0) * .5 - Math.max(0, (R.nt[n.id] || 0) - 8) * .05) + (n.stab - 50) / 150 - (t.sor > 50 ? .6 : 0), 0, 100);
    if (t.sor > 55 && chance(.05 * G.law.mon) && G.mons.length < 22) { t.sor -= 30; const c = mkMon('curse', t.x + 14, t.y + 8, null, 1 + year() / 300); log('magic', `${gen(t.n)} ард түмний уй гашуугаас «${c.n}» төрлөө`, pos(t)); }
    if (t.loy < 18 && t.id !== n.cap && chance(.06) && alivNats().length < 32) { const l = (R.byHome.get(t.id) || []).filter(s => ageOf(s) > 15).sort((a, b) => b.p[0] + b.fame / 80 - a.p[0] - a.fame / 80)[0] || mkSoul({ home: t.id, age: 26 }); secede(n, t, l, `${n.short} засаглалын дарлал`); } }
}
const T4 = () => G.t / 4 | 0;
function yearly() {
  deepYear(); const Y = year(), L = G.law; for (const s of G.souls) { s.fame *= .975; if (s.gold > 400) s.gold *= .97; } for (const n of alivNats()) for (const k in n.tech) n.tech[k] = Math.min(Math.max(tmax(n), 3), n.tech[k]); for (const n of alivNats()) { const ts = townsOf(n); let c = 0; for (const t of ts) c += (R.byHome.get(t.id) || []).length; if (c < 14 + ts.length * 5 && G.souls.length < L.cap * 1.05 && ts.length) for (let i = 0; i < 3; i++) { const t = pick(ts), s = mkSoul({ home: t.id, age: RACES[CULT[t.c].race].adult + ri(0, 8) }); rem(s, `${gen(t.n)} жирийн айлаас гарлаа.`); } }
  G.hist.push([Y, Math.round(G.towns.reduce((a, t) => a + t.folk, 0)), G.souls.length, G.wars.length]); if (G.hist.length > 600) G.hist.shift();
  if (chance(.35 * L.mon) && G.mons.length < 20) { const ty = pick(['worm', 'kraken', 'giant', 'dragon', 'worm', 'giant']); for (let i = 0; i < 300; i++) { const x = ri(30, W - 30), y = ri(30, H - 30), b = biomeAt(x, y); if ((ty === 'worm' && b === 10) || (ty === 'kraken' && b === 0) || (ty === 'giant' && b === 3) || (ty === 'dragon' && (b === 12 || b === 13))) { const m = mkMon(ty, x, y, null, 1 + Y / 500); if (ty === 'dragon') log('magic', `${m.n} ${BIOME[b][0].toLowerCase()} дундаас нислээ`, { x, y, big: 1 }); break; } } }
  if (G.winter) { if (--G.winter <= 0) { G.winter = 0; log('world', 'Урт Өвөл дууслаа. Анхны цэцэг дэлгэрэв', { big: 1 }); } } else if (chance(.014 * L.dis)) { G.winter = ri(3, 7); log('world', `Урт Өвөл эхэллээ. Мэргэд ${G.winter} жил үргэлжилнэ гэнэ. Мөсөн аваргууд өмнө зүг хөдлөв`, { x: CX, y: 100, big: 1 }); for (let i = 0; i < 3; i++) { const p = { x: ri(600, 1050), y: ri(90, 190) }; if (isLand(p.x, p.y)) mkMon('giant', p.x, p.y, null, 1.3); } }
  if (chance(.006 * L.dis)) { const up = chance(.75) ? .03 : -.03; G.sea = clamp(G.sea + up, -.3, .4); log('world', up > 0 ? 'Их үер: далайн түвшин 15 метр нэмэгдлээ. Эргийн хотууд аюулд орлоо' : 'Далай 15 метр татарч, живсэн газар ил гарлаа', { big: 1 }); R.reland = 1; }
  if (chance(.05 * L.dis) && G.towns.length) { const t = pick(G.towns), n = nat(t.k), q = pick(['тахал', 'газар хөдлөлт', 'үер', 'ган гачиг']); t.folk *= q === 'тахал' ? .72 : .86; t.sor += 18; log('world', `${dat(t.n)} (${n.short}) ${q} боллоо`, { ...pos(t), big: 1 }); }
  if (chance(.02)) { const s = pick(G.souls.filter(s => !s.dead && s.job !== 'child')); if (s && !s.free && s.p[0] > .5) { s.free = 1; rem(s, 'Баруун нүд минь өвдлөө. Дараа нь ямар нэг гинж тасарлаа. Одоо би юуг ч хийж чадна.', 0); if (L.noKill || L.noWar) { log('magic', `${full(s)} Бүтээгчийн хоригийг дотроосоо эвдлээ`, { ...pos(s), s: s.id, big: 1 }); } } }
  if (Y % 50 === 0) { const c = G.stat, p = G.statP || { wars: 0, mon: 0, war: 0 }, w = c.wars - p.wars, tc = Object.keys(G.firsts).length - (p.f || 0); const nm = G.winter ? 'Мөсөн эрин' : c.mon - p.mon > G.towns.reduce((a, t) => a + t.folk, 0) * .2 ? 'Хараалын эрин' : w > 13 ? 'Цус ба Төмрийн эрин' : tc > 5 ? 'Сэргэн мандалтын эрин' : w < 6 ? 'Алтан амар амгалангийн эрин' : 'Хаадын эрин'; G.eras.push([Y, nm]); log('world', `Түүхчид сүүлийн 50 жилийг «${nm}» гэж нэрлэлээ`, { big: 1 }); G.statP = { ...c, f: Object.keys(G.firsts).length }; }
  const dk = Object.keys(G.dead); if (dk.length > 3000) for (const k of dk.slice(0, 600)) if (G.dead[k][4] < 60) delete G.dead[k];
}

// ---------- Эхлэл ----------
function reindex() { R.byId = new Map(); R.byHome = new Map(); R.towns = new Map(); for (const t of G.towns) { R.towns.set(t.id, t); R.byHome.set(t.id, []); } for (const s of G.souls) if (!s.dead) { R.byId.set(s.id, s); R.byHome.get(s.home)?.push(s); } }
function newWorld(seed) {
  G = { v: 2, sea: 0, seed, rs: seed | 0, t: 0, ids: 0, nid: 0, souls: [], towns: [], nations: {}, wars: [], armies: [], mons: [], guilds: [], log: [], annals: [], dead: {}, edits: [], hist: [], eras: [], firsts: {}, belief: 20, winter: 0, grail: null, stat: { deaths: 0, births: 0, wars: 0, war: 0, mon: 0 }, law: { magic: 1, aggr: 1, fert: 1, mon: 1, dis: 1, cap: 1100, noKill: false, noWar: false, immortal: false } };
  R.fx = R.fx && []; seedNoise(seed); buildCells(); reindex();
  const spot = (x, y, r, ok) => { let b = null, bs = -1; for (let i = 0; i < 500; i++) { const A = rnd() * 6.283, q = Math.sqrt(rnd()) * r, px = x + Math.cos(A) * q, py = y + Math.sin(A) * q; if (!isLand(px, py)) continue; const bi = biomeAt(px, py); if (bi === 12 || (bi === 13 && ok !== 'dragon')) continue; if (G.towns.some(t => Math.hypot(t.x - px, t.y - py) < 40)) continue; const sc = fertAt(px, py) * .6 + 1 - q / r + (coastal(px, py) ? CULT[ok].sail * .1 : 0) + rnd() * .15; if (sc > bs) { bs = sc; b = { x: px, y: py }; } } return b; };
  for (const k in CULT) { const C = CULT[k], p = { x: C.at[0], y: C.at[1] }, c = spot(p.x, p.y, 42, k) || spot(p.x, p.y, 110, k); if (!c) continue; const t = mkTown(c.x, c.y, 0, k, C.rising ? 3800 : 5200), n = mkNation(k, C.name, C.short, C.col, t); n.orig = 1; t.k = n.id; n.tech.sail = C.sail * .3; n.tech.craft = C.rising ? 1.1 : .5; n.tech.war = C.ag * .9; n.gold = C.rising ? 30 : 80; C._n = n.id; }
  for (let i = 1; i < 5; i++) for (const k in CULT) { const C = CULT[k], n = nat(C._n); if (!n || C.towns <= i - 1 && !0 || i >= C.towns) continue; const cp = town(n.cap), c = spot(cp.x, cp.y, 118, k); if (c) mkTown(c.x, c.y, n.id, k, 900 + rnd() * 1500); }
  for (const n of alivNats()) { const A = RACES[CULT[n.c].race], ts = townsOf(n); for (const t of ts) for (let i = 0, q = t.id === n.cap ? 20 : 9; i < q; i++) mkSoul({ home: t.id, age: ri(3, Math.floor(A.life * .6)) }); const h = mkSoul({ home: n.cap, age: A.adult + ri(8, 22) }); n.ruler = h.id; h.job = 'ruler'; h.fame = 30; h.pow += 12; for (const o of alivNats()) n.rel[o.id] = 0; }
  DUNGEONS.forEach((d, i) => { G.dung ||= []; const P = [[820, 95], [1455, 640], [440, 850], [600, 345], [1240, 930], [1260, 400], [640, 905], [1380, 380], [1400, 790], [880, 905]].map(q => ({ x: q[0], y: q[1] }))[i]; let p = P; for (let j = 0; j < 200 && !isLand(p.x, p.y); j++) p = { x: P.x + ri(-j, j), y: P.y + ri(-j, j) }; G.dung.push({ id: ++G.ids, n: d, x: p.x, y: p.y, pow: 40 + i * 7 }); });
  G.relics = RELICS.map((r, i) => ({ o: 0, x: 0, y: 0, d: G.dung[i % G.dung.length].id }));
  const q = { x: 450, y: 850 }; for (let i = 0; i < 2; i++) { for (let j = 0; j < 200; j++) { const x = q.x + ri(-90, 90), y = q.y + ri(-90, 90); if (biomeAt(x, y) === 10) { mkMon('worm', x, y); break; } } } mkMon('dragon', VOL.x + 20, VOL.y - 20, 'Луу Игнарок'); mkMon('kraken', 1040, 700); mkMon('kraken', 180, 600); 
  upgrade(); log('world', `Бүтээгч ертөнцийг эхлүүллээ. Тив, арлуудад ${alivNats().length} улс, ${G.souls.length} сүнс нүдээ нээв`, { x: CX, y: CY, big: 1 }); rebuildOwner();
}
function loadWorld(d) { if (!d.lg) { const j = JSON.stringify(d); if (j.includes('Альбрейн')) d = JSON.parse(j.replaceAll('Альбрейн', 'Британи').replaceAll('Пендрейк', 'Пендрагон')); const t = d.towns.find(t => t.n === 'Британи'); if (t) t.n = 'Камелот'; } G = d; seedNoise(G.seed); buildCells(); reindex(); rebuildOwner(); upgrade(); if (R.fx) R.fx = []; }

// ---------- Бүтээгчийн хүч ----------
function witness(x, y, r, m, mood) { let c = 0; for (const s of G.souls) if (!s.dead && Math.hypot(s.x - x, s.y - y) < r) { rem(s, m, mood); s.p[4] = clamp(s.p[4] + .08); c++; } G.belief = Math.min(100, G.belief + 1 + c * .03); return c; }
const near = (x, y, r) => G.towns.filter(t => Math.hypot(t.x - x, t.y - y) < r);
const GOD = {
  bless: { n: 'Ерөөх', d: 'Хот, сүнсэнд гэрэл буулгана', r: 40, f(x, y) { for (const t of near(x, y, 40)) { t.folk *= 1.1; t.sor *= .2; t.loy = 100; } for (const s of G.souls) if (!s.dead && Math.hypot(s.x - x, s.y - y) < 12) { s.pow += 6; s.mood = 100; } const c = witness(x, y, 60, 'Тэнгэрээс дулаан гэрэл буулаа. Бүтээгч биднийг харж байна.', 30); effect('glow', x, y, '#ffe9a3'); log('god', `Бүтээгч ерөөл буулгалаа. ${c} сүнс гэрчиллээ`, { x, y, big: 1 }); } },
  rain: { n: 'Бороо', d: 'Үржил шимийг мөнхөд нэмнэ', r: 55, f(x, y) { for (const t of near(x, y, 55)) { t.fert += .25; t.folk *= 1.03; } witness(x, y, 70, 'Гурван өдөр зөөлөн бороо орж, газар амьсгаа авлаа.', 10); effect('rain', x, y); log('god', 'Бүтээгч ариун бороо илгээлээ', { x, y }); } },
  bolt: { n: 'Аянга', d: 'Нэг сүнсийг шийтгэнэ', r: 10, f(x, y) { let b, d = 14; for (const s of G.souls) if (!s.dead) { const q = Math.hypot(s.x - x, s.y - y); if (q < d) { d = q; b = s; } } for (const m of G.mons.slice()) if (Math.hypot(m.x - x, m.y - y) < 24) { m.hp -= 90; if (m.hp <= 0) { G.mons = G.mons.filter(z => z !== m); log('god', `Бүтээгчийн аянга ${acc(m.n)} устгалаа`, { x, y, big: 1 }); } } effect('bolt', x, y); witness(x, y, 50, 'Цэлмэг тэнгэрээс аянга буулаа. Бид юу буруу хийв?', -12); if (b) { log('god', `Бүтээгчийн аянга ${acc(full(b))} цохилоо`, { x, y, big: 1 }); kill(b, 'Бүтээгчийн аянгад цохиулсан'); } } },
  meteor: { n: 'Солир', d: 'Хотыг сүйтгэж, тогоо үлдээнэ', r: 45, f(x, y) { G.edits.push({ x, y, r: 26, v: -.3 }); for (const t of near(x, y, 45)) { t.folk *= .3; t.sor += 50; t.wal = 0; } for (const s of G.souls) if (!s.dead && Math.hypot(s.x - x, s.y - y) < 30 && chance(.55)) kill(s, 'солирын дэлбэрэлтэд'); witness(x, y, 160, 'Тэнгэр нурлаа.', -40); effect('meteor', x, y); log('god', 'Солир унаж, газар чичрэв', { x, y, big: 1 }); R.reland = 1; } },
  plague: { n: 'Тахал', d: 'Хотын ардын гуравны нэгийг авна', r: 40, f(x, y) { for (const t of near(x, y, 40)) { t.folk *= .66; t.sor += 30; } witness(x, y, 50, 'Тахал айл бүрийн үүдийг тоголоо.', -25); effect('dark', x, y); log('god', 'Тахал тархав', { x, y, big: 1 }); } },
  dragon: { n: 'Луу', d: 'Луу дуудна', r: 10, f(x, y) { const m = mkMon('dragon', x, y); effect('fire', x, y, '#ff5a2e'); log('god', `${m.n} Бүтээгчийн дуудлагаар бууж ирлээ`, { x, y, big: 1 }); } },
  curse: { n: 'Хараал', d: 'Хараал төрүүлнэ', r: 10, f(x, y) { const m = mkMon('curse', x, y, null, 1.6); effect('dark', x, y); log('god', `«${m.n}» сүүдрээс мөлхөн гарлаа`, { x, y }); } },
  rise: { n: 'Газар өргөх', d: 'Далайгаас хуурай газар гаргана', r: 50, f(x, y) { G.edits.push({ x, y, r: 50, v: .75 }); R.reland = 1; log('god', 'Бүтээгчийн гар шинэ газрыг өргөлөө', { x, y, big: 1 }); } },
  sink: { n: 'Газар живүүлэх', d: 'Газрыг далайд живүүлнэ', r: 45, f(x, y) { G.edits.push({ x, y, r: 45, v: -1.1 }); R.reland = 1; log('god', 'Газар нутгийн нэг хэсэг далайд живлээ', { x, y, big: 1 }); } },
};
function reland() { buildCells(); const gone = G.towns.filter(t => biomeAt(t.x, t.y) < 2); for (const t of gone) { for (const s of (R.byHome.get(t.id) || []).slice()) if (dist(s, t) < 40 && chance(.5)) kill(s, 'далайд живсэн'); else { const q = G.towns.filter(z => !gone.includes(z)).sort((a, b) => dist(a, t) - dist(b, t))[0]; if (q) moveHome(s, q); } log('world', `${t.n} хот далайн ёроолд үлдлээ`, { ...pos(t), big: 1 }); const n = nat(t.k); G.towns = G.towns.filter(z => z !== t); R.towns.delete(t.id); R.byHome.delete(t.id); if (n.cap === t.id) { const ts = townsOf(n); if (ts.length) { n.cap = ts[0].id; if (!soul(n.ruler)) succeed(n); } else fall(n, { short: 'далай', ruler: 0 }); } } for (const t of G.towns) { t.sea = coastal(t.x, t.y); } rebuildOwner(); R.reland = 0; }
