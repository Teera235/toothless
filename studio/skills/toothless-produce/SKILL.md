---
name: toothless-produce
description: PRODUCE stage - build the voice track and timings, author the episode's scene code against line ids (sets, cast, props, camera shots), and render the 1080x1920 mp4 locally. Use after a script is approved, or to re-render after QA fixes.
---

# PRODUCE: script → voice → scene → mp4

## 1. Voice and timing

```bash
./.venv/bin/python pipeline/build_audio.py stories/story-NNN.json --out public/build/story-NNN
```

- Writes `voice.wav` (−14 LUFS target) and `episode.json` (`lines[]` with start/end frames, `captions[]`, per-speaker `mouth{}`).
- TTS results are cached in `.cache/tts/`; re-runs only synthesize changed lines.
- edge-tts may refuse some Premwadee lines; the builder falls back to Niwat with extra pitch for that line and prints a warning. Note it in the episode .md. Azure (`AZURE_SPEECH_KEY` + `AZURE_SPEECH_REGION`) has no such issue and is required for published clips.
- Duration must land in 60–75 s. Outside that: go back to SCRIPT and trim/add a line, don't stretch audio.

## 2. Scene code

Create `src/stories/StoryNNN.tsx` exporting a `StoryDef` and register it in `src/Episode.tsx` `STORIES`.

- Timing: `const tl = new Timeline(ep)`; use `tl.s("kite")`, `tl.between(f, "laugh", "tickle")`, `ramp()`, `walk()`. Never hard-code frame numbers.
- Shots: `shotsAt(tl, [{ at: "lineId", pos: [from, to], target: [from, to] }])`. A new shot starts 4 frames before its line.
- Reuse first: `src/scene/Sets.tsx` (Town at x=0, Playground at x=40, Bedroom at x=−40), `Props.tsx`, `Character` (walk legs, headPitch, eyes closed, holdR/L, plant, smudge, onHead) and `Pet` (jaw, walk, sit, bellSwing). Add a new set at a new x offset rather than editing a shared one.
- Camera math: 9:16 at fov 38 sees only ~22° horizontally. Full body of A (2.6 u) needs ≥ 6.5 u distance; a face close-up ≥ 2.4 u; two characters 3.5 u apart need ≥ 10 u.
- Rig rules: blocks of different parts must never share a face plane (z-fighting); props held in hand space (palm at origin, +z forward).

## 3. Render

```bash
npx tsc --noEmit
npx remotion render src/index.ts Episode out/story-NNN.mp4 --gl=angle \
  --props='{"episodeFile":"build/story-NNN/episode.json","voiceFile":"build/story-NNN/voice.wav","episode":null}'
```

~30 s for a 70 s clip on the M5. Cloud fallback (`pipeline/modal_render.py`, `.github/workflows/render.yml`) uses `--gl=swangle` and needs the owner's yes (cost).

Then go straight to toothless-qa. Registry status → `produced`.
