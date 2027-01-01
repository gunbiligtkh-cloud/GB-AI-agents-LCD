// Дүрүүдийн гадаад төрх: нэг тодорхойлолтоос (lookOf) газрын зураг дээрх 3D хүн, самбар дахь эргэдэг дүр, жагсаалтын хөрөг гурвуулаа гарна.
// нэр|үс|үсний өнгө|нүд|сахал|хувцас|үндсэн|чимэг|малгай|зэвсэг|нөмрөг|нэмэлт
const LOOK = Object.fromEntries(`Чингис|brd|1d1512|5aa9d8|g|ct|2c62a8|e7bd4a|furc|sabre|f3efe4|fur
Бөртэ|brd|1a1210|7a4a25||dr|8fc3ea|f0d27a|tall|||fur
Жамуха|brd|15101a|c23b3b|m|ct|35304a|b53a3a|fur|sabre|4a1d2a|fur
Сүбээдэй|top|231a14|b07a3a|g|pl|6a5138|c98b3a|fur|bow||fur
Хутулун|pny|1b1414|4fb3a0||tn|c8453a|f0e2c0||bow||fur
Мандухай|brd|241814|c98a2e||ct|a83232|f0c24b|tall|bow|f3efe4|fur
Ин Жэн|top|0f0d12|d9a53a|l|rb|1f1c26|d8a93a|mian|jian|a3242a|
Гуань Юй|top|14100f|8a3a1e|l|pl|2f7a4a|d8b04a||glaive|2f7a4a|ruddy
Жугэ Лян|top|1d1a22|5b86b0|g|rb|f2efe6|2f5f74|scholar|fan||
Люй Бу|pny|120d10|e0442e||pl|8a1f2a|e5b347|pheas|glaive|b3202c|
Сунь Укун|wld|d99a3c|f2b92f||tn|e0b53a|c8352e|circ|rod|c8352e|tail,cheek
Мулань|top|1b1517|6b4a2e||pl|4b7f8f|c9d6da||jian|b8404a|
Нобунага|top|120f16|e23a2a|m|pl|1b1a22|c8352e||katana|8a1420|
Мицүхидэ|lng|3a3550|6f8fd0||pl|3d4f80|cfd6e6||katana||
Мусаши|wld|2a1e18|c27a2e|f|rb|7a3a2a|d9c8a0||dual||scar
Кожиро|pny|3a4a8a|6fa0e0||rb|6a5fb0|e9e2f5||nodachi||
Томоэ|lng|17121a|d0532e||pl|c23a3a|f3e9d8|band|naginata||
Сэймэй|lng|e6e4ee|8f6fd0||rb|f7f5fb|4a5fae|eboshi|fan||
Рагнар|moh|b98a4a|5cb8e8|f|tn|4f5d52|8a6a42||axe|6a5138|fur,marks
Лагерта|brd|e3c684|6aa9c8||pl|6f7f88|b08b57||swsh|4e6b72|fur
Бьёрн|brd|c9a15e|5aa0d0|f|pl|5b4a3c|9aa3a8||axe||fur
Беовульф|wld|a4502c|4fb08a|f|kt|6b4a30|c9a05a|||6a5138|fur,scar
Брюнхильд|brd|f0e6c8|9fd0f2||pl|e8edf2|6fa8d8|wing|spear|ffffff|wings
Изабелла|bun|a5602f|4f8f6a||dr|2f6a4a|e9c24f|crown|||
Сид|sht|3a2a20|8a5a2a|f|pl|b8bec6|c8452e|helm|sword|c8452e|
Дон Кихот|sht|b9b4aa|6a7f9a|g|pl|9a9488|b06a3a|basin|lance||thin
Кортес|sht|2a1e18|a8742e|f|pl|a9adb5|8a2a2a|morion|sword||
Карл|lng|d8d2c4|5a86c0|l|pl|d9b24a|2d4fa0|crown|sword|2d4fa0|
Роланд|wld|e5bd57|4a86d8||pl|dfe5ee|3f62c0||sword|3f62c0|
Жанна|brd|e8cf86|6f7fe0||pl|e9eef6|3b56b5|band|banner||
Наполеон|sht|3a2c24|5f8fb0||ct|24345f|f2efe6|bicorn|sabre|8a949f|
д’Артаньян|lng|5a3a22|7a5a30|m|tn|3f6fb8|f2efe6|feath|rapier|3f6fb8|
Артур|sht|d9b25a|4f9fd8|f|pl|d5dbe6|3157a8|crown|sword|b5304a|
Мерлин|lng|f2f0fa|a98af0||rb|f4f1fb|8a6fd0||staff|d9cff2|
Ланселот|lng|4a4a8a|7fa0e0||pl|e6e9f2|6f6fc0||sword|4a4a9a|
Гвиневра|lng|c9793a|5fa88a||dr|f4ecd8|d5a84a|tiara|||
Моргана|lng|e3dcea|8fd0e0||dr|23203a|7f5fd0|tiara|staff|23203a|
Мордред|pny|e2c067|d83a3a||pl|a8acb8|b3202c||sword|b3202c|
Робин|sht|a8622f|5fa04a|g|tn|3f7a3a|8a5a30|feath|bow|3f7a3a|
Элизабет|crl|c8552c|6a86a8||dr|f0e6d2|b88a2e|crown|||ruff
Иван|lng|4a3a34|b0b8c8|l|ct|6a1a24|d8a93a|mono|staff||fur
Илья|sht|b98a52|5a90c0|f|pl|9aa3ab|b5372e|onion|mace|b5372e|
Яга|wld|b9b6b0|d8c02e||rb|4f5a3a|8a5a3a|scarf|staff||hunch
Екатерина|bun|8a5a3a|5a8ad0||dr|9fc6e6|f2e6c0|crown|||fur
Моктесума|lng|17110f|b0702e||kt|1f9a8a|e9b93a|plume|macu|d8452e|bare,gold
Топильцин|lng|dfe7c8|3fc08a|g|rb|3fae7a|f0d24a|plume|staff||feather
Куаутемок|top|15100f|d89a2e||kt|b5452e|f0c24b|eagle|macu||bare,marks
Александр|wld|e0a94a|7a5ad0||pl|d9a93a|b3262e|laurel|sword|b3262e|hetero
Геракл|crl|4a2e1e|c98a2e|f|kt|b98238|6a4522|lion|club|b98238|bare,big
Ахиллес|wld|e9c95a|4fc07a||pl|c99a3c|2f8f7a|hopl|spear|2f8f7a|
Гектор|crl|4a3426|8a6a3a|f|pl|8f979f|7a2f2a|hopl|spear|7a2f2a|
Одиссей|crl|6a4a32|4a90a8|f|tn|e9e0c8|2f6fa0||bow|2f6fa0|
Медуза|snk|6a4fa8|f05a8a||dr|2f2440|b58ad8||scythe||marks
Рамсес|sht|2a1c16|f0b02e||kt|f5efe0|e5b23a|nemes|khop|f5efe0|bare,gold
Нефертари|bob|17121a|3fa0a0||dr|fbf6ea|2f9fa8|vult|||gold
Имхотеп|bld|222222|7a5a30||kt|f2ead6|4f7fa8||book||gold
Клеопатра|bob|130f16|4f8fe0||dr|f5ead0|e5b23a|snake|||gold
Салах ад-Дин|sht|2a1e18|7a5a2e|f|pl|d9c48a|2f7a4f|turbh|sabre|f5efe0|
Гильгамеш|spk|f2cf52|e02f3a||pl|e5b838|a3242a||key||gold,marks
Энкиду|lng|7fcf8a|8fd0a0||rb|f5f2e8|8fae7a|||f5f2e8|thin
Шахразад|lng|3a1e2a|9a5ad0||dr|7a3fa0|f0c24b|veil|book||gold
Синдбад|pny|2a1c16|3fb0c0|g|tn|e5e0d0|c8452e|turb|sabre||bare
Хасан|bld|111111|5fb0e0||rb|1a1a20|5a5a66|hood|dagger|1a1a20|mask
Отто|bld|8a8a90|8fa0b0|w|ct|2f3a52|c9a94a|pick|sabre||gold
Зигфрид|wld|d5d0c0|5fc08a||pl|8f9aa5|4fae8a||great||scale
Кримхильд|brd|f0dfa0|d85a7a||dr|f4eef2|b3304a|tiara|||
Хаген|sht|2a2a33|9fb0c0|f|pl|33343d|7a8590|wing|spear|22232b|patch
Фауст|sht|6a6a74|b04fe0|g|ct|2a2233|8a4fd0||book|2a2233|
Фридрих|sht|c8452a|d0902e|l|pl|4a4f5c|c9a94a|crown|great|7a1f2a|
Титания|lng|f5e6a8|6fd08a||dr|e9f7d8|7fcf7a|leaf|staff||fairy
Оберон|wld|cfd6e8|5fb0f0||ct|23283f|9fb8e8|leaf|sword|e9eefa|fairy
Пак|wld|8fce6a|f0a03a||tn|5f8f3a|e9c95a|horn|||fairy
Двалин|brd|c8562a|d8a03a|l|pl|6a6f7a|e5b23a|dwarf|axe|7a2a22|
Брокк|bld|4a3020|d8702e|l|tn|7a4a2a|5a5f68||hammer||bare,soot
Андвари|sht|b8b8b0|e5c23a|l|rb|2f5f6a|e5b23a|hoodn|book||gold
Грендель|wld|2a3a33|ffe04a||kt|3a2f26|7a8a78||||bare,big,spikes,claw
Ангрбода|wld|3a2a3a|e04a6a||rb|4a2a3a|9a8a78|bone|staff||fur
Ликаон|wld|6a6470|f0c02e|f|kt|4a3f4a|b0a8b8|||5a525f|fur,bare
Тамамо|lng|f0a8a0|f0b02e||rb|3f5fae|f3e9d8||fan||tails
Фафнир|lng|e5e0d8|f0702e||pl|7a2a22|e5a93a||great|4a1a1a|wingd
Мелюзина|lng|d5e6f5|f0c0e0||dr|dff0fb|4f8fd8|||| wingd
Один|lng|cfd3dc|5fb8ff|l|rb|2a2c44|c9a94a|feath|spear|1c1e30|patch
Тор|wld|c8402a|7fd8ff||pl|3a3f52|d8b04a||hammer|8a1f2a|big,marks
Локи|pny|3fa06a|d8ff4a||ct|2f5f46|d8b04a|horn|dagger|1f3a2c|cheek
Зевс|wld|f0eee6|ffe04a|l|kt|f5efe0|e5b23a|laurel||f5efe0|bare,big,gold
Посейдон|sht|f0e2a0|5fd0ff||rb|f2f5f7|2f7fb8||spear|2f7fb8|gold
Аид|sht|e8e6ee|c05fff|g|pl|2a2434|b08a4a|circ|spear|2a1a3a|patch,gold
Аполлон|crl|f2c84a|ffb02e||kt|fff6e0|f0a82e|laurel|bow|f5d27a|bare,gold
Арес|spk|3a2226|ff5a3a|f|pl|8a2a26|d8a84a|hopl|great|5a1a1a|bare,big
Афродита|crl|f5b8c8|6fd8d0||dr|fdeef2|f0b8a0|tiara|||gold
Гермес|sht|2a2a36|6fe0c0||ct|30323e|e5d9b0|wing|staff||thin
Сүсаноо|wld|2a3a52|5fd0ff|f|rb|2f5f7a|e5e0d0||nodachi|d8d0b8|marks
Бишамон|top|1d1a22|ffd04a|m|pl|b5402e|e5b23a|kabu|glaive|f2e6c0|gold
Шива|top|2a2450|ff7a3a||kt|3f5fb8|f0a83a|circ|spear||bare,marks,gold
Иштар|lng|15121a|ff5a4a||dr|f8f3ea|e5b23a|tiara|bow||gold
Эрешкигаль|lng|f0d890|ff4a5a||dr|26202c|c83a3a|tiara|spear|6a1a24|gold
Анубис|lng|1a1822|ffd04a||kt|201e2a|e5b23a|nemes|khop||bare,gold
Вельзевул|wld|e6e6f0|ff3a6a||ct|1c1a26|7a3a8a||staff|15131d|thin
Сиддхарта|top|1d1a2a|ffd88a||rb|f0a040|f6e3b0|circ|staff|e07a2c|gold
Адам|sht|e8cf7a|5fa8e0||kt|7fae5a|5a8a3a|leaf|||bare
Жек|sht|b8b4ba|e0503a|m|ct|2f2a38|b8a88a|tophat|dagger|2a2430|patch
Райдэн|top|1a161a|e0883a||kt|f2ece0|8a2a5a|||5a2a6a|bare,big,ruddy
Леонид|sht|3a2a22|d8883a|f|pl|a8742e|b3262e|hopl|spear|b3262e|bare,big
Никола|sht|2a2226|5fe0ff|m|ct|e9e6e0|3f8fd8||hammer||thin
Окита|pny|e8d8c0|8ab86a||rb|8fd0e8|f5f7fa|band|katana|8fd0e8|thin
Симо|sht|d8d2c8|9fc8e0||ct|f5f7fa|c8d2da|fur|rifle|f5f7fa|fur
Кинтоки|spk|f5d23a|4fb0e0||rb|e5b23a|c8352e|circ|axe||big
Нострадамус|lng|c8b8e8|f0c83a||rb|3a2f5a|e5c24a|mage|book|2a2244|
Распутин|lng|2a2420|d8ff5a|l|rb|1f1d24|8a7a5a||staff|15131a|thin
Кухулин|pny|3f6fd0|ff3a3a||tn|2f5fc0|c8d2e0|circ|spear||marks
Скатах|lng|7a2a5a|ff3a4a||pl|4a2450|b83a5a|veil|spear|2a1a30|
Диармуд|sht|1f1d24|e0a83a||tn|3f7a5a|c8d0c8||spear||cheek
Медея|brd|9ab8f0|7a5ad8||rb|5a3a8a|d8b04a|hood|staff|4a2a7a|
Аталанта|lng|d8e0a0|6fc85a||tn|3f6a4a|d8c88a||bow|2f4a36|tail
Хирон|lng|8a6a3a|6fb87a||pl|7a6a3a|d8c88a|band|bow|4a6a3a|
Карна|wld|f2efe8|5fe0ff||pl|e5b23a|c8352e|circ|spear|e0602e|thin,gold
Аржуна|crl|1a1620|e5e0ff||rb|f8f6f0|3f6fd8|tiara|bow|f8f6f0|gold
Рама|wld|d8502e|ffb03a||kt|d8402e|e5b23a|circ|sword|f0a040|gold
Семирамида|lng|14101a|e5c83a||dr|1f1a26|d8a83a|tiara|||gold
Влад|lng|e6dcc8|d8383a|m|ct|1c1a24|a82a2e|crown|spear|15131a|fur
Спартак|sht|c8a88a|6f9ae0||kt|8a6a4a|a8a8b0||khop||bare,big,scar
Нерон|bun|f2cf6a|5fd08a||dr|c8283a|e5c24a|laurel|sword||gold
Дрейк|lng|e88a9a|4f9fe0||ct|a82a36|e5c24a|bicorn|sabre|7a1f2a|scar
Астольфо|brd|f5b0c0|b86ae0||pl|f2eef6|d84a7a||lance|f8f4fa|
Ли|pny|a83a2a|f0b03a|g|rb|2a3040|c8352e||spear||`.split('\n').map(r => { const a = r.split('|'); return [a[0], { hs: a[1], hc: '#' + a[2], eye: '#' + a[3], be: a[4], o: a[5], a: '#' + a[6], t: '#' + a[7], hat: a[8], w: a[9], cape: a[10] ? '#' + a[10] : '', x: (a[11] || '').trim().split(',') }]; }));
// соёл: хувцас эр/эм, дайчны малгай, дайчны зэвсэг, арьсны өнгө, үсний өнгө, үсний загвар
const CLO = { mongol: ['ct', 'ct', 'fur', 'sabre bow', 'eec39a e0ad82', '1b1413 2a1d18', 'brd top sht', 'furc'], china: ['rb', 'rb', '', 'jian glaive', 'f3cfa8 e8bd92', '15110f 221a18', 'top lng bun', 'mian'], japan: ['rb', 'rb', 'kabu', 'katana naginata', 'f5d3b0 ebc198', '17131a 2a2026', 'top pny bob', 'eboshi'], viking: ['tn', 'dr', 'nasal', 'axe swsh', 'f7d9c0 eec5a5', 'd9b25a b5622f e5d3a0 6a4a30', 'brd wld sht', 'crown'], spain: ['tn', 'dr', 'morion', 'sword rapier', 'eec09a d9a37a', '2a1c16 4a2e1e', 'sht lng bun', 'crown'], france: ['tn', 'dr', 'feath', 'rapier sword', 'f7d8be edc4a0', 'c99a52 5a3a24 2f2019', 'lng sht crl', 'crown'], england: ['pl', 'dr', 'helm', 'sword bow', 'f8dcc6 efc9ac', 'b5622f d5ad62 4a3324', 'sht lng brd', 'crown'], russia: ['ct', 'dr', 'onion', 'mace axe', 'f9dfcb f0ccb0', 'd5b880 8a6240 3a2a20', 'sht brd', 'mono'], aztec: ['kt', 'dr', 'eagle', 'macu spear', 'c98a5a b5764a', '120e0d 1f1614', 'lng bob top', 'plume'], greek: ['tn', 'dr', 'hopl', 'spear sword', 'f0c8a0 dfae84', '3f2a1c 6a4a2e c99a52', 'crl sht bun', 'laurel'], egypt: ['kt', 'dr', 'nemes', 'khop spear', 'c48e5e a8744a 8a5a38', '120f12', 'bob bld', 'nemes'], arab: ['rb', 'dr', 'turbh', 'sabre spear', 'd9a878 c08c5e', '17110f 2a1d16', 'sht lng', 'turb'], german: ['ct', 'dr', 'pick', 'sabre great', 'f7d8c0 edc2a2', 'd5b46a 6a4a30 33302f', 'sht brd', 'pick'], elf: ['rb', 'dr', 'leaf', 'bow staff', 'fbe8d6 f3dcc0', 'f2e6a8 e6e9ee b5d08a', 'lng brd', 'leaf'], dwarf: ['tn', 'dr', 'dwarf', 'axe hammer', 'e9b890 d9a078', 'b5542b 6a3a20 8a8a88', 'brd sht', 'dwarf'], orc: ['kt', 'tn', 'bone', 'axe club', '7f9f5a 6b8a4c 8f9a6a', '1a1f18', 'moh top bld', 'bone'], beast: ['tn', 'tn', '', 'spear dagger', 'e5b98e c9946a', 'a8683a 5a4a44 e5d8c0', 'wld pny', 'bone'], dragon: ['pl', 'dr', '', 'great glaive', 'd9a08a c07f72 a86a6a', '2a1820 e5e0d8 8a2a2a', 'lng wld', ''] };
const JW = { mage: 'staff', priest: 'staff', scholar: 'book', smith: 'hammer', hunter: 'bow', farmer: 'fork', herder: 'crook', merchant: '', artist: '', sailor: 'dagger', child: '' }, EYES = ['#5a8ac8', '#6a9a5a', '#8a5a2e', '#5a3a24', '#9a7ac0', '#b08a3a'];
const hcol = h => h.startsWith('#') ? h : '#' + h, lookCache = new Map();
function lookOf(s) {
  const C = CLO[s.c] || CLO.england, h = (s.id || 1) * 2654435761 >>> 0, pk = (a, n) => a[(h >>> n) % a.length], f = s.sx === 'f', fam = s.h ? hh(s.h) : h, age = s.lgp ? .3 : ageOf(s) / (race(s).life * (s.lf || 1)), child = s.job === 'child' || (!s.lgp && ageOf(s) < race(s).adult), P = (a, n) => pk(a.split(' '), n), n = nat(s.k) || { col: '#888888' }, ruler = s.job === 'ruler', war = ['warrior', 'adventurer', 'outlaw'].includes(s.job);
  let L = s.lg && LOOK[LG[s.lg - 1].n]; const skin = '#' + C[4].split(' ')[(h >>> 5) % C[4].split(' ').length]; if (L) L = { ...L }; else { const hc = C[5].split(' '); L = { hs: f ? pk(['lng', 'brd', 'bun', 'pny', 'bob', 'lng'], 7) : P(C[6], 7), hc: '#' + hc[(fam >>> 3) % hc.length], eye: EYES[(fam >>> 6) % 6], be: f || child ? '' : pk(['', '', 'g', 'f', 'm', s.r === 'dwarf' ? 'l' : ''], 11), o: f ? C[1] : C[0], a: n.col, t: pk(['#f0e2c0', '#d8b04a', '#c9ced6', '#8a5a3a'], 13), hat: '', w: '', cape: '', x: [] }; if (s.r === 'dwarf' && !f && !child) L.be = 'l'; if (s.job === 'mage') L.o = f ? 'dr' : 'rb'; if (s.job === 'farmer' || s.job === 'smith' || s.job === 'herder') L.a = mix2g(n.col, .45); if (war) { L.hat = (h >>> 9) % 3 ? '' : C[2]; L.w = P(C[3], 15); if (s.fame > 30 && !f) L.o = s.c === 'aztec' || s.c === 'egypt' || s.c === 'orc' ? 'kt' : 'pl'; } else L.w = JW[s.job] ?? ''; if (s.crew) L.hat = soul(G.crews.find(c => c.id === s.crew)?.cap) === s ? 'bicorn' : 'band'; if (s.fame > 60) L.cape = ELEM[s.el].c; if (s.job === 'sailor') L.hat = 'band'; if (s.job === 'mage' && !L.hat) L.hat = (h >>> 9) % 2 ? 'mage' : ''; if (C[0] === 'kt' && !f) L.x.push('bare'); if (s.c === 'egypt') L.x.push('gold'); if (s.c === 'viking' || s.c === 'russia' || s.c === 'mongol') L.x.push('fur'); }
  if (child) { L.hat = L.w = L.cape = L.be = ''; L.o = f ? 'dr' : 'tn'; } if (ruler && (!L.hat || !s.lg)) { L.hat = C[7] || 'crown'; L.cape ||= n.col; if (!s.lg) L.t = '#e5b838'; } if (age > .62 && s.r !== 'elf') L.hc = mix2g(L.hc, Math.min(1, (age - .62) * 4), '#d9d8d4'); if (has(s, 'scar')) L.x = [...L.x, 'scar']; if (has(s, 'eye')) L.x = [...L.x, 'patch']; if (has(s, 'giant')) L.x = [...L.x, 'big'];
  return { ...L, skin: L.x.includes('ruddy') ? '#c9765a' : L.x.includes('soot') ? '#a5744e' : skin, f, child, old: age > .7, r: s.r, big: L.x.includes('big') ? 1.16 : 1, el: ELEM[s.el]?.c || '#fff', p: s.p, mood: s.mood ?? 60, dark: s.el === 'dark' };
}
function mix2g(a, k, b = '#8a7a62') { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }

