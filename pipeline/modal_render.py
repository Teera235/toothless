"""Render an episode on Modal (cloud). The owner's Mac only uploads source files and
downloads the finished MP4 + review stills; all TTS, rendering and encoding run remotely.

    .venv/bin/modal run pipeline/modal_render.py                       # stories/test-001.json
    .venv/bin/modal run pipeline/modal_render.py --story stories/x.json

Outputs land in out/: episode.mp4, stills/frame-*.png, episode.json, benchmark.txt.

Azure TTS (for real uploads): create a Modal secret named `toothless-azure` holding
AZURE_SPEECH_KEY and AZURE_SPEECH_REGION, then run with TOOTHLESS_AZURE=1. Without it the
pipeline falls back to edge-tts (prototype only).
"""

from __future__ import annotations

import os
import pathlib

import modal

ROOT = pathlib.Path(__file__).resolve().parent.parent
CPUS = 8  # software WebGL (swangle) scales with cores; Remotion renders frames in parallel

image = (
    modal.Image.from_registry("node:22-bookworm-slim", add_python="3.12")
    .apt_install(
        "ffmpeg", "ca-certificates", "libnss3", "libdbus-1-3", "libatk1.0-0", "libgbm-dev", "libasound2",
        "libxrandr2", "libxkbcommon-dev", "libxfixes3", "libxcomposite1", "libxdamage1",
        "libatk-bridge2.0-0", "libpango-1.0-0", "libcairo2", "libcups2",
    )
    .pip_install_from_requirements(str(ROOT / "pipeline/requirements.txt"))
    .workdir("/app")
    # dependency layer: rebuilt only when package*.json changes
    .add_local_file(str(ROOT / "package.json"), "/app/package.json", copy=True)
    .add_local_file(str(ROOT / "package-lock.json"), "/app/package-lock.json", copy=True)
    .run_commands("npm ci --no-fund --no-audit", "npx remotion browser ensure")
    # source layer: mounted fresh on every run
    .add_local_file(str(ROOT / "remotion.config.ts"), "/app/remotion.config.ts")
    .add_local_file(str(ROOT / "tsconfig.json"), "/app/tsconfig.json")
    .add_local_dir(str(ROOT / "src"), "/app/src")
    .add_local_dir(str(ROOT / "pipeline"), "/app/pipeline", ignore=["__pycache__"])
    .add_local_dir(str(ROOT / "characters"), "/app/characters")
    .add_local_dir(str(ROOT / "stories"), "/app/stories")
)

app = modal.App("toothless-render", image=image)

secrets = [modal.Secret.from_name("toothless-azure")] if os.environ.get("TOOTHLESS_AZURE") == "1" else []


@app.function(cpu=CPUS, memory=8192, timeout=3600, secrets=secrets)
def render(story: str) -> dict[str, bytes]:
    import json
    import subprocess
    import time

    def run(*cmd: str) -> None:
        print("$", " ".join(cmd), flush=True)
        subprocess.run(cmd, check=True, cwd="/app")

    run("python", "pipeline/build_audio.py", story, "--out", "public/build")
    ep = json.loads(pathlib.Path("/app/public/build/episode.json").read_text(encoding="utf-8"))
    n = ep["durationInFrames"]

    t0 = time.time()
    run("npx", "remotion", "render", "src/index.ts", "Episode", "out/episode.mp4",
        "--gl=swangle", f"--concurrency={CPUS}", "--log=info")
    secs = time.time() - t0

    stills = [20, n // 2, n - 12]
    for f in stills:
        run("npx", "remotion", "still", "src/index.ts", "Episode", f"out/stills/frame-{f}.png",
            f"--frame={f}", "--gl=swangle", "--log=error")

    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate",
         "-of", "compact", "out/episode.mp4"], capture_output=True, text=True, cwd="/app").stdout
    black = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", "out/episode.mp4", "-vf", "blackdetect=d=0.3:pix_th=0.05",
         "-an", "-f", "null", "-"], capture_output=True, text=True, cwd="/app").stderr.count("black_start")

    bench = (f"frames={n} render_wall={secs:.1f}s sec_per_frame={secs / n:.2f} cpus={CPUS}\n"
             f"tts={json.dumps(ep['tts'], ensure_ascii=False)}\nblack_segments={black}\n{probe}")
    print(bench, flush=True)

    out = {"episode.mp4": pathlib.Path("/app/out/episode.mp4").read_bytes(),
           "episode.json": pathlib.Path("/app/public/build/episode.json").read_bytes(),
           "benchmark.txt": bench.encode()}
    for f in stills:
        out[f"stills/frame-{f}.png"] = pathlib.Path(f"/app/out/stills/frame-{f}.png").read_bytes()
    return out


@app.local_entrypoint()
def main(story: str = "stories/test-001.json") -> None:
    files = render.remote(story)
    out_dir = ROOT / "out"
    for name, data in files.items():
        p = out_dir / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data)
        print("saved", p.relative_to(ROOT))
