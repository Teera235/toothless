---
name: toothless-learn
description: LEARN stage - weekly read of YouTube/TikTok/Facebook stats for published episodes (views, viewed-vs-swiped, average % viewed, subs gained), write a LOG.md entry, update registry metrics, and re-weight the IDEATE pillars. Use weekly, or when the owner asks how clips are doing or what to make next.
---

# LEARN: let the audience pick the next plots

## Collect (read-only)

- YouTube Studio → Content → Shorts, and each Short's Analytics (Reach/Engagement): views, **viewed vs. swiped away**, **average percentage viewed**, subscribers gained. Read through the owner's Chrome (claude-in-chrome) on the personal account; never change settings while reading.
- TikTok Studio / Meta Business Suite: views, average watch time, full-watch rate, follows.
- Later (when the owner sets up OAuth): YouTube Analytics API reports instead of Chrome.

Wait ≥ 72 h after publishing before judging a clip; Shorts often get a second wave.

## Record

- `stories/registry.json` → per episode `metrics: {date, yt: {...}, tt: {...}, fb: {...}}`, status `measured`.
- `LOG.md` → one dated entry per week: table of episodes, then 1–3 lessons written as rules ("Loop endings: avg viewed 92% vs 71% for twist endings, n=6"). Lessons need n ≥ 3 per side before they change behaviour.

## Re-weight

Benchmarks for Shorts (rough, check against our own data): viewed-vs-swiped ≥ 70% and avg viewed ≥ 80% means the hook and pacing work.

- Pillar with best median avg-viewed % and swipe rate: +5% weight (cap 40%).
- Pillar with worst: −5% (floor 5%; keep testing).
- If hooks lose (swiped > 40%), next batch tests a new hook-frame style before changing topics.

Write the new weights into `studio/skills/toothless-ideate/SKILL.md` only via a reviewed edit with the evidence in the commit message.
