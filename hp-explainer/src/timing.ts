import timeline from './timeline.json';

export type Word = {text: string; start: number; end: number};
export type Line = {id: number; scene: string; file: string; start: number; duration: number; words: Word[]};
export const TL = timeline as {fps: number; totalFrames: number; lines: Line[]};

export const line = (id: number): Line => {
  const l = TL.lines.find((x) => x.id === id);
  if (!l) throw new Error(`no line ${id}`);
  return l;
};

export const SCENES = ['s1', 's2', 's3', 's4', 's5', 's6', 's7'] as const;
export type SceneId = (typeof SCENES)[number];

const LEAD_IN = 6; // cut to a new scene slightly before its narration starts

export const sceneBounds = SCENES.map((id, i) => {
  const first = TL.lines.find((l) => l.scene === id)!;
  return {id, start: i === 0 ? 0 : first.start - LEAD_IN};
}).map((s, i, arr) => ({...s, end: i + 1 < arr.length ? arr[i + 1].start : TL.totalFrames}));

/** Absolute frame helpers. */
export const absL = (id: number) => line(id).start;
export const absE = (id: number) => line(id).start + line(id).duration;
export const absW = (id: number, i: number) => {
  const l = line(id);
  return l.start + l.words[Math.min(i, l.words.length - 1)].start;
};

/** Cue helpers relative to a scene's first frame. */
export type Cues = {
  L: (id: number) => number;
  E: (id: number) => number;
  W: (id: number, i: number) => number;
};
export const makeCues = (sceneStart: number): Cues => ({
  L: (id) => absL(id) - sceneStart,
  E: (id) => absE(id) - sceneStart,
  W: (id, i) => absW(id, i) - sceneStart,
});
