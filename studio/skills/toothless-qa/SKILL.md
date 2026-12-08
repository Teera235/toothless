---
name: toothless-qa
description: QA stage - verify a rendered episode before the owner sees it - file spec, loudness, duration, black frames, caption safe zone, and a per-line contact sheet the agent actually looks at for clipping, camera-inside-mesh, unreadable captions and broken poses. Use after every render, and before sending any clip to the owner.
---

# QA: evidence before the owner's time

## 1. Automatic checks

```bash
python3 studio/scripts/qa_check.py out/story-NNN.mp4 public/build/story-NNN/episode.json
```

Prints PASS/FAIL for: 1080×1920, 30 fps, H.264 + AAC, duration 60–75 s, integrated loudness −14 ±1.5 LUFS, true peak ≤ −1 dBTP, no black run > 0.5 s, first caption starts ≤ 1.0 s, no caption phrase > 2 lines at 96 px in 860 px. Writes `out/qa/story-NNN-sheet.png` (one frame from the middle of every line, 6 per row).

## 2. Look at the contact sheet (required)

Open the sheet with Read. For every tile check:

- [ ] Camera is not inside or touching a mesh; no giant out-of-focus block filling the frame.
- [ ] The speaker or the action of that line is in frame (not just a back or an empty set).
- [ ] Characters don't intersect each other or props (hands through bodies are OK only when holding).
- [ ] Caption is readable against the background and sits in the safe band (y ≈ 1100–1340).
- [ ] Night scenes: faces still readable.
- [ ] Hook tile (first) shows the world rule visually, not just a face.

Dispatch `frame-qa` agent with the sheet path and the episode .md for an independent read when the episode has a new set or new rig feature.

## 3. Audio spot-check

Listen proxy: confirm every line in `episode.json` has caption coverage, speaker fallbacks are noted, and no line's mouth track is flat (speaker mapping bug).

## 4. Fix loop

Fix → re-render → re-run 1–2. At most 3 loops; then report what's left as known issues. Registry status → `qa-passed` and send the mp4 to the owner (SendUserFile) with: duration, known issues, one question if any.
