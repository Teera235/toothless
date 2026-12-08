"""QA for a rendered episode: spec, loudness, black frames, caption timing, and a per-line contact sheet.

usage: python3 studio/scripts/qa_check.py out/story-001.mp4 public/build/story-001/episode.json
Exit code 1 if any check fails. Writes out/qa/<name>-sheet.png.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

THAI_COMBINING = set(range(0x0E31, 0x0E32)) | set(range(0x0E34, 0x0E3B)) | set(range(0x0E47, 0x0E4F))
MAX_CHARS_2_LINES = 22  # ~96px Kanit in 860px, two lines
MIN_READ_SEC = 0.35     # shortest time any phrase may stay on screen


def run(args: list[str]) -> str:
    p = subprocess.run(args, capture_output=True, text=True)
    return p.stdout + p.stderr


def visible_len(s: str) -> int:
    return sum(1 for ch in s if ord(ch) not in THAI_COMBINING and not ch.isspace())


def main() -> int:
    mp4, ep_path = Path(sys.argv[1]), Path(sys.argv[2])
    ep = json.loads(ep_path.read_text(encoding="utf-8"))
    fps = ep["fps"]
    results: list[tuple[str, bool, str]] = []

    probe = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(mp4)]))
    v = next(s for s in probe["streams"] if s["codec_type"] == "video")
    a = next((s for s in probe["streams"] if s["codec_type"] == "audio"), None)
    dur = float(probe["format"]["duration"])
    results.append(("resolution 1080x1920", (v["width"], v["height"]) == (1080, 1920), f'{v["width"]}x{v["height"]}'))
    results.append(("30 fps", v["r_frame_rate"] == "30/1", v["r_frame_rate"]))
    results.append(("H.264 + AAC", v["codec_name"] == "h264" and a is not None and a["codec_name"] == "aac", f'{v["codec_name"]}/{a and a["codec_name"]}'))
    results.append(("duration 60-75 s", 60 <= dur <= 75, f"{dur:.2f}s"))

    loud = run(["ffmpeg", "-nostats", "-i", str(mp4), "-af", "ebur128=peak=true", "-f", "null", "-"])
    i_m = re.findall(r"I:\s+(-?[\d.]+) LUFS", loud)
    tp_m = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", loud)
    lufs = float(i_m[-1]) if i_m else float("nan")
    tp = float(tp_m[-1]) if tp_m else float("nan")
    results.append(("loudness -14 ±1.5 LUFS", abs(lufs + 14) <= 1.5, f"{lufs} LUFS"))
    results.append(("true peak <= -1 dBTP", tp <= -1.0, f"{tp} dBTP"))

    black = run(["ffmpeg", "-nostats", "-i", str(mp4), "-vf", "blackdetect=d=0.5:pix_th=0.08", "-an", "-f", "null", "-"])
    runs = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", black)
    results.append(("no black run > 0.5 s", not runs, f"{len(runs)} runs" + (f" first at {runs[0][0]}s" if runs else "")))

    caps = ep["captions"]
    results.append(("first caption <= 1.0 s", bool(caps) and caps[0]["startFrame"] / fps <= 1.0, f'{caps[0]["startFrame"] / fps:.2f}s' if caps else "none"))
    long_caps = [c["text"] for c in caps if visible_len(c["text"]) > MAX_CHARS_2_LINES]
    results.append(("caption fits 2 lines", not long_caps, "; ".join(long_caps[:3]) or "ok"))
    short_caps = [c["text"] for c in caps if (c["endFrame"] - c["startFrame"]) / fps < MIN_READ_SEC]
    results.append((f"caption on screen >= {MIN_READ_SEC}s", not short_caps, "; ".join(short_caps[:3]) or "ok"))
    flat = [sp for sp, tr in ep.get("mouth", {}).items() if max(tr or [0]) < 0.05]
    results.append(("every speaker's mouth track moves", not flat, ",".join(flat) or "ok"))

    out_dir = Path("out/qa")
    out_dir.mkdir(parents=True, exist_ok=True)
    sheet = out_dir / f"{mp4.stem}-sheet.png"
    frames = [(l["startFrame"] + l["endFrame"]) // 2 for l in ep.get("lines", [])] or list(range(0, int(dur * fps), int(dur * fps) // 18))
    sel = "+".join(f"eq(n\\,{f})" for f in frames)
    rows = (len(frames) + 5) // 6
    run(["ffmpeg", "-y", "-v", "error", "-i", str(mp4), "-vf", f"select='{sel}',scale=360:640,tile=6x{rows}", "-frames:v", "1", "-fps_mode", "vfr", str(sheet)])

    ok = True
    for name, passed, detail in results:
        ok &= passed
        print(f"{'PASS' if passed else 'FAIL'}  {name:36s} {detail}")
    print(f"sheet: {sheet}  ({len(frames)} tiles, line order)")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
