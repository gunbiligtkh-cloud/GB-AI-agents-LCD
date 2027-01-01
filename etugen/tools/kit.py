#!/usr/bin/env python3
"""CC0 загваруудыг (KayKit, Kenney) нэг assets/kit.glb болгоно.
Өнгөний палитр зургийг оройн өнгө болгож шингээдэг тул тоглоом даяар нэг материал хүрнэ.
Улсын өнгөөр солигдох хэсэг (хөх дээвэр, туг) оройн өнгөний alpha = 0.
Алсын хувилбар (meshes[].extras.lod) болон цэргүүдийн байрлал (u-төрөл-байрлал) мөн эндээс гарна.
  python3 -I tools/kit.py <@nice2dev/assets-3d-games/files хавтас> assets/kit.glb <meshopt_simplifier.js> <meshopt_decoder.js> <@netforge/asset-library-files/library/lowpoly> <Kenney Space Kit GLTF хавтас>
"""
import io, json, struct, sys, os, subprocess, colorsys
import numpy as np
from PIL import Image
SRC, OUT, MO, MD, NF, KS = sys.argv[1:7]; HERE = os.path.dirname(os.path.abspath(__file__))
def simplify(jobs):
    b = b''.join(struct.pack('<III', len(p), len(i), t * 3) + p.astype('<f4').tobytes() + c.astype('<f4').tobytes() + i.astype('<u4').tobytes() for p, c, i, t in jobs); o = subprocess.run(['node', HERE + '/simplify.mjs', MO], input=b, stdout=subprocess.PIPE, check=True).stdout; a = np.frombuffer(o, '<u4'); r, k = [], 0
    for _ in jobs: n = int(a[k]); r.append(a[k + 1:k + 1 + n].astype(int)); k += 1 + n
    return r
