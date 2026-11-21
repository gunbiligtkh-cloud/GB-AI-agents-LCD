import React from 'react';
import {random} from 'remotion';
import {Glow, H, INK, W} from './lib';

const Sky: React.FC<{id: string; stops: [number, string][]}> = ({id, stops}) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        {stops.map(([o, c]) => (
          <stop key={o} offset={o} stopColor={c} />
        ))}
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill={`url(#${id})`} />
  </>
);

const Stars: React.FC<{f: number; n?: number; maxY?: number; seed?: string}> = ({f, n = 70, maxY = 1100, seed = 'st'}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const x = random(`${seed}x${i}`) * W;
      const y = random(`${seed}y${i}`) * maxY;
      const r = 1.5 + random(`${seed}r${i}`) * 3;
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(f / (14 + (i % 7) * 3) + i));
      return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={tw} />;
    })}
  </g>
);

const Moon: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g>
    <Glow x={x} y={y} r={r * 2.6} g="gMoon" o={0.55} />
    <circle cx={x} cy={y} r={r} fill="#fdf3cf" />
    <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.16} fill="#efe0ad" />
    <circle cx={x + r * 0.35} cy={y + r * 0.25} r={r * 0.11} fill="#efe0ad" />
    <circle cx={x + r * 0.1} cy={y - r * 0.45} r={r * 0.08} fill="#efe0ad" />
  </g>
);

const Cloud: React.FC<{x: number; y: number; s: number; c: string; o?: number}> = ({x, y, s, c, o = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill={c} opacity={o}>
    <ellipse cx={0} cy={0} rx={130} ry={42} />
    <ellipse cx={-60} cy={-20} rx={60} ry={45} />
    <ellipse cx={30} cy={-38} rx={75} ry={55} />
    <ellipse cx={95} cy={-10} rx={50} ry={35} />
  </g>
);

/** Generic fairy-tale castle silhouette sitting on a horizon line. */
const Castle: React.FC<{y: number; c: string}> = ({y, c}) => {
  const towers: [number, number, number][] = [
    [120, 60, 300],
    [230, 80, 420],
    [360, 54, 260],
    [470, 96, 520],
    [600, 60, 340],
    [700, 84, 450],
    [830, 56, 300],
    [930, 70, 380],
  ];
  return (
    <g fill={c}>
      <rect x={60} y={y - 180} width={960} height={180} />
      {towers.map(([x, w, h], i) => (
        <g key={i}>
          <rect x={x - w / 2} y={y - h} width={w} height={h} />
          <path d={`M${x - w / 2 - 10},${y - h} L${x},${y - h - w * 1.4} L${x + w / 2 + 10},${y - h} Z`} />
          <rect x={x - 7} y={y - h + 40} width={14} height={24} fill="#ffd77a" opacity={0.85} />
          {h > 350 && <rect x={x - 7} y={y - h + 110} width={14} height={24} fill="#ffd77a" opacity={0.7} />}
        </g>
      ))}
    </g>
  );
};

// ----------------------------------------------------------------------------

export const NightCastleBg: React.FC<{f: number}> = ({f}) => (
  <g>
    <Sky id="skyN" stops={[[0, '#060922'], [0.55, '#1f2660'], [1, '#3a3f80']]} />
    <Stars f={f} />
    <Moon x={830} y={360} r={105} />
    <Cloud x={200 + f * 0.25} y={520} s={1.1} c="#2b3170" o={0.85} />
    <Cloud x={760 - f * 0.18} y={760} s={0.8} c="#2b3170" o={0.7} />
    <Castle y={1260} c="#11152f" />
    <defs>
      <linearGradient id="groundN" x1="0" y1="0" x2="0" y2="1">
        <stop offset={0} stopColor="#2a2f55" />
        <stop offset={1} stopColor="#12152a" />
      </linearGradient>
    </defs>
    <rect x={0} y={1250} width={W} height={H - 1250} fill="url(#groundN)" />
    <path d="M470,1250 L610,1250 L1010,1920 L70,1920 Z" fill="#363c68" />
    <ellipse cx={540} cy={1262} rx={620} ry={26} fill="#5a62a8" opacity={0.25} />
  </g>
);

export const ParchmentBg: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="parch" cx="50%" cy="45%" r="75%">
        <stop offset="0%" stopColor="#fbf0cf" />
        <stop offset="70%" stopColor="#efd9a4" />
        <stop offset="100%" stopColor="#c9a466" />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#parch)" />
    {Array.from({length: 26}, (_, i) => (
      <circle
        key={i}
        cx={random(`px${i}`) * W}
        cy={random(`py${i}`) * H}
        r={20 + random(`pr${i}`) * 90}
        fill="#b88a4a"
        opacity={0.05}
      />
    ))}
  </g>
);

