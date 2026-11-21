import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, random, Sequence, spring, staticFile} from 'remotion';

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const INK = '#1a1a1a';
export const FONT = 'Nunito, sans-serif';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Tween a value from `from` to `to` between frames a and a+d. */
export const tw = (
  f: number,
  a: number,
  d: number,
  from: number,
  to: number,
  ease: (t: number) => number = Easing.out(Easing.cubic),
) => interpolate(f, [a, a + Math.max(d, 1)], [from, to], {...clamp, easing: ease});

export const pop = (f: number, a: number, damping = 11) =>
  f < a ? 0 : spring({frame: f - a, fps: FPS, config: {damping, stiffness: 170, mass: 0.7}});

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Sound effect placed at a frame (relative to the enclosing Sequence). */
export const Sfx: React.FC<{at: number; name: string; vol?: number; len?: number}> = ({at, name, vol = 0.6, len = 75}) => (
  <Sequence from={Math.round(at)} durationInFrames={len} layout="none">
    <Audio src={staticFile(`audio/${name}.wav`)} volume={vol} />
  </Sequence>
);

/** Full-size SVG canvas with shared gradients and filters. */
export const Stage: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        {(
          [
            ['gWhite', '#ffffff'],
            ['gGold', '#ffd84a'],
            ['gGreen', '#4dff7a'],
            ['gRed', '#ff4b4b'],
            ['gBlue', '#9fd3ff'],
            ['gMoon', '#fff3c4'],
          ] as const
        ).map(([id, c]) => (
          <radialGradient key={id} id={id}>
            <stop offset="0%" stopColor={c} stopOpacity={0.95} />
            <stop offset="35%" stopColor={c} stopOpacity={0.45} />
            <stop offset="100%" stopColor={c} stopOpacity={0} />
          </radialGradient>
        ))}
        <filter id="blur10" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id="blur4" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      {children}
    </svg>
  </AbsoluteFill>
);

export const Glow: React.FC<{x: number; y: number; r: number; g?: string; o?: number}> = ({x, y, r, g = 'gWhite', o = 1}) =>
  r <= 0 || o <= 0 ? null : <circle cx={x} cy={y} r={r} fill={`url(#${g})`} opacity={o} />;

// ----------------------------------------------------------------------------
// Wands
// ----------------------------------------------------------------------------

export const WandShape: React.FC<{x1: number; y1: number; x2: number; y2: number; elder?: boolean; scale?: number}> = ({
  x1,
  y1,
  x2,
  y2,
  elder,
  scale = 1,
}) => {
  const at = (t: number) => ({x: lerp(x1, x2, t), y: lerp(y1, y2, t)});
  const h = at(0.28);
  const body = elder ? '#dccbad' : '#7a4b26';
  const grip = elder ? '#b9a27c' : '#4e2c13';
  return (
    <g strokeLinecap="round">
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={(elder ? 18 : 14) * scale} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={body} strokeWidth={(elder ? 10 : 7.5) * scale} />
      <line x1={x1} y1={y1} x2={h.x} y2={h.y} stroke={grip} strokeWidth={(elder ? 12 : 9) * scale} />
      {elder &&
        [0.42, 0.62, 0.8].map((t) => {
          const p = at(t);
          return <circle key={t} cx={p.x} cy={p.y} r={8 * scale} fill={body} stroke={INK} strokeWidth={4 * scale} />;
        })}
    </g>
  );
};

/** A free-floating wand. (x,y) is its centre, angle in degrees (0 = tip pointing right). */
export const Wand: React.FC<{x: number; y: number; len?: number; angle: number; elder?: boolean; glow?: number; scale?: number}> = ({
  x,
  y,
  len = 125,
  angle,
  elder,
  glow = 0,
  scale,
}) => {
  const a = (angle * Math.PI) / 180;
  const dx = (Math.cos(a) * len) / 2;
  const dy = (Math.sin(a) * len) / 2;
  const sc = scale ?? len / 125;
  return (
    <g>
      <Glow x={x + dx} y={y + dy} r={70 * sc * glow} g={elder ? 'gBlue' : 'gWhite'} />
      <WandShape x1={x - dx} y1={y - dy} x2={x + dx} y2={y + dy} elder={elder} scale={sc} />
      {glow > 0 && <circle cx={x + dx} cy={y + dy} r={6 * sc} fill="#fff" opacity={glow} />}
    </g>
  );
};

