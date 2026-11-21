"""Generate voiceover, sound effects, music and the timeline for the video.

Usage:
  python tools/make_audio.py <project_dir>

Reads <project_dir>/script.json and writes:
  public/audio/line_XX.wav   one voice clip per narration line
  public/audio/sfx_*.wav     procedural sound effects
  public/audio/music.wav     procedural background music
  src/timeline.json          frame timings for lines and caption words

If you record your own voice, drop files named line_01.wav ... line_15.wav
into public/audio/ and run with --keep-voice: timings are then measured from
your recordings instead of being synthesised.
"""

import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 44100
FPS = 30
LINE_GAP = 0.22      # silence between lines (s)
SCENE_GAP = 0.45     # extra silence when the scene changes (s)
INTRO_PAD = 0.35
OUTRO_PAD = 1.6

PAUSE = {",": 0.14, ".": 0.30, "!": 0.30, "?": 0.30, "…": 0.55}


# ----------------------------------------------------------------------------
# text helpers
# ----------------------------------------------------------------------------

def split_chunks(text):
    """Split a sentence into speakable chunks at punctuation.

    Returns [(chunk_text, pause_after_seconds), ...]."""
    text = text.replace("...", "…")
    parts = re.findall(r"[^,.!?…]+[,.!?…]*", text)
    out = []
    for p in parts:
        p = p.strip()
        if not p:
            continue
        m = re.search(r"([,.!?…]+)$", p)
        punct = m.group(1) if m else ""
        body = p[: len(p) - len(punct)].strip()
        pause = max([PAUSE.get(c, 0.0) for c in punct] or [0.0])
        if body:
            out.append((body, pause))
        elif out:
            body0, pause0 = out[-1]
            out[-1] = (body0, max(pause0, pause))
    return out


def tts_normalise(text):
    t = text.lower()
    t = t.replace("ө", "ѳ")            # model vocabulary uses the old fita glyph
    t = re.sub(r"[^a-zа-яёүѳ\- ]", " ", t)
    return re.sub(r"\s+", " ", t).strip()


# ----------------------------------------------------------------------------
# voice
# ----------------------------------------------------------------------------

class Voice:
    def __init__(self, model_id):
        import torch
        from transformers import AutoTokenizer, VitsModel

        self.torch = torch
        self.model = VitsModel.from_pretrained(model_id)
        self.tok = AutoTokenizer.from_pretrained(model_id)
        self.model.speaking_rate = 1.08
        self.model.noise_scale = 0.6
        self.sr = self.model.config.sampling_rate

    def say(self, text, seed):
        self.torch.manual_seed(seed)
        inputs = self.tok(tts_normalise(text), return_tensors="pt")
        with self.torch.no_grad():
            wav = self.model(**inputs).waveform[0].numpy().astype(np.float32)
        return resample(wav, self.sr, SR)


def resample(x, sr_in, sr_out):
    if sr_in == sr_out:
        return x
    from scipy.signal import resample_poly
    from math import gcd

    g = gcd(sr_in, sr_out)
    return resample_poly(x, sr_out // g, sr_in // g).astype(np.float32)


def trim(x, thresh=0.012):
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(0.02 * SR))
    b = min(len(x), idx[-1] + int(0.04 * SR))
    return x[a:b]


def loudness_match(x, target_rms=0.085):
    rms = np.sqrt(np.mean(x ** 2)) + 1e-9
    y = x * (target_rms / rms)
    peak = np.max(np.abs(y))
    if peak > 0.97:
        y *= 0.97 / peak
    return y


# ----------------------------------------------------------------------------
# procedural sound design
# ----------------------------------------------------------------------------

rng = np.random.default_rng(7)


def env_ad(n, attack, decay_tau):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-np.maximum(t - attack, 0) / decay_tau)


def bandpass(x, lo, hi):
    from scipy.signal import butter, sosfilt

    sos = butter(2, [lo, hi], btype="band", fs=SR, output="sos")
    return sosfilt(sos, x)


def lowpass(x, f):
    from scipy.signal import butter, sosfilt

    sos = butter(2, f, btype="low", fs=SR, output="sos")
    return sosfilt(sos, x)


def norm(x, peak=0.9):
    return (x / (np.max(np.abs(x)) + 1e-9) * peak).astype(np.float32)


def sfx_whoosh(dur=0.7):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    blocks = 24
    edges = np.linspace(0, n, blocks + 1).astype(int)
    for i in range(blocks):
        f = 350 * (9 ** (i / blocks))
        seg = bandpass(noise, f * 0.7, min(f * 1.6, SR / 2 - 100))
        w = np.zeros(n)
        a, b = edges[max(i - 1, 0)], edges[min(i + 2, blocks)]
        w[a:b] = np.hanning(b - a)
        out += seg * w
    t = np.linspace(0, 1, n)
    out *= np.sin(np.pi * t) ** 1.5
    return norm(out, 0.8)