export const TowerBg: React.FC<{f: number; tint?: string}> = ({f, tint}) => (
  <g>
    <Sky id="skyT" stops={[[0, '#0b0f30'], [0.6, '#262c6a'], [1, '#3d4384']]} />
    <Stars f={f} seed="tw" maxY={1000} />
    <Moon x={790} y={560} r={190} />
    <Cloud x={160 + f * 0.3} y={420} s={1.2} c="#1b2052" o={0.9} />
    <Cloud x={900 - f * 0.22} y={830} s={1.0} c="#1b2052" o={0.85} />
    {/* parapet */}
    <g>
      {Array.from({length: 9}, (_, i) => (
        <rect key={i} x={i * 128 - 10} y={1110} width={76} height={80} fill="#5d6283" stroke={INK} strokeWidth={6} />
      ))}
      <rect x={-10} y={1180} width={W + 20} height={230} fill="#5d6283" stroke={INK} strokeWidth={6} />
      {[1250, 1320].map((y) => (
        <line key={y} x1={0} y1={y} x2={W} y2={y} stroke="#474b69" strokeWidth={5} />
      ))}
      {Array.from({length: 9}, (_, i) => (
        <g key={i} stroke="#474b69" strokeWidth={5}>
          <line x1={i * 128 + 40} y1={1180} x2={i * 128 + 40} y2={1250} />
          <line x1={i * 128 + 100} y1={1250} x2={i * 128 + 100} y2={1320} />
          <line x1={i * 128 + 20} y1={1320} x2={i * 128 + 20} y2={1410} />
        </g>
      ))}
    </g>
    <defs>
      <linearGradient id="floorT" x1="0" y1="0" x2="0" y2="1">
        <stop offset={0} stopColor="#4a4f6d" />
        <stop offset={1} stopColor="#262940" />
      </linearGradient>
    </defs>
    <rect x={0} y={1405} width={W} height={H - 1405} fill="url(#floorT)" />
    {Array.from({length: 9}, (_, i) => (
      <line key={i} x1={540 + (i - 4) * 120} y1={1405} x2={540 + (i - 4) * 330} y2={H} stroke="#3a3e58" strokeWidth={4} />
    ))}
    {[1490, 1610, 1780].map((y) => (
      <line key={y} x1={0} y1={y} x2={W} y2={y} stroke="#3a3e58" strokeWidth={4} />
    ))}
    {tint && <rect x={0} y={0} width={W} height={H} fill={tint} />}
  </g>
);