// ----------------------------------------------------------------------------
// Effects
// ----------------------------------------------------------------------------

export const Beam: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  f: number;
  w?: number;
  o?: number;
}> = ({x1, y1, x2, y2, color, f, w = 16, o = 1}) => {
  if (o <= 0) return null;
  const n = 8;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const px = -dy / len;
  const py = dx / len;
  const pts = Array.from({length: n + 1}, (_, i) => {
    const t = i / n;
    const j = i === 0 || i === n ? 0 : Math.sin(f * 1.9 + i * 2.3) * 7;
    return `${x1 + dx * t + px * j},${y1 + dy * t + py * j}`;
  }).join(' ');
  return (
    <g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <polyline points={pts} stroke={color} strokeWidth={w * 3.4} opacity={0.4} filter="url(#blur10)" />
      <polyline points={pts} stroke={color} strokeWidth={w} />
      <polyline points={pts} stroke="#fff" strokeWidth={w * 0.38} />
    </g>
  );
};

export const Burst: React.FC<{x: number; y: number; f: number; at: number; color?: string; size?: number; n?: number; len?: number}> = ({
  x,
  y,
  f,
  at,
  color = '#fff',
  size = 170,
  n = 12,
  len = 18,
}) => {
  const t = f - at;
  if (t < 0 || t > len) return null;
  const p = t / len;
  const e = Easing.out(Easing.cubic)(p);
  return (
    <g opacity={1 - p} strokeLinecap="round">
      <circle cx={x} cy={y} r={size * e * 0.85} fill="none" stroke={color} strokeWidth={10 * (1 - p)} />
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + random(`b${at}${i}`) * 0.4;
        const r1 = size * (0.15 + e * 0.6);
        const r2 = r1 + size * 0.45 * (1 - p);
        return (
          <line
            key={i}
            x1={x + Math.cos(a) * r1}
            y1={y + Math.sin(a) * r1}
            x2={x + Math.cos(a) * r2}
            y2={y + Math.sin(a) * r2}
            stroke={color}
            strokeWidth={9 * (1 - p) + 2}
          />
        );
      })}
    </g>
  );
};

/** Little four-point twinkles scattered around a point. */
export const Sparkles: React.FC<{x: number; y: number; f: number; spread?: number; n?: number; color?: string; seed?: string; size?: number}> = ({
  x,
  y,
  f,
  spread = 160,
  n = 10,
  color = '#fff6c9',
  seed = 's',
  size = 16,
}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const period = 26 + Math.floor(random(`${seed}p${i}`) * 20);
      const phase = Math.floor(random(`${seed}q${i}`) * period);
      const t = ((f + phase) % period) / period;
      const s = Math.sin(t * Math.PI) * size * (0.6 + random(`${seed}z${i}`) * 0.6);
      const cycle = Math.floor((f + phase) / period);
      const ax = x + (random(`${seed}x${i}-${cycle}`) - 0.5) * spread * 2;
      const ay = y + (random(`${seed}y${i}-${cycle}`) - 0.5) * spread * 2;
      return (
        <path
          key={i}
          d={`M${ax},${ay - s} Q${ax},${ay} ${ax + s},${ay} Q${ax},${ay} ${ax},${ay + s} Q${ax},${ay} ${ax - s},${ay} Q${ax},${ay} ${ax},${ay - s}Z`}
          fill={color}
        />
      );
    })}
  </g>
);

export const Crown: React.FC<{x: number; y: number; s?: number; o?: number; rot?: number}> = ({x, y, s = 1, o = 1, rot = 0}) =>
  o <= 0 ? null : (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o} strokeLinejoin="round">
      <path d="M-62,18 L-74,-44 L-36,-12 L0,-62 L36,-12 L74,-44 L62,18 Z" fill="#ffcf3f" stroke={INK} strokeWidth={7} />
      <rect x={-64} y={10} width={128} height={22} rx={6} fill="#f0b400" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={21} r={7} fill="#e53b5a" stroke={INK} strokeWidth={3} />
      <circle cx={-36} cy={21} r={5} fill="#3bb4e5" stroke={INK} strokeWidth={3} />
      <circle cx={36} cy={21} r={5} fill="#3bb4e5" stroke={INK} strokeWidth={3} />
      {[-74, 0, 74].map((cx, i) => (
        <circle key={i} cx={cx} cy={i === 1 ? -62 : -44} r={8} fill="#ffcf3f" stroke={INK} strokeWidth={5} />
      ))}
    </g>
  );

