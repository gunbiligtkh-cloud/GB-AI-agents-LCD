// Гүнбилигт: юу ч үгүй хоосноос эхэлж, өөрийн хичээлээр хаан болж, дэлхийг нэгтгээд ертөнц бүтээдэг сүнс.
// Төрөлх зан нь (энэ файл) дүрмээр, шоо хаялгүй ажиллана. Claude (khanui.js) зөвхөн тоглогч дарахад л
// төлөвлөгөө, зан чанарыг нь шинэчилдэг.
// G.gb = { id сүнс, k улс, st зэрэглэл, life, b төрсөн, str, wi, ch, fol нөхөд, ar цэргийн сургалт, dw {war,peace,build,learn},
//          plan [{a,x,why}], cur {a,x,p,d,why}, hist [[t,текст,төрөл]], les [сургамж], say, th, ask, pact, won, made }
const GBS = ['Хоосон гартай хүү', 'Нэр нь дуулдсан залуу', 'Нөхдийн ахлагч', 'Суурингийн эзэн', 'Хаан', 'Эзэн хаан', 'Ертөнцийн хаан', 'Ертөнц бүтээгч'];
const GBL = ['Надад алт ч, нөхөд ч, нэр ч алга. Гэхдээ хоёр гар, нэг бодол бий.', 'Өчигдөр намайг хэн ч таньдаггүй байсан. Өнөөдөр хэд нь мэндэлж байна.', 'Эд намайг баян болохоор минь биш, буцаж ирдэг болохоор минь дагаж байна.', 'Энд өчигдөр хоосон тал байсан. Одоо энд утаа гарч, хүүхэд инээж байна.', 'Титэм хүнд юм. Гэхдээ хоосон гэдэс үүнээс хүнд байсныг би санадаг.', 'Улс бүр өөр дуутай. Би дуунуудыг нь биш, дайнуудыг нь зогсоож байна.', 'Дэлхий нэг боллоо. Одоо эзлэх юм алга, бүтээх юм л үлдлээ.', 'Би энэ ертөнцийг эзэмшдэггүй. Би түүнийг ургуулж байна.'];
const GBW = { war: 'Дайн', peace: 'Эв', build: 'Бүтээн байгуулалт', learn: 'Мэдлэг' };
// үйлдэл: [нэр, сар, хэзээ (0 улсгүй, 1 улстай, 2 аль ч үед, 3 нэгтгэсний дараа), юу өгдөг]
const GBA = {
  work: ['Хөдөлмөрлөх', 5, 0, 'алт олно'], train: ['Бэлтгэл хийх', 5, 2, 'хүч нэмнэ'], study: ['Суралцах', 5, 2, 'ухаан нэмнэ'], help: ['Ард түмэнд туслах', 4, 2, 'нэр хүнд нэмнэ'],
  hunt: ['Мангас дарах', 6, 2, 'хүч, нэр хүнд'], recruit: ['Нөхөд цуглуулах', 5, 0, 'нөхөд нэмнэ'], found: ['Суурин байгуулах', 8, 0, 'өөрийн улстай болно'],
  farm: ['Тариалан, худалдаа өргөжүүлэх', 5, 1, 'ард, алт нэмнэ'], school: ['Сургууль, нээлт дэмжих', 5, 1, 'улсын мэдлэг'], drill: ['Цэрэг сургах', 5, 1, 'цэргийн хүч'], settle: ['Шинэ хот байгуулах', 7, 1, 'хот нэмнэ'],
  envoy: ['Элч илгээх', 3, 1, 'харилцаа сайжирна', 1], unite: ['Эвээр нэгтгэх', 4, 1, 'улс тугийн дор орно', 1], war: ['Дайнаар нэгтгэх', 10, 1, 'улс тугийн дор орно', 1], truce: ['Эвлэрэл гуйх', 3, 1, 'дайн зогсоно', 1],
  green: ['Ой ургуулах', 14, 3, 'хоосорсон газар ногооров'], isle: ['Шинэ арал босгох', 24, 3, 'далайд газар төрнө'], heal: ['Уй гашууг арилгах', 12, 3, 'бүх хот тайвширна'], light: ['Мэдлэг түгээх', 14, 3, 'хоцорсон улс урагшилна'],
};
const gbS = () => G.gb && soul(G.gb.id), gbN = () => { const n = G.gb?.k && nat(G.gb.k); return n && !n.end ? n : null; }, gbMine = () => G.kg && nat(G.kg.k) && !nat(G.kg.k).end ? G.kg.k : 0;
const gbIn = n => { const k = gbN()?.id; for (let i = 0; n && k && i < 5; i++) { if (n.id === k) return true; n = lordOf(n); } return false; };
const gbOut = () => alivNats().filter(n => !gbIn(n) && n.id !== gbMine()), gbRealm = () => alivNats().filter(gbIn);
const gbForce = () => { const n = gbN(), g = G.gb; return n ? mil(n) * (1 + g.ar) * (1 + g.str / 200) + gbRealm().reduce((a, o) => a + (o === n ? 0 : mil(o) * .4), 0) : 0; };
const gbFoe = o => { const ws = townsOf(o), wl = ws.length ? ws.reduce((a, t) => a + t.wal, 0) / ws.length : 0; return mil(o) * (1 + wl * .08) + alivNats().filter(q => q !== o && !gbIn(q) && (o.ally.includes(q.id) || q.lord === o.id || blocOf(o)?.m.includes(q.id))).reduce((a, q) => a + mil(q) * .15, 0); };
const gbNear = o => { const n = gbN(), q = n && nearest(gbRealm().flatMap(townsOf), townsOf(o)); return q ? q.d : 999; };
const gbHist = (m, k = '') => { const h = G.gb.hist; h.push([G.t, m, k]); if (h.length > 70) h.splice(1, 1); };
const gbStage = () => { const g = G.gb, n = gbN(); if (g.won) return g.made >= 6 ? 7 : 6; if (!n) return g.fol >= 30 ? 2 : g.ch >= 20 ? 1 : 0; const all = alivNats().length, r = gbRealm().length; return r >= Math.max(4, all * .35) ? 5 : townsOf(n).length >= 3 || r > 1 ? 4 : 3; };
const gbLab = (a, x) => GBA[a][0] + (GBA[a][4] && nat(x) ? `: ${nat(x).short}` : '');

