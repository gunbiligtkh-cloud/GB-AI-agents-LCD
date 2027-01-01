// Хувийн барилга: хот бүрд 8 талбай. t.bl = [{ p: талбай, k: төрөл, o: эзэн, l: шат, c: дээврийн өнгө, b: барьсан цаг, by: барьсан хүн }]
const BLD = {
  house: { n: 'Байшин', c: 80, d: 'Үнэгүй амарч, шархаа эдгээнэ. Жил бүр сэтгэл санаа сэргээнэ.' },
  shop: { n: 'Дэлгүүр', c: 150, g: 16, d: 'Хамгийн их орлоготой. Хот том байх тусам ашиг нь өснө.' },
  tavern: { n: 'Таверн', c: 140, g: 11, d: 'Орлого өгч, хотын ардыг баярлуулна.' },
  forge: { n: 'Дархан', c: 160, g: 8, d: 'Бага зэрэг орлоготой. Зэвсгээ хагас үнээр сайжруулна.' },
  barn: { n: 'Агуулах', c: 110, d: 'Өлсгөлөнгийн жил хотыг тэжээж, алдар авчирна.' },
  school: { n: 'Сургууль', c: 200, d: 'Улсын дархлах ур, ид шидийн мэдлэгийг ахиулна.' },
  clinic: { n: 'Эмнэлэг', c: 180, d: 'Шархаа шууд эдгээнэ. Хотын хүн ам хурдан өснө.' },
  garden: { n: 'Цэцэрлэг', c: 70, d: 'Хотын гашуудлыг багасгаж, сэтгэл сэргээнэ.' },
  castle: { n: 'Цайз', c: 420, big: 1, d: 'Шат бүр хотын хэрмийг нэгээр нэмж, эзэндээ алдар өгнө.' },
  arena: { n: 'Тулааны дэвжээ', c: 320, big: 1, g: 13, d: 'Орлого, алдар, хүч гурвыг зэрэг өгнө.' },
  statue: { n: 'Хөшөө', c: 240, big: 1, d: 'Жил бүр хамгийн их алдар өгнө. Чамайг үхсэний дараа ч үлдэнэ.' },
};
const PLOTS = [[-6, 18.1], [6, 18.1], [-6, 14.2], [6, 14.2], [-6, 10.3], [6, 10.3], [-15.5, -19.5, 1], [15.5, -19.5, 1]], ROOFC = { '': 'Хотын өнгө', '#b9402f': 'Улаан', '#e5b23a': 'Алтан', '#2f6fb8': 'Хөх', '#3f8a55': 'Ногоон', '#7a4fb0': 'Ягаан', '#2e3038': 'Хар' };
const blCost = (k, l) => Math.round(BLD[k].c * [0, 1, 1.5, 2.4][l]), blPros = t => clamp(t.folk / 4000, .6, 2) * ((nat(t.k).era || 1) > 3 ? 1.25 : 1), blInc = (b, t) => Math.round((BLD[b.k].g || 0) * b.l * blPros(t)), blOf = id => G.towns.flatMap(t => (t.bl || []).filter(b => b.o === id).map(b => [b, t])), blName = b => `${alive(b.o) ? gen(soul(b.o).n) + ' ' : ''}${alive(b.o) ? BLD[b.k].n.toLowerCase() : BLD[b.k].n}`;
function blRaise(t, p, k, s) { // шинээр барих эсвэл шат ахиулах
  t.bl ||= []; let b = t.bl.find(b => b.p === p); if (b) b.l++; else t.bl.push(b = { p, k, o: s.id, l: 1, b: G.t, by: full(s) }); if (b.k === 'castle') t.wal++; t.blk = t.k; s.fame += BLD[b.k].big ? 6 : 2; if (b.l === 1) rem(s, `${dat(t.n)} өөрийн гэсэн ${BLD[b.k].n.toLowerCase()} босголоо.`, 12); if (BLD[b.k].big) log('state', `${full(s)} ${dat(t.n)} ${b.l > 1 ? `${acc(BLD[b.k].n.toLowerCase())} ${b.l}-р шатанд гаргалаа` : `${BLD[b.k].n.toLowerCase()} босголоо`}`, { ...pos(t), s: s.id, big: s.fame > 60 || s.id === G.me }); return b;
}
function blYear() {
  for (const t of G.towns) {
    if (t.bl?.length) { const n = nat(t.k); if (t.blk && t.blk !== t.k) { let lost = 0; t.bl = t.bl.filter(b => { if (chance(.35)) { b.l--; lost++; if (b.k === 'castle') t.wal = Math.max(0, t.wal - 1); } if (soul(b.o)?.home !== t.id) b.o = 0; return b.l > 0; }); if (lost) log('war', `${gen(t.n)} гудамжинд дайны гал ${lost} барилгыг сүйтгэлээ`, pos(t)); } t.blk = t.k;
      for (const b of t.bl) { let s = soul(b.o); if (b.o && (!s || s.dead)) { s = G.souls.find(q => !q.dead && (q.fa === b.o || q.mo === b.o)); if (s) { b.o = s.id; rem(s, `${dat(t.n)} байх ${BLD[b.k].n.toLowerCase()} надад өвлөгдөв.`, 6); } else b.o = 0; } const k = b.k, l = b.l;
        if (s) { s.gold += blInc(b, t); if (k === 'house') s.mood = Math.min(100, s.mood + 3 * l); if (k === 'castle') s.fame += 2 * l; if (k === 'arena') { s.fame += 1.5 * l; s.pow += .35 * l; } if (k === 'statue') s.fame += 4 * l; if (k === 'barn' && foodOf(t) < .9) s.fame += 2 * l; }
        if (k === 'tavern') t.loy = Math.min(100, t.loy + l); if (k === 'barn' && foodOf(t) < .9) { t.folk *= 1 + .01 * l; t.sor *= .9; } if (k === 'school') { n.tech.craft += .006 * l; n.tech.magic += .004 * l; } if (k === 'clinic') { t.folk *= 1 + .004 * l; t.sor *= .92; } if (k === 'garden') { t.sor *= 1 - .07 * l; t.loy = Math.min(100, t.loy + 1); } } }
    // чинээлэг оршин суугчид өөрсдөө барина; тоглогчид зай үлдээнэ
    if (chance(.045) && t.folk > 900) { const B = t.bl || [], s = (R.byHome?.get(t.id) || []).filter(q => !q.dead && q.job !== 'child' && q.id !== G.me && !q.crew && q.gold > 240).sort((a, b) => b.gold - a.gold)[0]; if (!s) continue; const fre = B.find(b => !b.o); if (fre && chance(.75)) { s.gold -= BLD[fre.k].c * .6; fre.o = s.id; continue; } const own = B.find(b => b.o === s.id && b.l < 3); if (own && chance(.5)) { const c = blCost(own.k, own.l + 1); if (s.gold > c + 60) { s.gold -= c; blRaise(t, own.p, own.k, s); } continue; } const big = s.gold > 520 && !B.some(b => b.p > 5), k = big ? pick(['castle', 'arena', 'statue']) : pick({ merchant: ['shop', 'tavern'], smith: ['forge'], scholar: ['school'], priest: ['clinic', 'garden'], farmer: ['barn'] }[s.job] || ['house', 'house', 'garden', 'tavern']), fr = PLOTS.map((_, i) => i).filter(i => (i > 5) === big && !B.some(b => b.p === i)); if (!big && B.filter(b => b.p < 6).length >= 3 || !fr.length || s.gold < BLD[k].c) continue; s.gold -= BLD[k].c; blRaise(t, pick(fr), k, s); }
  }
}
{ const p0 = playTick; playTick = function () { p0(); if (G.t % TPY === 31) blYear(); }; }
// Тоглогч балгаст хүрэхэд дотор нь өөрөө орно
{ const f0 = finish; R.raid0 = f0; finish = function (s) { if (s.act === 'quest' && s.id === G.me && !G.auto && !R.quiet && R.delve) { const q = G.dung.find(z => z.id === s.d); if (q && dist(s, q) <= 20 && R.delve(s, q)) { s.act = 'wait'; s.until = G.t + 1; return; } } f0(s); }; }
