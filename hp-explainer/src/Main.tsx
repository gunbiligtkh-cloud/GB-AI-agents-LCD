import '@fontsource/nunito/800.css';
import '@fontsource/nunito/900.css';
import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {Crown, FONT, FPS, Sfx} from './lib';
import {SCENE_COMPONENTS} from './scenes';
import {absL, absW, makeCues, sceneBounds, TL} from './timing';

// ----------------------------------------------------------------------------
// Captions: big word-by-word text, names highlighted
// ----------------------------------------------------------------------------

const NAMES = ['волдеморт', 'харри', 'драко', 'дамблдор', 'снейп', 'elder', 'wand', 'малфой'];
const isName = (w: string) => NAMES.some((n) => w.toLowerCase().includes(n));
const letters = (w: string) => w.replace(/[^\p{L}]/gu, '').length;

type Chunk = {words: string[]; start: number; end: number};

const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (const l of TL.lines) {
    const lineEnd = l.start + l.duration;
    let cur: Chunk | null = null;
    const local: Chunk[] = [];
    for (const w of l.words) {
      const start = l.start + w.start;
      const joined = cur ? cur.words.join(' ').length + 1 + w.text.length : 0;
      if (cur && letters(w.text) <= 3 && joined <= 15) {
        cur.words.push(w.text);
      } else {
        cur = {words: [w.text], start, end: start};
        local.push(cur);
      }
    }
    local.forEach((ch, i) => {
      ch.end = i + 1 < local.length ? local[i + 1].start : lineEnd + 8;
    });
    out.push(...local);
  }
  return out;
})();

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const ch = CHUNKS.find((c) => f >= c.start && f < c.end);
  if (!ch) return null;
  const t = f - ch.start;
  const s = interpolate(t, [0, 4], [0.72, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2.2))});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center'}}>
      <div
        style={{
          position: 'absolute',
          top: 1420,
          width: 980,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 108,
          lineHeight: 1.05,
          color: '#fff',
          WebkitTextStroke: '18px #111',
          paintOrder: 'stroke fill',
          textShadow: '0 10px 0 rgba(0,0,0,0.35)',
          transform: `scale(${s})`,
        }}
      >
        {ch.words.map((w, i) => (
          <span key={i} style={{color: isName(w) ? '#ffd84a' : '#fff'}}>
            {i ? ' ' : ''}
            {w}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------
// "Wand master" tracker at the top of the screen
// ----------------------------------------------------------------------------

const OWNERS: {at: number; name: string}[] = [
  {at: absL(5), name: 'Дамблдор'},
  {at: absW(7, 5), name: 'Драко'},
  {at: absW(13, 5), name: 'Харри'},
];
const PULSES = [absW(9, 9), absW(11, 4)];
const TRACKER_FROM = absL(5) - 4;

const Tracker: React.FC = () => {
  const f = useCurrentFrame();
  if (f < TRACKER_FROM) return null;
  const owner = [...OWNERS].reverse().find((o) => f >= o.at) ?? OWNERS[0];
  const changed = spring({frame: f - owner.at, fps: FPS, config: {damping: 9, stiffness: 160}});
  const pulse = PULSES.reduce((acc, p) => acc + (f >= p && f < p + 16 ? Math.sin(((f - p) / 16) * Math.PI) * 0.12 : 0), 0);
  const appear = spring({frame: f - TRACKER_FROM, fps: FPS, config: {damping: 14}});
  const scale = appear * (1 + (1 - changed) * 0.35 + pulse);
  const glow = Math.max(1 - changed, pulse * 6);
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div
        style={{
          position: 'absolute',
          top: 120,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          padding: '14px 40px 14px 24px',
          borderRadius: 70,
          background: 'rgba(12,12,24,0.78)',
          border: '5px solid #ffd84a',
          boxShadow: `0 0 ${20 + glow * 60}px rgba(255,216,74,${0.35 + glow * 0.5})`,
          transform: `scale(${scale})`,
          fontFamily: FONT,
        }}
      >
        <svg width={86} height={70} viewBox="-90 -80 180 130">
          <Crown x={0} y={0} s={1} />
        </svg>
        <span style={{color: '#fff', fontSize: 46, fontWeight: 800}}>ЭЗЭН:</span>
        <span style={{color: '#ffd84a', fontSize: 68, fontWeight: 900}}>{owner.name}</span>
      </div>
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------
// Opening title
// ----------------------------------------------------------------------------

const Title: React.FC = () => {
  const f = useCurrentFrame();
  const end = TRACKER_FROM;
  if (f >= end) return null;
  const inS = spring({frame: f, fps: FPS, config: {damping: 12}});
  const out = interpolate(f, [end - 8, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div
        style={{
          position: 'absolute',
          top: 110,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 900,
          lineHeight: 1,
          opacity: out,
          transform: `scale(${inS})`,
          WebkitTextStroke: '14px #111',
          paintOrder: 'stroke fill',
        }}
      >
        <div style={{fontSize: 124, color: '#cfe8ff', textShadow: '0 0 40px rgba(130,190,255,0.9), 0 10px 0 rgba(0,0,0,0.35)'}}>
          ELDER WAND
        </div>
        <div style={{fontSize: 88, color: '#fff', marginTop: 6, textShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>-ЫН НУУЦ</div>
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const from = TL.lines[TL.lines.length - 1].start + TL.lines[TL.lines.length - 1].duration + 10;
  if (f < from) return null;
  const o = interpolate(f, [from, from + 10], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start'}}>
      <div
        style={{
          position: 'absolute',
          top: 1450,
          opacity: o * 0.85,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 38,
          color: '#fff',
          WebkitTextStroke: '8px #111',
          paintOrder: 'stroke fill',
          textAlign: 'center',
        }}
      >
        Fan-made тайлбар бичлэг
      </div>
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------

const useFonts = () => {
  const [handle] = useState(() => delayRender('Loading Nunito'));
  useEffect(() => {
    Promise.all([
      document.fonts.load('900 100px Nunito', 'АБӨҮabc'),
      document.fonts.load('800 100px Nunito', 'АБӨҮabc'),
    ])
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
};

export const Main: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {sceneBounds.map((b) => {
        const Comp = SCENE_COMPONENTS[b.id];
        return (
          <Sequence key={b.id} from={b.start} durationInFrames={b.end - b.start} name={b.id}>
            <Comp c={makeCues(b.start)} dur={b.end - b.start} />
          </Sequence>
        );
      })}
      {/* white flash on every cut */}
      {sceneBounds.slice(1).map((b) => (
        <AbsoluteFill
          key={`flash-${b.id}`}
          style={{
            background: '#fff',
            opacity: interpolate(f, [b.start, b.start + 7], [0.55, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (f >= b.start ? 1 : 0),
          }}
        />
      ))}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)'}} />
      <Title />
      <Tracker />
      <Captions />
      <Outro />

      {/* audio */}
      <Audio src={staticFile('audio/music.wav')} volume={0.13} />
      {TL.lines.map((l) => (
        <Sequence key={`vo-${l.id}`} from={l.start} durationInFrames={l.duration + 15} layout="none">
          <Audio src={staticFile(l.file)} volume={1} />
        </Sequence>
      ))}
      {sceneBounds.slice(1).map((b) => (
        <Sfx key={`cut-${b.id}`} at={b.start} name="sfx_whoosh" vol={0.18} />
      ))}
      {OWNERS.slice(1).map((o) => (
        <Sfx key={`own-${o.name}`} at={o.at} name="sfx_ding" vol={0.45} />
      ))}
    </AbsoluteFill>
  );
};