// ---------- Төрөлт ----------
function gbBody(t, age) {
  const s = mkSoul({ home: t.id, n: 'Гүнбилигт', h: '', sx: 'm', c: 'mongol', r: 'human', el: 'air', age, st: 1, p: [.95, .72, .7, .98, .4, .3, .85, .15] });
  s.gb = 1; s.gold = 0; s.fame = 0; s.goal = 'throne'; s.tr = []; delete s.tq; s.mem = []; s.pow = 2 + (G.gb?.str || 0) * .8; return s;
}
function gbBorn() {
  const ts = G.towns.filter(t => t.c === 'mongol' && !t.isl), t = (ts.length ? ts : G.towns).slice().sort((a, b) => a.folk - b.folk)[0]; if (!t) return;
  G.gb = { id: 0, k: 0, st: 0, life: 1, b: G.t, str: 0, wi: 0, ch: 0, fol: 0, ar: 0, dw: { war: 4, peace: 6, build: 6, learn: 6 }, gone: 0, plan: [], cur: null, hist: [], les: [], say: GBL[0], th: '', c: 0, made: 0 };
  const s = gbBody(t, 16); G.gb.id = s.id; rem(s, 'Гудамжинд сэрлээ. Халаасанд юу ч алга. Би эндээс эхэлнэ.'); gbHist(`${t.n} хотод юу ч үгүй өнчин хүү нүдээ нээв`, 'big');
  log('state', `${t.n} хотод Гүнбилигт гэдэг өнчин хүү гарч ирлээ. Халаас хоосон ч нүд нь алсыг харна`, { ...pos(s), s: s.id, big: 1 });
}
function gbReborn() {
  const g = G.gb, n = gbN(), safe = q => Math.min(...G.mons.map(m => dist(m, q)), 400), t = n ? townsOf(n).sort((a, b) => safe(b) - safe(a))[0] : G.towns.filter(t => t.c === 'mongol').sort((a, b) => a.folk - b.folk)[0] || G.towns[0]; if (!t) return;
  const why = G.dead[g.id]?.[3] || 'бие нь хөгширсөн'; const k = Math.min(1, (G.t - (g.lt ?? g.b)) / TPY / 12); g.lt = G.t; g.life++; g.str = Math.max(Math.min(g.str, 12), g.str * (1 - .3 * k)); g.wi *= 1 - .05 * k; g.ch *= 1 - (n ? .1 : .4) * k; g.cur = null; if (!n) g.fol = 0; const s = gbBody(t, 16); g.id = s.id; if (n) { const r = soul(n.ruler); s.gold = 50; crown(n, s, 'дахин төрөлт'); if (r && r !== s) { r.job = 'scholar'; r.goal = 'peace'; } }
  gbHist(`Бие нь дууссан (${why}). Бодол нь үлдэж, ${g.life} дахь биеэрээ төрөв`, 'big'); rem(s, 'Би өмнө нь амьдарч байсан. Бүх алдаагаа санаж байна.', 10); log('fate', `Гүнбилигт ${g.life} дахь удаагаа төрлөө. Өмнөх амьдралаа бүгдийг санаж байна`, { ...pos(s), s: s.id, n: n?.id, big: 1 });
}

