import React from 'react';
import {AbsoluteFill, Easing, random, useCurrentFrame} from 'remotion';
import {GreatHallBg, ManorBg, NightCastleBg, ParchmentBg, TombBg, TowerBg} from './backgrounds';
import {
  Beam,
  Burst,
  Character,
  Crown,
  Glow,
  handOf,
  headTopOf,
  INK,
  lerp,
  pop,
  QMark,
  Sfx,
  Sparkles,
  Stage,
  SvgText,
  tipOf,
  tw,
  Wand,
  wandAngleOf,
  wandCenterOf,
} from './lib';
import type {Cues} from './timing';

type SceneProps = {c: Cues; dur: number};

/** Slow camera push-in plus optional shake / zoom target. */
const Camera: React.FC<{
  f: number;
  dur: number;
  children: React.ReactNode;
  shake?: number;
  zoom?: number;
  origin?: string;
}> = ({f, dur, children, shake = 0, zoom = 0, origin = '50% 62%'}) => {
  const push = 1 + 0.04 * (f / Math.max(dur, 1));
  const sx = shake ? Math.sin(f * 2.7) * shake : 0;
  const sy = shake ? Math.cos(f * 3.1) * shake * 0.6 : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${sx}px,${sy}px) scale(${push + zoom})`, transformOrigin: origin}}>
      {children}
    </AbsoluteFill>
  );
};

/** Position along an arc from a to b; `h` = arc height. */
const arc = (a: {x: number; y: number}, b: {x: number; y: number}, p: number, h: number) => ({
  x: lerp(a.x, b.x, p),
  y: lerp(a.y, b.y, p) - Math.sin(Math.PI * p) * h,
});

// ----------------------------------------------------------------------------
// S1 — hook: Voldemort holds the strongest wand... so why did he lose?
// ----------------------------------------------------------------------------
export const S1: React.FC<SceneProps> = ({c, dur}) => {
  const f = useCurrentFrame();
  const shockAt = c.W(2, 1);
  const shocked = f >= shockAt;
  const v = {x: 330, y: 1660, s: 1.22, dir: 1 as const, arm: 122 + Math.sin(f / 12) * 3};
  const tip = tipOf(v);
  const shake = f >= c.W(2, 2) && f < c.W(2, 2) + 10 ? 9 : 0;
  return (
    <Camera f={f} dur={dur} shake={shake}>
      <Stage>
        <NightCastleBg f={f} />
        <Character kind="harry" x={820} y={1300} s={0.45} dir={-1} arm={25} wand="plain" f={f} />
        <Character
          kind="voldemort"
          {...v}
          wand="elder"
          glow={0.75 + 0.25 * Math.sin(f / 5)}
          expr={shocked ? 'shock' : 'smug'}
          sweat={shocked}
          f={f}
        />
        <Sparkles x={tip.x} y={tip.y} f={f} spread={110} n={9} color="#cfeaff" seed="v1" />
        <QMark x={640} y={860} f={f} at={c.W(2, 2)} size={230} />
      </Stage>
      <Sfx at={c.L(1) + 4} name="sfx_sparkle" vol={0.35} />
      <Sfx at={c.W(2, 2)} name="sfx_stamp" vol={0.5} />
    </Camera>
  );
};

// ----------------------------------------------------------------------------
// S2 — the rule: the wand obeys whoever defeats its master
// ----------------------------------------------------------------------------
export const S2: React.FC<SceneProps> = ({c, dur}) => {
  const f = useCurrentFrame();
  const cardIn = pop(f, c.W(3, 6), 14);
  const cardY = lerp(1100, 0, cardIn);

  const castAt = c.W(4, 5);
  const flyAt = castAt + 8;
  const crownAt = c.W(4, 8);

  const A = {x: 300, y: 1385, s: 0.55, dir: 1 as const, arm: tw(f, castAt - 5, 5, 10, 95)};
  const B = {x: 780, y: 1385, s: 0.55, dir: -1 as const, arm: f < flyAt ? 35 : tw(f, flyAt, 6, 70, 15)};
  const tipA = tipOf(A);
  const handB = handOf(B);
  const beamP = tw(f, castAt, 6, 0, 1);
  const beamO = f < castAt ? 0 : tw(f, flyAt + 4, 6, 1, 0);

  const flyP = tw(f, flyAt, 16, 0, 1, Easing.out(Easing.quad));
  const bWandFrom = wandCenterOf({...B, arm: 35});
  const bWand = arc(bWandFrom, {x: 1010, y: 1000}, flyP, 160);

  const crownP = tw(f, crownAt, 12, 0, 1, Easing.inOut(Easing.cubic));
  const topA = headTopOf(A);
  const topB = headTopOf(B);
  const crownPos = arc({x: topB.x, y: topB.y - 30}, {x: topA.x, y: topA.y - 30}, crownP, 160);
  const crownPulse = f >= c.W(4, 4) && f < crownAt ? 1 + 0.08 * Math.sin((f - c.W(4, 4)) / 2) : 1;

  return (
    <Camera f={f} dur={dur}>
      <Stage>
        <ParchmentBg />
        <Wand x={540} y={560 + Math.sin(f / 15) * 12} len={700} angle={-14 + Math.sin(f / 25) * 3} elder glow={0.85} />
        <Sparkles x={540} y={560} f={f} spread={330} n={14} color="#ffffff" seed="w2" size={20} />
        <g transform={`translate(0,${cardY})`}>
          <rect x={80} y={820} width={920} height={600} rx={36} fill="#fffaf0" stroke="#5b4630" strokeWidth={7} />
          <SvgText x={540} y={900} size={78} fill="#9c1f1f">
            ДҮРЭМ
          </SvgText>
          <line x1={180} y1={950} x2={900} y2={950} stroke="#d9c7a3" strokeWidth={5} />
          <Character kind="figA" {...A} wand="plain" expr={f >= crownAt + 12 ? 'happy' : 'angry'} f={f} />
          <Character kind="figB" {...B} wand={f < flyAt ? 'plain' : 'none'} expr={f >= flyAt ? 'shock' : 'smug'} f={f} />
          <Beam x1={tipA.x} y1={tipA.y} x2={lerp(tipA.x, handB.x, beamP)} y2={lerp(tipA.y, handB.y, beamP)} color="#ff4b4b" f={f} w={11} o={beamO} />
          {f >= flyAt && flyP < 1 && <Wand x={bWand.x} y={bWand.y} angle={(f - flyAt) * 40} len={68} />}
          <Burst x={handB.x} y={handB.y} f={f} at={flyAt} size={90} color="#ffb3b3" />
          <Crown x={crownPos.x} y={crownPos.y} s={0.5 * crownPulse} />
          <Burst x={topA.x} y={topA.y - 30} f={f} at={crownAt + 12} size={120} color="#ffd84a" />
          <SvgText x={topB.x} y={topB.y - 100} size={34} fill="#9c1f1f" o={f < crownAt ? cardIn : tw(f, crownAt, 6, 1, 0)}>
            ЭЗЭН
          </SvgText>
          <SvgText x={topA.x} y={topA.y - 100} size={34} fill="#1f7a4a" o={tw(f, crownAt + 10, 6, 0, 1)}>
            ШИНЭ ЭЗЭН
          </SvgText>
        </g>
      </Stage>
      <Sfx at={c.W(3, 6)} name="sfx_whoosh" vol={0.4} />
      <Sfx at={castAt} name="sfx_zap" vol={0.45} />
      <Sfx at={flyAt} name="sfx_whoosh" vol={0.35} />
      <Sfx at={crownAt} name="sfx_sparkle" vol={0.4} />
    </Camera>
  );
};

// ----------------------------------------------------------------------------
// S3 — Draco disarms Dumbledore on the tower
// ----------------------------------------------------------------------------
export const S3: React.FC<SceneProps> = ({c, dur}) => {
  const f = useCurrentFrame();
  const castAt = c.W(6, 5);
  const flyAt = c.W(6, 8);
  const ownerAt = c.W(7, 5);
  const confusedAt = c.W(7, 7);

  const dracoX = tw(f, c.L(6) - 4, 14, -260, 200);
  const d = {x: dracoX, y: 1680, s: 0.98, dir: 1 as const, arm: tw(f, castAt - 4, 5, 12, 98)};
  const dbArm = f < flyAt ? 40 : f < flyAt + 6 ? tw(f, flyAt, 4, 40, 85) : tw(f, flyAt + 6, 10, 85, 12);
  const db = {x: 860, y: 1660, s: 1.0, dir: -1 as const, arm: dbArm};

  const tipD = tipOf(d);
  const handDb = handOf({...db, arm: 40});
  const beamP = tw(f, castAt, 6, 0, 1);
  const beamO = f < castAt ? 0 : tw(f, flyAt + 3, 6, 1, 0);

  const wandFrom = wandCenterOf({...db, arm: 40});
  const flyP = tw(f, flyAt, 20, 0, 1, Easing.out(Easing.quad));
  const wp = arc(wandFrom, {x: 1240, y: 560}, flyP, 260);
  const startAngle = wandAngleOf({...db, arm: 40});

  const crownTop = headTopOf(d);
  const crownIn = pop(f, ownerAt, 10);

  return (
    <Camera f={f} dur={dur}>
      <Stage>
        <TowerBg f={f} />
        <Character
          kind="dumbledore"
          {...db}
          wand={f < flyAt ? 'elder' : 'none'}
          glow={f < flyAt ? 0.4 : 0}
          expr={f >= flyAt ? 'shock' : 'neutral'}
          f={f}
        />
        <Character
          kind="draco"
          {...d}
          wand="plain"
          expr={f >= confusedAt ? 'confused' : f >= ownerAt ? 'neutral' : 'angry'}
          f={f}
        />
        <Beam x1={tipD.x} y1={tipD.y} x2={lerp(tipD.x, handDb.x, beamP)} y2={lerp(tipD.y, handDb.y, beamP)} color="#ff4b4b" f={f} o={beamO} />
        <Burst x={handDb.x} y={handDb.y} f={f} at={flyAt} color="#ffb3b3" />
        {f >= flyAt && flyP < 1 && <Wand x={wp.x} y={wp.y} angle={startAngle + (f - flyAt) * 38} elder glow={0.5} />}
        {f >= ownerAt && (
          <>
            <Glow x={crownTop.x} y={crownTop.y - 50} r={140 * crownIn} g="gGold" o={0.6} />
            <Crown x={crownTop.x} y={crownTop.y - 50} s={0.75 * crownIn} o={0.92} />
          </>
        )}
        <QMark x={crownTop.x + 150} y={crownTop.y - 70} f={f} at={confusedAt} size={170} />
      </Stage>
      <Sfx at={c.L(6) - 4} name="sfx_whoosh" vol={0.3} />
      <Sfx at={castAt} name="sfx_zap" vol={0.55} />
      <Sfx at={flyAt} name="sfx_whoosh" vol={0.45} />
    </Camera>
  );
};

// ----------------------------------------------------------------------------
// S4 — Snape and the pre-arranged plan (doesn't count as a defeat)
// ----------------------------------------------------------------------------
export const S4: React.FC<SceneProps> = ({c, dur}) => {
  const f = useCurrentFrame();
  const hitAt = c.W(8, 4);
  const checksAt = c.W(9, 4);
  const stampAt = c.W(9, 9);

  const sn = {x: tw(f, c.L(8) - 4, 14, -260, 220), y: 1680, s: 1.0, dir: 1 as const, arm: tw(f, hitAt - 6, 6, 14, 100)};
  const db = {x: 850, y: 1660, s: 1.0, dir: -1 as const, arm: 12};
  const tip = tipOf(sn);
  const chest = {x: db.x, y: db.y - 250};
  const beamP = tw(f, hitAt, 4, 0, 1);
  const beamO = f < hitAt ? 0 : tw(f, hitAt + 6, 5, 1, 0);
  const flash = f < hitAt + 2 ? 0 : tw(f, hitAt + 2, 3, 0, 0.7) * tw(f, hitAt + 5, 12, 1, 0);
  const dbO = tw(f, hitAt + 4, 10, 1, 0);

  const scroll = pop(f, c.L(9), 13);
  const stamp = f < stampAt ? 0 : tw(f, stampAt, 5, 0, 1, Easing.in(Easing.quad));

  return (
    <Camera f={f} dur={dur} shake={f >= stampAt && f < stampAt + 7 ? 7 : 0}>
      <Stage>
        <TowerBg f={f + 400} tint="rgba(20,60,35,0.28)" />
        <Character kind="dumbledore" {...db} o={dbO} f={f} />
        {f > hitAt + 4 && <Sparkles x={db.x} y={db.y - 300} f={f} spread={120} n={8} color="#e9fff0" seed="db" />}
        <Character kind="snape" {...sn} wand="plain" expr={f >= c.L(9) ? 'neutral' : 'angry'} f={f} />
        <Beam x1={tip.x} y1={tip.y} x2={lerp(tip.x, chest.x, beamP)} y2={lerp(tip.y, chest.y, beamP)} color="#3dff6e" f={f} o={beamO} />
        {scroll > 0 && (
          <g transform={`translate(540,780) scale(${scroll})`}>
            <rect x={-340} y={-230} width={680} height={460} fill="#f6e7c1" stroke={INK} strokeWidth={7} />
            <rect x={-370} y={-262} width={740} height={44} rx={22} fill="#e4cc96" stroke={INK} strokeWidth={7} />
            <rect x={-370} y={218} width={740} height={44} rx={22} fill="#e4cc96" stroke={INK} strokeWidth={7} />
            <SvgText x={0} y={-150} size={66} fill="#4a2f17">
              ТОХИРОЛЦОО
            </SvgText>
            <line x1={-250} y1={-100} x2={250} y2={-100} stroke="#c9b07a" strokeWidth={5} />
            {['Дамблдор', 'Снейп'].map((name, i) => {
              const y = -20 + i * 110;
              const ck = tw(f, checksAt + i * 6, 6, 0, 1);
              return (
                <g key={name}>
                  <SvgText x={-200} y={y} size={58} fill="#4a2f17" anchor="start" weight={800}>
                    {name}
                  </SvgText>
                  <rect x={150} y={y - 34} width={68} height={68} rx={10} fill="#fff" stroke={INK} strokeWidth={5} />
                  <path
                    d={`M164,${y} L180,${y + 18} L208,${y - 22}`}
                    fill="none"
                    stroke="#1f9a4a"
                    strokeWidth={10}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={80}
                    strokeDashoffset={80 * (1 - ck)}
                  />
                </g>
              );
            })}
            {stamp > 0 && (
              <g transform={`rotate(-13) scale(${lerp(2.2, 1, stamp)})`} opacity={stamp}>
                <rect x={-330} y={-80} width={660} height={160} rx={18} fill="rgba(255,255,255,0.35)" stroke="#d62828" strokeWidth={12} />
                <SvgText x={0} y={6} size={96} fill="#d62828">
                  ЯЛАЛТ БИШ
                </SvgText>
              </g>
            )}
          </g>
        )}
      </Stage>
      <AbsoluteFill style={{background: '#3dff6e', opacity: flash}} />
      <Sfx at={c.L(8) - 4} name="sfx_whoosh" vol={0.3} />
      <Sfx at={hitAt} name="sfx_zap" vol={0.5} />
      <Sfx at={c.L(9)} name="sfx_whoosh" vol={0.35} />
      <Sfx at={stampAt + 4} name="sfx_stamp" vol={0.8} />
    </Camera>
  );
};

// ----------------------------------------------------------------------------
// S5 — Voldemort robs the tomb and thinks Snape is the master
// ----------------------------------------------------------------------------
export const S5: React.FC<SceneProps> = ({c, dur}) => {
  const f = useCurrentFrame();
  const riseAt = c.W(10, 2);
  const catchAt = riseAt + 22;
  const bubbleAt = c.W(10, 4);
  const crossAt = c.W(10, 10);
  const badgeAt = c.W(11, 1);

  const v = {x: 290, y: 1690, s: 1.1, dir: 1 as const, arm: f < catchAt ? tw(f, riseAt + 8, 12, 15, 60) : tw(f, catchAt, 6, 60, 115)};
  const vHeld = {...v, arm: 115};
  const tombTop = {x: 790, y: 1350};
  const hover = {x: 790, y: 1150};
  const target = wandCenterOf({...v, arm: 60});
  const wandPos =
    f < riseAt + 10
      ? {x: tombTop.x, y: lerp(tombTop.y, hover.y, tw(f, riseAt, 10, 0, 1))}
      : arc(hover, target, tw(f, riseAt + 10, 12, 0, 1, Easing.inOut(Easing.quad)), 60);
  const wandAngle = f < riseAt + 10 ? -90 + Math.sin(f / 3) * 8 : lerp(-90, wandAngleOf({...v, arm: 60}), tw(f, riseAt + 10, 12, 0, 1));
  const tombGlow = f < riseAt ? 0 : tw(f, riseAt, 8, 0, 1) * tw(f, catchAt, 12, 1, 0.15);

  const sputter = f >= c.L(11) ? (random(`sp${Math.floor(f / 3)}`) > 0.5 ? 0.85 : 0.1) : 0.8;

  const bubble = pop(f, bubbleAt, 12);
  const bubbleO = f < badgeAt ? 1 : tw(f, badgeAt, 10, 1, 0.45);
  const cross = tw(f, crossAt, 8, 0, 1);
  const badge = pop(f, badgeAt, 11);

  return (
    <Camera f={f} dur={dur}>
      <Stage>
        <TombBg f={f} tombGlow={tombGlow} />
        <Character
          kind="voldemort"
          {...(f >= catchAt ? vHeld : v)}
          wand={f >= catchAt ? 'elder' : 'none'}
          glow={f >= catchAt ? sputter : 0}
          expr={f >= catchAt ? 'smug' : 'angry'}
          f={f}
        />
        {f >= riseAt && f < catchAt && <Wand x={wandPos.x} y={wandPos.y} angle={wandAngle} elder glow={0.9} />}
        {f >= riseAt && f < catchAt && <Sparkles x={wandPos.x} y={wandPos.y} f={f} spread={90} n={8} color="#cfeaff" seed="t5" />}
        {bubble > 0 && (
          <g opacity={bubbleO}>
            <circle cx={330} cy={1110} r={20 * bubble} fill="#fff" stroke={INK} strokeWidth={6} />
            <circle cx={360} cy={1040} r={30 * bubble} fill="#fff" stroke={INK} strokeWidth={6} />
            <g transform={`translate(430,800) scale(${bubble})`}>
              <ellipse cx={0} cy={0} rx={250} ry={190} fill="#fff" stroke={INK} strokeWidth={7} />
              <Character kind="snape" x={-20} y={150} s={0.5} headOnly f={f} grey={cross > 0} expr="neutral" />
              <Crown x={-20} y={-115} s={0.45} o={1 - cross * 0.6} />
              <SvgText x={135} y={-10} size={150} fill="#ffd84a" sw={16}>
                ?
              </SvgText>
              {cross > 0 && (
                <g stroke="#e02424" strokeWidth={22} strokeLinecap="round">
                  <line x1={-120} y1={-120} x2={lerp(-120, 90, cross)} y2={lerp(-120, 110, cross)} />
                  <line x1={90} y1={-120} x2={lerp(90, -120, cross)} y2={lerp(-120, 110, cross)} />
                </g>
              )}
            </g>
          </g>
        )}
        {badge > 0 && (
          <g transform={`translate(775,860) scale(${badge})`}>
            <Glow x={0} y={0} r={260} g="gGold" o={0.5} />
            <circle cx={0} cy={0} r={170} fill="#fff7d6" stroke="#ffd84a" strokeWidth={12} />
            <circle cx={0} cy={0} r={170} fill="none" stroke={INK} strokeWidth={5} />
            <Character kind="draco" x={-14} y={240} s={0.62} headOnly f={f} expr="smug" />
            <Crown x={-10} y={-110} s={0.55} />
            <SvgText x={0} y={230} size={46} fill="#ffd84a" sw={10}>
              ЖИНХЭНЭ ЭЗЭН
            </SvgText>
          </g>
        )}
      </Stage>
      <Sfx at={riseAt} name="sfx_whoosh" vol={0.45} />
      <Sfx at={riseAt} name="sfx_sparkle" vol={0.35} />
      <Sfx at={bubbleAt} name="sfx_whoosh" vol={0.25} />
      <Sfx at={crossAt} name="sfx_stamp" vol={0.5} />
    </Camera>
  );
};

// ----------------------------------------------------------------------------
// S6 — Harry wrests Draco's wand -> Harry is the true master
// ----------------------------------------------------------------------------
export const S6: React.FC<SceneProps> = ({c, dur}) => {
  const f = useCurrentFrame();
  const grabAt = c.W(12, 7);
  const catchAt = grabAt + 10;
  const iconAt = c.W(13, 1);
  const revealAt = c.W(13, 5);

  const lunge = f < grabAt ? 0 : f < grabAt + 4 ? tw(f, grabAt, 4, 0, 70) : tw(f, grabAt + 4, 10, 70, 0);
  const h = {
    x: tw(f, c.L(12) - 4, 14, -260, 230) + lunge,
    y: 1680,
    s: 1.02,
    dir: 1 as const,
    arm: f < catchAt ? 18 : tw(f, catchAt, 6, 40, 100),
  };
  const dr = {x: 830, y: 1670, s: 1.0, dir: -1 as const, arm: f < grabAt ? 40 : tw(f, grabAt, 8, 40, 10)};
  const from = wandCenterOf({...dr, arm: 40});
  const to = wandCenterOf({...h, arm: 40});
  const fp = tw(f, grabAt, 10, 0, 1, Easing.inOut(Easing.quad));
  const wp = arc(from, to, fp, 200);

  const icon = pop(f, iconAt, 12);
  const topH = headTopOf(h);
  const iconFly = tw(f, revealAt, 12, 0, 1, Easing.inOut(Easing.cubic));
  const iconPos = {x: lerp(540, topH.x + 170, iconFly), y: lerp(640, topH.y - 40, iconFly)};
  const crownDrop = f < revealAt ? 0 : pop(f, revealAt, 9);
  const zoom = tw(f, revealAt, 14, 0, 0.12, Easing.inOut(Easing.cubic));

  return (
    <Camera f={f} dur={dur} zoom={zoom} origin={`${(230 / 1080) * 100}% 60%`} shake={f >= revealAt && f < revealAt + 8 ? 10 : 0}>
      <Stage>
        <ManorBg f={f} />
        <Character kind="draco" {...dr} wand={f < grabAt ? 'plain' : 'none'} expr={f >= grabAt ? 'shock' : 'smug'} f={f} />
        <Character
          kind="harry"
          {...h}
          wand={f >= catchAt ? 'plain' : 'none'}
          expr={f >= revealAt ? 'happy' : f >= c.L(13) ? 'neutral' : 'angry'}
          f={f}
        />
        {f >= grabAt && f < catchAt && <Wand x={wp.x} y={wp.y} angle={(f - grabAt) * 50} />}
        {icon > 0 && (
          <g transform={`translate(${iconPos.x},${iconPos.y}) scale(${lerp(icon, 0.45, iconFly)})`}>
            <Wand x={0} y={0} len={420} angle={-20 + Math.sin(f / 8) * 6} elder glow={1} />
            <Sparkles x={0} y={0} f={f} spread={220} n={10} color="#e8f6ff" seed="i6" size={22} />
          </g>
        )}
        {crownDrop > 0 && (
          <>
            <Glow x={topH.x} y={topH.y - 40} r={240} g="gGold" o={0.7} />
            <Crown x={topH.x} y={lerp(topH.y - 400, topH.y - 40, crownDrop)} s={0.85} />
          </>
        )}
        <Burst x={topH.x} y={topH.y - 40} f={f} at={revealAt + 6} size={280} color="#ffd84a" n={16} len={22} />
        {f >= revealAt && <Sparkles x={topH.x} y={topH.y + 100} f={f} spread={260} n={14} color="#fff3b0" seed="h6" size={22} />}
      </Stage>
      <Sfx at={c.L(12) - 4} name="sfx_whoosh" vol={0.3} />
      <Sfx at={grabAt} name="sfx_whoosh" vol={0.5} />
      <Sfx at={iconAt} name="sfx_sparkle" vol={0.4} />
      <Sfx at={revealAt} name="sfx_boom" vol={0.7} />
    </Camera>
  );
};

// ----------------------------------------------------------------------------
// S7 — final duel: the curse rebounds
// ----------------------------------------------------------------------------
export const S7: React.FC<SceneProps> = ({c, dur}) => {
  const f = useCurrentFrame();
  const beamAt = c.L(14) + 2;
  const pushAt = c.W(14, 5);
  const hitAt = c.W(14, 10) + 2;
  const flyAt = c.W(15, 7);

  const h = {x: 150, y: 1690, s: 0.88, dir: 1 as const, arm: f < c.L(15) ? 100 : tw(f, c.L(15), 10, 100, 30)};
  const v = {x: 930, y: 1690, s: 0.92, dir: -1 as const, arm: 100};
  const tipH = tipOf({...h, arm: 100});
  const tipV = tipOf(v);

  const wobble = Math.sin(f / 2.5) * 0.02;
  const k = f < pushAt ? 0.5 + wobble : tw(f, pushAt, hitAt - pushAt, 0.5, 1, Easing.in(Easing.cubic));
  const clash = {x: lerp(tipH.x, tipV.x, k), y: lerp(tipH.y, tipV.y, k)};
  const grow = tw(f, beamAt, 6, 0, 1);
  const beamsO = f < beamAt ? 0 : tw(f, hitAt, 6, 1, 0);
  const redEnd = {x: lerp(tipH.x, clash.x, grow), y: lerp(tipH.y, clash.y, grow)};
  const greenEnd = {x: lerp(tipV.x, clash.x, grow), y: lerp(tipV.y, clash.y, grow)};

  const fall = tw(f, hitAt + 6, 22, 0, 16, Easing.in(Easing.quad));
  const vO = tw(f, hitAt + 10, 20, 1, 0);
  const flash = f < hitAt ? 0 : tw(f, hitAt, 14, 0.9, 0);

  // The Elder Wand flies out of Voldemort's hand, hovers, then goes to Harry.
  const vWandStart = wandCenterOf(v);
  const hoverPt = {x: 760, y: 980};
  const nearHarry = {x: headTopOf(h).x + 150, y: headTopOf(h).y - 80};
  let ew = vWandStart;
  let ewAngle = wandAngleOf(v);
  if (f >= hitAt) {
    const p1 = tw(f, hitAt, 20, 0, 1, Easing.out(Easing.quad));
    ew = arc(vWandStart, hoverPt, p1, 180);
    ewAngle = wandAngleOf(v) + (f - hitAt) * 12;
    if (f >= flyAt) {
      const p2 = tw(f, flyAt, 16, 0, 1, Easing.inOut(Easing.cubic));
      ew = arc(hoverPt, nearHarry, p2, 120);
      ewAngle = lerp(wandAngleOf(v) + (flyAt - hitAt) * 12, 360 * 3 - 30, p2);
    }
    ew = {x: ew.x, y: ew.y + Math.sin(f / 9) * 8};
  }

  return (
    <Camera f={f} dur={dur} shake={f >= hitAt && f < hitAt + 12 ? 12 : f >= beamAt && f < hitAt ? 2 : 0}>
      <Stage>
        <GreatHallBg f={f} />
        <Character kind="harry" {...h} wand="plain" expr={f >= c.L(15) ? 'happy' : 'angry'} f={f} />
        <Character
          kind="voldemort"
          {...v}
          rot={fall}
          o={vO}
          wand={f < hitAt ? 'elder' : 'none'}
          glow={f < hitAt ? 0.3 : 0}
          expr={f >= hitAt ? 'shock' : 'angry'}
          bob={f < hitAt}
          f={f}
        />
        {f > hitAt + 8 && f < hitAt + 50 && (
          <g opacity={tw(f, hitAt + 30, 20, 1, 0)}>
            <Sparkles x={v.x - 20} y={v.y - 260 - (f - hitAt) * 3} f={f} spread={150} n={16} color="#d8d8d8" seed="ash" size={20} />
          </g>
        )}
        <Beam x1={tipH.x} y1={tipH.y} x2={redEnd.x} y2={redEnd.y} color="#ff4040" f={f} o={beamsO} w={18} />
        <Beam x1={tipV.x} y1={tipV.y} x2={greenEnd.x} y2={greenEnd.y} color="#3dff6e" f={f + 7} o={beamsO} w={18} />
        {beamsO > 0 && grow >= 1 && (
          <>
            <Glow x={clash.x} y={clash.y} r={140 + Math.sin(f) * 20} g="gWhite" o={beamsO} />
            <Burst x={clash.x} y={clash.y} f={f} at={f - ((f - beamAt) % 8)} size={110} len={8} />
          </>
        )}
        {f >= hitAt && <Wand x={ew.x} y={ew.y} angle={ewAngle} elder glow={0.9} />}
        {f >= flyAt && <Sparkles x={ew.x} y={ew.y} f={f} spread={120} n={10} color="#e8f6ff" seed="e7" />}
      </Stage>
      <AbsoluteFill style={{background: '#ffffff', opacity: flash}} />
      <Sfx at={beamAt} name="sfx_zap" vol={0.5} />
      <Sfx at={beamAt + 22} name="sfx_zap" vol={0.3} />
      <Sfx at={beamAt + 48} name="sfx_zap" vol={0.3} />
      <Sfx at={pushAt} name="sfx_whoosh" vol={0.4} />
      <Sfx at={hitAt} name="sfx_boom" vol={0.8} />
      <Sfx at={flyAt} name="sfx_sparkle" vol={0.45} />
    </Camera>
  );
};

export const SCENE_COMPONENTS: Record<string, React.FC<SceneProps>> = {s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7};