export const SvgText: React.FC<{
  x: number;
  y: number;
  size: number;
  fill?: string;
  stroke?: string;
  sw?: number;
  weight?: number;
  children: React.ReactNode;
  anchor?: 'middle' | 'start' | 'end';
  o?: number;
  rot?: number;
  scale?: number;
}> = ({x, y, size, fill = '#fff', stroke = INK, sw = 0, weight = 900, children, anchor = 'middle', o = 1, rot = 0, scale = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${scale})`} opacity={o}>
    <text
      x={0}
      y={0}
      fontFamily={FONT}
      fontWeight={weight}
      fontSize={size}
      textAnchor={anchor}
      dominantBaseline="middle"
      fill={fill}
      stroke={sw ? stroke : undefined}
      strokeWidth={sw || undefined}
      strokeLinejoin="round"
      paintOrder="stroke fill"
    >
      {children}
    </text>
  </g>
);

export const QMark: React.FC<{x: number; y: number; f: number; at: number; size?: number; color?: string}> = ({x, y, f, at, size = 200, color = '#fff'}) => {
  const p = pop(f, at, 8);
  if (p <= 0) return null;
  const wob = Math.sin((f - at) / 4) * 6;
  return (
    <SvgText x={x} y={y} size={size} fill={color} sw={size * 0.12} scale={p} rot={wob}>
      ?
    </SvgText>
  );
};

// ----------------------------------------------------------------------------
// Characters
// ----------------------------------------------------------------------------

export type Kind = 'harry' | 'voldemort' | 'dumbledore' | 'draco' | 'snape' | 'figA' | 'figB';
export type Expr = 'neutral' | 'smug' | 'shock' | 'angry' | 'happy' | 'confused';
export type WandType = 'none' | 'plain' | 'elder';

const ROBE: Record<Kind, string> = {
  harry: '#2f3347',
  voldemort: '#17171f',
  dumbledore: '#6b46b4',
  draco: '#24272e',
  snape: '#121216',
  figA: '#3a7bd5',
  figB: '#8c919b',
};
const skinOf = (k: Kind) => (k === 'voldemort' ? '#e1ebe3' : '#fbf7ef');

export const SHOULDER = {x: 36, y: -318};
export const ARM_LEN = 112;
export const WAND_LEN = 125;
const HEAD = {x: 0, y: -420, r: 88};

type Pose = {x: number; y: number; s?: number; dir?: 1 | -1; arm?: number};

const armPoint = (c: Pose, len: number) => {
  const s = c.s ?? 1;
  const dir = c.dir ?? 1;
  const a = ((c.arm ?? 0) * Math.PI) / 180;
  return {
    x: c.x + (SHOULDER.x + Math.sin(a) * len) * s * dir,
    y: c.y + (SHOULDER.y + Math.cos(a) * len) * s,
  };
};
export const tipOf = (c: Pose) => armPoint(c, ARM_LEN + WAND_LEN);
export const handOf = (c: Pose) => armPoint(c, ARM_LEN);
export const wandCenterOf = (c: Pose) => armPoint(c, ARM_LEN + WAND_LEN / 2);
/** Screen angle (deg) a held wand points at, for handing off to a free <Wand>. */
export const wandAngleOf = (c: Pose) => {
  const a = ((c.arm ?? 0) * Math.PI) / 180;
  const dir = c.dir ?? 1;
  return (Math.atan2(Math.cos(a), Math.sin(a) * dir) * 180) / Math.PI;
};
export const headTopOf = (c: Pose) => ({x: c.x, y: c.y + (HEAD.y - HEAD.r) * (c.s ?? 1)});

const Face: React.FC<{kind: Kind; expr: Expr; blink: boolean}> = ({kind, expr, blink}) => {
  const e1 = {x: 16, y: -432};
  const e2 = {x: 54, y: -432};
  const eyeFill = kind === 'voldemort' ? '#c8102e' : INK;
  const sw = 6;
  const eyes = () => {
    if (blink && expr !== 'happy' && expr !== 'shock') {
      return (
        <g stroke={INK} strokeWidth={sw} strokeLinecap="round">
          <line x1={e1.x - 9} y1={e1.y} x2={e1.x + 9} y2={e1.y} />
          <line x1={e2.x - 9} y1={e2.y} x2={e2.x + 9} y2={e2.y} />
        </g>
      );
    }
    switch (expr) {
      case 'shock':
        return (
          <g>
            {[e1, e2].map((e, i) => (
              <g key={i}>
                <circle cx={e.x} cy={e.y} r={15} fill="#fff" stroke={INK} strokeWidth={5} />
                <circle cx={e.x + 2} cy={e.y} r={5} fill={eyeFill} />
              </g>
            ))}
          </g>
        );
      case 'happy':
        return (
          <g fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round">
            <path d={`M${e1.x - 11},${e1.y + 4} Q${e1.x},${e1.y - 12} ${e1.x + 11},${e1.y + 4}`} />
            <path d={`M${e2.x - 11},${e2.y + 4} Q${e2.x},${e2.y - 12} ${e2.x + 11},${e2.y + 4}`} />
          </g>
        );
      case 'smug':
        return (
          <g strokeLinecap="round">
            {[e1, e2].map((e, i) => (
              <g key={i}>
                <ellipse cx={e.x + 2} cy={e.y + 3} rx={6} ry={6} fill={eyeFill} />
                <line x1={e.x - 12} y1={e.y - 3} x2={e.x + 12} y2={e.y - 3} stroke={INK} strokeWidth={sw} />
              </g>
            ))}
          </g>
        );
      default:
        return (
          <g>
            <ellipse cx={e1.x} cy={e1.y} rx={kind === 'voldemort' ? 8 : 7} ry={kind === 'voldemort' ? 6 : 11} fill={eyeFill} />
            <ellipse cx={e2.x} cy={e2.y} rx={kind === 'voldemort' ? 8 : 7} ry={kind === 'voldemort' ? 6 : 11} fill={eyeFill} />
          </g>
        );
    }
  };
  const brows = () => {
    if (expr === 'angry')
      return (
        <g stroke={INK} strokeWidth={7} strokeLinecap="round">
          <line x1={2} y1={-462} x2={28} y2={-450} />
          <line x1={42} y1={-450} x2={68} y2={-462} />
        </g>
      );
    if (expr === 'confused')
      return (
        <g stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none">
          <path d="M4,-458 Q16,-468 28,-460" />
          <line x1={42} y1={-452} x2={66} y2={-452} />
        </g>
      );
    if (expr === 'smug')
      return (
        <g stroke={INK} strokeWidth={6} strokeLinecap="round">
          <line x1={4} y1={-452} x2={28} y2={-456} />
          <line x1={42} y1={-458} x2={66} y2={-450} />
        </g>
      );
    return null;
  };
  const mouth = () => {
    if (kind === 'dumbledore') return null; // hidden by the beard
    switch (expr) {
      case 'shock':
        return <ellipse cx={40} cy={-380} rx={10} ry={14} fill={INK} />;
      case 'happy':
        return <path d="M20,-392 Q40,-362 62,-392 Z" fill={INK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
      case 'smug':
        return <path d="M22,-386 Q42,-380 60,-396" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
      case 'angry':
        return <path d="M24,-378 Q40,-390 58,-378" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
      case 'confused':
        return <path d="M24,-384 Q32,-390 40,-384 Q48,-378 56,-384" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />;
      default:
        return <path d="M26,-384 Q40,-378 54,-384" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    }
  };
  return (
    <g>
      {eyes()}
      {brows()}
      {mouth()}
    </g>
  );
};

const HairBack: React.FC<{kind: Kind}> = ({kind}) => {
  if (kind === 'dumbledore')
    return (
      <path d="M-86,-440 C-118,-370 -96,-300 -40,-312 L-20,-360 Z" fill="#f4f4f4" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    );
  return null;
};

const HairFront: React.FC<{kind: Kind}> = ({kind}) => {
  switch (kind) {
    case 'harry':
      return (
        <path
          d="M-90,-418 C-102,-500 -40,-532 10,-524 C62,-528 104,-490 90,-430 L80,-452 L66,-436 L60,-472 L42,-450 L30,-480 L12,-458 L-4,-484 L-22,-458 L-40,-482 L-56,-452 L-72,-472 Z"
          fill="#151515"
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      );
    case 'draco':
      return (
        <path
          d="M-90,-420 C-98,-506 -30,-530 22,-524 C74,-520 102,-486 92,-440 C70,-472 28,-480 -12,-472 C-44,-466 -72,-450 -90,-420 Z"
          fill="#f1e19a"
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
      );
    case 'snape':
      return (
        <path
          d="M-98,-328 L-98,-430 C-98,-512 -40,-530 6,-526 C62,-526 102,-490 98,-430 L98,-338 L80,-338 L78,-450 C50,-472 10,-478 -30,-468 C-60,-460 -72,-442 -74,-420 L-74,-328 Z"
          fill="#141414"
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      );
    case 'figA':
      return <path d="M-88,-430 C-92,-516 92,-516 88,-432 C40,-472 -40,-472 -88,-430 Z" fill="#4a3220" stroke={INK} strokeWidth={5} />;
    default:
      return null;
  }
};

const Extras: React.FC<{kind: Kind}> = ({kind}) => {
  switch (kind) {
    case 'harry':
      return (
        <g>
          <path d="M-8,-470 L6,-458 L-4,-454 L10,-438" fill="none" stroke="#c0392b" strokeWidth={5} strokeLinejoin="round" />
          <circle cx={16} cy={-432} r={19} fill="rgba(255,255,255,0.25)" stroke={INK} strokeWidth={5} />
          <circle cx={54} cy={-432} r={19} fill="rgba(255,255,255,0.25)" stroke={INK} strokeWidth={5} />
          <line x1={-3} y1={-434} x2={-62} y2={-428} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </g>
      );
    case 'voldemort':
      return (
        <g stroke={INK} strokeWidth={4} strokeLinecap="round">
          <line x1={78} y1={-414} x2={84} y2={-404} />
          <line x1={70} y1={-412} x2={76} y2={-402} />
        </g>
      );
    case 'snape':
      return <path d="M82,-432 L108,-398 L84,-392" fill={skinOf(kind)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
    case 'dumbledore':
      return (
        <g strokeLinejoin="round">
          <path
            d="M-24,-374 C-34,-300 -12,-226 30,-168 C52,-236 82,-300 88,-392 C60,-372 18,-362 -24,-374 Z"
            fill="#f7f7f7"
            stroke={INK}
            strokeWidth={6}
          />
          <path d="M14,-392 Q40,-370 74,-394" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <path d="M0,-428 A16,14 0 0 0 32,-428 Z M38,-428 A16,14 0 0 0 70,-428 Z" fill="none" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={-494} rx={128} ry={24} fill="#5a3a9a" stroke={INK} strokeWidth={7} />
          <path d="M-76,-500 C-62,-566 -34,-640 -46,-724 C12,-662 62,-566 76,-500 Z" fill="#5a3a9a" stroke={INK} strokeWidth={7} />
          {[
            [-8, -566, 12],
            [24, -626, 9],
            [-30, -646, 7],
          ].map(([cx, cy, r], i) => (
            <path
              key={i}
              d={`M${cx},${cy - r} L${cx + r * 0.3},${cy - r * 0.3} L${cx + r},${cy} L${cx + r * 0.3},${cy + r * 0.3} L${cx},${cy + r} L${cx - r * 0.3},${cy + r * 0.3} L${cx - r},${cy} L${cx - r * 0.3},${cy - r * 0.3}Z`}
              fill="#ffd84a"
            />
          ))}
        </g>
      );
    default:
      return null;
  }
};

const BodyDeco: React.FC<{kind: Kind}> = ({kind}) => {
  if (kind === 'harry')
    return (
      <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
        <path d="M14,-326 L40,-326 L46,-252 L22,-252 Z" fill="#b3262e" />
        <path d="M18,-300 L43,-300 L44,-288 L19,-288 Z" fill="#e8b730" strokeWidth={0} />
        <rect x={-54} y={-344} width={108} height={28} rx={12} fill="#b3262e" />
        <rect x={-30} y={-344} width={14} height={28} fill="#e8b730" strokeWidth={0} />
        <rect x={8} y={-344} width={14} height={28} fill="#e8b730" strokeWidth={0} />
      </g>
    );
  if (kind === 'draco')
    return (
      <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
        <path d="M-26,-338 L0,-312 L26,-338 Z" fill="#fff" />
        <path d="M-10,-322 L10,-322 L7,-286 L0,-262 L-7,-286 Z" fill="#1f7a4a" />
      </g>
    );
  if (kind === 'voldemort' || kind === 'snape')
    return <path d="M-30,-338 L0,-300 L30,-338" fill="none" stroke="#3a3a46" strokeWidth={5} strokeLinejoin="round" />;
  return null;
};

export const Character: React.FC<{
  kind: Kind;
  x: number;
  y: number;
  f: number;
  s?: number;
  dir?: 1 | -1;
  arm?: number;
  wand?: WandType;
  expr?: Expr;
  sweat?: boolean;
  o?: number;
  rot?: number;
  glow?: number;
  bob?: boolean;
  headOnly?: boolean;
  grey?: boolean;
}> = ({kind, x, y, f, s = 1, dir = 1, arm = 10, wand = 'none', expr = 'neutral', sweat, o = 1, rot = 0, glow = 0, bob = true, headOnly, grey}) => {
  if (o <= 0) return null;
  const skin = skinOf(kind);
  const robe = ROBE[kind];
  const bobY = bob ? Math.sin(f / 9 + x * 0.013) * 3.5 : 0;
  const blink = (f + Math.floor(x * 0.37)) % 96 < 4;
  const a = (arm * Math.PI) / 180;
  const hand = {x: SHOULDER.x + Math.sin(a) * ARM_LEN, y: SHOULDER.y + Math.cos(a) * ARM_LEN};
  const tip = {x: SHOULDER.x + Math.sin(a) * (ARM_LEN + WAND_LEN), y: SHOULDER.y + Math.cos(a) * (ARM_LEN + WAND_LEN)};
  const wandStart = {x: SHOULDER.x + Math.sin(a) * (ARM_LEN - 22), y: SHOULDER.y + Math.cos(a) * (ARM_LEN - 22)};

  const head = (
    <g>
      <HairBack kind={kind} />
      <circle cx={HEAD.x} cy={HEAD.y} r={HEAD.r} fill={skin} stroke={INK} strokeWidth={9} />
      <Face kind={kind} expr={expr} blink={blink} />
      <HairFront kind={kind} />
      <Extras kind={kind} />
      {sweat && <path d="M-46,-470 Q-34,-446 -40,-436 Q-52,-430 -56,-444 Q-56,-456 -46,-470 Z" fill="#8fd3ff" stroke={INK} strokeWidth={4} />}
    </g>
  );

  return (
    <g
      transform={`translate(${x},${y}) rotate(${rot}) scale(${s * dir},${s})`}
      opacity={o}
      style={grey ? {filter: 'grayscale(1)'} : undefined}
    >
      {!headOnly && <ellipse cx={0} cy={4} rx={78} ry={13} fill="rgba(0,0,0,0.28)" />}
      <g transform={`translate(0,${bobY})`}>
        {!headOnly && (
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* legs */}
            <path d="M-17,-150 L-21,-2 M17,-150 L22,-2" stroke={INK} strokeWidth={10} fill="none" />
            <path d="M-21,-2 L-4,-2 M22,-2 L40,-2" stroke={INK} strokeWidth={12} fill="none" />
            {/* back arm */}
            <path d="M-34,-312 Q-50,-260 -50,-208" stroke={INK} strokeWidth={10} fill="none" />
            <circle cx={-50} cy={-204} r={12} fill={skin} stroke={INK} strokeWidth={5} />
            {/* robe */}
            <path
              d="M-48,-338 Q-62,-244 -76,-140 Q0,-126 76,-140 Q62,-244 48,-338 Q0,-354 -48,-338 Z"
              fill={robe}
              stroke={INK}
              strokeWidth={8}
            />
            <BodyDeco kind={kind} />
          </g>
        )}
        {head}
        {!headOnly && (
          <g strokeLinecap="round">
            {wand !== 'none' && (
              <>
                <Glow x={tip.x} y={tip.y} r={95 * glow} g={wand === 'elder' ? 'gBlue' : 'gWhite'} />
                <WandShape x1={wandStart.x} y1={wandStart.y} x2={tip.x} y2={tip.y} elder={wand === 'elder'} />
                {glow > 0 && <circle cx={tip.x} cy={tip.y} r={7} fill="#fff" opacity={glow} />}
              </>
            )}
            <line x1={SHOULDER.x} y1={SHOULDER.y} x2={hand.x} y2={hand.y} stroke={INK} strokeWidth={10} />
            <circle cx={hand.x} cy={hand.y} r={12} fill={skin} stroke={INK} strokeWidth={5} />
          </g>
        )}
      </g>
    </g>
  );
};