L = {
 'kaykit-hexagon': ('', '''building-archeryrange building-barracks building-blacksmith building-castle building-church building-destroyed building-docks building-grain
  building-home-a building-home-b building-lumbermill building-market building-mine building-scaffolding building-shipyard building-shrine building-stables building-stage-a building-stage-b
  building-stage-c building-tavern building-tent building-tower-a building-tower-b building-tower-base building-tower-cannon building-tower-catapult building-townhall building-watchtower
  building-watermill building-well building-windmill building-workshop banner-full barrel boat bucket-arrows cannon cannonball-pallet cart cart-merchant catapult cloud-big cloud-small crate-a-big crate-open crate-long-a
  fence-stone-straight fence-wood-straight flag haybale hill-single-b horse-a horse-e horse-g horse-full ladder mountain-a mountain-a-grass mountain-a-grass-trees mountain-b mountain-b-grass mountain-b-grass-trees mountain-c mountain-c-grass mountain-c-grass-trees
  projectile-arrow projectile-cannonball resource-lumber resource-stone rock-single-a rock-single-b rock-single-c rock-single-d rock-single-e sack ship target tree-single-a tree-single-b tree-single-a-cut trees-a-medium trees-b-medium
  trough-long wall-straight wall-straight-gate wall-corner-a-outside waterlily-a waterplant-a waterplant-b weaponrack wheelbarrow unit-full icon-combat spear sword shield-full'''),
 'kaykit-city': ('c-', '''building-a building-b building-c building-d building-e building-f building-g building-h bench bush-a bush car-hatchback car-police car-sedan car-taxi streetlight streetlight-old-double trafficlight-a tree-a tree-b tree-d tree-e watertower'''),
 'kenney-city-commercial': ('m-', '''building-a building-c building-e building-g building-h building-k building-l building-m building-n building-skyscraper-a building-skyscraper-b building-skyscraper-c building-skyscraper-d building-skyscraper-e detail-parasol-a'''),
 'kenney-city-industrial': ('i-', '''building-a building-b building-c building-d building-f building-k building-l building-m building-n building-q building-r building-s building-t chimney-basic chimney-large chimney-medium detail-tank-large detail-tank shipping-container-a shipping-container-b shipping-container-c solar-panel-flat water-tower windmill'''),
 'kenney-city-suburban': ('s-', '''building-type-a building-type-b building-type-c building-type-e building-type-f building-type-h building-type-k building-type-l building-type-p building-type-q building-type-s building-type-t planter tree-large tree-small'''),
 'kenney-cars': ('v-', '''ambulance delivery firetruck truck van tractor tractor-shovel truck-flat race-future box cone'''),
 'kenney-trains': ('t-', '''railroad-straight track train-locomotive-a train-locomotive-passenger-a train-carriage-coal train-carriage-lumber train-diesel-a train-electric-bullet-a train-electric-bullet-b train-electric-bullet-c'''),
 'kaykit-forest': ('f-', '''tree-1-a tree-1-b tree-2-a tree-2-b tree-3-a tree-4-a tree-4-b tree-5-a tree-5-d tree-6-a tree-7-a tree-bare-1-a tree-bare-2-a bush-1-a bush-2-a bush-3-a bush-4-a grass-1-a grass-2-a rock-1-a rock-1-f rock-2-a rock-3-a rock-3-j rock-5-a rock-6-a'''),
 'kenney-nature': ('n-', '''cactus-short cactus-tall campfire-stones crops-corn-stage-c crops-corn-stage-d crops-wheat-stage-b crop-pumpkin crop-carrot flower-purple-a flower-red-a flower-yellow-a log-stack mushroom-red-group rock-large-a rock-large-c rock-tall-a rock-tall-d statue-obelisk statue-column statue-column-damaged statue-head tree-palm tree-palm-bend tree-palm-detailed-tall tree-blocks tree-cone tree-default tree-detailed tree-fat tree-oak tree-default-fall tree-fat-fall tree-oak-fall tree-pine-round-a tree-plateau tent-detailed-open bridge-stone bridge-wood'''),
 'kaykit-resources': ('r-', '''food-pile-medium gold-bars-stack-medium gold-nuggets gems-pile-small gems-chest iron-bars-stack-medium stone-bricks-stack-medium wood-log-stack wood-planks-stack-medium parts-pile-medium fuel-b-barrels money-pile-medium'''),
 'kaykit-dungeon': ('d-', '''torch-mounted torch-lit chest-gold chest pillar wall wall-arched wall-cracked wall-corner wall-pillar floor-tile-large floor-tile-small floor-tile-small-broken-a floor-dirt-large banner-red banner-blue barrel-large barrel-small crates-stacked column rubble-large coin-stack-large keg bookcase-double stairs'''),
 'kaykit-weapons': ('w-', '''sword-1handed sword-2handed axe-1handed axe-2handed dagger bow-with-string crossbow-2handed staff wand shield-round-color shield-square-color shield-badge-color spear-a halberd scythe spellbook-open hammer-a quiver shotgun turret-base skeleton-blade skeleton-axe skeleton-staff sword-g sword-e'''),
}
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(j, B, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(CT[a['componentType']]); c = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride') or t.itemsize * c
    r = np.ndarray((a['count'], c), t, B, o, (st, t.itemsize)).astype(np.float64)
    return r / np.iinfo(t).max if a.get('normalized') else r
def mat(n):
    if 'matrix' in n: return np.array(n['matrix']).reshape(4, 4).T
    M = np.eye(4); x, y, z, w = n.get('rotation', [0, 0, 0, 1]); R = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    M[:3, :3] = R * np.array(n.get('scale', [1, 1, 1])); M[:3, 3] = n.get('translation', [0, 0, 0]); return M
IMG = {}
def tex(p):
    if p not in IMG: IMG[p] = np.asarray(Image.open(p).convert('RGB')).astype(np.float64)
    return IMG[p]
def load(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; P, N, C, I = [], [], [], []; base = 0
    def go(i, M):
        nonlocal base
        nd = j['nodes'][i]; M = M @ mat(nd)
        if 'mesh' in nd:
            for p in j['meshes'][nd['mesh']]['primitives']:
                A = p['attributes']; v = acc(j, B, A['POSITION']); k = len(v); v = (M @ np.c_[v, np.ones(k)].T).T[:, :3]; no = acc(j, B, A['NORMAL']) @ np.linalg.inv(M[:3, :3]); no /= np.maximum(1e-9, np.linalg.norm(no, axis=1))[:, None]
                m = j['materials'][p['material']] if 'material' in p else {}; pb = m.get('pbrMetallicRoughness', {}); f0 = np.array(pb.get('baseColorFactor', [1, 1, 1, 1]))[:3]; c = np.repeat((np.clip(f0, 0, 1) ** (1 / 2.2) * 255)[None], k, 0); bt = pb.get('baseColorTexture')
                if bt:
                    uv = acc(j, B, A['TEXCOORD_0']); tt = bt.get('extensions', {}).get('KHR_texture_transform', {}); uv = uv * np.array(tt.get('scale', [1, 1])) + np.array(tt.get('offset', [0, 0])); im = j['images'][j['textures'][bt['index']]['source']]; T = tex(os.path.join(os.path.dirname(f), im['uri'])); h, w = T.shape[:2]; c = T[np.clip(((uv[:, 1] % 1.000001) * h).astype(int), 0, h - 1), np.clip(((uv[:, 0] % 1.000001) * w).astype(int), 0, w - 1)] * f0
                P.append(v); N.append(no); C.append(c); ix = acc(j, B, p['indices'])[:, 0].astype(int) if 'indices' in p else np.arange(k); I.append(ix + base); base += k
        for q in nd.get('children', []): go(q, M)
    for r in j['scenes'][j.get('scene', 0)]['nodes']: go(r, np.eye(4))
    return np.concatenate(P), np.concatenate(N), np.concatenate(C), np.concatenate(I)
bufs, views, accs, meshes, nodes = [], [], [], [], []; off = 0
def add(a, ct, ty, **k):
    global off
    d = a.tobytes(); d += b'\0' * (-len(d) % 4); views.append({'buffer': 0, 'byteOffset': off, 'byteLength': len(d)}); bufs.append(d); off += len(d); accs.append({'bufferView': len(views) - 1, 'componentType': ct, 'count': len(a) if a.ndim > 1 else a.size, 'type': ty, **k}); return len(accs) - 1
miss = []; tri = 0; todo = []
def emit(name, p, n, c, i, team, lod=0):
    global tri
    q = np.c_[np.round(p * 2048).astype(np.int32), np.round(n * 127).astype(np.int32), np.round(c).astype(np.int32), np.where(team, 0, 255)]
    u, inv = np.unique(q, axis=0, return_inverse=True); todo.append((name, u.astype(np.int64), inv.reshape(-1)[i], lod)); tri += len(i) // 3
for pack, (pre, names) in L.items():
    for nm in dict.fromkeys(names.split()):
        f = f'{SRC}/{pack}/{nm}.glb'
        if not os.path.exists(f): miss.append(pack + '/' + nm); continue
        p, n, c, i = load(f); 
        if pack == 'kenney-nature' or nm.startswith('tree-'):
            r, g, b = c.T; t = (g > r * 1.3) & (b > g * .62); c = c.copy(); c[t] = np.c_[g[t] * .52, g[t] * .93, g[t] * .33]
        r, g, b = c.T; team = np.zeros(len(c), bool)
        if pack == 'kaykit-hexagon': team = (b > r * 1.45 + 8) & (b > 60) & (g < b * .86)
        if pack == 'kenney-city-suburban': team = (g > r * 1.35) & (g > b * 1.15) & (p[:, 1] > .25 * p[:, 1].max())
        if pack in ('kenney-city-suburban', 'kenney-city-commercial', 'kenney-city-industrial'): c = np.clip(c * [1.04, 1.02, .97], 0, 255)
        T = len(i) // 3; emit(pre + nm.replace('building-', ''), p, n, c, i, team, max(90, T // 5) if T > 280 else 0)
# ---------- Сансрын суурин (Kenney Space Kit, CC0): материалын өнгө нь оройн өнгө болно; хамгийн урт тал 2 нэгж ----------
KSN = '''alien astronautA astronautB barrels craft_cargoA craft_miner craft_speederA craft_speederD crater craterLarge hangar_largeA hangar_largeB hangar_roundA hangar_roundB hangar_roundGlass hangar_smallA hangar_smallB machine_barrel machine_barrelLarge machine_generator machine_generatorLarge machine_wireless
  meteor meteor_detailed meteor_half pipe_straight pipe_corner pipe_ring platform_large platform_small gate_complex corridor corridor_cross rock rock_crystals rock_crystalsLargeA rock_crystalsLargeB rock_largeA rock_largeB rocks_smallA rocks_smallB rocket_baseA rocket_finsA rocket_fuelA rocket_sidesA rocket_topA rover satelliteDish satelliteDish_detailed satelliteDish_large structure structure_detailed turret_double turret_single monorail_trackStraight monorail_trainFront bones'''.split()
def mats(f, M):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); return {tuple(np.round(np.clip(m['pbrMetallicRoughness'].get('baseColorFactor', [1, 1, 1])[:3], 0, 1) ** np.float64(1 / 2.2) * 255).astype(int)) for m in j.get('materials', []) if m['name'] in M}
for nm in KSN:
    f = f'{KS}/{nm}.glb'
    if not os.path.exists(f): miss.append('space/' + nm); continue
    p, n, c, i = load(f); R = mats(f, ('rock', 'rockDark', 'rockTrack') if nm.startswith(('rock_', 'rocks', 'crater', 'meteor')) or nm == 'rock' else ('metalRed',)); team = np.array([tuple(v) in R for v in np.round(c).astype(int)]); s = 2 / (p.max(0) - p.min(0)).max(); o = np.array([(p[:, 0].max() + p[:, 0].min()) / 2, p[:, 1].min(), (p[:, 2].max() + p[:, 2].min()) / 2]); T = len(i) // 3
    emit('k-' + nm.replace('_', '-'), (p - o) * s, n, c, i, team, max(90, T // 5) if T > 400 else 0)
# ---------- Цэргүүд: араг ясны хөдөлгөөнөөс байрлал авч царцаана ----------
def glb(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), b[28 + n:]
AN = {}
for g in ['general', 'movement-basic', 'movement-advanced', 'combat-melee', 'combat-ranged', 'simulation']:
    j, B = glb(f'{SRC}/kaykit-animations/rig-medium-{g}.glb')
    for a in j['animations']: AN[a['name']] = (j, B, a)
def pose(nm, f, own=None):
    j, B, a = own or AN[nm]; o = {}; ts = [acc(j, B, s['input'])[:, 0] for s in a['samplers']]; T = max(t[-1] for t in ts) * f
    for c in a['channels']:
        s = a['samplers'][c['sampler']]; t = ts[c['sampler']]; v = acc(j, B, s['output']); k = int(np.clip(np.searchsorted(t, T) - 1, 0, len(t) - 1)); k2 = min(k + 1, len(t) - 1); w = 0 if k2 == k else float(np.clip((T - t[k]) / (t[k2] - t[k]), 0, 1)); x, y = v[k], v[k2]
        if c['target']['path'] == 'rotation' and x @ y < 0: y = -y
        r = x * (1 - w) + y * w; o.setdefault(j['nodes'][c['target']['node']]['name'], {})[c['target']['path']] = (r / np.linalg.norm(r) if c['target']['path'] == 'rotation' else r).tolist()
    return o
W = ['Walking_A', 'Running_A']; MEL = ('Idle_A', 'Running_A', 'Melee_1H_Attack_Slice_Diagonal'); STB = ('Melee_2H_Idle', 'Running_A', 'Melee_2H_Attack_Stab'); CHP = ('Melee_2H_Idle', 'Running_B', 'Melee_2H_Attack_Chop'); BOW = ('Ranged_Bow_Idle', 'Running_HoldingBow', 'Ranged_Bow_Release'); GUN = ('Ranged_2H_Aiming', 'Running_HoldingRifle', 'Ranged_2H_Shoot'); CIV = ('Idle_B', 'Walking_A', 'Interact'); MAG = ('Idle_A', 'Running_A', 'Ranged_Magic_Shoot')
MEN = {'sper': ('kaykit-adventurers/knight', 'halberd', None, STB), 'swrd': ('kaykit-adventurers/knight', 'sword-1handed', 'shield-badge-color', MEL), 'bowm': ('kaykit-adventurers/ranger', None, 'bow-with-string', BOW), 'musk': ('kaykit-adventurers/rogue', 'shotgun', None, GUN), 'rifl': ('kaykit-adventurers/engineer', 'shotgun', None, GUN), 'mage': ('kaykit-adventurers/mage', 'staff', None, MAG), 'barb': ('kaykit-adventurers/barbarian', 'axe-2handed', None, CHP), 'rogu': ('kaykit-adventurers/rogue-hooded', 'dagger', 'dagger', MEL), 'cavl': ('kaykit-adventurers/knight', 'halberd', None, ('Sit_Chair_Idle',) * 3), 'skel': ('kaykit-skeletons/skeleton-warrior', 'skeleton-blade', 'skeleton-shield-small-a', MEL), 'skmg': ('kaykit-skeletons/skeleton-mage', 'skeleton-staff', None, MAG), 'skmn': ('kaykit-skeletons/skeleton-minion', None, None, MEL), 'civ1': ('kaykit-adventurers/rogue', None, None, CIV), 'civ2': ('kaykit-adventurers/ranger', None, None, CIV), 'civ3': ('kaykit-adventurers/engineer', None, None, CIV), 'civ4': ('kaykit-adventurers/mage', None, None, CIV)}
def dye(c):
    o = np.zeros(len(c), bool)
    for k, v in enumerate(c / 255):
        h, s, l = colorsys.rgb_to_hsv(*v); h *= 360; o[k] = s > .42 and (h < 4 or h > 75) and l > .12
    return o
prep = []
for nm, (ch, wr, wl, an) in MEN.items():
    j, B = glb(f'{SRC}/{ch}.glb'); par = {}; [par.__setitem__(c, i) for i, n in enumerate(j['nodes']) for c in n.get('children', [])]; sk = j['skins'][0]; IB = acc(j, B, sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); parts = []
    for i, nd in enumerate(j['nodes']):
        if 'mesh' not in nd: continue
        for p in j['meshes'][nd['mesh']]['primitives']:
            A = p['attributes']; v = acc(j, B, A['POSITION']); no = acc(j, B, A['NORMAL']); bt = j['materials'][p['material']].get('pbrMetallicRoughness', {}).get('baseColorTexture'); c = np.repeat([[120, 235, 255.]], len(v), 0)
            if bt: uv = acc(j, B, A['TEXCOORD_0']); T = tex(f'{SRC}/{os.path.dirname(ch)}/' + j['images'][j['textures'][bt['index']]['source']]['uri']); h, w = T.shape[:2]; c = T[np.clip((uv[:, 1] * h).astype(int), 0, h - 1), np.clip((uv[:, 0] * w).astype(int), 0, w - 1)]
            s = None
            if 'JOINTS_0' in A: s = (acc(j, B, A['JOINTS_0']).astype(int), acc(j, B, A['WEIGHTS_0']))
            if 'JOINTS_0' in A and j['accessors'][A['JOINTS_0']].get('normalized'): s = (np.round(acc(j, B, A['JOINTS_0']) * 255).astype(int), s[1])
            parts.append((i, s, v, no, c, dye(c), acc(j, B, p['indices'])[:, 0].astype(int)))
    hand = {n['name']: i for i, n in enumerate(j['nodes'])}
    for w, sl in ((wr, 'handslot.r'), (wl, 'handslot.l')):
        if w: v, no, c, ii = load(f'{SRC}/kaykit-weapons/{w}.glb'); parts.append((hand[sl], None, v, no, c, dye(c), ii))
    prep.append((nm, j, par, sk, IB, parts, an))
sm = simplify([(v, c / 255, ii, max(40, int(len(ii) / 3 * (.11 if nm[:3] != 'civ' else .09)))) for nm, *_, parts, an in prep for (_, _, v, _, c, _, ii) in parts]); z = iter(sm)
for nm, j, par, sk, IB, parts, an in prep:
    R = [next(z) for _ in parts]; fr = [(an[0], .1)] + [(an[1], k / 4) for k in range(4)] + [(an[2], k) for k in (.28, .5, .72)] + [('Death_A_Pose', 0)]
    if nm == 'cavl': fr = [(an[0], 0)]
    for k, (a, f) in enumerate(fr):
        P = pose(a, f); WM = {}
        def wm(i):
            if i not in WM: nd = j['nodes'][i]; o = dict(nd); o.update({} if 'mesh' in nd else P.get(nd.get('name'), {})); m = mat(o); WM[i] = wm(par[i]) @ m if i in par else m
            return WM[i]
        JM = np.stack([wm(q) @ IB[t] for t, q in enumerate(sk['joints'])]); vs, ns, cs, ts, xs = [], [], [], [], []; base = 0
        for (i, s, v, no, c, t, _), r in zip(parts, R):
            u, r2 = np.unique(r, return_inverse=True); v, no, c, t = v[u], no[u], c[u], t[u]
            if s: M = (JM[s[0][u]] * s[1][u][:, :, None, None]).sum(1)
            else: M = np.repeat(wm(i)[None], len(u), 0)
            vs.append((M[:, :3, :3] @ v[:, :, None])[:, :, 0] + M[:, :3, 3]); q = (M[:, :3, :3] @ no[:, :, None])[:, :, 0]; ns.append(q / np.maximum(1e-9, np.linalg.norm(q, axis=1))[:, None]); cs.append(c); ts.append(t); xs.append(r2.reshape(-1) + base); base += len(u)
        emit(f'u-{nm}-{k}', np.concatenate(vs), np.concatenate(ns), np.concatenate(cs), np.concatenate(xs), np.concatenate(ts))
# ---------- Амьтан, мангас, хуягт техник (Quaternius, Kenney; CC0) ----------
def cyc(a, n, i=None): return ([(i, .1)] if i else []) + [(a, k / n) for k in range(n)]
ORG = {'tank': ('tank', [('Tank_Forward', 0)], 1100, 'Main Main_Light'), 'tankh': ('tank_heavy', [('Tank_Forward', 0)], 1100, 'Main Main_Light'), 'mech': ('mech', cyc('Walk', 4, 'Idle') + [('Shoot', .4)], 1000, ''), 'mechh': ('mech_heavy', cyc('Walk', 4, 'Idle') + [('Shoot', .4)], 1000, ''), 'dron': ('robot_flyer_gun', cyc('Idle', 2), 420, 'Material.001'), 'andr': ('robot_gunner', cyc('Run', 4, 'Idle') + [('Shoot', .3)], 520, 'Main'), 'robo': ('robot_large', cyc('Walk', 4, 'Idle') + [('Shoot', .3)], 800, 'Main'),
 'dragon': ('dragon', cyc('Fast_Flying', 6), 1500, ''), 'wyvern': ('wyvern', cyc('Flying', 4), 700, ''), 'deer': ('deer', cyc('Walk', 4, 'Eating'), 260, ''), 'stag': ('stag', cyc('Walk', 4, 'Eating'), 300, ''), 'wolf': ('wolf', cyc('Walk', 4, 'Idle'), 260, ''), 'yeti': ('yeti', cyc('Walk', 4, 'Idle') + [('Punch', .4)], 900, ''), 'demon': ('demon', cyc('Walk', 4, 'Idle') + [('Punch', .4)], 1000, ''), 'orc': ('orc_brute', cyc('Walk', 4, 'Idle') + [('Punch', .4)], 700, ''), 'goblin': ('goblin', cyc('Run', 4, 'Idle') + [('Attack', .4)], 420, ''), 'zombie': ('zombie', cyc('Walk', 4, 'Idle') + [('Punch', .4)], 500, ''), 'trex': ('trex', cyc('TRex_Walk', 4, 'TRex_Idle') + [('TRex_Attack', .4)], 900, ''), 'kraken': ('alien_big', cyc('Walk', 4, 'Idle'), 1000, ''), 'crab': ('crab', cyc('Walk', 2), 260, ''), 'blob': ('blob_alien', cyc('Walk', 4, 'Idle') + [('Bite_Front', .4)], 420, ''), 'imp': ('imp', cyc('Fast_Flying', 2), 400, ''),
 'cargoship': ('cargo_ship', None, 0, 'metalRed'), 'jet': ('speeder_a', None, 0, 'metalRed'), 'jetb': ('speeder_b', None, 0, 'metalRed'), 'rocket': ('rocket', None, 0, ''), 'hangar': ('hangar', None, 0, 'metalRed'), 'dish': ('satellite_dish', None, 0, ''), 'turret2': ('turret_double', None, 0, 'metalRed'), 'rover': ('rover', None, 0, ''), 'meteor': ('meteor', None, 0, ''), 'generator': ('generator_large', None, 0, 'metalRed')}
def embed(j, B, i, D={}):
    k = (id(B), i)
    if k not in D: v = j['bufferViews'][j['images'][i]['bufferView']]; o = v.get('byteOffset', 0); D[k] = np.array(Image.open(io.BytesIO(bytes(B[o:o + v['byteLength']]))).convert('RGB')).astype(np.float64)
    return D[k]
org = []
for nm, (f, fr, tr, tm) in ORG.items():
    b = subprocess.run(['node', HERE + '/unmesh.mjs', MD, f'{NF}/{f}.glb'], stdout=subprocess.PIPE, check=True).stdout; n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; par = {}; [par.__setitem__(c, i) for i, n in enumerate(j['nodes']) for c in n.get('children', [])]; parts = []; tot = 0
    for i, nd in enumerate(j['nodes']):
        if 'mesh' not in nd: continue
        for p in j['meshes'][nd['mesh']]['primitives']:
            A = p['attributes']; v = acc(j, B, A['POSITION']); no = acc(j, B, A['NORMAL']); m = j['materials'][p['material']]; q = m.get('pbrMetallicRoughness', {}); c = np.repeat([np.array(q.get('baseColorFactor', [1, 1, 1])[:3]) ** (1 / 2.2) * 255], len(v), 0)
            if 'baseColorTexture' in q: uv = acc(j, B, A['TEXCOORD_0']); e = q['baseColorTexture'].get('extensions', {}).get('KHR_texture_transform', {}); uv = uv * e.get('scale', [1, 1]) + e.get('offset', [0, 0]); ti = j['textures'][q['baseColorTexture']['index']]; T = embed(j, B, ti.get('source', ti.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))); h, w = T.shape[:2]; c = T[np.clip((uv[:, 1] * h).astype(int), 0, h - 1), np.clip((uv[:, 0] * w).astype(int), 0, w - 1)]
            sk = None
            if 'JOINTS_0' in A and 'skin' in nd: K = j['skins'][nd['skin']]; w = acc(j, B, A['WEIGHTS_0']); sk = (acc(j, B, A['JOINTS_0']).astype(int), w / np.maximum(1e-9, w.sum(1))[:, None], K['joints'], acc(j, B, K['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1))
            ii = acc(j, B, p['indices'])[:, 0].astype(int); tot += len(ii) // 3; parts.append((i, sk, v, no, c, np.full(len(v), m.get('name') in tm.split()), ii))
    org.append((nm, j, B, par, parts, fr, tr, tot))
# жижиглэсэн муж хоорондоо зөрөхгүйн тулд байрлалыг тайзны хэмжээнд шилжүүлж хялбарчилна
def sz(v): return v / max(1e-9, (v.max(0) - v.min(0)).max())
z = iter(simplify([(sz(v), c / 255, ii, max(12, int(len(ii) / 3 * tr / tot)) if tr and tr < tot else len(ii) // 3) for *_, parts, fr, tr, tot in org for (_, _, v, _, c, _, ii) in parts]))
for nm, j, B, par, parts, fr, tr, tot in org:
    R = [next(z) for _ in parts]; AC = {a['name'].split('|')[-1]: a for a in j.get('animations', [])}; AC.update({k.replace('Dragon_', ''): v for k, v in list(AC.items())})
    for k, (a, f) in enumerate(fr or [(None, 0)]):
        P = pose(None, f, (j, B, AC.get(a) or AC.get('Shoot_Big') or AC.get(a.replace('TRex_', '')) or [v for q, v in AC.items() if a.split('_')[-1] in q][0])) if a else {}; WM = {}
        def wm(i):
            if i not in WM: nd = j['nodes'][i]; o = dict(nd); o.update(P.get(nd.get('name'), {})); m = mat(o); WM[i] = wm(par[i]) @ m if i in par else m
            return WM[i]
        vs, ns, cs, ts, xs = [], [], [], [], []; base = 0
        for (i, s, v, no, c, t, _), r in zip(parts, R):
            if not len(r): continue
            u, r2 = np.unique(r, return_inverse=True); v, no, c, t = v[u], no[u], c[u], t[u]
            if s: M = (np.stack([wm(q) @ s[3][w] for w, q in enumerate(s[2])])[s[0][u]] * s[1][u][:, :, None, None]).sum(1)
            else: M = np.repeat(wm(i)[None], len(u), 0)
            vs.append((M[:, :3, :3] @ v[:, :, None])[:, :, 0] + M[:, :3, 3]); q = (M[:, :3, :3] @ no[:, :, None])[:, :, 0]; ns.append(q / np.maximum(1e-9, np.linalg.norm(q, axis=1))[:, None]); cs.append(c); ts.append(t); xs.append(r2.reshape(-1) + base); base += len(u)
        V = np.concatenate(vs)
        if k == 0: S0 = 2 / (V.max(0) - V.min(0)).max(); O = np.array([(V[:, 0].max() + V[:, 0].min()) / 2, V[:, 1].min(), (V[:, 2].max() + V[:, 2].min()) / 2])
        emit(f'x-{nm}' + (f'-{k}' if fr and len(fr) > 1 else ''), (V - O) * S0, np.concatenate(ns), np.concatenate(cs), np.concatenate(xs), np.concatenate(ts))
jb = [(u[:, :3] / 2048, u[:, 6:9] / 255, i, l) for _, u, i, l in todo if l]; low = iter(simplify(jb))
for name, u, i, l in todo:
    po = (u[:, :3] / 2048).astype(np.float32); A = add(po, 5126, 'VEC3', min=po.min(0).tolist(), max=po.max(0).tolist()); Bn = add(np.c_[u[:, 3:6], np.zeros(len(u))].astype(np.int8), 5120, 'VEC4', normalized=True); D = add(u[:, 6:10].astype(np.uint8), 5121, 'VEC4', normalized=True); E = add(i.astype(np.uint16), 5123, 'SCALAR'); m = {'name': name, 'primitives': [{'attributes': {'POSITION': A, 'NORMAL': Bn, 'COLOR_0': D}, 'indices': E}]}
    if l: m['extras'] = {'lod': add(next(low).astype(np.uint16), 5123, 'SCALAR')}
    meshes.append(m); nodes.append({'mesh': len(meshes) - 1, 'name': name})
J = json.dumps({'asset': {'version': '2.0', 'generator': 'etugen tools/kit.py', 'copyright': 'CC0 1.0: KayKit (Kay Lousberg), Kenney'}, 'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': meshes, 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': off}]}, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); bn = b''.join(bufs)
open(OUT, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(bn)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(bn), b'BIN\0') + bn)
print(len(meshes), 'models', tri, 'tris', os.path.getsize(OUT) >> 10, 'KB; missing:', ' '.join(miss))
