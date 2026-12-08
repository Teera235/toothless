# 3D scenes, blocky characters, rigging/animation and camera work for code-generated vertical cartoon Shorts (as of 9 Dec 2026)

Method note: GitHub stars, last-push dates, licenses and latest releases were read from the GitHub REST API (`api.github.com/repos/<owner>/<repo>` and `/releases/latest`) and the npm registry on 2026-12-09. Each repo row links to its GitHub page; the numbers are a snapshot from that day. Nothing was installed, cloned or run. Two primary pages (Adobe Mixamo FAQ and blender.org/lab/mcp-server) returned HTTP 403, so those facts come from search-indexed copies or secondary sources and are flagged.

## Q1. Engine choice: three.js/R3F vs Remotion+@remotion/three vs Blender vs Babylon.js vs Godot vs Unity/Unreal

### Takeaway
For blocky, toon-shaded characters rendered deterministically on cloud and written by an LLM agent, the best quality-for-effort pick is **Remotion + @remotion/three (React Three Fiber)**. It keeps the three.js plan but replaces the hand-built "fixed clock + puppeteer screenshot" loop with a maintained frame-accurate renderer: every frame is a pure function of `useCurrentFrame()`, audio/subtitle compositing is built in, and it is free for individuals and companies of up to 3 people. **Blender (bpy + `blender -b`)** is the quality ceiling (Eevee/Cycles, Freestyle, real rigs) but is heavier to run headless on Linux and harder for agents to debug. Godot Movie Maker is a deterministic, MIT-licensed middle option with a thinner tooling story. Unity/Unreal are overkill and carry license and EULA overhead for this use. Babylon.js is a capable alternative to three.js with no clear advantage here.

