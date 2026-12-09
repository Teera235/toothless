"""Story JSON -> voice.wav + episode.json (captions, mouth envelope, duration).

Usage: python pipeline/build_audio.py stories/test-001.json [--out public/build]

TTS provider:
  - Azure AI Speech when AZURE_SPEECH_KEY + AZURE_SPEECH_REGION are set (commercial ToS; use for real uploads)
  - otherwise edge-tts (prototype only: undocumented endpoint, no commercial grant)
Both return per-word timings, which drive caption timing. Pitch is raised with a
duration-preserving filter, so the timings stay valid after the shift.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

FPS = 30
SAMPLE_RATE = 48000
TAIL_SECONDS = 0.6  # silence after the last word so the ending can breathe
MAX_PHRASE_CHARS = 16  # longer phrases are split with PyThaiNLP


# ---------------------------------------------------------------- TTS providers

def tts_edge(text: str, voice: str, rate: str, mp3_path: Path) -> list[dict]:
    import edge_tts

    async def run() -> list[dict]:
        words: list[dict] = []
        comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
        with open(mp3_path, "wb") as f:
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    f.write(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    words.append({
                        "text": chunk["text"],
                        "start": chunk["offset"] / 1e7,
                        "end": (chunk["offset"] + chunk["duration"]) / 1e7,
                    })
        return words

    return asyncio.run(run())


def tts_azure(text: str, voice: str, rate: str, wav_path: Path) -> list[dict]:
    import azure.cognitiveservices.speech as speechsdk
    from xml.sax.saxutils import escape

    cfg = speechsdk.SpeechConfig(subscription=os.environ["AZURE_SPEECH_KEY"],
                                 region=os.environ["AZURE_SPEECH_REGION"])
    cfg.set_speech_synthesis_output_format(
        speechsdk.SpeechSynthesisOutputFormat.Riff48Khz16BitMonoPcm)
    cfg.set_property(speechsdk.PropertyId.SpeechServiceResponse_RequestWordBoundary, "true")
    audio_cfg = speechsdk.audio.AudioOutputConfig(filename=str(wav_path))
    synth = speechsdk.SpeechSynthesizer(speech_config=cfg, audio_config=audio_cfg)

    words: list[dict] = []

    def on_word(evt):
        if evt.boundary_type == speechsdk.SpeechSynthesisBoundaryType.Word:
            start = evt.audio_offset / 1e7
            words.append({"text": evt.text, "start": start,
                          "end": start + evt.duration.total_seconds()})

    synth.synthesis_word_boundary.connect(on_word)
    ssml = (f'<speak version="1.0" xml:lang="th-TH"><voice name="{voice}">'
            f'<prosody rate="{rate}">{escape(text)}</prosody></voice></speak>')
    result = synth.speak_ssml_async(ssml).get()
    if result.reason != speechsdk.ResultReason.SynthesizingAudioCompleted:
        raise RuntimeError(f"Azure TTS failed: {result.reason} {result.cancellation_details}")
    return words


# ---------------------------------------------------------------- audio helpers

def ffmpeg(*args: str) -> None:
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *args], check=True)


def has_rubberband() -> bool:
    out = subprocess.run(["ffmpeg", "-hide_banner", "-filters"], capture_output=True, text=True).stdout
    return " rubberband " in out


def pitch_shift(src: Path, dst: Path, factor: float) -> str:
    """Raise pitch without changing duration. Returns the method used."""
    if abs(factor - 1.0) < 1e-3:
        ffmpeg("-i", str(src), "-ac", "1", "-ar", str(SAMPLE_RATE), str(dst))
        return "none"
    if has_rubberband():
        af = f"rubberband=pitch={factor}:formant=preserved"
        method = "rubberband"
    else:
        # asetrate raises pitch AND speed; atempo slows it back to the original length
        # resample first: asetrate must know the true input rate (edge-tts mp3 is 24 kHz)
        af = (f"aresample={SAMPLE_RATE},asetrate={int(SAMPLE_RATE * factor)},"
              f"aresample={SAMPLE_RATE},atempo={1 / factor:.6f}")
        method = "asetrate+atempo"
    ffmpeg("-i", str(src), "-ac", "1", "-ar", str(SAMPLE_RATE), "-af", af, str(dst))
    return method


def pad_tail_and_normalize(src: Path, dst: Path) -> None:
    ffmpeg("-i", str(src), "-af",
           f"apad=pad_dur={TAIL_SECONDS},loudnorm=I=-14:TP=-1.5:LRA=11",
           "-ac", "1", "-ar", str(SAMPLE_RATE), str(dst))


def read_pcm(path: Path) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(path),
                          "-f", "s16le", "-ac", "1", "-ar", str(SAMPLE_RATE), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def mouth_envelope(samples: np.ndarray, n_frames: int) -> list[float]:
    """Per-video-frame mouth openness 0..1 from RMS loudness."""
    hop = SAMPLE_RATE // FPS
    rms = np.array([
        np.sqrt(np.mean(samples[i * hop:(i + 1) * hop] ** 2)) if i * hop < len(samples) else 0.0
        for i in range(n_frames)
    ])
    peak = np.percentile(rms[rms > 0], 95) if np.any(rms > 0) else 1.0
    env = np.clip(rms / max(peak, 1e-6), 0, 1)
    env[env < 0.08] = 0.0  # gate breath noise so the mouth closes between words
    return [round(float(v), 3) for v in env]


# ---------------------------------------------------------------- captions

THAI_COMBINING = set("ัิีึืฺุู็่้๊๋์ํ๎")


def visible_len(s: str) -> int:
    """Width in on-screen glyph columns: Thai upper/lower vowels and tone marks stack."""
    return sum(1 for ch in s if ch not in THAI_COMBINING)


def split_long(phrase: str) -> list[str]:
    """Split an over-long phrase into balanced pieces at word boundaries."""
    total = visible_len(phrase)
    if total <= MAX_PHRASE_CHARS:
        return [phrase]
    from pythainlp.tokenize import word_tokenize
    n_parts = -(-total // MAX_PHRASE_CHARS)
    target = total / n_parts
    parts, cur = [], ""
    for w in word_tokenize(phrase, engine="newmm", keep_whitespace=False):
        if cur and len(parts) < n_parts - 1 and visible_len(cur) + visible_len(w) / 2 > target:
            parts.append(cur)
            cur = ""
        cur += w
    if cur:
        parts.append(cur)
    return parts


def build_captions(lines: list[str], words: list[dict], total: float) -> list[dict]:
    """Phrases come from the script (spaces = phrase breaks); timing comes from TTS words.

    Each phrase is mapped onto the TTS word stream by character position (spaces
    ignored), so it doesn't matter that the TTS tokenizer splits words differently.
    """
    phrases = [p for line in lines for chunk in line.split() for p in split_long(chunk)]

    # character index -> time, built from the TTS word list
    char_times: list[tuple[float, float]] = []
    for w in words:
        t = w["text"].replace(" ", "")
        for _ in t:
            char_times.append((w["start"], w["end"]))

    caps, pos = [], 0
    total_chars = sum(len(p) for p in phrases)
    for p in phrases:
        n = len(p)
        if char_times and pos + n <= len(char_times):
            start, end = char_times[pos][0], char_times[pos + n - 1][1]
        else:  # fallback: spread evenly by character count
            start = total * pos / total_chars
            end = total * (pos + n) / total_chars
        caps.append({"text": p, "start": start, "end": end})
        pos += n

    # hold each phrase until the next one starts (no flicker in short pauses)
    for a, b in zip(caps, caps[1:]):
        if b["start"] - a["end"] < 0.6:
            a["end"] = b["start"]
    frames = [{"text": c["text"],
               "startFrame": int(round(c["start"] * FPS)),
               "endFrame": max(int(round(c["end"] * FPS)), int(round(c["start"] * FPS)) + 6)}
              for c in caps]
    for a, b in zip(frames, frames[1:]):  # never overlap the next phrase
        a["endFrame"] = min(a["endFrame"], b["startFrame"])
    return frames


# ---------------------------------------------------------------- main

def normalize_story(story: dict) -> tuple[list[dict], dict]:
    """Accept both formats: lines as plain strings (one narrator) or {id, speaker, text}."""
    voices = story.get("voices") or {
        "A": {"voice": story.get("voice", "th-TH-NiwatNeural"), "rate": story.get("rate", "+0%"),
              "pitch": story.get("pitch", 1.0)}}
    lines = []
    for i, ln in enumerate(story["lines"]):
        if isinstance(ln, str):
            ln = {"id": f"l{i}", "speaker": "A", "text": ln}
        lines.append(ln)
    return lines, voices


CACHE_DIR = Path(".cache/tts")


def synth_line(text: str, v: dict, tmp: Path, tag: str) -> tuple[np.ndarray, list[dict], str, str]:
    """TTS one line (+ pitch shift). Cached by content so re-renders don't hit the service again."""
    import hashlib
    import time

    voice, rate = v.get("voice", "th-TH-NiwatNeural"), v.get("rate", "+0%")
    use_azure = bool(os.environ.get("AZURE_SPEECH_KEY") and os.environ.get("AZURE_SPEECH_REGION"))
    provider = "azure" if use_azure else "edge-tts"
    key = hashlib.sha1(json.dumps([provider, text, voice, rate, v.get("pitch", 1.0)],
                                  ensure_ascii=False).encode()).hexdigest()[:16]
    cached_wav, cached_meta = CACHE_DIR / f"{key}.wav", CACHE_DIR / f"{key}.json"
    if cached_wav.exists() and cached_meta.exists():
        meta = json.loads(cached_meta.read_text(encoding="utf-8"))
        return read_pcm(cached_wav), meta["words"], provider, meta["method"]

    raw = tmp / (f"{tag}.raw.wav" if use_azure else f"{tag}.raw.mp3")
    pitch = float(v.get("pitch", 1.0))
    # edge-tts: Premwadee refuses some sentences repeatably (service-side). After retries,
    # fall back to Niwat with extra pitch for that line only. Azure has no such fallback.
    attempts = [(voice, rate, pitch)] * 3
    if not use_azure and voice != "th-TH-NiwatNeural":
        attempts += [("th-TH-NiwatNeural", rate, round(pitch * 1.22, 3))] * 2
    for i, (vv, rr, pp) in enumerate(attempts):
        try:
            words = tts_azure(text, vv, rr, raw) if use_azure else tts_edge(text, vv, rr, raw)
            if vv != voice:
                print(f"warning: line {tag} fell back to {vv} x{pp}", file=sys.stderr)
            pitch = pp
            break
        except Exception as e:
            if i == len(attempts) - 1:
                raise
            print(f"TTS failed for line {tag} on {vv} ({type(e).__name__}); retrying", file=sys.stderr)
            time.sleep(2 ** min(i, 3))
    if not words:
        print(f"warning: no word boundaries for line {tag}; captions use even spacing", file=sys.stderr)
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    method = pitch_shift(raw, cached_wav, pitch)
    cached_meta.write_text(json.dumps({"words": words, "method": method, "text": text}, ensure_ascii=False),
                           encoding="utf-8")
    return read_pcm(cached_wav), words, provider, method