def sfx_zap(dur=0.55):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 2200 * np.exp(-t * 7) + 180
    phase = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sign(np.sin(phase)) * 0.35 + np.sin(phase * 2.01) * 0.4
    crackle = bandpass(rng.standard_normal(n), 2500, 9000) * (rng.random(n) > 0.6)
    out = (tone + crackle * 0.6) * env_ad(n, 0.004, 0.16)
    return norm(lowpass(out, 9000), 0.75)


def sfx_ding(dur=1.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for f, a, tau in [(1046.5, 1.0, 0.9), (2093, 0.5, 0.5), (1568, 0.35, 0.7), (3136, 0.2, 0.25)]:
        out += a * np.sin(2 * np.pi * f * t) * np.exp(-t / tau)
    out *= np.clip(t / 0.003, 0, 1)
    return norm(out, 0.7)


def sfx_boom(dur=1.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 75 * np.exp(-t * 2.2) + 32
    phase = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t / 0.45)
    hit = lowpass(rng.standard_normal(n), 900) * np.exp(-t / 0.06)
    shimmer = bandpass(rng.standard_normal(n), 3000, 12000) * np.exp(-t / 0.5) * 0.15
    return norm(body + hit * 0.6 + shimmer, 0.9)


def sfx_sparkle(dur=1.2):
    n = int(dur * SR)
    out = np.zeros(n)
    t_all = np.arange(n) / SR
    for i in range(16):
        start = int(rng.uniform(0, dur * 0.7) * SR)
        f = rng.uniform(2200, 5200)
        m = n - start
        t = t_all[:m]
        out[start:] += np.sin(2 * np.pi * f * t) * np.exp(-t / 0.12) * rng.uniform(0.3, 1)
    return norm(out, 0.5)


def sfx_stamp(dur=0.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (110 * np.exp(-t * 8) + 50) * t) * np.exp(-t / 0.09)
    click = lowpass(rng.standard_normal(n), 3000) * np.exp(-t / 0.015)
    return norm(thud + click * 0.7, 0.9)


def music(total_sec, bpm=96):
    """Mysterious music-box arpeggio over a soft pad (A harmonic minor)."""
    n = int(total_sec * SR)
    out = np.zeros(n + SR * 3)
    beat = 60 / bpm
    step = beat / 2
    midi = lambda m: 440 * 2 ** ((m - 69) / 12)
    chords = [
        [57, 60, 64, 72, 64, 60, 64, 69],   # Am
        [53, 57, 60, 69, 60, 57, 60, 65],   # F
        [55, 59, 62, 71, 62, 59, 62, 67],   # G
        [52, 56, 59, 68, 59, 56, 59, 64],   # E (G#)
    ]
    roots = [45, 41, 43, 40]
    t_note = np.arange(int(1.6 * SR)) / SR
    pos = 0.0
    i = 0
    while pos < total_sec + 1:
        chord = chords[(i // 8) % 4]
        m = chord[i % 8] + 12
        f = midi(m)
        tone = (np.sin(2 * np.pi * f * t_note)
                + 0.35 * np.sin(2 * np.pi * f * 2 * t_note) * np.exp(-t_note / 0.25)
                + 0.12 * np.sin(2 * np.pi * f * 4.2 * t_note) * np.exp(-t_note / 0.08))
        tone *= np.exp(-t_note / 0.55) * np.clip(t_note / 0.002, 0, 1)
        a = int(pos * SR)
        out[a:a + len(tone)] += tone * (0.55 if i % 2 else 0.75)
        pos += step
        i += 1
    # pad
    bar = beat * 4
    t_bar = np.arange(int(bar * SR * 1.05)) / SR
    pos, j = 0.0, 0
    while pos < total_sec + 1:
        r = roots[j % 4]
        f = midi(r)
        pad = sum(np.sin(2 * np.pi * f * k * t_bar + k) / k for k in (1, 2, 3))
        pad += 0.5 * np.sin(2 * np.pi * midi(r + 7) * t_bar)
        shape = np.minimum(np.clip(t_bar / 0.6, 0, 1), np.clip((t_bar[-1] - t_bar) / 0.6, 0, 1))
        a = int(pos * SR)
        out[a:a + len(t_bar)] += pad * shape * 0.35
        pos += bar
        j += 1
    out = out[:n]
    # cheap reverb
    wet = np.zeros_like(out)
    for d, g in [(0.113, 0.35), (0.197, 0.28), (0.271, 0.22), (0.389, 0.16)]:
        k = int(d * SR)
        wet[k:] += out[:-k] * g
    out = lowpass(out + wet, 6000)
    fade = int(1.5 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)
    out[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))
    return norm(out, 0.8)


# ----------------------------------------------------------------------------
# main
# ----------------------------------------------------------------------------

def caption_words(show, chunk_spans):
    """Spread the words of each caption chunk over the matching audio span."""
    chunks = split_chunks(show)
    if len(chunks) != len(chunk_spans):
        # fall back to one span for everything
        chunks = [(show, 0)]
        chunk_spans = [(chunk_spans[0][0], chunk_spans[-1][1])]
    words = []
    raw_words = show.replace("...", "…").split()
    wi = 0
    for (body, _), (a, b) in zip(chunks, chunk_spans):
        n_words = len(body.split())
        group = raw_words[wi: wi + n_words]
        wi += n_words
        weights = np.array([len(re.sub(r"[^\wёүө]", "", w)) + 1.5 for w in group], dtype=float)
        cum = np.concatenate([[0], np.cumsum(weights)]) / weights.sum()
        for k, w in enumerate(group):
            words.append({"text": w, "start": a + (b - a) * cum[k], "end": a + (b - a) * cum[k + 1]})
    return words


def main():
    proj = Path(sys.argv[1]).resolve()
    keep_voice = "--keep-voice" in sys.argv
    script = json.loads((proj / "script.json").read_text())
    audio_dir = proj / "public" / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    voice = None if keep_voice else Voice(script["voice_model"])

    t = INTRO_PAD
    prev_scene = None
    lines_out = []
    for line in script["lines"]:
        lid = line["id"]
        say = line.get("say", line["show"])
        fname = f"line_{lid:02d}.wav"
        chunk_spans = []
        if keep_voice:
            wav, sr = sf.read(audio_dir / fname, dtype="float32")
            if wav.ndim > 1:
                wav = wav.mean(axis=1)
            wav = resample(trim(wav), sr, SR)
            chunk_spans = [(0.0, len(wav) / SR)]
        else:
            pieces = []
            cursor = 0.0
            for ci, (body, pause) in enumerate(split_chunks(say)):
                clip = trim(voice.say(body, seed=lid * 100 + ci))
                pieces.append(clip)
                d = len(clip) / SR
                chunk_spans.append((cursor, cursor + d))
                cursor += d
                if pause:
                    pieces.append(np.zeros(int(pause * SR), dtype=np.float32))
                    cursor += pause
            # drop trailing pause
            if len(pieces) > 1 and not np.any(pieces[-1]):
                pieces = pieces[:-1]
            wav = loudness_match(np.concatenate(pieces))
            sf.write(audio_dir / fname, wav, SR, subtype="PCM_16")

        if prev_scene is not None and line["scene"] != prev_scene:
            t += SCENE_GAP
        dur = len(wav) / SR
        words = caption_words(line["show"], chunk_spans)
        lines_out.append({
            "id": lid,
            "scene": line["scene"],
            "file": f"audio/{fname}",
            "start": round(t * FPS),
            "duration": round(dur * FPS),
            "words": [{"text": w["text"], "start": round(w["start"] * FPS), "end": round(w["end"] * FPS)} for w in words],
        })
        print(f"line {lid:2d}  {t:6.2f}s  +{dur:5.2f}s  {line['show']}")
        t += dur + LINE_GAP
        prev_scene = line["scene"]

    total = t - LINE_GAP + OUTRO_PAD
    total_frames = round(total * FPS)

    sf.write(audio_dir / "sfx_whoosh.wav", sfx_whoosh(), SR, subtype="PCM_16")
    sf.write(audio_dir / "sfx_zap.wav", sfx_zap(), SR, subtype="PCM_16")
    sf.write(audio_dir / "sfx_ding.wav", sfx_ding(), SR, subtype="PCM_16")
    sf.write(audio_dir / "sfx_boom.wav", sfx_boom(), SR, subtype="PCM_16")
    sf.write(audio_dir / "sfx_sparkle.wav", sfx_sparkle(), SR, subtype="PCM_16")
    sf.write(audio_dir / "sfx_stamp.wav", sfx_stamp(), SR, subtype="PCM_16")
    sf.write(audio_dir / "music.wav", music(total), SR, subtype="PCM_16")

    timeline = {"fps": FPS, "totalFrames": total_frames, "lines": lines_out}
    (proj / "src" / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=1))
    print(f"total {total:.2f}s = {total_frames} frames")


if __name__ == "__main__":
    main()
