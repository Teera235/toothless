---
name: toothless-ideate
description: IDEATE stage - generate and score a batch of original "ในเมืองนี้… / บนโลกนี้…" plot pitches for the Toothless channel using the benchmark data and our own analytics. Use when the owner asks for plots, ideas, pitches, or the next batch of episodes.
---

# IDEATE: pitches that people want to watch

## Inputs (read, don't recall)

- `research/benchmark-matim-shorts.md` - what the benchmark channel's audience rewards (format only).
- `stories/registry.json` - our used world rules, pillars, and measured performance.
- `LOG.md` - lessons ("loops beat twists for pets", etc.).
- `characters/README.md` - cast A (narrator, sprout), C (curious little one), D (dog with bell), B (guest).

## Pillars (weights start here; toothless-learn re-weights them)

| Pillar | Start weight | Why |
|---|---|---|
| Everyone has their own X (companion object/creature) | 30% | strongest benchmark pattern (2.4–2.8M) |
| Pets and D | 25% | top two benchmark topics; D is our recurring pet |
| Family / friendship warmth | 20% | warm themes outperform |
| Small personal magic rule (time, weather, wishes) | 15% | 1.3–2.1M range |
| Festivals / seasons (Songkran, Loy Krathong, New Year, school days) | 10% | timely bumps; Thai-local angle the benchmark lacks |

Avoid: lying/prohibition rules, lonely or scary premises, punishment plots (all low in benchmark data), anything already in the registry.

## Pitch format (one line each, 25 per batch)

`#NN [pillar] Hook: "<one sentence, ≤ 14 words, starts ในเมืองนี้/บนโลกนี้/ในบ้านนี้>" · Turn: <A's problem> · Twist: <warm reversal or loop> · Cast: A/C/D/B · New assets: <props/sets needed>`

## Scoring (0–5 each, keep the table in the pitch file)

1. **Hook clarity**: a child gets the rule in one sentence.
2. **Want-to-know**: "what would MY X be?" or "what happens when…?"
3. **Twist warmth**: twist reframes the rule kindly; loop endings score +1.
4. **Cast fit**: uses A/C/D as themselves; D-centric stories get +1 while D is building recognition.
5. **Production cost** (inverse): reuses sets/props in `src/scene/` = 5, needs a new set = 2.
6. **Originality**: no rule overlap with registry or benchmark list = 5; same object with a different rule = 2; same rule = 0 (reject).

Sort by total. Mark the top 5 as recommended. If the owner said "you pick", take the top 3 and set their status to `picked`.

## Write

- `stories/pitches-NNN.md` (next number) and add each pitch to `stories/registry.json` with `status: "pitched"`, `pillar`, `rule`.