export const TombBg: React.FC<{f: number; tombGlow?: number}> = ({f, tombGlow = 0}) => (
  <g>
    <Sky id="skyG" stops={[[0, '#070b1f'], [0.6, '#1c2748'], [1, '#2c3a5e']]} />
    <Stars f={f} seed="tg" maxY={900} n={55} />
    <Moon x={220} y={420} r={80} />
    {/* far hills and trees */}
    <path d="M0,1130 Q200,1040 420,1110 T820,1090 T1080,1100 L1080,1200 L0,1200 Z" fill="#101a24" />
    {Array.from({length: 12}, (_, i) => {
      const x = i * 95 + 20;
      const h = 110 + random(`tr${i}`) * 90;
      return <path key={i} d={`M${x - 34},1170 L${x},${1170 - h} L${x + 34},1170 Z`} fill="#0b141b" />;
    })}
    {/* lake */}
    <rect x={0} y={1170} width={W} height={90} fill="#1d3552" />
    <rect x={150} y={1200} width={160} height={6} fill="#cfe0ff" opacity={0.35} />
    {/* ground */}
    <defs>
      <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
        <stop offset={0} stopColor="#22342b" />
        <stop offset={1} stopColor="#0e1712" />
      </linearGradient>
    </defs>
    <rect x={0} y={1255} width={W} height={H - 1255} fill="url(#grass)" />
    {/* tomb */}
    <Glow x={790} y={1430} r={330 * tombGlow} g="gBlue" o={tombGlow} />
    <g stroke={INK} strokeWidth={7} strokeLinejoin="round">
      <rect x={600} y={1610} width={380} height={34} fill="#b9bec4" />
      <rect x={622} y={1400} width={336} height={212} fill="#eceff2" />
      <rect x={596} y={1368} width={388} height={40} rx={6} fill="#f7f8fa" />
      <rect x={660} y={1440} width={260} height={130} rx={8} fill="none" stroke="#c4c9cf" strokeWidth={5} />
    </g>
    {/* drifting fog */}
    {Array.from({length: 5}, (_, i) => (
      <ellipse
        key={i}
        cx={((i * 260 + f * (0.6 + i * 0.15)) % 1500) - 200}
        cy={1600 + i * 55}
        rx={260}
        ry={36}
        fill="#cfd8ff"
        opacity={0.07}
      />
    ))}
  </g>
);

export const ManorBg: React.FC<{f: number}> = ({f}) => (
  <g>
    <Sky id="wallM" stops={[[0, '#1a2520'], [1, '#2a3a32']]} />
    {Array.from({length: 7}, (_, r) =>
      Array.from({length: 7}, (_, c) => (
        <path
          key={`${r}-${c}`}
          d={`M${c * 170 + (r % 2) * 85},${r * 170 + 60} l30,40 l-30,40 l-30,-40 z`}
          fill="#2f4238"
          opacity={0.7}
        />
      )),
    )}
    {/* portraits */}
    {[
      [170, 520],
      [910, 520],
    ].map(([x, y], i) => (
      <g key={i}>
        <rect x={x - 105} y={y - 135} width={210} height={270} fill="#1d1d1d" stroke="#b8913a" strokeWidth={16} />
        <circle cx={x} cy={y - 30} r={42} fill="#2d2d2d" />
        <path d={`M${x - 70},${y + 120} Q${x},${y + 10} ${x + 70},${y + 120} Z`} fill="#2d2d2d" />
      </g>
    ))}
    {/* chandelier */}
    <line x1={540} y1={0} x2={540} y2={150} stroke="#8a7036" strokeWidth={6} />
    <path d="M400,190 Q540,260 680,190" fill="none" stroke="#b8913a" strokeWidth={10} />
    <ellipse cx={540} cy={170} rx={40} ry={26} fill="#b8913a" stroke={INK} strokeWidth={5} />
    {[400, 470, 540, 610, 680].map((x, i) => {
      const y = i === 2 ? 215 : i % 2 ? 205 : 180;
      const flick = 0.8 + 0.2 * Math.sin(f / 3 + i * 1.7);
      return (
        <g key={x}>
          <Glow x={x} y={y - 50} r={90 * flick} g="gGold" o={0.55} />
          <rect x={x - 9} y={y - 40} width={18} height={40} fill="#f4ecd8" stroke={INK} strokeWidth={4} />
          <path d={`M${x},${y - 72 * flick} Q${x + 12},${y - 52} ${x},${y - 42} Q${x - 12},${y - 52} ${x},${y - 72 * flick}Z`} fill="#ffcc4d" />
        </g>
      );
    })}
    {/* wainscot and floor */}
    <rect x={0} y={1120} width={W} height={240} fill="#3d2a1f" stroke={INK} strokeWidth={6} />
    {Array.from({length: 6}, (_, i) => (
      <rect key={i} x={i * 180 + 25} y={1150} width={130} height={180} fill="none" stroke="#2a1c14" strokeWidth={5} />
    ))}
    <rect x={0} y={1360} width={W} height={H - 1360} fill="#4b3324" />
    {Array.from({length: 10}, (_, i) => (
      <line key={i} x1={540 + (i - 4.5) * 110} y1={1360} x2={540 + (i - 4.5) * 300} y2={H} stroke="#3a271b" strokeWidth={4} />
    ))}
    <ellipse cx={540} cy={1700} rx={500} ry={120} fill="#6d1f24" opacity={0.85} />
    <ellipse cx={540} cy={1700} rx={450} ry={95} fill="none" stroke="#c7a24a" strokeWidth={6} opacity={0.7} />
  </g>
);