// ---------- Юу дутуу байна вэ ----------
function gbMon() { const s = gbS(); return G.mons.filter(m => m.type !== 'kraken' && m.type !== 'demon').sort((a, b) => dist(a, s) - dist(b, s) + (a.pow - b.pow) * 4)[0]; }
function gbSpot() { // хамгийн үржил шимтэй сул газар: тойрог бүрээр дэс дараалан харна
  const n = gbN(), s = gbS(), from = n ? townsOf(n) : [town(s.home)]; let b = null, bs = 0; for (const t of from) if (t) for (let r = 52; r < 210; r += 13) for (let i = 0; i < 24; i++) { const A = i / 24 * 6.2832 + r, x = t.x + Math.cos(A) * r, y = t.y + Math.sin(A) * r; if (x < 20 || y < 20 || x > W - 20 || y > H - 20 || !isLand(x, y) || biomeAt(x, y) === 12 || G.towns.some(q => Math.hypot(q.x - x, q.y - y) < 46)) continue; const v = fertAt(x, y) + (coastal(x, y) ? .25 : 0) - r / 500; if (v > bs) { bs = v; b = { x, y }; } } return bs > .1 ? b : null;
}
// null = одоо хийж болно; [шалтгаан, түрүүлж хийх үйлдэл, бай]
function gbNeed(a, x) {
  const g = G.gb, s = gbS(), n = gbN(), A = GBA[a]; if (!A || !s) return ['Тийм үйлдэл алга']; if (A[2] === 0 && n) return ['Одоо улстай болсон']; if (A[2] === 1 && !n) return ['Эхлээд өөрийн улстай болох хэрэгтэй', 'found']; if (A[2] === 3 && !g.won) return ['Эхлээд дэлхийг нэгтгэнэ'];
  const o = A[4] ? nat(x) : null; if (A[4]) { if (!o || o.end) return ['Тэр улс алга болжээ']; if (gbIn(o)) return [`${o.short} аль хэдийн нэгдсэн`]; }
  switch (a) {
    case 'help': return n ? n.gold < 15 ? ['Санд 15 алт хэрэгтэй', 'farm'] : null : s.gold < 5 ? ['5 алт хэрэгтэй', 'work'] : null;
    case 'hunt': { const m = gbMon(); return !m ? ['Мангас алга'] : g.str + s.pow < m.pow * .55 ? ['Хүч хүрэхгүй', 'train'] : null; }
    case 'recruit': return g.ch < 12 ? ['Нэр хүнд 12 хэрэгтэй', 'help'] : s.gold < 15 ? ['15 алт хэрэгтэй', 'work'] : null;
    case 'found': return g.str < 15 ? ['Хүч 15 хэрэгтэй', 'train'] : g.wi < 15 ? ['Ухаан 15 хэрэгтэй', 'study'] : g.fol < 40 ? ['40 нөхөр хэрэгтэй', 'recruit'] : s.gold < 60 ? ['60 алт хэрэгтэй', 'work'] : alivNats().length >= 40 ? ['Газар дээр зай алга'] : !gbSpot() ? ['Сул газар алга'] : null;
    case 'school': return n.gold < 30 ? ['Санд 30 алт хэрэгтэй', 'farm'] : null;
    case 'drill': return n.gold < 20 ? ['Санд 20 алт хэрэгтэй', 'farm'] : null;
    case 'settle': return townsOf(n).length >= 7 ? ['Хот хангалттай'] : n.gold < 60 ? ['Санд 60 алт хэрэгтэй', 'farm'] : town(n.cap)?.folk < 1100 ? ['Нийслэлд 1100 хүн хэрэгтэй', 'farm'] : !gbSpot() ? ['Сул газар алга'] : null;
    case 'envoy': return atWar(n.id, o.id) ? ['Дайтаж байна', 'truce', x] : n.gold < 15 ? ['Санд 15 алт хэрэгтэй', 'farm'] : null;
    case 'unite': return atWar(n.id, o.id) ? ['Дайтаж байна', 'truce', x] : relN(n, o) < 60 ? ['Харилцаа 60 хэрэгтэй', 'envoy', x] : o.id === gbMine() ? g.ask || G.t < (g.askn || 0) ? ['Таны хариуг хүлээж байна'] : null : g.ch + Math.min(60, gbForce() / gbFoe(o) * 60) < 75 ? ['Нэр хүнд, хүч хүрэлцэхгүй', g.ch < 45 ? 'help' : 'drill'] : null;
    case 'war': return o.id === gbMine() ? ['Таны улс руу дайрахгүй'] : G.law.noWar ? ['Бүтээгч дайныг хориглосон'] : G.t < (g.rest || 0) ? ['Арми амарч байна', 'drill'] : gbForce() < gbFoe(o) * 1.1 ? ['Цэргийн хүч хүрэхгүй', 'drill'] : null;
    case 'truce': return atWar(n.id, o.id) ? n.gold < 20 ? ['Санд 20 алт хэрэгтэй', 'farm'] : null : ['Дайнгүй байна'];
    case 'green': return G.edits.filter(e => e.gb).length >= 36 ? ['Ой модоор дүүрсэн'] : null;
    case 'heal': return G.towns.reduce((a, t) => a + t.sor, 0) / G.towns.length < 14 ? ['Ард түмэн тайван байна'] : null;
    case 'isle': return (g.isl || 0) >= 6 ? ['Арал хангалттай'] : G.edits.filter(d => d.pj).length > 150 || G.proj.some(p => p.ty === 'isl' && p.gb) ? ['Өмнөх арал дуусаагүй'] : null;
    case 'light': return gbRealm().some(q => (q.era ?? 1) < 7) ? null : ['Бүгд дээд эринд хүрсэн'];
  } return null;
}
// Зорилгод хүрэх эхний боломжтой алхам
function gbStep(a, x) { let why = ''; for (let i = 0; i < 7; i++) { const q = gbNeed(a, x); if (!q) return { a, x, why }; why = q[0]; if (!q[1]) return { no: q[0] }; a = q[1]; x = q[2] ?? x; } return { no: why }; }

