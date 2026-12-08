---
name: toothless-script
description: SCRIPT stage - turn a picked pitch into stories/story-NNN.json (lines with ids and speakers, voices) plus a beat/shot-list .md that lands at 60-75 seconds with a 1-2 second hook and a twist or loop ending. Use after a plot is picked, or when a script must be rewritten for timing.
---

# SCRIPT: 60–75 seconds of Thai narration that holds kids

## Structure (beats → line ids)

| Beat | Lines | Seconds | Rule |
|---|---|---|---|
| Hook | `hook` | 0–4 | the world rule in one sentence; first word audible at frame 0 |
| World | 2–3 examples | 4–14 | show others' X; one funny, one sweet |
| Problem | `mine` … | 14–25 | A's X is different/broken/silent |
| Tries | 2–3 lines | 25–35 | A tries to fix it the wrong way (comic) |
| Turn | 3–4 lines | 35–50 | someone else's need; A helps at a cost |
| Reveal | 2–3 lines | 50–62 | the real meaning of the rule |
| Twist / loop | 1–2 lines | 62–72 | reframe, or echo the hook line so the end flows into the start |

## Writing rules

- Narrator A speaks in first person ("ฉัน"). Others speak only short lines; dog words are one word unless the story is about D speaking.
- Spaces mark caption phrases: write `ต้นไม้ของฉัน ไม่เคยโตเลย`, not one long run. ≤ 16 visible characters per phrase where possible.
- Sizing: edge-tts Niwat at +6% speaks about 8–9 Thai syllables per second. 18–22 lines ≈ 65–70 s with gap 0.28 s. Re-check after audio; trim lines rather than speeding the voice past +10%.
- Kids' Thai: everyday words, no slang that dates fast, no sarcasm. Names stay TBD (use "ฉัน", "น้อง", "หมาของฉัน") until the owner names the cast.
- Every line id is a scene anchor: name ids by what happens (`kite`, `fall`, `bloom`), not `l7`.

## Files

1. `stories/story-NNN.json` - `{id, title, voices{speaker:{voice,rate,pitch}}, gap, lines[{id,speaker,text}]}`. Voices: A `th-TH-NiwatNeural +6% ×1.38`; C `th-TH-PremwadeeNeural +4% ×1.32`; D `th-TH-NiwatNeural −12% ×1.12`.
2. `stories/story-NNN.md` - hook, beat table, per-line shot intent (set, framing, action, props). Generated timing columns are added after PRODUCE builds audio.
3. Registry status → `scripted`.

## Self-check before moving on

- [ ] Hook names the rule in the first sentence.
- [ ] A changes or learns something; the twist does not punish anyone.
- [ ] No reused world rule (registry) and no benchmark plot.
- [ ] Every line has a visual idea in the .md (no "talking head" for more than 2 lines in a row).
- Dispatch `story-critic` agent on the JSON + md; fix every blocking note.