def write_wav(samples: np.ndarray, path: Path) -> None:
    pcm = (np.clip(samples, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "s16le", "-ac", "1",
                    "-ar", str(SAMPLE_RATE), "-i", "-", str(path)], input=pcm, check=True)


def load_dotenv(path: Path = Path(".env")) -> None:
    """Minimal .env reader (KEY=value lines); real environment variables win."""
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            if v.strip() and k.strip() not in os.environ:
                os.environ[k.strip()] = v.strip().strip('"').strip("'")


def main() -> None:
    load_dotenv()
    ap = argparse.ArgumentParser()
    ap.add_argument("story")
    ap.add_argument("--out", default="public/build")
    args = ap.parse_args()

    story = json.loads(Path(args.story).read_text(encoding="utf-8"))
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    lines, voices = normalize_story(story)
    gap = float(story.get("gap", 0.25))

    track: list[np.ndarray] = []
    spans: list[tuple[str, int, int]] = []  # speaker, start sample, end sample
    line_meta, captions = [], []
    cursor = 0
    provider = method = ""
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        for i, ln in enumerate(lines):
            v = voices[ln["speaker"]]
            seg, words, provider, method = synth_line(ln["text"], v, tmp, f"{i:03d}")
            t0 = cursor / SAMPLE_RATE
            seg_dur = len(seg) / SAMPLE_RATE
            speech_end = words[-1]["end"] if words else seg_dur
            for c in build_captions([ln["text"]], words, speech_end):
                c["startFrame"] += int(round(t0 * FPS))
                c["endFrame"] += int(round(t0 * FPS))
                c["speaker"] = ln["speaker"]
                captions.append(c)
            line_meta.append({"id": ln["id"], "speaker": ln["speaker"], "text": ln["text"],
                              "startFrame": int(round(t0 * FPS)),
                              "endFrame": int(round((t0 + seg_dur) * FPS))})
            spans.append((ln["speaker"], cursor, cursor + len(seg)))
            track.append(seg)
            cursor += len(seg)
            # per-line "pause" (seconds) adds a silent beat after the line (suspense, music-only moments)
            pad = np.zeros(int((gap + float(ln.get("pause", 0))) * SAMPLE_RATE), dtype=np.float32)
            track.append(pad)
            cursor += len(pad)

        full = np.concatenate(track + [np.zeros(int(TAIL_SECONDS * SAMPLE_RATE), dtype=np.float32)])
        raw_wav = tmp / "full.wav"
        write_wav(full, raw_wav)
        voice_wav = out / "voice.wav"
        ffmpeg("-i", str(raw_wav), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ac", "1",
               "-ar", str(SAMPLE_RATE), str(voice_wav))

    for a, b in zip(captions, captions[1:]):  # captions never overlap across lines
        a["endFrame"] = min(a["endFrame"], b["startFrame"])

    duration = len(full) / SAMPLE_RATE
    n_frames = int(np.ceil(duration * FPS))
    mouth = {}
    for spk in sorted({s for s, _, _ in spans}):
        own = np.zeros_like(full)
        for s, a, b in spans:
            if s == spk:
                own[a:b] = full[a:b]
        mouth[spk] = mouth_envelope(own, n_frames)

    episode = {
        "id": story["id"],
        "title": story.get("title", story["id"]),
        "fps": FPS,
        "durationInFrames": n_frames,
        "tts": {"provider": provider, "pitchMethod": method, "voices": voices},
        "lines": line_meta,
        "captions": captions,
        "mouth": mouth,
    }
    (out / "episode.json").write_text(json.dumps(episode, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{story['id']} | {provider} | pitch via {method} | {duration:.2f}s = {n_frames} frames | "
          f"{len(lines)} lines, {len(captions)} caption phrases")


if __name__ == "__main__":
    main()