// ---------- 3D дүрс угсрах ----------
const grad = new T3.DataTexture(new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]), 3, 1, T3.RGBAFormat); grad.minFilter = grad.magFilter = T3.NearestFilter; grad.needsUpdate = true;
const FT = new T3.MeshToonMaterial({ vertexColors: true, gradientMap: grad, side: T3.DoubleSide }), OUT = new T3.ShaderMaterial({ side: T3.BackSide, uniforms: { w: { value: .055 } }, vertexShader: 'uniform float w;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*w,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(.09,.07,.12,1.);}' });
const E3 = new T3.Euler();
// [төрөл,[x,y,z],[хэмжээ],өнгө,[эргэлт]]
function fuse(parts) {
  const P = [], N = [], C = [];
  for (const [k, p, d, c, r] of parts) { let g; if (k === 'e') g = new T3.SphereGeometry(1, 14, 10).scale(...d); else if (k === 'h') g = new T3.SphereGeometry(1, 18, 9, 0, 6.29, 0, d[3] || 1.7).scale(d[0], d[1], d[2]); else if (k === 'y') g = new T3.CylinderGeometry(d[0], d[1], d[2], d[3] || 14, 1); else if (k === 'c') g = new T3.ConeGeometry(d[0], d[1], d[2] || 10); else if (k === 'b') g = new T3.BoxGeometry(...d); else if (k === 't') g = new T3.TorusGeometry(d[0], d[1], 7, 20, d[2] || 6.29); else if (k === 'l') g = new T3.LatheGeometry(d.map(q => new T3.Vector2(q[0], q[1])), 18); if (k === 'l' && p[3]) g.scale(1, 1, p[3]); if (r) g.applyMatrix4(M4.makeRotationFromEuler(E3.set(...r))); g.translate(p[0], p[1], p[2]); g = g.toNonIndexed(); const q = new T3.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = q.r; a[i * 3 + 1] = q.g; a[i * 3 + 2] = q.b; } P.push(g.attributes.position.array); N.push(g.attributes.normal.array); C.push(a); g.dispose(); }
  const j = A => { const o = new Float32Array(A.reduce((s, a) => s + a.length, 0)); let l = 0; for (const a of A) { o.set(a, l); l += a.length; } return new T3.BufferAttribute(o, 3); }, g = new T3.BufferGeometry(); g.setAttribute('position', j(P)); g.setAttribute('normal', j(N)); g.setAttribute('color', j(C)); return g;
}
function faceTex(L) {
  const c = mk(256, 256), x = c.getContext('2d'); x.lineCap = 'round'; const an = L.p?.[7] ?? .4, ki = L.p?.[2] ?? .5, ink = mix2g(L.hc, .55, '#1a1216'), big = L.child ? 1.34 : L.f ? 1.26 : 1.08; x.lineCap = x.lineJoin = 'round';
  if (L.x.includes('marks')) { x.strokeStyle = L.t; x.globalAlpha = .9; x.lineWidth = 7; x.beginPath(); x.moveTo(28, 150); x.lineTo(66, 162); x.moveTo(30, 170); x.lineTo(64, 178); x.moveTo(228, 150); x.lineTo(190, 162); x.moveTo(226, 170); x.lineTo(192, 178); x.stroke(); x.globalAlpha = 1; }
  if (L.x.includes('cheek') || L.f || L.child) { x.fillStyle = '#ff6a5a38'; x.beginPath(); x.ellipse(54, 158, 20, 11, 0, 0, 7); x.ellipse(202, 158, 20, 11, 0, 0, 7); x.fill(); }
  for (const s of [-1, 1]) { const ex = 128 + s * 46, ey = 122, w = 27 * big, h = 25 * big, patch = s === 1 && L.x.includes('patch');
    x.strokeStyle = ink; x.lineWidth = L.f ? 6 : 10; x.beginPath(); x.moveTo(ex - s * 25, 78 + (an - .4) * 26); x.quadraticCurveTo(ex, 68 - ki * 8, ex + s * 31, 80 - (an - .3) * 14); x.stroke();
    if (patch) { x.fillStyle = '#15131a'; x.beginPath(); x.ellipse(ex, ey, 32, 28, 0, 0, 7); x.fill(); x.strokeStyle = '#15131a'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, 60); x.lineTo(256, 150); x.stroke(); continue; }
    x.save(); x.beginPath(); x.moveTo(ex - w, ey + 3); x.quadraticCurveTo(ex - w * .5, ey - h - an * -4, ex + s * 3, ey - h); x.quadraticCurveTo(ex + w * .7, ey - h * .85, ex + w, ey + 1); x.quadraticCurveTo(ex + w * .5, ey + h * .85, ex, ey + h * .8); x.quadraticCurveTo(ex - w * .6, ey + h * .8, ex - w, ey + 3); x.closePath(); x.fillStyle = L.dark && L.r !== 'human' ? '#2a2030' : '#fffaf4'; x.fill(); x.clip();
    const ir = 17 * big, g = x.createLinearGradient(0, ey - ir, 0, ey + ir); g.addColorStop(0, mix2g(L.eye, .6, '#120c18')); g.addColorStop(.55, L.eye); g.addColorStop(1, mix2g(L.eye, .5, '#ffffff')); x.fillStyle = g; x.beginPath(); x.ellipse(ex - s * 2, ey, ir, ir * 1.22, 0, 0, 7); x.fill(); x.fillStyle = '#0d0911'; x.beginPath(); if (L.r === 'dragon' || L.r === 'beast' || L.hs === 'snk') x.ellipse(ex - s * 2, ey, 4, 16, 0, 0, 7); else x.ellipse(ex - s * 2, ey + 1, 7, 9, 0, 0, 7); x.fill(); x.fillStyle = '#0000002e'; x.fillRect(ex - 40, ey - 40, 80, 24); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex - 8, ey - 9, 5.5, 0, 7); x.arc(ex + 6, ey + 9, 2.6, 0, 7); x.fill(); x.restore();
    x.strokeStyle = '#160f16'; x.lineWidth = L.f ? 8 : 6.5; x.beginPath(); x.moveTo(ex - w, ey + 3); x.quadraticCurveTo(ex - w * .5, ey - h, ex + s * 3, ey - h); x.quadraticCurveTo(ex + w * .7, ey - h * .85, ex + w, ey + 1); x.stroke(); if (L.f) { x.lineWidth = 5; x.beginPath(); x.moveTo(ex + s * w, ey); x.lineTo(ex + s * (w + 9), ey - 9); x.stroke(); }
    if (L.old) { x.strokeStyle = '#6a3a2a66'; x.lineWidth = 3; x.beginPath(); x.moveTo(ex - 18, ey + 33); x.quadraticCurveTo(ex, ey + 40, ex + 18, ey + 32); x.stroke(); } }
  x.strokeStyle = '#8a4a3a99'; x.lineWidth = 4.5; x.beginPath(); x.moveTo(126, 146); x.lineTo(121, 162); x.lineTo(131, 164); x.stroke(); const sm = (L.mood - 48) / 52 * 9; x.strokeStyle = L.f ? '#b03a42' : '#7a342c'; x.lineWidth = L.f ? 7 : 6; x.beginPath(); x.moveTo(108, 194 - sm * .4); x.quadraticCurveTo(128, 196 + sm, 148, 194 - sm * .4); x.stroke(); if (L.r === 'orc') { x.fillStyle = '#fff8e0'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(128 + s * 26, 200); x.lineTo(128 + s * 21, 174); x.lineTo(128 + s * 14, 200); x.fill(); } }
  if (L.x.includes('scar')) { x.strokeStyle = '#a8463c'; x.lineWidth = 6; x.beginPath(); x.moveTo(64, 70); x.lineTo(94, 178); x.stroke(); } if (L.x.includes('mask')) { x.fillStyle = '#eceae4'; x.beginPath(); x.ellipse(128, 130, 112, 118, 0, 0, 7); x.fill(); x.fillStyle = '#0c0b10'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(128 + s * 44, 118, 25, 30, s * .2, 0, 7); x.fill(); x.fillStyle = L.eye; x.beginPath(); x.arc(128 + s * 44, 120, 7, 0, 7); x.fill(); x.fillStyle = '#0c0b10'; } x.beginPath(); x.moveTo(128, 148); x.lineTo(118, 168); x.lineTo(138, 168); x.fill(); x.fillRect(84, 192, 88, 4); for (let i = 0; i < 7; i++) x.fillRect(88 + i * 13, 182, 3, 24); }
  const t = new T3.CanvasTexture(c); t.anisotropy = 4; return t;
}
const FACEG = new T3.SphereGeometry(1, 20, 18, 1.5708 - .88, 1.76, .98, 1.42), IRON = '#9aa3ad', GOLD = '#e9ba3e', WOOD = '#7a5230', STEEL = '#dfe6ec';
function hairParts(L) {
  const c = L.hc, d = mix2g(c, .25, '#000000'), o = [], Y = 9.05, cap = (t = 1.75) => o.push(['h', [0, Y + .06, -.1], [1.5, 1.56, 1.52, t], c, [-.42, 0, 0]]), bang = (n, len, w = .36) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2.1; o.push(['e', [Math.sin(a) * 1.22, Y + .95 - len * .2, Math.cos(a) * 1.2 - .02], [w * .95, len * .52, .2], i % 2 ? c : mix2g(c, .12, '#000000'), [-.3 * Math.cos(a), a * .8, Math.sin(a) * .3 + (i % 2 ? .18 : -.12)]]); } }, side = (len, w = .3) => { for (const s of [-1, 1]) o.push(['e', [s * 1.38, Y - len * .5 + .3, .12], [w * .8, len * .6, w * 1.3], c]); }; const k = L.hs;
  if (k === 'bld') return o; if (k === 'moh') { for (let i = 0; i < 6; i++) { const a = -.7 + i * .42; o.push(['c', [0, Y + Math.cos(a) * 1.5, -Math.sin(a) * 1.5 + .05], [.42, 1.2, 6], i % 2 ? c : d, [-a, 0, 0]]); } o.push(['e', [0, Y - .8, -1.5], [.3, 1.2, .3], c]); return o; }
  if (k === 'snk') { cap(); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 1.45, h = .9 - i * .11, x = Math.cos(a) * r, z = Math.sin(a) * r - .2; if (z > .7 && h < .5) continue; o.push(['t', [x, Y + h, z], [.42, .15, 4.2], i % 2 ? c : d, [a, a * 1.7, 0]], ['e', [x * 1.28, Y + h + .2, z * 1.28], [.2, .17, .24], '#8fd08a']); } return o; }
  cap(); if (k === 'sht') { bang(6, .75); side(.8, .22); } else if (k === 'spk' || k === 'wld') { bang(6, 1.05, .4); for (let i = 0; i < (k === 'spk' ? 13 : 17); i++) { const a = i * 2.4, e = .25 + (i % 6) * .24, x = Math.cos(a) * Math.sin(e + .3) * 1.4, z = Math.sin(a) * Math.sin(e + .3) * 1.4 - .25; if (z > .95) continue; const y = Math.cos(e + .3) * 1.4; o.push(['c', [x * 1.1, Y + y + .1, z * 1.1], [.44, k === 'spk' ? 1.35 : 1.2, 5], i % 2 ? c : d, [z * (k === 'spk' ? .45 : .8), 0, -x * (k === 'spk' ? .45 : .85)]]); } side(1.1, .28); }
  else if (k === 'lng') { bang(6, .95); side(2.6, .36); o.push(['l', [0, 0, -.55, .55], [[.5, 4.6], [1.15, 5.2], [1.5, 7], [1.62, 8.6], [1.45, 9.6]], c]); for (let i = 0; i < 5; i++) o.push(['c', [(i - 2) * .5, 4.8, -.95], [.34, 1.5, 5], i % 2 ? c : d, [Math.PI, 0, 0]]); }
  else if (k === 'pny') { bang(6, 1); side(1.3, .26); o.push(['e', [0, Y + .9, -1.6], [.5, .5, .5], L.t], ['e', [0, Y - .1, -2.15], [.55, 1.25, .5], c, [.3, 0, 0]], ['c', [0, Y - 1.9, -2.2], [.5, 2.2, 7], d, [Math.PI - .1, 0, 0]]); }
  else if (k === 'top') { bang(2, .5, .22); o.push(['e', [0, Y + 1.72, -.35], [.48, .42, .48], c], ['y', [0, Y + 1.45, -.33], [.34, .4, .22], L.t], ['e', [0, Y - .5, -1.1], [1.05, .9, .6], c]); } else if (k === 'brd') { bang(5, .7); side(1, .24); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) o.push(['e', [s * (1.32 + i * .05), Y - 1 - i * .58, .25 + i * .09], [.3 - i * .02, .36, .3 - i * .02], i % 2 ? d : c]); for (const s of [-1, 1]) o.push(['e', [s * 1.6, Y - 4.4, .8], [.2, .2, .2], L.t]); }
  else if (k === 'bun') { bang(6, .7); side(.9, .22); o.push(['e', [0, Y + .9, -1.5], [.8, .75, .7], d], ['t', [0, Y + .75, -1.2], [.62, .1], L.t, [1, 0, 0]]); } else if (k === 'bob') { bang(7, .85, .3); o.push(['l', [0, 0, -.72, .55], [[1.35, 7.2], [1.62, 7.4], [1.68, 8.6], [1.5, 9.5]], c]); for (const s of [-1, 1]) o.push(['e', [s * 1.38, 8.35, .1], [.34, 1.2, .62], c], ['e', [s * 1.36, 7.35, .12], [.36, .22, .6], L.t]); } else if (k === 'crl') { for (let i = 0; i < 26; i++) { const a = i * 2.4, e = .15 + i * .065, x = Math.cos(a) * Math.sin(e) * 1.45, z = Math.sin(a) * Math.sin(e) * 1.45; if (z > .7 && Math.cos(e) < .55) continue; o.push(['e', [x, Y + Math.cos(e) * 1.45, z - .05], [.45, .42, .45], i % 2 ? c : d]); } }
  return o;
}
function hatParts(L) {
  const Y = 9.05, t = L.t, a = L.a, o = [], rim = (r, h, c, y = Y + .75) => o.push(['t', [0, y, 0], [r, h], c, [1.5708, 0, 0]]), dome = (c, s = 1) => o.push(['h', [0, Y + .25, 0], [1.66 * s, 1.55 * s, 1.68 * s, 1.5], c]), feather = (x, y, z, c, h = 2, r = [0, 0, 0]) => o.push(['e', [x, y, z], [.3, h * .55, .1], c, r]), spikes = (n, c, h, r = 1.5, y = Y + 1.1) => { for (let i = 0; i < n; i++) { const q = i / n * 6.283; o.push(['c', [Math.sin(q) * r, y + h / 2, Math.cos(q) * r], [.3, h, 4], c]); } };
  switch (L.hat) {
    case 'crown': o.push(['y', [0, Y + .95, 0], [1.52, 1.46, .6, 18], GOLD]); spikes(8, GOLD, .8, 1.42, Y + 1.1); for (let i = 0; i < 4; i++) o.push(['e', [Math.sin(i * 1.571) * 1.52, Y + .95, Math.cos(i * 1.571) * 1.52], [.18, .2, .18], i % 2 ? '#3f8fe0' : '#d8303a']); break;
    case 'tiara': o.push(['t', [0, Y + .72, .02], [1.5, .09], GOLD, [1.35, 0, 0]], ['e', [0, Y + .98, 1.5], [.2, .28, .12], L.el]); break; case 'circ': rim(1.52, .13, GOLD, Y + .5); break; case 'band': rim(1.53, .17, t, Y + .6); o.push(['c', [-.3, Y + .1, -1.9], [.25, 1.4, 5], t, [.5, 0, 0]]); break;
    case 'fur': case 'furc': dome(a); o.push(['c', [0, Y + 2.1, 0], [1.1, 1.3, 12], a]); for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283; o.push(['e', [Math.sin(q) * 1.55, Y + .72, Math.cos(q) * 1.55], [.52, .42, .46], i % 2 ? '#8a6a4a' : '#a5835e']); } o.push(['e', [0, Y + 2.85, 0], [.24, .28, .24], L.hat === 'furc' ? GOLD : '#c8352e']); break;
    case 'tall': o.push(['y', [0, Y + 2, -.1], [1.05, .8, 2.2], a], ['y', [0, Y + 3.15, -.1], [1.25, 1.05, .3], t]); rim(1.45, .24, '#a5835e', Y + .85); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) o.push(['e', [s * 1.6, Y + .3 - i * .42, .25], [.13, .15, .13], i % 2 ? '#d8452e' : '#3fa0b0']); break;
    case 'mian': o.push(['y', [0, Y + 1.25, 0], [1.1, 1.3, .8], a], ['b', [0, Y + 1.75, .1], [2, .16, 3.4], '#1a1820']); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) o.push(['e', [(i - 2.5) * .33, Y + 1.5 - 0, s * 1.75], [.08, .32, .08], GOLD]); break;
    case 'scholar': o.push(['y', [0, Y + 1.5, -.1], [.9, 1.2, 1.3, 8], '#25384a'], ['b', [0, Y + 1.5, .95], [.5, .6, .1], '#9fd8c8']); break; case 'pheas': rim(1.5, .15, GOLD, Y + .7); o.push(['c', [0, Y + 1.4, .9], [.35, .9, 5], GOLD]); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) o.push(['e', [s * (.7 + i * .26), Y + 1.6 + i * .45, -.5 - i * i * .09], [.13, .42, .1], i % 2 ? '#c8352e' : '#e5a93a', [0, 0, -s * .5]]); break;
    case 'cap': dome(mix2g(a, .4, '#22242e'), 1.02); o.push(['b', [0, Y + .55, 1.5], [1.9, .14, 1.1], '#1d1c26']); rim(1.45, .12, t, Y + .6); break; case 'tophat': o.push(['y', [0, Y + 1.75, 0], [1.25, 1.2, 2.1], '#1f1d28'], ['y', [0, Y + .75, 0], [2.05, 2.05, .14, 18], '#1f1d28'], ['y', [0, Y + 1, 0], [1.27, 1.27, .3], t]); break; case 'helmet': dome(mix2g(a, .55, '#5a6046'), 1.1); rim(1.62, .13, '#3f4434', Y + .35); break; case 'visor': o.push(['b', [0, Y - .55, 1.28], [2.5, .55, .35], '#15131f'], ['b', [0, Y - .55, 1.47], [2.3, .26, .08], t], ['y', [1.4, Y - .5, 0], [.34, .34, .3], '#2a2840', [0, 0, 1.57]], ['y', [-1.4, Y - .5, 0], [.34, .34, .3], '#2a2840', [0, 0, 1.57]]); break; case 'astro': rim(1.5, .3, '#eef3fa', Y - 2.2); o.push(['y', [0, Y - .3, -.75], [1.7, 1.85, 2.9], '#eef3fa'], ['b', [1.5, Y - .6, .5], [.25, 1.6, 1.2], '#eef3fa'], ['b', [-1.5, Y - .6, .5], [.25, 1.6, 1.2], '#eef3fa'], ['e', [0, Y + 1, .1], [1.75, .7, 1.7], '#eef3fa'], ['b', [0, Y + .95, 1.4], [1.6, .2, .3], t]); break; case 'kabu': dome('#23252e', 1.05); o.push(['y', [0, Y + .1, -.45], [1.6, 2.15, .9], a]); for (const s of [-1, 1]) o.push(['c', [s * .75, Y + 1.9, 1.15], [.2, 1.9, 4], GOLD, [.1, 0, -s * .55]]); break; case 'eboshi': o.push(['e', [0, Y + 1.9, -.2], [.72, 1.35, .85], '#17161e']); rim(1.2, .1, t, Y + 1.05); break;
    case 'nasal': case 'helm': case 'onion': dome(IRON, 1.04); rim(1.68, .14, L.hat === 'helm' ? GOLD : '#7a6a50', Y + .4); o.push(['c', [0, Y + 1.9, 0], [L.hat === 'onion' ? .6 : .9, L.hat === 'onion' ? 1.9 : .9, 10], IRON]); o.push(['b', [0, Y + .1, 1.55], [.26, .9, .18], IRON]); if (L.hat === 'helm') o.push(['e', [0, Y + 2.2, -.7], [.24, .8, 1], L.cape || '#c8352e']); break;
    case 'wing': dome(STEEL, 1.03); rim(1.68, .12, GOLD, Y + .42); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) o.push(['e', [s * (1.6 + i * .1), Y + 1 + i * .28, -.3 - i * .25], [.13, .75 - i * .08, .28], '#ffffff', [-.5 - i * .12, 0, -s * .25]]); break;
    case 'morion': dome(IRON); o.push(['y', [0, Y + .55, 0], [1.5, 2.25, .22, 18], IRON], ['e', [0, Y + 1.8, 0], [.14, .8, 1.2], IRON], ['e', [.9, Y + 1.5, -.7], [.2, 1, .4], '#d8352e', [-.5, 0, -.4]]); break;
    case 'basin': o.push(['y', [0, Y + .75, 0], [1.5, 2.3, .2, 20], '#c9a050']); dome('#c9a050', .96); break;
    case 'feath': dome(a, .98); o.push(['y', [0, Y + .8, 0], [2.35, 2.45, .14, 20], a, [0, 0, .12]]); rim(1.55, .12, t, Y + .95); feather(1.5, Y + 1.9, -.5, '#ffffff', 2.4, [-.6, 0, -.7]); break;
    case 'bicorn': o.push(['e', [0, Y + 1.35, 0], [2.3, 1.05, .8], '#1c1f2e'], ['e', [.75, Y + 1.5, .78], [.28, .28, .1], '#d8352e'], ['t', [0, Y + .78, 0], [1.5, .1], GOLD, [1.5708, 0, 0]]); break;
    case 'mono': o.push(['h', [0, Y + .6, 0], [1.5, 1.75, 1.5, 1.57], GOLD], ['e', [0, Y + 2.5, 0], [.22, .3, .22], '#d8303a']); for (let i = 0; i < 12; i++) o.push(['e', [Math.sin(i * .524) * 1.55, Y + .66, Math.cos(i * .524) * 1.55], [.5, .38, .42], '#6a4a34']); break; case 'scarf': o.push(['h', [0, Y + .12, -.12], [1.68, 1.66, 1.66, 1.75], '#a83a2e', [-.35, 0, 0]], ['e', [0, Y - 1.35, .9], [.4, .3, .3], '#a83a2e']); break;
    case 'plume': o.push(['t', [0, Y + .75, 0], [1.52, .22], GOLD, [1.5708, 0, 0]]); for (let i = 0; i < 13; i++) { const q = (i - 6) * .24; o.push(['e', [Math.sin(q) * 2.7, Y + .7 + Math.cos(q) * 2.5, -.35], [.3, 1.5, .1], ['#1fa88a', '#d8452e', '#2f7fd0'][i % 3], [0, 0, -q]], ['e', [Math.sin(q) * 3.9, Y + .7 + Math.cos(q) * 3.7, -.35], [.2, .3, .1], GOLD, [0, 0, -q]]); } break;
    case 'eagle': o.push(['h', [0, Y + .2, -.1], [1.75, 1.75, 1.8, 1.7], '#7a4a2a', [-.3, 0, 0]], ['c', [0, Y + 1, 1.95], [.42, 1.2, 6], '#f0b83a', [1.9, 0, 0]]); for (const s of [-1, 1]) o.push(['e', [s * .75, Y + 1.25, 1.25], [.2, .24, .16], '#fff3c0'], ['e', [s * .75, Y + 1.25, 1.38], [.09, .12, .08], '#111111']); for (let i = 0; i < 5; i++) feather((i - 2) * .5, Y + 2.1, -.7, i % 2 ? '#f3efe4' : '#5a3520', 1.6, [-.5, 0, (2 - i) * .22]); break;
    case 'laurel': for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const q = s * (.35 + i * .33); o.push(['e', [Math.sin(q) * 1.55, Y + .68, Math.cos(q) * 1.55], [.16, .36, .1], GOLD, [0, q, s * .8]]); } break;
    case 'hopl': dome('#c99a3c', 1.04); for (const s of [-1, 1]) o.push(['e', [s * 1.3, Y - .35, .75], [.28, .85, .5], '#c99a3c']); o.push(['b', [0, Y + .15, 1.62], [.24, .8, .14], '#c99a3c']); for (let i = 0; i < 9; i++) { const q = -.7 + i * .32; o.push(['e', [0, Y + Math.cos(q) * 2.25, -Math.sin(q) * 2.1], [.22, .6, .4], L.cape || '#c8352e', [-q, 0, 0]]); } break;
    case 'lion': o.push(['h', [0, Y + .25, -.1], [1.85, 1.8, 1.9, 1.8], '#c9923e', [-.35, 0, 0]]); for (let i = 0; i < 14; i++) { const q = .7 + i * .37; o.push(['e', [Math.sin(q) * 1.8, Y - .1, Math.cos(q) * 1.6], [.55, .75, .5], i % 2 ? '#8a5a26' : '#a8702e']); } for (const s of [-1, 1]) o.push(['e', [s * 1.1, Y + 1.85, .2], [.42, .42, .25], '#c9923e'], ['c', [s * .5, Y + .85, 1.72], [.13, .5, 5], '#fff8e0', [Math.PI, 0, 0]]); break;
    case 'nemes': o.push(['h', [0, Y + .15, -.1], [1.72, 1.66, 1.7, 1.75], GOLD, [-.35, 0, 0]]); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) o.push(['b', [s * (1.45 + Math.sin(i) * .02), Y - .2 - i * .42, .25 + i * .08], [.75, .42, .55], i % 2 ? GOLD : '#2f5fae']); o.push(['c', [0, Y + 1.5, 1.45], [.2, .9, 6], '#3fae9a'], ['e', [0, Y + 1.85, 1.6], [.2, .2, .25], GOLD]); break;
    case 'vult': case 'snake': rim(1.6, .15, GOLD, Y + .72); o.push(['c', [0, Y + 1.35, 1.5], [.18, .9, 6], GOLD], ['e', [0, Y + 1.8, 1.62], [.18, .18, .26], L.hat === 'snake' ? '#3fae9a' : GOLD]); if (L.hat === 'vult') { o.push(['y', [0, Y + 1.6, -.2], [1.15, .95, 1], GOLD]); for (const s of [-1, 1]) feather(s * .4, Y + 3, -.2, GOLD, 2, [0, 0, -s * .12]); } break;
    case 'turb': case 'turbh': for (let i = 0; i < 4; i++) o.push(['t', [0, Y + .7 + i * .38, 0], [1.42 - i * .22, .42], i % 2 ? '#efe6d2' : '#fffaf0', [1.5708 + (i % 2 ? .12 : -.12), 0, 0]]); if (L.hat === 'turbh') o.push(['c', [0, Y + 2.5, 0], [.7, 1.5, 10], IRON]); else o.push(['e', [0, Y + 1.1, 1.75], [.24, .3, .14], '#2fae8a'], ['e', [0, Y + 2, 1.5], [.16, .8, .1], '#ffffff', [-.15, 0, 0]]); break;
    case 'veil': o.push(['h', [0, Y + .1, -.15], [1.66, 1.66, 1.7, 1.6], t, [-.5, 0, 0]], ['l', [0, 0, -.6, .6], [[1.7, 5.5], [1.6, 7.5], [1.66, 9]], t], ['e', [0, Y + .85, 1.5], [.16, .22, .1], '#d8303a']); break;
    case 'hood': case 'hoodn': o.push(['h', [0, Y + .05, -.2], [1.78, 1.85, 1.8, 1.95], L.hat === 'hood' ? '#1a1a20' : a, [-.5, 0, 0]], ['c', [0, Y + 1.7, -.9], [.8, 1.5, 8], L.hat === 'hood' ? '#1a1a20' : a, [-.8, 0, 0]]); break;
    case 'pick': dome('#1f2128', 1.03); rim(1.68, .1, GOLD, Y + .42); o.push(['c', [0, Y + 2.5, 0], [.16, 1.5, 8], GOLD], ['y', [0, Y + 1.8, 0], [.3, .5, .2], GOLD], ['b', [0, Y + .95, 1.6], [.9, .7, .14], GOLD], ['y', [0, Y + .42, .55], [1.55, 1.75, .1], '#1f2128']); break;
    case 'leaf': for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const q = s * (.2 + i * .38); o.push(['e', [Math.sin(q) * 1.55, Y + .8 + (i % 2) * .15, Math.cos(q) * 1.55], [.15, .48, .09], i % 2 ? '#7fd06a' : '#c9e88a', [0, q, s * .55]]); } o.push(['e', [0, Y + 1, 1.55], [.18, .24, .12], L.el]); break;
    case 'horn': for (const s of [-1, 1]) o.push(['c', [s * .8, Y + 1.7, .5], [.2, .9, 6], '#e9dcc0', [.2, 0, -s * .3]]); break; case 'bone': o.push(['e', [0, Y + 1.25, .45], [.95, .8, 1.1], '#ece4cf'], ['c', [0, Y + .95, 1.7], [.5, 1, 6], '#ece4cf', [1.7, 0, 0]]); for (const s of [-1, 1]) o.push(['c', [s * 1.35, Y + 1.9, .1], [.24, 1.7, 6], '#ece4cf', [0, 0, -s * .6]], ['e', [s * .42, Y + 1.25, 1.3], [.2, .2, .12], '#1a1412']); break;
    case 'dwarf': dome(IRON, 1.06); rim(1.7, .2, GOLD, Y + .45); for (const s of [-1, 1]) o.push(['c', [s * 1.75, Y + 1.2, 0], [.3, 1.5, 7], '#ece4cf', [0, 0, -s * .5]]); o.push(['e', [0, Y + .95, 1.55], [.3, .36, .14], '#d8303a']); break;
    case 'mage': o.push(['y', [0, Y + .8, 0], [2.3, 2.5, .14, 20], a], ['c', [.0, Y + 2.3, -.1], [1.55, 3, 14], a, [-.14, 0, .06]]); rim(1.45, .15, t, Y + 1); break;
  } return o;
}
function weaponParts(k, L) { // гарын төв (0,0,0), +y дээш
  const o = [], hilt = (c = GOLD, w = 1.1) => o.push(['y', [0, -.1, 0], [.11, .11, 1.1], WOOD], ['b', [0, .5, 0], [w, .18, .3], c], ['e', [0, -.7, 0], [.17, .17, .17], c]), blade = (h, w = .3, c = STEEL) => o.push(['b', [0, .6 + h / 2, 0], [w, h, .1], c], ['c', [0, .6 + h + .25, 0], [w * .62, .55, 4], c, [0, .785, 0]]), pole = (h, y = 1, c = WOOD) => o.push(['y', [0, y, 0], [.1, .1, h], c]), curve = (h, w, c, bend, n = 13) => { for (let i = 0; i < n; i++) { const f = (i + .5) / n, t = Math.atan(2 * bend * f / h); o.push(['b', [bend * f * f, .6 + h * f, 0], [w * (i === n - 1 ? .5 : 1 - f * .3), h / n / Math.cos(t) * 1.3, .1], c, [0, 0, -t]]); } };
  switch (k) { case 'rifle': o.push(['b', [0, -.3, 0], [.34, 1.5, .26], WOOD], ['b', [0, 1.1, 0], [.3, 1.5, .3], '#3a3c44'], ['y', [0, 3, 0], [.1, .1, 2.8], '#2a2c33'], ['b', [.28, 1, 0], [.3, .5, .2], '#3a3c44']); break; case 'laser': o.push(['b', [0, .6, 0], [.5, 2.6, .42], '#22203a'], ['b', [0, .9, .24], [.16, 2, .1], L.t], ['y', [0, 2.7, 0], [.16, .2, 1.6], '#dfe6f4'], ['e', [0, 3.6, 0], [.2, .2, .2], L.t]); break; case 'tablet': o.push(['b', [0, .9, 0], [1.5, 2, .14], '#22242e'], ['b', [0, .9, .09], [1.3, 1.75, .05], '#7fe8ff']); break; case 'sword': hilt(); blade(3.9, .36); o.push(['b', [0, 2.4, 0], [.1, 3, .13], L.el]); break; case 'great': hilt(GOLD, 1.7); blade(5.2, .72); o.push(['b', [0, 3, 0], [.2, 4, .14], L.el]); break; case 'jian': hilt(L.t, .7); blade(3.9, .22); break; case 'rapier': o.push(['e', [0, .4, 0], [.38, .24, .38], GOLD]); hilt(GOLD, .6); blade(4.3, .11); break; case 'dagger': hilt(IRON, .6); blade(1.5, .2); break; case 'swsh': hilt(IRON); blade(3.4, .36); break;
    case 'sabre': hilt(GOLD, .6); curve(3.8, .34, STEEL, 1.1); break; case 'katana': case 'dual': hilt('#2a2430', .5); curve(4, .24, STEEL, .6); break; case 'nodachi': hilt('#3a3a6a', .5); curve(6.4, .26, STEEL, .9, 16); break; case 'khop': hilt(GOLD, .4); curve(3, .4, '#d9a93a', 1.5); break;
    case 'spear': pole(8.5); o.push(['c', [0, 5.8, 0], [.3, 1.4, 4], STEEL], ['y', [0, 5, 0], [.2, .2, .3], L.t]); break; case 'lance': pole(8.5, 1.5); o.push(['y', [0, 5, 0], [.08, .42, 4], '#cfc8b8'], ['c', [0, .1, 0], [.8, .9, 12], IRON, [Math.PI, 0, 0]]); break; case 'glaive': case 'naginata': pole(8); o.push(['y', [0, 4.9, 0], [.18, .18, .3], GOLD]); for (let i = 0; i < 12; i++) { const f = i / 11, t = Math.atan(2 * 1.1 * f / 2.3); o.push(['b', [.15 + 1.1 * f * f, 5.1 + 2.3 * f, 0], [(k === 'glaive' ? .85 : .42) * (1 - f * .72), .34, .1], STEEL, [0, 0, -t]]); } break;
    case 'axe': pole(4.6, 1.4); for (const s of [-1, 1]) o.push(['y', [s * .62, 3.2, 0], [1, .55, .14, 5], STEEL, [1.5708, 0, s * 1.5708]]); break; case 'hammer': pole(3.4, 1); o.push(['b', [0, 2.8, 0], [1.9, 1, 1], '#7f8894'], ['b', [0, 2.8, 0], [.5, 1.1, 1.1], GOLD]); break; case 'mace': pole(3.4, 1); o.push(['e', [0, 2.9, 0], [.62, .62, .62], IRON]); for (let i = 0; i < 6; i++) o.push(['c', [Math.cos(i * 1.047) * .75, 2.9, Math.sin(i * 1.047) * .75], [.16, .5, 4], IRON, [0, -i * 1.047, -1.57]]); break; case 'club': o.push(['y', [0, 1.5, 0], [.62, .2, 4.2, 8], '#6a4526']); for (let i = 0; i < 5; i++) o.push(['e', [Math.cos(i * 2.4) * .55, 2.1 + i * .3, Math.sin(i * 2.4) * .55], [.22, .2, .22], '#4a2e18']); break; case 'macu': o.push(['b', [0, 2, 0], [.75, 3.6, .25], '#8a5a30']); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) o.push(['c', [s * .5, .7 + i * .5, 0], [.2, .4, 4], '#1a1a22', [0, 0, -s * 1.57]]); break;
    case 'staff': pole(8, 1, '#8a6a4a'); o.push(['t', [0, 5.3, 0], [.55, .11], GOLD], ['e', [0, 5.3, 0], [.36, .36, .36], L.el]); break; case 'rod': pole(7.5, 1, '#c8352e'); o.push(['y', [0, 4.5, 0], [.16, .16, .8], GOLD], ['y', [0, -2.5, 0], [.16, .16, .8], GOLD]); break; case 'banner': pole(10, 1.8); o.push(['b', [-1.6, 5.3, 0], [3.1, 2.5, .08], '#fbf8ee'], ['b', [-1.6, 5.3, 0], [.28, 1.8, .12], GOLD], ['b', [-1.6, 5.5, 0], [1.2, .28, .12], GOLD], ['c', [0, 7.1, 0], [.25, .8, 4], GOLD]); break;
    case 'bow': for (let i = 0; i < 11; i++) { const q = (i - 5) * .24; o.push(['b', [Math.cos(q) * 2.3 - 2.3, Math.sin(q) * 2.6, 0], [.18, .68, .18], '#6a3f22', [0, 0, q]]); } o.push(['b', [-1.5, 0, 0], [.04, 4.9, .04], '#f0e9d8']); break; case 'book': o.push(['b', [0, .35, .2], [1.5, 1.9, .5], L.a], ['b', [.06, .35, .2], [1.42, 1.72, .54], '#f5edd8'], ['b', [0, .35, .48], [1.5, 1.9, .05], L.a], ['e', [0, .4, .5], [.28, .28, .06], L.el]); break; case 'fan': for (let i = 0; i < 9; i++) { const q = (i - 4) * .2; o.push(['e', [Math.sin(q) * 1.3, .5 + Math.cos(q) * 1.3, 0], [.2, .85, .05], i % 2 ? '#ffffff' : '#e6eef2', [0, 0, -q]]); } break; case 'key': o.push(['y', [0, .9, 0], [.13, .13, 2.6], GOLD], ['t', [0, -.6, 0], [.4, .12], GOLD], ['b', [.35, 2, 0], [.6, .2, .12], GOLD], ['b', [.28, 1.5, 0], [.45, .2, .12], GOLD], ['e', [0, 2.4, 0], [.24, .24, .24], '#d8303a']); break;
    case 'scythe': pole(8); for (let i = 0; i < 14; i++) { const f = i / 13, t = Math.atan(2 * 1.7 * f / 3.2); o.push(['b', [-.2 - 3.2 * f, 5 - 1.7 * f * f, 0], [.42, .6 * (1 - f * .8), .1], STEEL, [0, 0, t]]); } break; case 'fork': pole(6.5, .8); for (const q of [-.4, 0, .4]) o.push(['y', [q, 4.6, 0], [.05, .05, 1.2], IRON]); o.push(['b', [0, 4, 0], [.9, .1, .1], IRON]); break; case 'crook': pole(6.5, .8); o.push(['t', [.5, 4.05, 0], [.5, .1, 3.6], WOOD]); break; } return o;
}
function partsOf(L) {
  const sk = L.skin, A = L.a, T = L.t, dk = mix2g(A, .35, '#15111c'), x = L.x, bare = x.includes('bare'), pl = L.o === 'pl', rb = L.o === 'rb' || L.o === 'dr', f = L.f, sw = f ? .86 : 1, body = [], head = [], leg = [], arm = [], boot = pl ? mix2g(A, .25, '#3a3f4a') : '#4a3222', slv = bare || (L.o === 'tn' && f) ? sk : pl ? mix2g(A, .15, '#ffffff') : A;
  // хөл (ташаа эргэх цэг 0,0,0)
  leg.push(['y', [0, -1.05, 0], [.56, .46, 2.1], L.o === 'kt' ? sk : pl ? mix2g(A, .5, '#2a2a35') : mix2g(dk, .3, '#3a3040')], ['y', [0, -3, 0], [.44, .36, 2], bare && L.o === 'kt' ? sk : boot], ['e', [0, -3.9, .28], [.42, .3, .72], boot]); if (pl) leg.push(['e', [0, -2, .25], [.45, .42, .4], T]); else leg.push(['y', [0, -2.15, 0], [.5, .5, .25], bare ? T : mix2g(boot, .4, '#ffffff')]);
  // их бие
  const ch = bare ? sk : A; body.push(['l', [0, 0, 0, .68], f ? [[.95, 4], [1.02, 4.5], [.76, 5.5], [1.02, 6.5], [1.12, 6.9], [.92, 7.45], [.42, 7.7]] : [[.98, 4], [1, 4.6], [.96, 5.4], [1.26, 6.5], [1.36, 7], [1.1, 7.5], [.45, 7.75]], ch], ['y', [0, 7.75, 0], [.42, .48, .8], sk]);
  if (rb) { body.push(['l', [0, 0, 0, .86], L.o === 'dr' ? [[2.25, .25], [1.9, 1.6], [1.35, 3.4], [.86, 5.3]] : [[1.65, .5], [1.5, 2], [1.22, 3.8], [1, 5.3]], A], ['t', [0, .42, 0], [L.o === 'dr' ? 2.2 : 1.6, .13], T, [1.5708, 0, 0]]); body.push(['b', [0, 2.7, L.o === 'dr' ? 1.28 : 1.16], [.5, 4.2, .12], T, [L.o === 'dr' ? -.22 : -.1, 0, 0]]); }
  if (L.o === 'ct') body.push(['l', [0, 0, 0, .8], [[1.7, 1.5], [1.45, 3], [1.15, 4.4], [1.08, 5.2]], A], ['t', [0, 1.55, 0], [1.66, .12], T, [1.5708, 0, 0]], ['b', [.35, 6.3, .88], [.22, 2.4, .12], T, [-.16, 0, .25]], ['b', [0, 3.2, 1.06], [.16, 3.2, .1], T, [-.13, 0, 0]]);
  if (L.o === 'tn' || L.o === 'kt') body.push(['l', [0, 0, 0, .8], [[1.4, 2.7], [1.2, 3.8], [1.02, 5]], L.o === 'kt' && bare ? A : A], ['t', [0, 2.74, 0], [1.36, .1], T, [1.5708, 0, 0]]); if (L.o === 'tn') body.push(['c', [0, 7, .72], [.5, 1.3, 3], f ? T : '#f5eedd', [Math.PI - .15, 0, 0]]); if (L.o === 'rb') body.push(['b', [-.3, 6.5, .84], [.26, 1.9, .12], T, [-.2, 0, .42]], ['b', [.3, 6.5, .86], [.26, 1.9, .12], T, [-.2, 0, -.42]]);
  if (L.o === 'dr') body.push(['t', [0, 7.25, .05], [.8, .13], T, [1.35, 0, 0]], ['e', [0, 6.9, .86], [.17, .2, .1], L.el]);
  if (pl) { const M = mix2g(A, .2, '#ffffff'); body.push(['e', [0, 6.5, .2], [1.18 * sw, 1, .82], M], ['l', [0, 0, 0, .82], [[1.6, 3], [1.35, 3.9], [1.04, 5]], mix2g(A, .25, '#22242e')], ['b', [0, 3.7, .95], [.85, 2.3, .12], L.cape || T, [-.16, 0, 0]], ['e', [0, 6.7, .98], [.24, .3, .12], T], ['t', [0, 7.45, 0], [.66, .15], T, [1.5708, 0, 0]]); }
  body.push(['y', [0, 5.05, 0], [1.03, 1.05, .42, 18], pl ? '#5a3f2a' : T], ['e', [0, 5.05, .95], [.28, .28, .12], GOLD]); if (x.includes('gold')) for (let i = 0; i < 3; i++) body.push(['t', [0, 7.35 - i * .2, .06 + i * .1], [.72 + i * .24, .13], [GOLD, '#2f8fae', GOLD][i], [1.28, 0, 0]]);
  if (x.includes('fur')) for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283; body.push(['e', [Math.sin(q) * 1.18 * sw, 7.45, Math.cos(q) * .85 - .05], [.46, .36, .42], i % 2 ? '#8a7058' : '#a88c6e']); } if (x.includes('ruff')) body.push(['y', [0, 7.75, 0], [1.5, 1.35, .25, 24], '#ffffff'], ['y', [0, 7.95, 0], [1.3, 1.5, .2, 24], '#f0ece4']); if (x.includes('feather')) for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283; body.push(['e', [Math.sin(q) * 1.4, 6.9, Math.cos(q) * 1], [.28, .9, .14], i % 2 ? '#2fae7a' : '#f0d24a', [0, q, 0]]); }
  if (L.cape) { const c = L.cape, d = mix2g(c, .25, '#000000'); for (let i = 0; i < 5; i++) { const q = (i - 2) * .32; body.push(['b', [q * 1.9, 4.2, -1.12 - Math.cos(q) * .25], [.86, 6.2, .12], i % 2 ? d : c, [.13, -q * .5, q * .12]]); } for (const s of [-1, 1]) body.push(['e', [s * .95 * sw, 7.35, .45], [.24, .24, .16], GOLD]); }
  if (x.includes('wings')) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) body.push(['e', [s * (1.5 + i * .55), 7 + i * .45, -1.3], [.34, 1.7 - i * .1, .12], '#ffffff', [0, 0, -s * (.5 + i * .14)]]); if (x.includes('fairy')) for (const s of [-1, 1]) body.push(['e', [s * 2, 7.3, -1.1], [.85, 2, .06], mix2g(L.el, .55, '#ffffff'), [0, 0, -s * .8]], ['e', [s * 1.7, 5.2, -1.1], [.6, 1.35, .06], mix2g(T, .5, '#ffffff'), [0, 0, -s * 2.2]]); if (x.includes('wingd')) for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) body.push(['c', [s * (1.9 + i * .8), 7.3 - i * .5, -1.3], [.75, 3.2 - i * .3, 3], i % 2 ? dk : A, [0, 0, -s * (.9 + i * .42)]]); body.push(['y', [s * 2, 8, -1.25], [.1, .16, 3.4], T, [0, 0, -s * .9]]); }
  if (x.includes('spikes')) for (let i = 0; i < 5; i++) body.push(['c', [0, 7.5 - i * .75, -1.1], [.3, 1.2, 5], '#d9d0b8', [-1.3, 0, 0]]); if (L.r === 'beast') { const n = x.includes('tails') ? 5 : 1; for (let j = 0; j < n; j++) { const q = (j - (n - 1) / 2) * .5; for (let i = 0; i < 6; i++) body.push(['e', [Math.sin(q) * i * .55, 3.9 + i * .42 - (n > 1 ? 0 : i * .5), -1 - i * .42], [.3 + Math.sin(i * .6) * .25, .4, .5], i > 4 ? '#ffffff' : L.hc]); } } if (L.r === 'dragon' || x.includes('tail')) for (let i = 0; i < 7; i++) body.push(['e', [Math.sin(i * .5) * .3, 3.8 - i * .42, -.9 - i * .42], [.42 - i * .045, .42 - i * .045, .5], L.r === 'dragon' ? A : L.hc]);
  if (L.w === 'swsh') body.push(['y', [0, 5.8, -1.5], [1.7, 1.7, .22, 20], A, [1.5708, 0, 0]], ['e', [0, 5.8, -1.7], [.4, .4, .25], IRON]); if (L.w === 'bow') { body.push(['y', [-.5, 6.3, -1.1], [.34, .28, 2.6], '#6a4526', [0, 0, -.35]]); for (let i = 0; i < 3; i++) body.push(['e', [-1.05 + i * .2, 7.9, -1.1], [.1, .36, .1], i % 2 ? '#d8352e' : '#ffffff']); }
  // гар (мөр 0,0,0)
  arm.push(['e', [0, -.05, 0], [.47, .47, .47], slv], ['y', [0, -.9, 0], [.4, .34, 1.7], slv], ['y', [0, -2.15, .1], [L.o === 'rb' ? .62 : .33, L.o === 'rb' ? .95 : .29, 1.2, 12], L.o === 'rb' ? A : bare ? sk : pl ? mix2g(A, .1, '#ffffff') : slv, [-.1, 0, 0]], ['e', [0, -3, .18], [.33, .36, .33], pl ? mix2g(A, .4, '#3a3a48') : sk]); if (pl) arm.push(['h', [0, .02, 0], [.82, .72, .8, 1.6], A], ['t', [0, .02, 0], [.78, .09], T, [1.5708, 0, 0]], ['y', [0, -1.95, .06], [.44, .36, .7], T]); if (bare || x.includes('gold')) arm.push(['y', [0, -1.1, 0], [.42, .42, .25], GOLD], ['y', [0, -2.5, .12], [.36, .36, .3], GOLD]); if (x.includes('claw')) for (const q of [-.2, 0, .2]) arm.push(['c', [q, -3.5, .3], [.1, .7, 4], '#efe6d0', [Math.PI, 0, 0]]);
  // толгой
  head.push(['e', [0, 9.05, 0], [1.33, 1.42, 1.3], sk], ['e', [0, 8.15, .28], [f ? .72 : .86, .55, .8], sk]); for (const s of [-1, 1]) { if (L.r === 'elf' || x.includes('fairy')) head.push(['c', [s * 1.75, 9.15, -.15], [.28, 1.5, 6], sk, [-.3, 0, -s * 1.15]]); else if (L.r === 'beast') head.push(['c', [s * .85, 10.75, -.1], [.52, 1.3, 5], L.hc, [-.1, 0, -s * .22]], ['c', [s * .85, 10.65, .12], [.28, .85, 5], '#f3b8b0', [0, 0, -s * .22]]); else head.push(['e', [s * 1.34, 8.95, -.05], [.2, .34, .24], sk]); if (L.r === 'orc') head.push(['c', [s * 1.7, 9.2, -.1], [.3, .95, 5], sk, [0, 0, -s * 1.3]]); if (L.r === 'dragon') head.push(['c', [s * .8, 10.75, -.5], [.27, 1.9, 7], '#3a2a30', [-.6, 0, -s * .35]]); } 
  if (L.r === 'orc') for (const s of [-1, 1]) head.push(['c', [s * .42, 8.2, 1.18], [.12, .55, 5], '#fff8e0']); head.push(...(L.hat === 'hood' || L.hat === 'eagle' || L.hat === 'nemes' || L.hat === 'lion' ? [] : ['mage', 'fur', 'furc', 'helm', 'nasal', 'hopl', 'pick', 'morion', 'dwarf', 'turb', 'turbh', 'kabu', 'onion', 'wing', 'mono', 'scarf', 'bicorn', 'feath', 'veil', 'basin', 'tall'].includes(L.hat) && ['spk', 'wld', 'crl', 'top', 'moh'].includes(L.hs) ? hairParts({ ...L, hs: 'sht' }) : hairParts(L)), ...hatParts(L));
  const b = L.be, hc = L.hc; if (b === 'f' || b === 'l') { head.push(['e', [0, 8.05, .62], [.98, .72, .68], hc]); for (const s of [-1, 1]) head.push(['e', [s * 1.08, 8.5, .42], [.28, .68, .42], hc], ['e', [s * .34, 8.52, 1.24], [.42, .15, .2], hc, [0, 0, -s * .25]]); } if (b === 'l') head.push(['c', [0, 6.9, .88], [.85, 2.4, 9], hc, [Math.PI - .1, 0, 0]], ['e', [0, 6.5, 1], [.18, .16, .14], GOLD]); if (b === 'g') head.push(['c', [0, 7.75, .95], [.34, 1, 7], hc, [Math.PI, 0, 0]], ...[-1, 1].map(s => ['e', [s * .32, 8.54, 1.22], [.38, .1, .14], hc, [0, 0, -s * .3]])); if (b === 'm' || b === 'w') for (const s of [-1, 1]) head.push(['e', [s * (b === 'w' ? .5 : .36), 8.52, 1.2], [b === 'w' ? .62 : .42, b === 'w' ? .22 : .12, .2], hc, [0, 0, -s * .28]]);
  return { body, head, leg, arm, w: weaponParts(L.w, L), rb };
}
const figs = new Map();
function makeFigure(L) {
  const p = partsOf(L), g = new T3.Group(), add = (parts, x = 0, y = 0) => { const q = new T3.Group(), geo = fuse(parts); q.add(new T3.Mesh(geo, FT), new T3.Mesh(geo, OUT)); q.position.set(x, y, 0); g.add(q); return q; }; const sw = L.f ? 1.28 : 1.55;
  g.body = add(p.body); g.head = add(p.head); const fm = new T3.MeshBasicMaterial({ map: faceTex(L), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), fc = new T3.Mesh(FACEG, fm); fc.scale.set(1.345, 1.44, 1.325); fc.position.set(0, 9.0, .012); fc.renderOrder = 2; g.head.add(fc);
  g.legs = [add(p.leg, -.56, 4.2), add(p.leg, .56, 4.2)]; const two = ['banner', 'staff', 'spear', 'lance', 'glaive', 'naginata', 'rod', 'scythe', 'fork', 'crook'].includes(L.w); g.arms = [-1, 1].map(s => { const q = add(p.arm, s * sw, 7.15); q.rotation.z = s * .2; return q; }); // зүүн талд харагдах гар = баруун гар
  const hold = (i, parts) => { if (!parts.length) return; const q = new T3.Group(), geo = fuse(parts); q.add(new T3.Mesh(geo, FT), new T3.Mesh(geo, OUT)); q.position.set(0, -3, .3); q.rotation.set(two ? .5 : L.w === 'book' || L.w === 'fan' ? .9 : 1.15, 0, (i ? -1 : 1) * (two ? .1 : L.w === 'book' || L.w === 'fan' ? .1 : .62)); g.arms[i].add(q); g.arms[i].rotation.x = -.5; g.arms[i].hx = -.5; }; hold(0, p.w); if (L.w === 'dual') hold(1, weaponParts('dual', L));
  g.rb = p.rb; const sc = (L.child ? .66 : L.r === 'dwarf' ? .76 : L.r === 'orc' ? 1.12 : L.r === 'elf' ? 1.05 : 1) * L.big; g.scale.set(sc * (L.r === 'dwarf' ? 1.25 : L.r === 'orc' ? 1.16 : L.x.includes('thin') ? .88 : 1), sc, sc * (L.r === 'dwarf' ? 1.2 : L.r === 'orc' ? 1.12 : 1)); if (L.child) g.head.scale.setScalar(1.22), g.head.position.y = -1.7; if (L.x.includes('hunch')) g.head.position.set(0, -.5, .5); return g;
}
function pose(g, T, walk) { const s = walk ? Math.sin(T * 9) * .65 : 0, b = calm ? 0 : Math.sin(T * 1.8); g.legs[0].rotation.x = s * (g.rb ? .4 : 1); g.legs[1].rotation.x = -s * (g.rb ? .4 : 1); g.arms[0].rotation.x = (g.arms[0].hx || 0) - s * (g.arms[0].hx ? .2 : .8) + b * .02; g.arms[1].rotation.x = (g.arms[1].hx || 0) + s * (g.arms[1].hx ? .2 : .8) - b * .02; g.head.rotation.y = walk || calm ? 0 : Math.sin(T * .6) * .09; g.body.scale.y = 1 + b * .004; }
const drop = g => g.traverse(o => { if (o.isMesh && o.geometry !== FACEG) o.geometry.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } });
let lookKey = s => [s.job === 'child' ? 1 : 0, s.job, Math.floor(ageOf(s) / race(s).life * 6), s.k, s.fame > 60 ? 1 : 0, s.fame > 30 ? 1 : 0, (s.tr || []).length, s.crew || 0].join();
// газрын зураг дээрх ойрын дүрүүд: энэ кадрт харагдсан бол true
function figureAt(s, p, h, k, a, mv, T) { let f = figs.get(s.id); const key = lookKey(s); if (f && f.key !== key) { scene.remove(f.g); drop(f.g); figs.delete(s.id); f = null; } if (!f) { if (figureAt.n >= 2) return false; figureAt.n++; const g = makeFigure(lookOf(s)); f = { g, key, sc: g.scale.clone() }; figs.set(s.id, f); scene.add(g); } f.seen = T; f.g.visible = true; f.g.position.set(p.x, h, p.y); f.g.scale.copy(f.sc).multiplyScalar(k * (.56 + smooth(3, 10, cam.z) * .5)); f.g.rotation.y = mv ? a + Math.PI / 2 : f.g.rotation.y + ((cam.yaw + Math.sin(s.id) * .7) - f.g.rotation.y) * .1; pose(f.g, T + s.id, mv); return true; }
function figuresEnd(T) { figureAt.n = 0; for (const [id, f] of figs) if (f.seen !== T) { f.g.visible = false; if (figs.size > 90 || T - f.seen > 20) { scene.remove(f.g); drop(f.g); figs.delete(id); } } }
figureAt.n = 0;