// ---------- Өөрийн бодол (дүрмээр) ----------
function gbGoal() {
  const g = G.gb, n = gbN(), D = g.dw, have = { war: n ? g.ar * 9 + g.str * .4 : g.str, peace: g.ch, build: n ? Math.min(100, townsOf(n).length * 9 + n.gold / 20) : Math.min(100, gbS().gold), learn: g.wi }; g.c++;
  // аль талаараа хамгийн их дутаж байна: зан чанарын жин × дутуу хувь
  const top = Object.keys(GBW).sort((a, b) => (D[b] + 1.5) * (110 - have[b]) - (D[a] + 1.5) * (110 - have[a]) || (a < b ? -1 : 1))[0];
  if (!n) return g.c % 4 === 0 ? [{ war: 'train', peace: 'help', build: 'work', learn: 'study' }[top], 0, 'Өнөөдрийн өөрөөсөө маргааш илүү байх ёстой'] : ['found', 0, 'Өөрийн газаргүй хүн өөрийн хуулийг тогтоож чадахгүй'];
  const F = gbForce(), bad = warsOf(n).map(w => nat(w.a === n.id ? w.b : w.a)).find(o => gbFoe(o) > F * 1.15); if (bad && !gbStep('truce', bad.id).no) return ['truce', bad.id, `${bad.short} одоогоор биднээс хүчтэй. Хүн аваръя`];
  if (townsOf(n).length < 3 + D.build / 4 && g.c % 2 && !gbStep('settle').no) return ['settle', 0, 'Нэг хот бол суурин, олон хот бол улс'];
  const L = gbOut(), big = L.reduce((a, o) => Math.max(a, gbFoe(o)), 0); if (g.c % (F > big * 2.5 ? 6 : 3) === 0) return [{ war: 'drill', peace: 'help', build: 'farm', learn: g.wi < 90 && g.c % 4 < 3 ? 'study' : 'school' }[top], 0, 'Суурь бат бол байшин нурахгүй'];
  if (L.length) { let b = null; for (const o of L) { if ((g.skip?.[o.id] || 0) > G.t) continue; const d = gbNear(o) / 260, R1 = gbFoe(o) / Math.max(1, F), pc = (Math.max(0, 60 - relN(n, o)) / 9 + Math.max(0, 75 - g.ch - 60 / R1) / 4) / (.4 + D.peace / 5) + d, wc = G.law.noWar ? 99 : (R1 > .9 ? 3 + R1 * 7 : 1.5 + R1 * 2) / (.15 + D.war / 5) + d + (relN(n, o) > 30 ? 4 : 0); for (const [c, a] of [[pc, 'unite'], [wc, 'war']]) if ((!b || c < b[0]) && !gbStep(a, o.id).no) b = [c, a, o]; } if (b) return [b[1], b[2].id, b[1] === 'war' ? `${acc(b[2].short)} үгээр ятгахад удна. Хурдан, цөөн цусаар дуусгая` : `${b[2].short} дайснаар биш, нөхрөөр хэрэгтэй`]; }
  const P = gbMine() && nat(gbMine()); if (!L.length && P && !g.pact && !gbStep('unite', P.id).no) return ['unite', P.id, `${P.short} сүүлчийн чөлөөт улс. Хүндэтгэлтэйгээр урья`];
  const W1 = G.t < (g.mk || 0) ? [] : ['green', 'light', 'heal', 'isle'].filter(a => !gbNeed(a)); return W1.length ? [W1[g.c % W1.length], 0, 'Эзэлсэн ертөнц биш, бүтээсэн ертөнц үлдэнэ'] : [{ war: 'drill', peace: 'help', build: 'farm', learn: 'study' }[top], 0, 'Бүтээхийн өмнө бодох хугацаа хэрэгтэй'];
}
function gbChoose() {
  const g = G.gb; while (g.plan.length) { const p = g.plan[0], q = gbStep(p.a, p.x); p.t ||= G.t; if (q.no || G.t - p.t > TPY * 14) { g.plan.shift(); gbHist(`Төлөвлөгөөгөө өөрчлөв: ${gbLab(p.a, p.x).toLowerCase()}. ${q.no || 'Хэт удсан'}`); continue; } return gbSet(q, p.why, p); }
  if (g.goal && G.t - g.goal.t > TPY * 6) { if (GBA[g.goal.a][4]) { (g.skip ||= {})[g.goal.x] = G.t + TPY * 8; gbHist(`${nat(g.goal.x)?.short} хараахан бэлэн биш. Дараа эргэж ирнэ`); } g.goal = null; } if (!g.goal || gbStep(g.goal.a, g.goal.x).no) { const [a, x, why] = gbGoal(); g.goal = { a, x, why, t: G.t }; } const q = gbStep(g.goal.a, g.goal.x); if (q.no) { g.goal = null; return gbSet({ a: gbN() ? 'farm' : 'work' }, 'Түр хүлээж, хүчээ хуримтлуулъя'); } gbSet(q, g.goal.why, g.goal);
}
function gbSet(q, why, p) {
  const g = G.gb, n = gbN(), s = gbS(), A = GBA[q.a], o = A[4] && nat(q.x), m = q.a === 'hunt' && gbMon(); let d = A[1], at = null; if (o) { at = capPos(o); d += Math.min(9, Math.round(gbNear(o) / 60)); } if (m) at = { x: m.x, y: m.y }; if (q.a === 'war') d = Math.round(d * clamp(gbFoe(o) / gbForce() * 1.1, .35, 1)); if (q.a === 'found' || q.a === 'settle') at = gbSpot();
  g.cur = { a: q.a, x: q.x || 0, p: 0, d, why, for: p && (p.a !== q.a || p.x !== q.x) ? [p.a, p.x || 0, q.why] : 0, at, m: m?.id }; if (q.a === 'war') { R.gbw = 1; declare(n, o, 'Дэлхийг нэг тугийн дор нэгтгэх'); R.gbw = 0; if (!atWar(n.id, o.id)) { G.wars.push({ id: ++G.ids, a: n.id, b: o.id, t: G.t, why: 'Дэлхийг нэг тугийн дор нэгтгэх', sc: 0, dead: 0 }); log('war', `Гүнбилигт ${o.short} руу дайтахаар мордов`, { ...pos(s), s: s.id, n: n.id, big: 1 }); } }
  s.act = 'gb'; s.until = G.t + 2; s.why = [['gb', 100, why]]; if (at) go(s, at.x, at.y); if (n) n.think = why;
}

