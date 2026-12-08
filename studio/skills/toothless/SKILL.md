---
name: toothless
description: Entry point of the Toothless studio pipeline (IDEATE, SCRIPT, PRODUCE, QA, PUBLISH, LEARN) for the code-rendered Thai kids' blocky cartoon Shorts channel. Use before any work on this channel - new plots, a new episode, a re-render, uploading, or reading analytics - to pick the stage skill and apply the channel's rules.
---

# Toothless studio

One episode = one pass through six stages. The agent runs every stage; the owner only picks plots and approves before anything goes public.

```
IDEATE ──[owner picks]──> SCRIPT ──> PRODUCE ──> QA ──[owner watches]──> PUBLISH ──> LEARN
  toothless-ideate   toothless-script  toothless-produce  toothless-qa  toothless-publish  toothless-learn
     ^                                                                                    │
     └──────────── analytics + lessons re-weight the next batch of pitches ───────────────┘
```

Read `CLAUDE.md` (channel rules, spec, cast) and `stories/registry.json` (every episode, its status and world rule) first. Never restate rules from memory when the file is there.

## Iron laws

1. **Original or nothing.** Every episode has a new world rule and a new twist. Check `stories/registry.json` and `research/benchmark-*.md` before pitching; never reuse the benchmark channel's rules, names or plots, and never ship a re-skin of our own episode.
2. **Kid-safe.** Main audience is children: no violence, gore, real danger shown as fun, scary imagery, mean-spirited jokes, brands, or Roblox names/tags/UI.
3. **Nothing goes public without the owner's yes in chat.** Uploads are created as Private (or Scheduled only after the yes). A request like "upload it" starts the gate; it is not the yes for going public.
4. **No "done" without evidence.** A rendered file, `studio/scripts/qa_check.py` output, and a contact sheet you looked at in this session.

## Human gates (the only times to stop and ask)

1. Plot pick (owner chooses from a pitch batch; skip if the owner said "you pick").
2. Final cut approval before public/scheduled.
3. Any spend: paid APIs, cloud, music licenses.
4. Character names, channel identity, anything that publishes under the owner's name.

Everything else: decide, do, report. Don't ask the owner which camera angle to use.

## Stage map

| Stage | Skill | Output | Agent time (target) |
|---|---|---|---|
| IDEATE | toothless-ideate | `stories/pitches-NNN.md` (25 pitches, scored) | 10 min per batch |
| SCRIPT | toothless-script | `stories/story-NNN.json` + `.md` | 15 min |
| PRODUCE | toothless-produce | `public/build/<id>/`, `src/stories/StoryNNN.tsx`, `out/<id>.mp4` | 30–60 min |
| QA | toothless-qa | QA report + contact sheet, fixes | 10–20 min |
| PUBLISH | toothless-publish | private uploads on YT/TikTok/FB + metadata | 15 min |
| LEARN | toothless-learn | `LOG.md` entry, registry metrics, pillar weights | 15 min weekly |

## Status board

Each episode's `status` in `stories/registry.json` moves: `pitched → picked → scripted → produced → qa-passed → approved → published → measured`. Update it at the end of every stage. A session that starts mid-pipeline continues from the status, not from scratch.

## Cost and speed

- Render locally (`--gl=angle`, ~30 s per 70 s clip on the owner's M5). Cloud fallback needs the owner's yes.
- TTS: Azure when `AZURE_SPEECH_KEY` is set, edge-tts otherwise (prototype only; not for posted clips).
- Batch work: pitch 25 at once, script 3–5 picked plots in one session, render all, QA all, one approval message for the batch.