// ---------- Хөрөг ба эргэдэг дүр ----------
const pvS = new T3.Scene(), pvC = new T3.PerspectiveCamera(24, 1, 1, 120); let pvR = null; { const d = new T3.DirectionalLight('#fff0dc', 1.75); d.position.set(-4, 7, 8); const r = new T3.DirectionalLight('#8fc0ff', .7); r.position.set(6, 5, -7); pvS.add(d, r, new T3.HemisphereLight('#dfe8ff', '#8a7a78', 1.15)); }
function shoot(g, w, h, bust, yaw) { if (!pvR) { pvR = new T3.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); pvR.outputColorSpace = T3.LinearSRGBColorSpace; } const sz = pvR.getSize(nd); if (sz.x !== w || sz.y !== h) pvR.setSize(w, h, false); pvS.add(g); g.rotation.y = yaw; pvC.aspect = w / h; const H = 10.6 * g.scale.y, y = bust ? g.scale.y * (g.head.scale.x > 1 ? 9.1 : 8.95) : H * .575, D = bust ? g.scale.y * 15 : Math.max(33, H * 3.1) / Math.min(1, w / h * 1.15); pvC.position.set(0, y + (bust ? .3 : 1.6), D); pvC.lookAt(0, y, 0); pvC.updateProjectionMatrix(); pvR.render(pvS, pvC); pvS.remove(g); return pvR.domElement; }
const ghost = i => { const l = LG[i - 1]; return { id: i * 977, lg: i, lgp: 1, c: l.c, r: CULT[l.c].race, sx: l.sx, h: l.h, job: l.job, el: l.el, p: l.p, k: Object.values(G.nations).find(n => n.c === l.c && n.orig)?.id, fame: 90, mood: 60, b: 0, tr: [] }; }, whoIs = id => String(id)[0] === 'L' ? ghost(+String(id).slice(1)) : soul(+id);
const thumbs = new Map(), thq = [];
function thumb(id) { const s = whoIs(id); if (!s) return null; const k = id + '|' + (s.lgp ? '' : lookKey(s)), c = thumbs.get(k); if (c) return c; if (!thq.some(q => q[0] === k)) thq.push([k, s]); return null; }
function faces(root) { for (const e of root.querySelectorAll('[data-p]')) { const u = thumb(e.dataset.p); if (u) { e.style.backgroundImage = `url(${u})`; e.removeAttribute('data-p'); } } }
const pvw = { cv: mk(2, 2), id: null, g: null, yaw: .35, bust: false, drag: 0 }; pvw.cv.id = 'pv'; pvw.cv.setAttribute('aria-label', 'Дүрийн 3D төрх. Чирж эргүүлнэ'); pvw.cv.setAttribute('role', 'img');
pvw.cv.addEventListener('pointerdown', e => { pvw.drag = e.clientX; pvw.hold = 1; pvw.cv.setPointerCapture(e.pointerId); }); pvw.cv.addEventListener('pointermove', e => { if (pvw.hold) { pvw.yaw += (e.clientX - pvw.drag) * .012; pvw.drag = e.clientX; pvw.at = performance.now(); } }); for (const k of ['pointerup', 'pointercancel']) pvw.cv.addEventListener(k, () => pvw.hold = 0);
function portraits(now) {
  const t0 = performance.now(); while (thq.length && performance.now() - t0 < 9) { const [k, s] = thq.shift(), g = makeFigure(lookOf(s)); pose(g, 0, 0); thumbs.set(k, shoot(g, 112, 112, true, .3).toDataURL('image/png')); drop(g); if (thumbs.size > 420) thumbs.delete(thumbs.keys().next().value); portraits.new = 1; } if (portraits.new) { portraits.new = 0; faces(document); }
  const host = document.getElementById('pvh'); if (!host) return; if (pvw.cv.parentNode !== host) host.prepend(pvw.cv); const id = host.dataset.who, s = whoIs(id); if (!s) return; const key = id + (s.lgp ? '' : lookKey(s)); if (pvw.id !== key) { if (pvw.g) drop(pvw.g); pvw.g = makeFigure(lookOf(s)); pvw.id = key; } const w = Math.round(host.clientWidth * Math.min(2, devicePixelRatio || 1)), h = Math.round(pvw.cv.clientHeight * Math.min(2, devicePixelRatio || 1)); if (!w || !h) return; if (pvw.cv.width !== w || pvw.cv.height !== h) { pvw.cv.width = w; pvw.cv.height = h; } if (!pvw.hold && !calm && now - (pvw.at || 0) > 2500) pvw.yaw += .006; pose(pvw.g, now / 1000, 0); const c = pvw.cv.getContext('2d'); c.clearRect(0, 0, w, h); c.drawImage(shoot(pvw.g, w, h, pvw.bust, pvw.yaw), 0, 0);
}