// ---------- Үйлдлийн үр дүн: санамсаргүй зүйл алга ----------
function gbDo(c) {
  const g = G.gb, s = gbS(), n = gbN(), o = nat(c.x), up = (k, v) => { g[k] = Math.min(100, g[k] + v * (1 - g[k] / 125)); }, say = (m, k) => gbHist(m, k);
  switch (c.a) {
    case 'work': s.gold += 14 + g.wi * .25; break;
    case 'train': up('str', 5); s.pow += 3.2; break;
    case 'study': up('wi', 5); if (n) advance(n, 'craft', .02); break;
    case 'help': if (n) { n.gold -= 15; for (const q of gbRealm()) for (const t of townsOf(q)) { t.sor *= .92; t.loy = Math.min(100, t.loy + 2); } } else { s.gold -= 5; const t = town(s.home); if (t) t.sor *= .9; } up('ch', 4.5); break;
    case 'hunt': { const m = G.mons.find(q => q.id === c.m); if (!m) break; if (g.str + s.pow < m.pow * .55) { say(`${m.n} хүчтэй болсон байв. Ухрахдаа ичээгүй`); break; } G.mons = G.mons.filter(q => q !== m); up('str', 4); up('ch', 9); s.pow += m.pow * .05; if (n) n.gold += m.pow * .4; else s.gold += m.pow * .4; s.fame += 10; say(`${acc(m.n)} дарав`, 'good'); log('magic', `Гүнбилигт ${acc(m.n)} ганцаараа дарлаа`, { ...pos(s), s: s.id }); break; }
    case 'recruit': s.gold -= 15; { const v = Math.round(8 + g.ch * .25); g.fol += v; say(`${v} хүн дагахаар шийдэв. Нөхөд: ${Math.round(g.fol)}`); } break;
    case 'found': { const q = c.at && !G.towns.some(t => Math.hypot(t.x - c.at.x, t.y - c.at.y) < 42) ? c.at : gbSpot(); if (!q) break; const h = town(s.home), on = nat(h.k), f = Math.round(500 + g.fol * 9), t = mkTown(q.x, q.y, h.k, 'mongol', f, G.towns.some(t => t.n === 'Билигт') ? undefined : 'Билигт'), m = mkNation('mongol', 'Гүн Улс', 'Гүн Улс', '#ff9a1f', t); for (const z of G.towns) if (z.k === h.k && z !== t) z.folk *= .985; m.tech = { ...on.tech }; m.era = on.era; m.sci = on.sci || 0; m.gold = 60; m.stab = 85; gov0(m); t.k = m.id; t.loy = 95; t.wal = 2; g.k = m.id; s.gold -= 60; moveHome(s, t); for (const z of (R.byHome.get(h.id) || []).filter(z => z.job !== 'ruler' && z.job !== 'child' && !z.lead && !z.crew && !z.lg && z.id !== G.me).sort((a, b) => a.fame - b.fame).slice(0, 8)) { moveHome(z, t); rem(z, 'Юу ч үгүй байсан залууг дагаж, юу ч үгүй газар ирлээ. Харамсахгүй байна.', 20); } crown(m, s, 'өөрийн гараар'); goods(); g.fol = 0; say(`${t.n} суурин боссон. «Гүн Улс» төрөв`, 'big'); log('state', `Юу ч үгүй эхэлсэн Гүнбилигт ${acc(t.n)} байгуулж, «Гүн Улс»-аа тунхаглалаа`, { ...pos(t), s: s.id, n: m.id, big: 1 }); break; }
    case 'farm': { const ts = townsOf(n); n.gold += 30 + g.wi * .5 + ts.length * 6; advance(n, 'agri', .05); const mx = 1.4 * G.towns.reduce((a, t) => t.k === n.id ? a : Math.max(a, t.folk), 2500); for (const t of ts) { if (t.folk < mx) t.folk *= 1.035 + g.wi * .0003; t.fert = Math.min(1.5, t.fert + .02); } break; }
    case 'school': n.gold -= 30; n.sci = Math.min(.99, (n.sci || 0) + .05 + g.wi * .0008); advance(n, 'craft', .06); advance(n, 'magic', .04); up('wi', 1.5); break;
    case 'drill': n.gold -= 20; g.ar = Math.min(6, g.ar + .3 / (1 + g.ar * .25)); advance(n, 'war', .07); up('str', 1.5); break;
    case 'settle': { const q = gbSpot(), h = town(n.cap); if (!q || !h) break; const f = Math.max(500, h.folk * .25); h.folk -= f * .8; n.gold -= 60; const t = mkTown(q.x, q.y, n.id, 'mongol', f); t.loy = 90; for (const z of (R.byHome.get(h.id) || []).filter(z => z.job !== 'ruler' && z.job !== 'child' && !z.lead && z.id !== G.me).slice(-4)) moveHome(z, t); say(`${t.n} хотыг байгуулав`, 'good'); log('state', `Гүнбилигт ${t.n} хотыг байгууллаа`, { ...pos(t), s: s.id, n: n.id }); break; }
    case 'envoy': { n.gold -= 15; const v = Math.min(100, Math.max(relN(n, o), (g.tr ||= {})[o.id] ?? -100) + 12 + g.ch * .12 + g.wi * .05); g.tr[o.id] = v; setRel(n, o, v); } up('ch', 1); break;
    case 'truce': { const w = G.wars.find(w => [w.a, w.b].includes(n.id) && [w.a, w.b].includes(o.id)); if (!w) break; n.gold -= 20; o.gold += 20; w.sc = 0; peace(w, 'Гүнбилигтийн санал'); say(`${com(o.short)} эвлэрэв`); break; }
    case 'unite': if (o.id === gbMine()) { g.ask = G.t; say(`${o.short} руу хүндэтгэлийн захидал илгээв. Хариу хүлээж байна`); log('geo', `Гүнбилигт танай ${o.short} руу холбоонд нэгдэх урилга илгээлээ`, { ...capPos(o), s: s.id, n: n.id, big: 1 }); break; } gbJoin(o, 0); break;
    case 'war': { const F = gbForce(), E = gbFoe(o), w = G.wars.find(w => [w.a, w.b].includes(n.id) && [w.a, w.b].includes(o.id)); if (F >= E) { const k = clamp(E / F, .2, 1); for (const t of townsOf(n)) t.folk *= 1 - .05 * k; for (const t of townsOf(o)) { t.folk *= .94; t.sor += 8; } n.gold += Math.max(0, o.gold) * .3; o.gold *= .7; g.ar *= .9; if (w) { w.sc = 0; peace(w, 'Гүнбилигтийн ялалт'); } gbJoin(o, 1); up('str', 3); g.rest = G.t + TPY; } else { for (const t of townsOf(n)) t.folk *= .9; n.stab -= 10; g.ar *= .8; g.rest = G.t + TPY * 3; g.ch *= .93; if (w) { w.sc = 0; peace(w, 'Гүнбилигт ухрав'); } say(`${o.short} хүчтэй байлаа. Ухрав`, 'bad'); gbLearn(`${o.short} руу яарсан нь алдаа байв. Хүчээ хоёр дахин шалгаж байж хөдөлнө.`); log('war', `Гүнбилигт ${abl(o.short)} ухарлаа`, { ...pos(s), s: s.id, n: n.id, big: 1 }); } break; }
    default: gbMake(c.a);
  }
}
const gbLearn = m => { const g = G.gb; g.les.push(m); if (g.les.length > 8) g.les.shift(); };
function gbJoin(o, war) {
  const g = G.gb, n = gbN(), s = gbS(), b = blocOf(o); for (const w of G.wars.slice()) if ([w.a, w.b].includes(n.id) && [w.a, w.b].includes(o.id)) { w.sc = 0; peace(w, 'Нэгдэл'); } if (b && !b.m.includes(n.id)) leave(o, b, 'Гүн Улстай нэгдсэн'); if (n.lord === o.id) n.lord = 0; o.lord = n.id; o.ldt = G.t; setRel(o, n, war ? 20 : 85); g.ch = Math.min(100, g.ch + (war ? 1 : 5)); s.fame += 15;
  const m = `${o.short} ${war ? 'ялагдаж, ' : 'сайн дураараа '}${gen('Гүн Улс')} тугийн дор орлоо`; hist(o, war ? 'Гүн Улсад эзлэгдэж нэгдэв' : 'Гүн Улстай эвээр нэгдэв'); hist(n, `${acc(o.short)} нэгтгэв`); gbHist(`${acc(o.short)} ${war ? 'дайнаар' : 'эвээр'} нэгтгэв. ${gbOut().length} улс үлдлээ`, war ? 'war' : 'good'); log('geo', m, { ...capPos(o), s: s.id, n: n.id, big: 1 }); R.gbDirty = 1;
}
function gbMake(a) {
  const g = G.gb, s = gbS(), n = gbN(), P = gbRealm().flatMap(townsOf); g.made++; g.mk = G.t + TPY * 3;
  if (a === 'heal') { for (const t of G.towns) { t.sor *= .35; t.loy = Math.min(100, t.loy + 8); } gbHist('Бүх хотын уй гашууг намдаав', 'good'); log('state', 'Гүнбилигт бүх хотод өршөөл, наадам зарлаж, олон жилийн уй гашуу намжлаа', { ...pos(s), s: s.id, n: n.id, big: 1 }); }
  if (a === 'light') { const q = gbRealm().filter(q => (q.era ?? 1) < 7).sort((a, b) => a.era + (a.sci || 0) - b.era - (b.sci || 0))[0]; if (q) { q.sci = Math.min(.99, (q.sci || 0) + .45); q.gold += 60; gbHist(`${dat(q.short)} багш, ном илгээв`, 'good'); log('tech', `Гүнбилигт хамгийн хоцорсон ${dat(q.short)} мянган багш илгээлээ`, { ...capPos(q), s: s.id, n: q.id, big: 1 }); } }
  if (a === 'green') { let b = null, bs = -1; for (const t of P) for (let i = 0; i < 12; i++) { const A = i * .5236 + g.made, x = t.x + Math.cos(A) * 46, y = t.y + Math.sin(A) * 46; if (!isLand(x, y)) continue; const B = biomeAt(x, y), v = (B === 10 ? 3 : B === 7 ? 2 : B === 8 || B === 9 || B === 12 || B < 4 ? -2 : 1) - G.edits.filter(e => Math.hypot(e.x - x, e.y - y) < 40).length * 1.5 + t.sor / 100; if (v > bs) { bs = v; b = { x, y, t }; } } if (b) { for (let i = 0; i < 3; i++) { const x = b.x + Math.cos(i * 2.1) * 20, y = b.y + Math.sin(i * 2.1) * 20; if (isLand(x, y)) { paintLand('b8', x, y); const e = G.edits.at(-1); if (e.br && Math.hypot(e.x - x, e.y - y) < 1) e.gb = 1; } } R.reland = 1; gbHist(`${gen(b.t.n)} дэргэд ой ургуулав`, 'good'); log('world', `Гүнбилигт ${gen(b.t.n)} дэргэд олон сая мод тарьж, шинэ ой ургууллаа`, { x: b.x, y: b.y, s: s.id, n: n.id, big: 1 }); } }
  if (a === 'isle') { let ok = 0; for (const t of P.filter(t => t.sea).sort((a, b) => b.folk - a.folk)) { const p = seaSpot(t, 34, 6); if (!p) continue; const L = isleShape('ring', p.x, p.y, 27, Math.atan2(t.y - p.y, t.x - p.x)); for (const d of L) { d.fl = G.sea + .15; d.s = 0; d.e0 = .78; d.pj = 1; G.edits.push(d); } startProj(nat(t.k), 'isl', t, { ...p, r: 35, sh: 'ring', ed: L.map(d => [d.x, d.y, d.r]) }); const q = G.proj.at(-1); if (q) q.gb = 1; g.isl = (g.isl || 0) + 1; gbHist(`${gen(t.n)} өмнөх далайд шинэ арал босгож эхлэв`, 'good'); log('world', `Гүнбилигт ${gen(t.n)} өмнөх далайгаас шинэ арал өндийлгөж эхэллээ`, { x: p.x, y: p.y, s: s.id, n: n.id, big: 1 }); ok = 1; break; } if (!ok) { g.made--; gbMake('heal'); } }
}

