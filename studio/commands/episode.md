---
description: Take picked plots all the way to QA-passed mp4s (script, voice, scene, render, QA)
---
Use the toothless skill, then for each episode with status "picked" (or the ids in: $ARGUMENTS) run toothless-script → story-critic → toothless-produce → toothless-qa without stopping between stages. Batch all audio builds first, then scenes, then renders. Finish by sending every QA-passed mp4 to the owner in one message with known issues. Do not upload.
