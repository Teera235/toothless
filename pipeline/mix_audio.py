"""voice.wav + story cues -> mix.wav (voice + procedural music bed + SFX), loudnorm -14 LUFS.

Everything here is synthesized from numpy, so there is no third-party audio and nothing to
license (CREDITS.md: "music and SFX: generated in pipeline/mix_audio.py").

Story JSON (all optional):
  "music": [{"from": "hook", "mood": "bright"}, {"from": "sawC", "mood": "soft"}, ...]
  "sfx":   [{"at": "bloom", "offset": 0.2, "sound": "sparkle", "gain": 1.0}, ...]
           "at" is a line id (start of that line) or a frame number; "offset" is in seconds.

usage: python pipeline/mix_audio.py stories/story-001.json --build public/build/story-001
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
from pathlib import Path

import numpy as np

from build_audio import FPS, SAMPLE_RATE, ffmpeg, read_pcm, write_wav

SR = SAMPLE_RATE
RNG_SEED = 7


def t_axis(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def midi(n: float) -> float:
    return 440.0 * 2 ** ((n - 69) / 12)


# ---------------------------------------------------------------- instruments

def bell(freq: float, dur: float = 1.2, bright: float = 1.0) -> np.ndarray:
    """Glockenspiel-ish: inharmonic partials with fast-decaying highs."""
    t = t_axis(dur)
    out = np.zeros_like(t)
    for ratio, amp, dec in ((1.0, 1.0, 2.2), (2.76, 0.45 * bright, 5.0), (5.4, 0.25 * bright, 9.0)):
        out += amp * np.sin(2 * np.pi * freq * ratio * t) * np.exp(-dec * t)
    return out * np.minimum(1, t / 0.003) / 1.7


def marimba(freq: float, dur: float = 0.6) -> np.ndarray:
    t = t_axis(dur)
    out = np.sin(2 * np.pi * freq * t) * np.exp(-6 * t) + 0.3 * np.sin(2 * np.pi * freq * 4 * t) * np.exp(-25 * t)
    return out * np.minimum(1, t / 0.002)


def pad(freqs: list[float], dur: float) -> np.ndarray:
    """Soft detuned pad with slow attack/release."""
    t = t_axis(dur)
    out = np.zeros_like(t)
    for f in freqs:
        for det in (-0.6, 0.6):
            out += np.sin(2 * np.pi * (f + det) * t) + 0.25 * np.sin(2 * np.pi * 2 * (f + det) * t)
    env = np.minimum(1, t / 0.35) * np.minimum(1, (dur - t) / 0.35)
    return out * env / (len(freqs) * 2.5)


def bass(freq: float, dur: float) -> np.ndarray:
    t = t_axis(dur)
    return (np.sin(2 * np.pi * freq * t) + 0.2 * np.sin(4 * np.pi * freq * t)) * np.exp(-2.5 * t) * np.minimum(1, t / 0.01)


def shaker(dur: float, rng: np.random.Generator) -> np.ndarray:
    t = t_axis(dur)
    n = rng.standard_normal(len(t))
    n = n - np.concatenate([[0], n[:-1]])  # crude high-pass
    return n * np.exp(-40 * t) * 0.25


def place(dst: np.ndarray, src: np.ndarray, at: float, gain: float = 1.0) -> None:
    i = int(at * SR)
    if i >= len(dst) or i + len(src) <= 0:
        return
    s0 = max(0, -i)
    j = min(len(dst), i + len(src))
    dst[max(i, 0):j] += gain * src[s0:s0 + j - max(i, 0)]


# ---------------------------------------------------------------- music

CHORDS = {  # root-position triads as MIDI notes, C major
    "C": [60, 64, 67], "G": [55, 59, 62], "Am": [57, 60, 64], "F": [53, 57, 60],
    "Dm": [62, 65, 69], "Em": [64, 67, 71],
}
MOODS = {
    # bpm, progression, layers
    "bright": (100, ["C", "G", "Am", "F"], {"marimba": 1.0, "bass": 0.8, "shaker": 1.0, "pad": 0.35}),
    "curious": (100, ["Am", "F", "C", "G"], {"marimba": 0.8, "bass": 0.7, "shaker": 0.6, "pad": 0.4}),
    "soft": (100, ["Am", "F", "C", "Em"], {"marimba": 0.0, "bass": 0.5, "shaker": 0.0, "pad": 0.9, "bell_sparse": 0.6}),
    "magic": (100, ["F", "G", "Em", "Am"], {"marimba": 0.0, "bass": 0.6, "shaker": 0.0, "pad": 0.9, "bell_arp": 1.0}),
    "warm": (100, ["F", "C", "G", "C"], {"marimba": 0.7, "bass": 0.8, "shaker": 0.5, "pad": 0.6, "bell_sparse": 0.4}),
    # night: low drone + sparse minor music-box notes, no rhythm
    "spooky": (100, ["Am", "Dm", "Am", "Em"], {"pad": 0.7, "bell_sparse": 0.5, "drone": 1.0}),
    # suspense: heartbeat-like low pulse under the drone
    "tense": (100, ["Am", "Am", "Dm", "Em"], {"pad": 0.5, "drone": 1.0, "pulse": 1.0}),
    # workshop: busy, playful pizzicato
    "busy": (112, ["C", "Am", "F", "G"], {"marimba": 1.0, "bass": 0.7, "shaker": 0.8}),
}


def music_track(mood: str, dur: float, rng: np.random.Generator) -> np.ndarray:
    bpm, prog, layers = MOODS[mood]
    beat = 60 / bpm
    bar = 4 * beat
    out = np.zeros(int((dur + 2) * SR))
    n_bars = int(np.ceil(dur / bar)) + 1
    arp = [0, 1, 2, 1, 0, 2, 1, 2]
    for b in range(n_bars):
        ch = CHORDS[prog[b % len(prog)]]
        t0 = b * bar
        if layers.get("pad"):
            place(out, pad([midi(n) for n in ch], bar + 0.4), t0, 0.22 * layers["pad"])
        if layers.get("bass"):
            place(out, bass(midi(ch[0] - 24), beat * 2), t0, 0.5 * layers["bass"])
            place(out, bass(midi(ch[0] - 24), beat * 2), t0 + 2 * beat, 0.35 * layers["bass"])
        if layers.get("marimba"):
            for k in range(8):  # eighth-note arpeggio, an octave up
                note = ch[arp[k]] + 12
                place(out, marimba(midi(note)), t0 + k * beat / 2, (0.32 if k % 2 == 0 else 0.22) * layers["marimba"])
        if layers.get("shaker"):
            for k in range(8):
                place(out, shaker(0.12, rng), t0 + k * beat / 2 + 0.01, (0.5 if k % 2 else 0.25) * layers["shaker"])
        if layers.get("bell_arp"):
            for k in range(8):
                note = ch[arp[(k + b) % 8]] + 24
                place(out, bell(midi(note), 1.4), t0 + k * beat / 2, 0.16 * layers["bell_arp"])
        if layers.get("drone"):
            place(out, pad([midi(ch[0] - 24), midi(ch[0] - 12)], bar + 0.4), t0, 0.3 * layers["drone"])
        if layers.get("pulse"):
            for k in (0, 1, 2, 3):
                place(out, bass(midi(ch[0] - 24), 0.35), t0 + k * beat, (0.6 if k % 2 == 0 else 0.4) * layers["pulse"])
        if layers.get("bell_sparse"):
            for k in (0, 3, 6):
                place(out, bell(midi(ch[(k + b) % 3] + 24), 1.6), t0 + k * beat / 2, 0.14 * layers["bell_sparse"])
    return out[: int(dur * SR)]


def build_music(sections: list[tuple[float, str]], dur: float, rng: np.random.Generator) -> np.ndarray:
    """Each section renders its own bed; 0.8 s crossfades between them."""
    out = np.zeros(int(dur * SR))
    xf = 0.8
    for i, (start, mood) in enumerate(sections):
        end = sections[i + 1][0] if i + 1 < len(sections) else dur
        a, b = max(0.0, start - xf / 2), min(dur, end + xf / 2)
        seg = music_track(mood, b - a, rng)
        n = len(seg)
        env = np.ones(n)
        k = int(xf * SR)
        if i > 0:
            env[:k] = np.linspace(0, 1, min(k, n))[: min(k, n)]
        if i + 1 < len(sections):
            env[-k:] = np.minimum(env[-k:], np.linspace(1, 0, k)[-min(k, n):])
        place(out, seg * env, a)
    return out


# ---------------------------------------------------------------- sound effects

def sfx(name: str, rng: np.random.Generator) -> np.ndarray:
    if name == "pop":
        t = t_axis(0.12)
        f = 500 + 1400 * t / 0.12
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-30 * t) * 0.8
    if name == "sparkle":  # a shower of high bells, pentatonic
        out = np.zeros(int(1.6 * SR))
        notes = [84, 86, 88, 91, 93, 96, 98, 100]
        for k in range(9):
            place(out, bell(midi(notes[rng.integers(len(notes))]), 0.9), k * 0.055 + rng.uniform(0, 0.02), 0.5)
        return out
    if name == "magic_up":  # rising arpeggio + shimmer
        out = np.zeros(int(2.2 * SR))
        for k, n in enumerate([72, 76, 79, 84, 88, 91, 96]):
            place(out, bell(midi(n), 1.3), k * 0.08, 0.55)
        place(out, sfx("sparkle", rng), 0.5, 0.7)
        return out
    if name == "whoosh":
        t = t_axis(0.55)
        n = rng.standard_normal(len(t))
        # sweep a one-pole low-pass cutoff up then down
        cut = 0.02 + 0.25 * np.sin(np.pi * t / 0.55)
        y = np.zeros_like(n)
        acc = 0.0
        for i in range(len(n)):
            acc += cut[i] * (n[i] - acc)
            y[i] = acc
        return y * np.sin(np.pi * t / 0.55) ** 2 * 1.4
    if name == "thud":
        t = t_axis(0.35)
        f = 90 * np.exp(-6 * t) + 45
        body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-9 * t)
        click = rng.standard_normal(len(t)) * np.exp(-80 * t) * 0.4
        return (body + click) * 0.9
    if name == "boing":
        t = t_axis(0.45)
        f = 300 * np.exp(-2 * t) + 120 + 25 * np.sin(2 * np.pi * 14 * t)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-5 * t) * 0.6
    if name == "sad":
        out = np.zeros(int(1.4 * SR))
        place(out, marimba(midi(64), 0.9), 0.0, 0.5)
        place(out, marimba(midi(60), 1.0), 0.35, 0.5)
        return out
    if name == "giggle":  # quick bouncy triplet
        out = np.zeros(int(0.6 * SR))
        for k, n in enumerate([79, 83, 86]):
            place(out, marimba(midi(n), 0.3), k * 0.09, 0.45)
        return out
    if name == "rustle":  # leaves: short filtered noise ticks
        out = np.zeros(int(0.8 * SR))
        for k in range(10):
            place(out, shaker(0.06, rng), k * 0.07 + rng.uniform(0, 0.03), 1.2)
        return out
    if name == "click":  # tiny plastic click (an eye opening)
        t = t_axis(0.05)
        return np.sin(2 * np.pi * 2400 * t) * np.exp(-120 * t) * 0.5 + rng.standard_normal(len(t)) * np.exp(-200 * t) * 0.3
    if name == "tick":
        t = t_axis(0.04)
        return np.sin(2 * np.pi * 1800 * t) * np.exp(-150 * t) * 0.4
    if name == "clock":  # deep bong with a long tail
        out = np.zeros(int(3.0 * SR))
        t = t_axis(3.0)
        for ratio, amp in ((1, 1.0), (2.0, 0.5), (3.01, 0.25), (4.2, 0.15)):
            out += amp * np.sin(2 * np.pi * 110 * ratio * t) * np.exp(-1.3 * ratio * t)
        return out * np.minimum(1, t / 0.005) * 0.5
    if name == "steps":  # tiny doll footsteps, 1.6 s of patter
        out = np.zeros(int(1.8 * SR))
        for k in range(12):
            t = t_axis(0.06)
            thump = np.sin(2 * np.pi * (180 + 40 * (k % 3)) * t) * np.exp(-60 * t)
            place(out, thump, k * 0.14 + rng.uniform(0, 0.03), 0.5)
        return out
    if name == "growl":
        t = t_axis(1.0)
        f = 70 + 8 * np.sin(2 * np.pi * 6 * t)
        n = rng.standard_normal(len(t))
        tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 9 * t)))
        return (tone + 0.25 * n) * np.sin(np.pi * t) ** 0.5 * 0.45
    if name == "switch":
        out = np.zeros(int(0.2 * SR))
        place(out, sfx("click", rng), 0.0, 1.0)
        place(out, sfx("click", rng), 0.05, 0.7)
        return out
    if name == "jingle":  # little bells on a string
        out = np.zeros(int(1.0 * SR))
        for k in range(5):
            place(out, bell(midi(96 + (k % 2) * 3), 0.5, 1.5), k * 0.06, 0.35)
        return out
    if name == "weld":  # crackle
        t = t_axis(1.2)
        n = rng.standard_normal(len(t)) * (rng.random(len(t)) < 0.02)
        env = np.minimum(1, t / 0.05) * np.minimum(1, (1.2 - t) / 0.2)
        return n * env * 0.9
    if name == "creak":
        t = t_axis(0.7)
        f = 220 + 60 * np.sin(2 * np.pi * 1.4 * t)
        saw = ((np.cumsum(f) / SR) % 1) * 2 - 1
        return saw * np.sin(np.pi * t / 0.7) * 0.2
    if name == "musicbox":  # the music box tune (original melody), ~6 s
        out = np.zeros(int(7.0 * SR))
        tune = [76, 79, 84, 83, 79, 76, 74, 76, 79, 77, 74, 72, 74, 76, 79, 84, 88, 86, 84]
        for k, n in enumerate(tune):
            place(out, bell(midi(n), 1.2, 0.6), k * 0.3, 0.55)
            if k % 4 == 0:
                place(out, bell(midi(n - 24), 1.6, 0.3), k * 0.3, 0.3)
        return out
    if name == "wind":  # 3 s swelling gust
        t = t_axis(3.0)
        n = rng.standard_normal(len(t))
        k = int(SR * 0.004)
        n = np.convolve(n, np.ones(k) / k, mode="same")  # low-passed noise
        return n * np.sin(np.pi * t / 3.0) ** 1.5 * 2.2
    if name == "thunder":  # low rumble with a crack
        t = t_axis(2.5)
        n = rng.standard_normal(len(t))
        k = int(SR * 0.01)
        rumble = np.convolve(n, np.ones(k) / k, mode="same") * np.exp(-1.4 * t) * 4.0
        crack = n * np.exp(-30 * t) * 0.5
        return rumble + crack
    if name == "bark":  # little cartoon woof
        t = t_axis(0.18)
        f = 520 * np.exp(-6 * t)
        tone = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5
        return tone * np.exp(-14 * t) * np.minimum(1, t / 0.01) * 0.6
    raise ValueError(f"unknown sfx '{name}'")


# ---------------------------------------------------------------- mix

def duck_envelope(voice: np.ndarray, depth: float = 0.65) -> np.ndarray:
    """Music gain under the voice: 1 when silent, (1-depth) while speaking, smooth attack/release."""
    hop = SR // 100
    n = len(voice) // hop + 1
    rms = np.array([np.sqrt(np.mean(voice[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)])
    talking = (rms > 0.02).astype(float)
    g = np.ones(n)
    level = 0.0
    for i in range(n):  # attack 30 ms, release 300 ms
        coef = 0.35 if talking[i] > level else 0.033
        level += coef * (talking[i] - level)
        g[i] = 1 - depth * level
    return np.interp(np.arange(len(voice)), np.arange(n) * hop, g)


def loudnorm(src: Path, dst: Path, target: float = -14.0) -> None:
    """Two-pass ffmpeg loudnorm (linear), so music and voice keep their balance."""
    probe = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(src), "-af",
                            f"loudnorm=I={target}:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True).stderr
    m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", probe, re.S).group(0))
    ffmpeg("-i", str(src), "-af",
           f"loudnorm=I={target}:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
           f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true",
           "-ar", str(SR), "-ac", "1", str(dst))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("story")
    ap.add_argument("--build", required=True, help="dir with episode.json + voice.wav")
    ap.add_argument("--music-gain", type=float, default=0.32)
    args = ap.parse_args()

    story = json.loads(Path(args.story).read_text(encoding="utf-8"))
    build = Path(args.build)
    ep = json.loads((build / "episode.json").read_text(encoding="utf-8"))
    voice = read_pcm(build / "voice.wav")
    dur = len(voice) / SR
    rng = np.random.default_rng(RNG_SEED)
    starts = {ln["id"]: ln["startFrame"] / FPS for ln in ep["lines"]}

    def when(at) -> float:
        return float(at) / FPS if isinstance(at, (int, float)) else starts[at]

    mix = voice.copy()
    sections = [(when(s["from"]) if i else 0.0, s["mood"]) for i, s in enumerate(story.get("music", []))]
    if sections:
        music = build_music(sections, dur, rng)
        music = np.pad(music, (0, max(0, len(voice) - len(music))))[: len(voice)]
        music = music / (np.max(np.abs(music)) + 1e-9)
        mix += args.music_gain * music * duck_envelope(voice)
    for cue in story.get("sfx", []):
        place(mix, sfx(cue["sound"], rng), when(cue["at"]) + cue.get("offset", 0.0), 0.55 * cue.get("gain", 1.0))

    raw = build / "mix.raw.wav"
    write_wav(mix / max(1.0, float(np.max(np.abs(mix)))), raw)
    loudnorm(raw, build / "mix.wav")
    raw.unlink()
    print(f"{ep['id']} | mix.wav {dur:.2f}s | {len(sections)} music sections, {len(story.get('sfx', []))} sfx")


if __name__ == "__main__":
    main()