// ---------- Сар бүр ----------
function gbMonth() {
  if (!G.gb) { if (G.t > TPY * 2) gbBorn(); return; } const g = G.gb; if (!alive(g.id)) { g.cur = null; if (++g.gone < 8) return; g.gone = 0; gbReborn(); } let n = g.k ? nat(g.k) : null; const s = gbS(); if (!s) return;
  if (n?.end) { g.k = 0; g.won = 0; g.plan = []; g.cur = g.goal = null; g.ar = 0; g.fol = 0; s.job = 'warrior'; delete s.exile; gbHist('Улсаа алдлаа. Дахиад л хоосон гар', 'big'); gbLearn('Улсаа хамгаалж чадаагүй. Дараагийн удаа эхлээд цэрэг, холбоотонтой болно.'); log('state', 'Гүнбилигт бүхнээ алдлаа. Гэвч «Би эндээс эхэлж байсан» гээд босов', { ...pos(s), s: s.id, big: 1 }); n = null; }
  if (!n) { const q = nat(s.k); if (q && !q.end && q.ruler === s.id && q.id !== gbMine()) { g.k = q.id; n = q; gbHist(`${gen(q.short)} ширээнд суув`, 'big'); } }
  if (s.job === 'child') return; if (n) { if (n.ruler !== s.id && !(G.me === s.id && !G.auto)) { g.lost = (g.lost || 0) + 1; if (g.lost > 6) { const r = soul(n.ruler); delete s.exile; moveHome(s, town(n.cap) || townsOf(n)[0]); crown(n, s, 'ард түмний дуудлага'); if (r && r !== s) r.job = 'warrior'; g.lost = 0; gbHist('Ширээгээ эргүүлж авав', 'good'); } } else g.lost = 0;
    n.stab = Math.min(100, n.stab + .25 + g.ch * .012); for (const t of townsOf(n)) t.loy = Math.min(100, t.loy + .35 + g.ch * .008); for (const w of G.wars.slice()) if (gbIn(nat(w.a)) && gbIn(nat(w.b))) { w.sc = 0; peace(w, 'Хааны зарлиг'); } }
  if (n && g.tr) for (const k in g.tr) { const o = nat(k); if (!o || o.end || gbIn(o) || atWar(n.id, o.id)) delete g.tr[k]; else if (relN(n, o) < g.tr[k]) setRel(n, o, g.tr[k] = Math.max(relN(n, o), g.tr[k] - .15)); }
  for (const k of ['crew', 'lead']) if (s[k] && k === 'crew') ashore(s); if (s.act === 'grail') { s.act = 'gb'; if (G.grail) G.grail.h = G.grail.h.filter(i => i !== s.id); } if (G.me === s.id && !G.auto) return;
  if (!g.cur) gbChoose(); const c = g.cur; if (c) { s.act = 'gb'; s.job = n ? 'ruler' : 'adventurer'; if (++c.p >= c.d) { g.cur = null; const bad = GBA[c.a][4] && (!nat(c.x) || nat(c.x).end || gbIn(nat(c.x))); if (!bad && (n || GBA[c.a][2] !== 1)) gbDo(c); g.acts = (g.acts || 0) + 1; const h = town(s.home); if (h && dist(s, h) > 20) go(s, h.x, h.y); const p = g.plan[0]; if (p && p.a === c.a && (p.x || 0) === c.x) g.plan.shift(); if (g.goal && g.goal.a === c.a && (g.goal.x || 0) === c.x) g.goal = null; } }
  n = gbN(); if (n && !g.won && !gbOut().length && gbRealm().length > 1) { g.won = G.t; g.les.push('Дэлхий нэгдлээ. Одоо бүтээх цаг.'); G.wars.slice().forEach(w => peace(w, 'Ертөнцийн хааны зарлиг')); for (const q of alivNats()) for (const z of alivNats()) if (q.id < z.id) setRel(q, z, Math.max(relN(q, z), 45)); gbHist(`Дэлхий нэг тугийн дор нэгдэв. ${Math.floor((G.t - g.b) / TPY)} жил зарцуулжээ`, 'big'); log('state', `Дэлхий нэгдлээ! Юу ч үгүй эхэлсэн Гүнбилигт Ертөнцийн хаан боллоо`, { ...pos(s), s: s.id, n: n.id, big: 1 }); effect('glow', s.x, s.y, '#ffe9a3'); }
  const st = gbStage(); if (st !== g.st) { if (st > g.st) { g.fresh = 1; if (st !== 3 && st !== 6) { log('state', `Гүнбилигт одоо ${GBS[st].toLowerCase()} боллоо`, { ...pos(s), s: s.id, n: n?.id, big: 1 }); gbHist(`Шинэ зэрэглэл: ${GBS[st].toLowerCase()}`, 'big'); } } if (!g.ai || G.t - g.ai.t > TPY * 3) { g.say = GBL[st]; g.th = ''; } g.st = st; } s.gold = Math.min(s.gold, 390);
}
ACTN.gb = 'Хаан болох замаа хөөж байна';
{ const m0 = monthly; monthly = function () { m0(); gbMonth(); };
  const t0 = think; think = function (s) { if (!s.gb || s.id !== G.gb?.id || s.job === 'child' || (s.id === G.me && !G.auto)) return t0(s); s.act = 'gb'; s.until = G.t + 3; const c = G.gb.cur; if (c?.at && dist(s, c.at) > 16) go(s, c.at.x, c.at.y); };
  // Гүн Улс зөвхөн Гүнбилигтийн шийдвэрээр дайн эхлүүлнэ; нэг тугийн доторх улсууд хоорондоо дайтахгүй
  const d0 = declare; declare = function (a, b, why) { if (G.gb?.k && ((a.id === G.gb.k && !R.gbw) || (gbIn(a) && gbIn(b)))) return; d0(a, b, why); };
  const g0 = govern; govern = function (n) { const own = n.id === G.gb?.k && gbS(), th = n.think; g0(n); if (own && G.gb.cur) n.think = G.gb.cur.why || th; };
  const c0 = coup; coup = function (s, n) { if (s.id === G.gb?.id) return; c0(s, n); }; }