export const GreatHallBg: React.FC<{f: number}> = ({f}) => (
  <g>
    <Sky id="wallH" stops={[[0, '#3b2c36'], [1, '#5a4646']]} />
    {[180, 540, 900].map((x) => (
      <g key={x}>
        <defs>
          <linearGradient id={`win${x}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset={0} stopColor="#ffe3a8" />
            <stop offset={0.6} stopColor="#ffab6b" />
            <stop offset={1} stopColor="#ff7a5c" />
          </linearGradient>
        </defs>
        <path
          d={`M${x - 95},1000 L${x - 95},360 Q${x - 95},230 ${x},210 Q${x + 95},230 ${x + 95},360 L${x + 95},1000 Z`}
          fill={`url(#win${x})`}
          stroke={INK}
          strokeWidth={8}
        />
        <line x1={x} y1={215} x2={x} y2={1000} stroke="#3b2c36" strokeWidth={8} />
        {[450, 640, 830].map((y) => (
          <line key={y} x1={x - 95} y1={y} x2={x + 95} y2={y} stroke="#3b2c36" strokeWidth={8} />
        ))}
        <path d={`M${x - 95},1000 L${x + 95},1000 L${x + 260},1920 L${x - 140},1920 Z`} fill="#ffd59a" opacity={0.1} />
      </g>
    ))}
    <defs>
      <linearGradient id="floorH" x1="0" y1="0" x2="0" y2="1">
        <stop offset={0} stopColor="#7b6561" />
        <stop offset={1} stopColor="#3f3132" />
      </linearGradient>
    </defs>
    <rect x={0} y={1290} width={W} height={H - 1290} fill="url(#floorH)" />
    {[1380, 1520, 1720].map((y) => (
      <line key={y} x1={0} y1={y} x2={W} y2={y} stroke="#5a4848" strokeWidth={4} />
    ))}
    {/* rubble */}
    {[
      [90, 1820, 1],
      [980, 1790, 1.2],
      [620, 1880, 0.8],
      [420, 1400, 0.6],
    ].map(([x, y, s], i) => (
      <path
        key={i}
        d={`M${x - 40 * s},${y} L${x - 20 * s},${y - 34 * s} L${x + 26 * s},${y - 28 * s} L${x + 44 * s},${y} Z`}
        fill="#8d8080"
        stroke={INK}
        strokeWidth={5}
      />
    ))}
    {/* floating dust */}
    {Array.from({length: 24}, (_, i) => (
      <circle
        key={i}
        cx={(random(`dx${i}`) * W + f * (0.3 + random(`dv${i}`))) % W}
        cy={300 + random(`dy${i}`) * 1300 - ((f * 0.4) % 200)}
        r={2 + random(`dr${i}`) * 3}
        fill="#ffe7b8"
        opacity={0.5}
      />
    ))}
  </g>
);