### Cited Findings
**Credibility snapshot (GitHub API, 2026-12-09)**
| Project | Stars | Last push | Latest release | License |
|---|---|---|---|---|
| [mrdoob/three.js](https://github.com/mrdoob/three.js) | 120,693 | 2026-12-08 | r187 (2026-10-30); npm `three` 0.187.0 | MIT |
| [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) | 34,224 | 2026-12-08 | v9.8.2 (2026-10-15) | MIT |
| [pmndrs/drei](https://github.com/pmndrs/drei) | 10,244 | 2026-12-08 | — | MIT |
| [remotion-dev/remotion](https://github.com/remotion-dev/remotion) | 78,452 | 2026-12-08 | v4.0.549 (2026-12-07); `@remotion/three` 4.0.549 | Custom "Remotion License" (source-available) |
| [BabylonJS/Babylon.js](https://github.com/BabylonJS/Babylon.js) | 26,612 | 2026-12-08 | 9.39.0 (2026-12-08) | Apache-2.0 |
| [godotengine/godot](https://github.com/godotengine/godot) | 121,784 | 2026-12-08 | 4.7.2-stable (2026-08-18) | MIT |
| [blender/blender](https://github.com/blender/blender) (GitHub mirror) | 23,260 | 2026-12-08 | tags up to v5.3.1 | GPL (API reports NOASSERTION) |

- **Remotion license:** free for individuals, for-profit organizations with up to 3 employees, and non-profits, including commercial video creation. Larger companies need a Company License. You may not resell a derivative of Remotion itself. The LICENSE also says the license "will slightly change" in Remotion 5.0 — [Remotion LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)
- **Remotion pricing (Company License):** "Remotion for Automators" costs $0.01 per render with a $100/month minimum and is aimed at batch and automated video products. "Remotion for Creators" costs $25/month per seat. The Free License covers individuals and companies of up to 3 people with unlimited commercial use — [remotion.dev/docs/license/pricing](https://www.remotion.dev/docs/license/pricing)
- **@remotion/three:** `<ThreeCanvas>` wraps an R3F Canvas so Remotion hooks such as `useCurrentFrame()` work inside it. The docs say to drive animation from the frame in markup rather than with R3F's `useFrame()`. A `<ThreeWebGPUCanvas>` option uses `WebGPURenderer` and supports TSL node materials. `<Sequence>` inside a ThreeCanvas needs `layout="none"`. Three.js "does not render with the default OpenGL renderer", so the docs recommend `angle`, which must be passed as `chromiumOptions: { gl: "angle" }` for SSR APIs (`renderMedia`, `renderFrames`, `renderMediaOnLambda`, and so on) — [remotion.dev/docs/three](https://www.remotion.dev/docs/three)
- **Godot Movie Maker:** offline, non-real-time rendering with "perfect" frame pacing, and output that is identical regardless of hardware. Output can be OGV, AVI (MJPEG, 4 GB limit) or a PNG sequence plus WAV (lossless, supports transparency). The CLI uses `--write-movie out.avi --fixed-fps 30 --quit-after N`. `--resolution` works only with certain stretch modes and is clamped to the display resolution. The docs do not say whether `--headless` works for movie writing, so headless/GPU requirements are **unverified** — [Godot docs: Creating movies](https://docs.godotengine.org/en/stable/tutorials/animation/creating_movies.html)
- **Blender headless:** Blender added true headless OpenGL (EGL) rendering on Linux in Aug 2022. It depends on `EGL_MESA_platform_surfaceless` and is Linux-only — [bf-blender-cvs commit mail](https://lists.blender.org/pipermail/bf-blender-cvs/2022-August/176810.html). An older workaround is `xvfb-run blender -b`, reported as "super slow" — [devtalk.blender.org thread (2.8 era, old)](https://devtalk.blender.org/t/blender-2-8-unable-to-open-a-display-by-the-rendering-on-the-background-eevee/1436). Open reports of "Unable to open a display" on headless Ubuntu — [projects.blender.org #77339](https://projects.blender.org/blender/blender/issues/77339). A render-farm vendor blog (Oct 2026, low credibility, internally inconsistent) claims that EEVEE Next without a GPU OpenGL driver falls back to software and is very slow or crashes — [iRender blog](https://irendering.net/eevee-next-headless-dilemma-cloud-render-farm-guide/). Cycles runs on CPU or CUDA/OptiX and does not need a display (general knowledge; not re-verified this session).
- **Unity/Unreal recorder:** not researched in depth this session (budget). Both need GPU instances, carry proprietary EULAs and ship large editors, which makes them a poor fit for agent-written, cloud-batched Shorts. **Unverified for 2026 pricing.**

### Inferences
- The three.js plan is sound, but building a custom "fixed clock + CCapture/puppeteer screenshots + FFmpeg" pipeline re-implements what Remotion already provides: frame-indexed rendering, parallel chunked rendering, audio muxing, and Lambda/Cloud Run renderers. For a 1–3 person Thai channel, Remotion's Free License applies. If the business grows past 3 employees, budget roughly $100+/month.
- The determinism pattern for agents is to write every animated value as `f(frame)` (interpolate/spring on frame). Never use `Date.now()`, `useFrame` deltas, `Math.random()` without a seed, or physics that steps on wall-clock time.
- Blender is worth it only if the look needs Cycles-quality lighting, Freestyle line art or complex rigs. For flat toon blocky figures, three.js toon materials plus outlines are sufficient.
- Babylon.js and three.js are comparable, but the LLM training corpus and the R3F/drei ecosystem are much larger for three.js (by star count), which favors agent-friendliness.

### Gaps
- No head-to-head benchmark (seconds per frame at 1080×1920) of Remotion/three on cloud CPU vs GPU vs Blender Eevee was found.
- Godot `--headless` combined with `--write-movie` is unverified. Headless mode likely uses a dummy renderer, which would produce no frames (unverified).
- Unity Recorder and Unreal Movie Render Queue 2026 licensing were not checked.

## Q2. Deterministic frame rendering and headless-Chrome WebGL problems

### Takeaway
Headless Chromium disables the GPU by default, and WebGL then either falls back to slow software rendering (SwiftShader/SwANGLE) or, in newer Chrome, fails unless software fallback is explicitly allowed. AWS Lambda has no GPU. On a cloud VM with a GPU, use Remotion `--gl=angle-egl` with Chrome for Testing. Without a GPU, use `--gl=swangle`, which works but is slow. For blocky low-poly scenes, CPU software rendering is likely acceptable but should be benchmarked.

### Cited Findings
- "By default in many cases, the GPU is disabled in headless mode", which causes a "significant slowdown". AWS Lambda "instances have no GPU". WebGL content (Three.js and similar) is GPU-accelerated — [remotion.dev/docs/gpu](https://www.remotion.dev/docs/gpu)
- Remotion `--gl` options: `swangle` for machines with no GPU ("might be slow"), `angle` on desktop, `angle-egl` on a cloud instance with a GPU. Headless-shell can be swapped for `chrome-for-testing` to use Linux GPU drivers. Headed mode needs a display server and is not available on Lambda, Cloud Run or Vercel — [remotion.dev/docs/gl-options](https://www.remotion.dev/docs/gl-options), [remotion.dev/docs/cli/gpu](https://www.remotion.dev/docs/cli/gpu), [remotion.dev/docs/chromium-flags](https://www.remotion.dev/docs/chromium-flags) (as summarized by search results; individual pages not fully fetched)
- Chromium: automatic WebGL fallback to SwiftShader is deprecated, and context creation "will soon fail" instead of falling back. In practice `--enable-unsafe-swiftshader` may be needed — [Chromium SwiftShader doc](https://chromium.googlesource.com/chromium/src/+/da170c2267b2201954efe1c8fa5d2d89ab09f7bf/docs/gpu/swiftshader.md)
- A Microlink blog post (June 2026) reports that `--use-angle=gl` (Mesa llvmpipe) cut three.js capture time from about 24 s to about 6 s on GPU-less servers versus SwiftShader. It needs an X display even in headless mode, and `--disable-gpu` forces SwiftShader back on. This came from a screenshot service, not Remotion — [microlink.io/blog/faster-webgl-screenshots](https://microlink.io/blog/faster-webgl-screenshots), [microlink.io/blog/webgl-without-a-gpu](https://microlink.io/blog/webgl-without-a-gpu)
- An anecdotal three.js forum report says `--use-cmd-decoder=passthrough` is faster than SwiftShader — [discourse.threejs.org: Running threejs on headless chromium using gpu](https://discourse.threejs.org/t/running-threejs-on-headless-chromium-using-gpu/18080)
- CCapture.js (fixed-time capture of canvas frames): [spite/ccapture.js](https://github.com/spite/ccapture.js), 3,786 stars, MIT, last push 2026-10-13 per GitHub API. It is an old library that hooks `requestAnimationFrame` and `Date`. Remotion also documents its own "Recorder", "Canvas Capture" and "WebCodecs" sections (seen in the site nav at [remotion.dev/docs/license/pricing](https://www.remotion.dev/docs/license/pricing)); their content was not read.

### Inferences
- Cloud options, from cheapest to fastest:
  1. Cloud Run or Lambda CPU-only with `swangle`. Easiest, but slow per frame; parallelize by chunking frames.
  2. A GPU VM (for example a T4/L4 spot instance) with `chrome-for-testing` and `--gl=angle-egl`.
  3. Blender Cycles on a CPU/GPU VM.
  For 70 s × 30 fps = 2,100 frames × 3–5 clips a week, even 1 s/frame on CPU is about 35 min per clip, likely acceptable. This is an estimate, not measured.
- Keep fps-independent timing in the scene code, and let the renderer, not wall-clock time, own time.

### Gaps
- No measured Remotion+three seconds-per-frame figures at 1080×1920 on Cloud Run were found.
- Whether Remotion's Cloud Run renderer supports GPU in Dec 2026 is unverified.

## Q3. Blocky character creation (procedural, MagicaVoxel, Blockbench, CC0 packs, AI 3D generators)

### Takeaway
The safest route, both for originality (no Roblox look-alike claims) and for agent control, is **procedural boxes in code**: a Group hierarchy of BoxGeometry with rounded edges, a palette of materials, and a face texture swapped per expression. Supplement it with **CC0 packs** (Kenney Blocky Characters, KayKit, Quaternius) for props and reference. Use Blockbench (GPL-3.0 app; your models are yours) for hand-made hero characters. AI 3D generators are unnecessary for blocky figures and bring license wrinkles: Meshy free output is CC BY 4.0, Tripo free-tier outputs are retained by Tripo, and the Hunyuan3D license excludes the EU, UK and South Korea.

### Cited Findings
- **Kenney "Blocky Characters":** 20 assets, "Animated", CC0 1.0. Released 2016-05-05, v2.0 updated 2025-06-10. The page does not list file formats — [kenney.nl/assets/blocky-characters](https://kenney.nl/assets/blocky-characters)
- **KayKit:** Series 5 lists 14 rigged, animated characters with .blend sources, CC0, no attribution required — [kaylousberg.itch.io/kaykit-series-5](https://kaylousberg.itch.io/kaykit-series-5). The KayKit Character Animations pack is CC0 and works with all KayKit characters — [opengameart.org](https://opengameart.org/content/kaykit-character-animations). Adventurers pack: [itch.io](https://kaylousberg.itch.io/kaykit-adventurers), [Godot Asset Library](https://godotengine.org/asset-library/asset/2129)
- **Quaternius Universal Base Characters:** CC0, glTF and FBX included — [quaternius.com](https://quaternius.com/packs/universalbasecharacters.html). The Ultimate Animated Character Pack's license and formats are **unverified** (a third-party guide says "Quaternius licence", FBX/OBJ/Blend) — [cinevva guide](https://app.cinevva.com/guides/free-rigged-3d-character-models)
- **Blockbench:** [JannisX11/blockbench](https://github.com/JannisX11/blockbench), 6,317 stars, GPL-3.0, last release v5.2.4 on 2026-11-30 (GitHub API). The GPL covers the app, not models you create (standard GPL interpretation, not verified against a Blockbench FAQ). glTF export and the built-in keyframe animator are widely documented but were **not re-verified this session**.
- **MagicaVoxel:** not checked this session (license is a proprietary freeware EULA; **unverified**).
- **Meshy:** free plan output is CC BY 4.0 (commercial use allowed with credit to Meshy). Paid plans include commercial use, and a help article says paid users own their assets — [docs.meshy.ai/webapp/pricing](https://docs.meshy.ai/webapp/pricing), [help.meshy.ai ownership](https://help.meshy.ai/en/articles/10137554-what-is-the-ownership-of-the-generated-models), [help.meshy.ai commercial](https://help.meshy.ai/en/articles/9992001-can-i-use-my-generated-assets-for-commercial-projects). Conflict: a competitor (Tripo) blog claims Meshy's Terms §3.2 (Sept 2026) retain rights over free output — [tripo3d.ai blog](https://www.tripo3d.ai/blog/meshy-capabilities-and-commercial-terms) (biased source; unverified)
- **Tripo:** commercial use requires a paid plan. Under Terms §5.2.1, Tripo "retains all rights" to free-user inputs and outputs — [tripo3d.ai help](https://www.tripo3d.ai/help/privacy-policy/can-i-use-models-commercially), [Tripo Terms](https://www.tripo3d.ai/terms)
- **Hunyuan3D-2:** [GitHub](https://github.com/Tencent-Hunyuan/Hunyuan3D-2), 15,712 stars, last push 2025-10-28 (stale). Licensed under the "Tencent Hunyuan 3D 2.0 Community License": the territory excludes the EU, UK and South Korea (Thailand is not excluded). Products above 1M MAU need a separate license. Outputs may not be used to improve other AI models. "Tencent claims no rights in Outputs". Hong Kong law applies — [LICENSE](https://github.com/Tencent-Hunyuan/Hunyuan3D-2/blob/main/LICENSE). Hunyuan3D-2.1 repo: 4,686 stars, last push 2025-10-17 — [GitHub](https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1)
- **TRELLIS:** [microsoft/TRELLIS](https://github.com/microsoft/TRELLIS), 14,513 stars, MIT, last push 2026-10-27. [microsoft/TRELLIS.2](https://github.com/microsoft/TRELLIS.2), 13,556 stars, MIT, last push 2026-07-10 (GitHub API). Licenses of the model weights and training data were not checked (**unverified**).

### Inferences
- AI-generated meshes are dense and unrigged, while blocky figures need about 6–10 boxes. Procedural code is simpler, deterministic and fully original. AI generators fit props and backgrounds better, if they fit anywhere.
- Copyright and trademark risk: avoid the Roblox-specific silhouette combo (the "noob" yellow head, blue torso, green legs palette; the Roblox logo; the "R" tilted square; the "Oof" sound). Vary proportions: for example, a big head about 1.2× torso width, a stubby neck, rounded bevels, and a distinctive face style. This is design advice, not legal advice.
- CC0 packs carry no attribution or commercial risk, but other channels may use the same assets. Recolor or modify them for distinctiveness.

### Gaps
- MagicaVoxel EULA text not fetched.
- Kenney Blocky Characters file formats are not shown on the page (likely FBX/GLB/OBJ; unverified).
- TRELLIS weight license unverified.

## Q4. Rigging and animation (code rigs, Mixamo, Blockbench, AI text-to-motion, lip-sync)

### Takeaway
Blocky toy figures need no skinning. A **rigid hierarchical rig in code** works: Groups for hips, torso, head, arms and legs, with pivots at the joints. Procedural walk, wave, jump and idle cycles are written as `sin(frame)` curves plus easing, which is deterministic and trivially agent-editable. Mixamo is royalty-free for commercial films but requires an Adobe account, auto-rigs only humanoid meshes, and is awkward for rigid box figures. For mouths, use **Rhubarb Lip Sync (MIT)** with the language-independent phonetic recognizer, or amplitude-driven mouth open/close for Thai voice. Swap mouth textures on the face plane.

### Cited Findings
- **Mixamo:** characters and animations are royalty-free for personal, commercial and non-profit projects, including films and games. Raw character and animation files may not be redistributed, and Mixamo content may not be used to train ML models. The auto-rigger is humanoid-only, and community threads report frequent upload failures. No official 2026 statement on AI-video use was found — [Adobe helpx Mixamo FAQ (403 on direct fetch; content via search index)](https://helpx.adobe.com/au/creative-cloud/faq/mixamo-faq.html), [Adobe community Mixamo licensing FAQ (2022)](https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775)
- **Rhubarb Lip Sync:** MIT, and "the resulting lip sync data belongs to you alone" — [LICENSE.md](https://github.com/DanielSWolf/rhubarb-lip-sync/blob/master/LICENSE.md). Uses 6 basic mouth shapes A–F plus optional G, H and X. PocketSphinx recognition is English-only; the `phonetic` recognizer is language-independent but less precise. Input is WAV or Ogg; output is TSV, XML or JSON. CLI: `rhubarb -o out.json -f json -r phonetic voice.wav` — [GitHub README](https://github.com/DanielSWolf/rhubarb-lip-sync). Repo: 2,863 stars, last push 2026-12-07, latest release v1.14.0 (2025-04-03) per GitHub API.
- **Text-to-motion:** HY-Motion 1.0 (Tencent) is a billion-parameter flow-matching text-to-motion model with SMPL-H skeleton output — [arXiv 2512.23464](https://arxiv.org/abs/2512.23464). Repo: [Tencent-Hunyuan/HY-Motion-1.0](https://github.com/Tencent-Hunyuan/HY-Motion-1.0), 2,745 stars, last push 2026-11-13, license "Other" (NOASSERTION) per GitHub API. A SourceForge mirror claims MIT, which conflicts with the API and is **unverified** — [SourceForge](https://sourceforge.net/mirror/hy-motion-1-0). SMPL-family body-model licenses are separate and typically non-commercial (unverified this session).
- **Older text-to-motion repos (stale):** [MoMask](https://github.com/EricGuo5513/momask-codes), 1,361 stars, last push 2024-09. [Motion Diffusion Model](https://github.com/GuyTevet/motion-diffusion-model), 4,170 stars, last push 2025-10. Both have MIT code but are trained on HumanML3D/AMASS-derived data (commercial use of data/weights **unverified**).

### Inferences
- Text-to-motion produces humanoid SMPL-H motion, which would need retargeting onto a 6-box rig. It is overkill and legally murky (SMPL and AMASS licenses) for a kids' channel. A library of about 20 hand-coded procedural clips (walk, run, jump, wave, cheer, sit, point, think, laugh, fall) plus cross-fades covers most Shorts beats.
- Thai lip-sync: Rhubarb's English recognizer won't fit Thai, so use `-r phonetic`, or simply map RMS amplitude to 3 mouth states (closed, half, open). Blocky faces tolerate low fidelity, and amplitude-driven mouths are the cheapest deterministic option.

### Gaps
- Blockbench animation export into glTF and three.js AnimationMixer compatibility was not verified this session.
- The current Mixamo terms page (EULA) could not be fetched directly (403).

## Q5. Camera: shot grammar for Shorts and libraries

### Takeaway
In a frame-deterministic pipeline, camera moves are best authored as data: a shot list of `{start, end, type, target, from, to, ease}` interpolated per frame. camera-controls is maintained but built for interactive use. Theatre.js has effectively stalled (last commit April 2024, last npm release May 2024), so avoid it as a dependency.

### Cited Findings
- [yomotsu/camera-controls](https://github.com/yomotsu/camera-controls): 2,461 stars, MIT, last push 2026-10-21, latest release v3.1.2 (2025-11-17), per GitHub API.
- [theatre-js/theatre](https://github.com/theatre-js/theatre): 13,281 stars, Apache-2.0 (the core is Apache-2.0; studio licensing was not verified), last commit 2024-04-11 ("Add the 1.0 notice"), npm `@theatre/core` latest 0.7.2 published 2024-05-19 (GitHub API and npm registry).
- drei provides camera helpers (`PerspectiveCamera`, `CameraControls` wrapper); not individually verified — [pmndrs/drei](https://github.com/pmndrs/drei)

### Inferences
- Suggested Shorts shot grammar (craft convention, not sourced):
  - Hook in the first 1–2 s with a close-up or a fast push-in.
  - Cut or change the shot every 2–4 s.
  - Keep the subject in the center-upper third of the 9:16 frame, clear of the YouTube UI at the bottom (~20%) and right side (~15%).
  - Use medium shots for dialogue and wide shots only for establishing.
  - Use whip-pans or zoom-punch transitions, and a slight handheld wobble via seeded noise.
- Theatre.js's visual sequencer would be the most "editor-like" option, but its inactivity is a maintenance risk. Plain code (`interpolate(frame, [a, b], [x, y], {easing})` in Remotion) is more agent-friendly anyway.

### Gaps
- No authoritative source on YouTube Shorts safe-zone pixel dimensions was fetched in this sub-task (other researchers may cover it).

## Q6. Toon look (three.js and Blender)

### Takeaway
In three.js, use `MeshToonMaterial` with a 3–4 step gradient map, plus outlines. With WebGLRenderer, outlines come from `OutlineEffect` or an inverted-hull mesh. With WebGPURenderer, use `ToonOutlinePassNode`, which is itself inverted hull. Blocky geometry makes this look clean. Blender offers Freestyle and Line Art (Grease Pencil) and the solidify-flipped-normals inverted hull, with Eevee Shader-to-RGB ramps, at higher setup cost.

### Cited Findings
- `OutlineEffect` provides outlines for toon shaders and works only with WebGLRenderer — [threejs.org/docs OutlineEffect](https://threejs.org/docs/pages/OutlineEffect.html)
- With WebGPURenderer, use `ToonOutlinePassNode`. It outlines only objects with `MeshToonMaterial` or `MeshToonNodeMaterial`, and is implemented with BackSide rendering and negated normals (inverted hull) — [threejs.org/docs ToonOutlinePassNode](https://threejs.org/docs/pages/ToonOutlinePassNode.html.md)
- A forum pitfall: OutlineEffect did not appear after switching a loaded GLB's materials to MeshToonMaterial (you must render through `effect.render`) — [discourse.threejs.org](https://discourse.threejs.org/t/outline-effect-not-work-use-with-meshtoonmaterial/40961). For style discussion and LDraw-like edges (gkjohnson), see [discourse.threejs.org thread](https://discourse.threejs.org/t/how-to-create-this-smooth-cartoon-style-with-outlines-in-three-js/60862)
- Remotion's `<ThreeWebGPUCanvas>` supports TSL node materials, which would enable ToonOutlinePassNode inside Remotion — [remotion.dev/docs/three](https://www.remotion.dev/docs/three)
- Grease Pencil objects have historically broken command-line Cycles renders (old 2.8x-era bugs) — [projects.blender.org #75952](https://projects.blender.org/blender/blender/issues/75952)

### Inferences
- Recommended three.js look: MeshToonMaterial with a gradient map (NearestFilter), one key directional light with soft shadows (PCFSoft), hemisphere fill, a saturated kid-friendly palette, inverted-hull outlines about 0.02–0.04 units on characters only, and optional SMAA/FXAA. Test WebGPU in headless Chrome before committing to it; WebGL2 is the safer default for headless rendering (**unverified** for WebGPU on cloud).
- Blender Freestyle and Line Art give higher-quality lines but add render time and the headless risks above.

### Gaps
- No Blender 5.x Freestyle or Line Art docs were fetched this session.

## Q7. Agent-friendliness (MCP servers, LLM-authored code) and examples

### Takeaway
three.js/R3F and Remotion are the most LLM-friendly options: plain TypeScript, a huge training corpus, and code that is deterministic and diffable. Remotion's docs nav also lists an "MCP server" page. Blender has a very popular community MCP (`ahujasid/mcp-for-blender`, GPL-3.0, about 37.9k stars) and reportedly an official experimental "Blender Lab" MCP. Both execute LLM-generated Python inside Blender without guards, a real security risk on cloud runners. No well-documented public case study of a fully code-generated 3D cartoon Shorts channel was found.

### Cited Findings
- [ahujasid/mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) (formerly `ahujasid/blender-mcp`; GitHub API returns "Moved Permanently"): "Community plugin to control Blender 3D with any LLM of your choice. Not affiliated with the official Blender Foundation." 37,921 stars, GPL-3.0, last push 2026-12-08 (GitHub API).
- Official **Blender Lab MCP server**: per secondary sources, it requires Blender 5.1+ plus an add-on (v1.0.3, 2026-09-11). The blender.org page reportedly warns that it "will execute LLM generated code in Blender without any guards in place", and a VM is recommended. The direct fetch of [blender.org/lab/mcp-server](https://www.blender.org/lab/mcp-server/) returned 403, so details come via [mcpservers.org](https://mcpservers.org/servers/blender-mcp) and [developersdigest.tech](https://www.developersdigest.tech/mcp-servers/blender-mcp) (**partially unverified**).
- Remotion's docs navigation includes "MCP server", "Recorder", "Canvas Capture", "Cloud Run" and "WebCodecs" pages (seen in page nav) — [remotion.dev/docs/license/pricing](https://www.remotion.dev/docs/license/pricing)

### Inferences
- MCP is designed for interactive control of a live Blender GUI session. For an unattended cloud pipeline, have the agent write versioned bpy scripts or R3F components and render with `blender -b script.py` or `remotion render`. That is reproducible and needs no live MCP.
- Security: run any LLM-generated scene code in an isolated container without credentials, pin npm/pip dependencies, and do not let MCP servers run on hosts that hold YouTube upload tokens.

### Gaps
- No concrete public examples (YouTube channels, Reddit posts or dev blogs) of people producing code-generated 3D cartoon Shorts were found within the tool budget. The search for Reddit/dev-blog case studies returned only technical GPU threads.