// ---------- Claude-д өгөх зураглал ба хариуг шалгах ----------
function gbPrompt(msg) {
  const g = G.gb, s = gbS(), n = gbN(), F = gbForce(), r1 = v => Math.round(v), L = alivNats().filter(o => o !== n).map(o => ({ o, d: n ? gbNear(o) : dist(s, capPos(o)) })).sort((a, b) => a.d - b.d), A = Object.entries(GBA).filter(([, v]) => v[2] === 2 || (n ? v[2] === 1 || (v[2] === 3 && g.won) : v[2] === 0));
  return `Чи бол «Этүгэн» ертөнцөд амьдардаг Гүнбилигт. Юу ч үгүй хоосноос эхэлж, зөвхөн өөрийн хичээлээр хаан болж, дэлхийг нэгтгээд, дараа нь ертөнц бүтээх замд яваа. Чи өөрөө шийддэг: Бүтээгч (тоглогч) зөвлөж болно, тушаах албагүй. Зан: тайван, хурц, хошин, шударга, алдаанаасаа суралцдаг.
ОДОО: ${year()} он. Зэрэглэл: ${GBS[g.st]}. ${g.life} дахь амьдрал, ${Math.floor(ageOf(s))} нас. Хүч ${r1(g.str)}/100, ухаан ${r1(g.wi)}/100, нэр хүнд ${r1(g.ch)}/100, ${n ? `улсын сан ${r1(n.gold)} алт, ${townsOf(n).length} хот, ${r1(folkOf(n))} ард, тогтвортой байдал ${r1(n.stab)}, эрин ${n.era ?? 1}/7, цэргийн хүч ${r1(F)}` : `алт ${r1(s.gold)}, нөхөд ${r1(g.fol)}`}.
Одоо хийж буй: ${g.cur ? gbLab(g.cur.a, g.cur.x) : 'юу ч үгүй'}. Дэлхийн нэгдэл: ${n ? gbRealm().length : 0}/${alivNats().length} улс.${G.law.noWar ? ' Бүтээгч дайныг хориглосон.' : ''}
УЛСУУД (id, нэр, харилцаа -100..100, миний хүчний харьцаа [1.1-ээс дээш бол дайнд ялна], зай, төлөв):
${L.slice(0, 20).map(({ o, d }) => `${o.id} ${o.short}: ${n ? `${r1(relN(n, o))}, ${(F / Math.max(1, gbFoe(o))).toFixed(2)}, ` : ''}${r1(d)}, ${o.id === gbMine() ? 'ТОГЛОГЧИЙН улс, зөвхөн эвээр урина' : gbIn(o) ? 'нэгдсэн' : n && atWar(n.id, o.id) ? 'дайтаж байна' : 'чөлөөт'}`).join('\n')}
СҮҮЛИЙН ҮЙЛ ЯВДАЛ: ${g.hist.slice(-9).map(h => `${Math.floor(h[0] / TPY)} он: ${h[1]}`).join(' | ')}
СУРГАМЖ: ${g.les.join(' | ') || 'алга'}
БОЛОМЖИТ ҮЙЛДЭЛ (код: утга, үр дүн, одоогийн саад):
${A.map(([k, v]) => `${k}: ${v[0]}, ${v[3]}${v[4] ? ' (x = улсын id)' : (q => q ? `, ${q[0]}` : '')(gbNeed(k))}`).join('\n')}
Дутуу зүйлийг (алт, хүч, харилцаа) би өөрөө түрүүлж нөхдөг тул төлөвлөгөөнд зорилгоо шууд бич. Төлөвлөгөө дууссаны дараа доорх зан чанарын тоогоор өөрөө үргэлжлүүлнэ.
${(g.talk || []).length ? `ӨМНӨХ ЯРИА: ${g.talk.slice(-6).map(([a, b]) => (a === 'me' ? 'Бүтээгч: ' : 'Чи: ') + b).join(' | ')}\n` : ''}${msg ? `БҮТЭЭГЧ ОДОО ХЭЛЛЭЭ: ${msg}\n` : ''}Зөвхөн нэг JSON объект буцаа, монголоор:
{"say":"Бүтээгчид хэлэх 1-3 өгүүлбэр","think":"яагаад ийм төлөвлөгөө гаргав, 1-2 өгүүлбэр","war":0-10,"peace":0-10,"build":0-10,"learn":0-10,"plan":[{"a":"үйлдлийн код","x":улсын id эсвэл 0,"why":"богино шалтгаан"}] (3-8 алхам),"lesson":"өнгөрснөөс авсан нэг сургамж эсвэл хоосон"}`;
}
function gbApply(r, msg) {
  const g = G.gb, tx = (v, l) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, l) : ''; if (!r || typeof r !== 'object' || Array.isArray(r)) return 0;
  const P = (Array.isArray(r.plan) ? r.plan : []).slice(0, 12).map(p => { const a = p && Object.hasOwn(GBA, p.a) ? p.a : '', x = GBA[a]?.[4] ? Math.trunc(+p.x) || 0 : 0; return a && (!GBA[a][4] || (Object.hasOwn(G.nations, x) && !nat(x).end && x !== g.k)) ? { a, x, why: tx(p.why, 140) } : null; }).filter(Boolean).slice(0, 8); const say = tx(r.say, 500); if (!P.length && !say) return 0;
  for (const k in GBW) if (Number.isFinite(+r[k]) && r[k] !== null && r[k] !== undefined) g.dw[k] = clamp(+r[k], 0, 10); if (P.length) { g.plan = P; g.goal = null; if (g.cur && g.cur.a !== 'war' && g.cur.a !== 'found') g.cur = null; } if (say) g.say = say; g.th = tx(r.think, 400); const l = tx(r.lesson, 200); if (l) gbLearn(l); (g.talk ||= []).push(...(msg ? [['me', msg.slice(0, 400)]] : []), ['it', say || '…']); g.talk = g.talk.slice(-16); g.fresh = 0; g.ai = { n: (g.ai?.n || 0) + 1, t: G.t };
  gbHist(`Claude-аар бодож ${P.length} алхамтай төлөвлөгөө гаргав`, 'ai'); return P.length || 1;
}
function gbAnswer(yes) { const g = G.gb, o = nat(gbMine()), n = gbN(); if (!g.ask || !o) return; g.ask = 0; if (yes && n) { g.pact = G.t; setRel(n, o, 100); if (!n.ally.includes(o.id)) { n.ally.push(o.id); o.ally.push(n.id); } gbHist(`${o.short} холбоонд тэгш эрхтэй нэгдэв`, 'good'); log('geo', `${o.short}, Гүн Улс мөнхийн холбоо байгууллаа`, { ...capPos(o), n: n.id, big: 1 }); } else { g.askn = G.t + TPY * 10; if (n) setRel(n, o, relN(n, o) - 10); gbHist(`${o.short} урилгаас татгалзав. Хүндэтгэв`); } }
