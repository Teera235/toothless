# Scripting & Claude/agent tooling for blocky "In This Town" story Shorts (research as of 2026-12-09)

Method note: I read web pages only. Nothing was installed, cloned, downloaded or run. GitHub pages fetched through WebFetch often did NOT show last-commit dates. Where a date is missing, it is marked "date unverified". Star counts are as rendered on the day of fetch (2026-12-09) unless an aggregator is named.

## Q1. Which Claude Code skills / Agent Skills / plugins exist for this format, and is there a public trace of "In This Town" / "blocky-shorts"?

### Takeaway
Yes. Both names have many public traces. By late 2026 "In This Town" Claude skills are a crowded niche: about 6 free GitHub repos plus paid kits. "blocky-shorts" is a skill name that is being re-uploaded as ZIPs by many unrelated GitHub accounts and pushed through YouTube tutorials that link to Google Drive or Telegram. No canonical author could be found, so a Drive copy from an unknown person has no verifiable provenance. The closest match to the creator's planned stack (three.js + headless Chrome/FFmpeg, original blocky characters, no Roblox assets) is playlikemen/roblox-reels-skill (three.js in Remotion) or the VisualizeMy three.js method. For scripting only, viewgum/in-this-town-story-skill is the most focused option.

### Cited Findings

**"In This Town" skills: free, open source**
- **laSenu/roblox-in-this-town**: the most-starred one. 141 stars, 30 forks, 1 open issue, MIT, only 1 commit (date unverified). It is a knowledge skill: rules, a style menu, about 75 solved pitfalls. It ships no code, characters or maps; Claude builds a toolkit with the user in the first session. It requires Claude Code, **Roblox Studio with its built-in MCP server**, Python 3.10+ and ffmpeg, and was tested on Windows. Poor fit: it depends on Roblox Studio, which brings Roblox platform/asset entanglement. — [GitHub](https://github.com/laSenu/roblox-in-this-town)
- **zaidaslamonline-dev/Heyo-freach** has the identical description to laSenu's repo, so it looks like a copy or re-upload (relation unverified). — [GitHub](https://github.com/zaidaslamonline-dev/Heyo-freach)
- **playlikemen/roblox-reels-skill**: 16 stars, 5 forks, 8 commits, MIT (date unverified).
  - Bundles several skills, including MIT skills from laSenu, mromidev and fahniazz: "In this town" shorts, cartoon 3D shorts, word-synced captions, Minecraft shorts, and 2D cutout explainers.
  - Renders with **three.js inside Remotion, locally, with no GPU and no AI video generator**. Voice is local Kokoro TTS; captions use faster-whisper. Needs Node 20+, ffmpeg, Python 3.10+.
  - Ships `install.sh` (run as curl | bash), `build.sh` and Python/Node scripts.
  - Characters are "original blocky characters", and the repo carries a non-affiliation disclaimer for Roblox, Mojang and Microsoft. No Thai mention.
  - — [GitHub](https://github.com/playlikemen/roblox-reels-skill)
- **vladgermanyuk/in-this-town-3d**: 0 stars, 1 commit, MIT code. Uses Blender 4.2+, ffmpeg, whisper.cpp (large-v3-turbo model, about 550 MB), about 210 MB of Poly Haven CC0 assets, and an ElevenLabs API key (about 3,000 characters per Short).
  - Output: 1080×1920 at 60 fps, about 2 minutes long. Rendering takes about 1.5 hours on an M-series Mac.
  - The author says it was "built from measured patterns in 318 Shorts". It uses only its own characters, and the README tells users to say "Roblox-style".
  - — [GitHub](https://github.com/vladgermanyuk/in-this-town-3d)
- **viewgum/in-this-town-story-skill**: script-writing only. 8 stars, 2 forks, 4 commits, **CC BY 4.0** (attribution to "ViewGum" required), date unverified.
  - Contents: an 11-beat structure (trouble at about 35% of runtime, idea at about 64%, twist at about 74%), a 5-question "rule test", 7 twist kinds, and a Node `check.mjs` pace/line checker (about 264 wpm, median sentence about 7 words).
  - The checker fails scripts that end on a dream, a moral, "part two" or a follow request.
  - — [GitHub](https://github.com/viewgum/in-this-town-story-skill)
- **"Town Story Engine"** is a forum post presenting an MIT skill pack in which Claude writes, stages, voices and renders in Blender. Unverified beyond the post. — [facelesscorner.com](https://facelesscorner.com/threads/town-story-engine-make-in-this-town-roblox-story-shorts-with-claude-skills-guide-pack.382/)
- A YouTube tutorial titled "Make Viral Roblox Story Shorts with 1 Claude Skill (Free Skill)" exists. Content not reviewed. — [YouTube](https://www.youtube.com/watch?v=Y8ynkC07QFc)

**"In This Town" skills: paid / commercial**
- **Blocktown Studio**: a course plus "Blocktown Claude skill".
  - Price: $49.99 list, $29.49 launch price, one-time payment.
  - Requires Claude Pro (about $20/month), ElevenLabs and Blender, with an optional rented PC.
  - Self-reported results: 13M views in 4 days and 62M views in 28 days, plus TikTok payout screenshots (Nov 4 to Dec 1, 2026). The page says results are "not typical or guaranteed".
  - The page is not affiliated with Roblox or Anthropic. Its lesson list renders duplicated and scrambled, so treat it with caution.
  - — [blocktownstudio.com](https://blocktownstudio.com/)
- **VisualizeMy guide** (Nov 24, 2026):
  - Claude writes **one HTML file drawing the town with three.js**. Claude Code then renders frames with **headless Chrome + FFmpeg**. This is essentially the creator's planned stack.
  - It sells a Studio Kit ($39.99, $9.99 for the first 100 buyers) and a Town Kit ($19, waitlist).
  - — [visualizemy.com](https://visualizemy.com/guides/how-to-make-in-this-town-videos)
- A Topmate listing "In This Town Skill (Claude…)" by Aniket Patil is a paid skill. Details unverified. — [topmate.io](https://topmate.io/themiloshoww/2427102)
- SaaS alternatives that are not skills:
  - Clippie connects to Claude and generates "3D story" Roblox-look shorts. — [clippie.ai](https://clippie.ai/in-this-town-videos)
  - Renoise has an "In this town AI" feature. — [renoise.ai](https://renoise.ai/features/in-this-town-ai)
  - Revid.ai has a "roblox-story" category. — [revid.ai](https://www.revid.ai/category/roblox-story)

**Public traces of "blocky-shorts"**
- **Fryingcasie/claude-blocky-shorts-skill**: release v3.0, titled "Ready-to-Upload Claude Skill (.ZIP) [Download Here]", dated 22 Nov (year not shown).
  - No author attribution or license is visible, and the asset list failed to load. The "[Download Here]" bait-style title is a red flag.
  - Describes itself as a skill for 9:16 blocky Roblox-style animated Shorts with voice sync, captions and SFX.
  - — [GitHub release](https://github.com/Fryingcasie/claude-blocky-shorts-skill/releases/tag/v3.0)
- **jaewonjung297/shortsbot**: 0 stars, 16 commits.
  - Contains `.claude/skills/blocky-shorts/SKILL.md`, which it calls MIT-licensed, but names no original author.
  - Pipeline: a Reddit post becomes a 65–85 s 1080×1920 video. Claude writes spec.json, Kokoro TTS voices it, pycairo + ffmpeg render it, audio is normalized to -14 LUFS, and the result goes to the TikTok Content Posting API as a draft.
  - It has `in_this_town` and `reddit_story` modes. An experimental `blocky/` renderer uses Remotion + three.js.
  - — [GitHub](https://github.com/jaewonjung297/shortsbot)
- **shohanurshamimsium/blockyshorts-local**: an offline web app that turns a voiceover + SRT into blocky 3D "In this world…" shorts at 1080×1920. "No AI model, no cloud". Its renderer derives from a "Roblox Blocky" skill package, with patches. — [GitHub](https://github.com/shohanurshamimsium/blockyshorts-local)
- **Other accounts host blocky-shorts ZIPs/folders** at versions v1.1.2, v1.2.0 and v1.4.0, with generic repo names like "skill", "skillss", "skill-file" and "graph". These are unverified re-uploads. — [Ber906/skill](https://github.com/Ber906/skill), [Ber906/skillss](https://github.com/Ber906/skillss), [manann321/skill-file](https://github.com/manann321/skill-file), [budzbuzz179-web/graph](https://github.com/budzbuzz179-web/graph) (search summary; individual pages not fetched)
- **YouTube tutorials link "free" blocky skill downloads through Google Drive / Telegram.** — [YouTube n9CSW5PvJNI](https://www.youtube.com/watch?v=n9CSW5PvJNI), [YouTube 7wlkg-_ASxo](https://www.youtube.com/watch?v=7wlkg-_ASxo) (link targets per search summary; not opened)

**General video skills (not blocky-specific)**
- **Remotion official Agent Skills** are instruction packs that teach agents Remotion conventions. Rendering still goes through the Remotion CLI.
  - Install options: `npx remotion skills add` (installs to `.agents/skills`, with `.claude/skills` symlinked), or the official Claude Code plugin (`claude plugin marketplace add remotion-dev/claude-code-plugin`, then `claude plugin install remotion@remotion`), or `npx skills add remotion-dev/skills`.
  - — [remotion.dev/docs/ai/skills](https://www.remotion.dev/docs/ai/skills), [remotion.dev/skills](https://www.remotion.dev/skills), [Tella guide](https://www.tella.com/blog/how-to-use-remotion-agent-skills-with-claude-code)
  - A Japanese guide reports about 13 skills in the collection by late 2026 (secondary source). — [issoh.co.jp](https://www.issoh.co.jp/md/tech/12300)
- **Remotion licensing**: company-license terms live at the pricing page and were not read in detail. — [remotion.dev/docs/license](https://www.remotion.dev/docs/license)
- **Anthropic's own open-source skills repo** (github.com/anthropics/skills) is cited by Anthropic as the source for its skills. The docs list only the Claude API skill there, and nothing video-specific. — [Anthropic docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)

### Inferences
- The "In This Town" format went viral around Nov 2026. VisualizeMy's guide is dated Nov 24, Blocktown's metrics run Nov 4 to Dec 1, and many forks and re-uploads appeared at the same time. This is a gold-rush pattern, with low-star clones, paid kits, and Drive/Telegram ZIP distribution.
- The skill offered to the user ("In This Town" / "blocky-shorts" via Google Drive, from an unknown person) almost certainly belongs to this re-upload ecosystem. Its true author, version and integrity cannot be established. MIT-licensed GitHub repos with readable source are strictly safer starting points, but even those should be read file by file before use.
- Of the open options, only the three.js-based ones (playlikemen; VisualizeMy method; shortsbot `blocky/`) match the planned three.js + headless Chrome + FFmpeg stack. laSenu's requires Roblox Studio, which conflicts with "no Roblox assets/trademarks". in-this-town-3d requires Blender.
- None of the skills found mentions Thai narration or Thai word-level captions. Thai word segmentation for captions (Thai has no spaces) will be custom work regardless.

### Gaps
- Last-commit dates for all GitHub repos above were not rendered by the fetch tool. They are unverified.
- The actual content of the Google-Drive "In This Town / blocky-shorts" skill offered to the user is unknown, and per instructions it was not downloaded. No original author of "blocky-shorts" could be identified.
- The Fryingcasie release assets failed to load, so file types are unknown.
- Remotion company-license thresholds and prices were not confirmed in this pass.
- No skills.sh / claudemarketplaces.com listing specifically for blocky shorts was confirmed.

## Q2. Which MCP servers are relevant, and what are their risks?

### Takeaway
For a code-rendered three.js pipeline, MCP servers are mostly optional. The ones that matter are ElevenLabs (official), optionally Blender-MCP, an FFmpeg wrapper, and a YouTube uploader. Only ElevenLabs and Roblox have vendor-official servers. FFmpeg and YouTube upload servers are all community-built and unaudited. Blender-MCP runs arbitrary Python.

### Cited Findings
- **ElevenLabs MCP (official)**: github.com/elevenlabs/elevenlabs-mcp, MIT, Python, about 1.5k stars per listings, about 24 tools, installed via `uv`, published on PyPI as `elevenlabs-mcp`. — [GitHub](https://github.com/elevenlabs/elevenlabs-mcp), [ElevenLabs blog](https://elevenlabs.io/blog/introducing-elevenlabs-mcp), [PyPI](https://pypi.org/project/elevenlabs-mcp)
- **Blender MCP (ahujasid)**:
  - Stars: about 32.4k to 34.4k stars between Oct 26 and Nov 14, 2026 per Enterprise DNA, and 28.6k on Sep 15, 2026 per Star History. — [Enterprise DNA](https://enterprisedna.co/directories/mcp/ahujasid-blender-mcp), [Star History](https://www.star-history.com/ahujasid/blender-mcp)
  - Reportedly renamed to "MCP for Blender" (ahujasid/mcp-for-blender) in Sep 2026. — [StraySpark blog](https://www.strayspark.studio/blog/is-blender-mcp-safe-security-guide-2026), [PyPI](https://pypi.org/project/blender-mcp)
  - The `execute_blender_code` tool runs arbitrary Python without a sandbox. — [DEV Community](https://dev.to/grove_chatforest/blender-mcp-server-ai-powered-3d-modeling-with-a-security-trade-off-4d6g)
  - A third-party blog claims 4 CVEs in 2026, none rated high or critical. This claim is unverified against the CVE database. — [StraySpark](https://www.strayspark.studio/blog/is-blender-mcp-safe-security-guide-2026)
- **Roblox Studio MCP (official)**: Roblox/studio-rust-mcp-server is the reference implementation. Current Roblox docs say the MCP server is now **built into Studio** (Assistant → Manage MCP Servers). The community fork Chrrxs/robloxstudio-mcp is MIT. It is only relevant if using Roblox Studio, which this channel should avoid for IP reasons. — [GitHub](https://github.com/Roblox/studio-rust-mcp-server), [Roblox docs](https://create.roblox.com/docs/studio/mcp), [DevForum](https://devforum.roblox.com/t/introducing-the-open-source-studio-mcp-server/3649365), [Chrrxs fork](https://github.com/Chrrxs/robloxstudio-mcp)
- **FFmpeg MCP servers**: there is no official FFmpeg-project server. Community ones include `mcp-ffmpeg` (PyPI), `ffmpeg-mcp-server` (npm; it includes a raw-command tool) and egoist/ffmpeg-mcp. — [PyPI mcp-ffmpeg](https://pypi.org/project/mcp-ffmpeg/), [Socket: ffmpeg-mcp-server](https://socket.dev/npm/package/@ash_j1997/ffmpeg-mcp-server), [egoist/ffmpeg-mcp README](https://cdn.jsdelivr.net/gh/egoist/ffmpeg-mcp@main/README.md)
- **YouTube upload MCP servers**: there is no official Google server. Community options are `mcp-youtube-uploader` (npm, OAuth2), anwerj/youtube-uploader-mcp (playlists, thumbnails, subtitles, scheduling; needs a Google OAuth client secret), maagpi-youtube-mcp, and Zernio (hosted, billed API). — [unpkg README](https://app.unpkg.com/mcp-youtube-uploader@1.3.0/files/README.md), [mcpservers.org anwerj](https://mcpservers.org/en/servers/anwerj/youtube-uploader-mcp), [Zernio](https://zernio.com/youtube-mcp)
- **short-video-maker** (an automation app that also exposes MCP endpoints) is covered in Q3.
- **Claude Code ignores `allowed-tools`, `hooks` and `!` commands in skills delivered through MCP**, so MCP-provided skills cannot pre-run shell. — [Claude Code skills docs](https://code.claude.com/docs/en/skills)

### Inferences
- A three.js + headless Chrome + FFmpeg pipeline needs no MCP. Claude Code can call node, ffmpeg and puppeteer directly. Each added community MCP server, especially an uploader holding YouTube OAuth tokens or an FFmpeg server with a raw-command tool, adds attack surface with little gain.
- If upload automation is wanted, the official YouTube Data API via the creator's own script is likely safer than an unaudited MCP server.

### Gaps
- A three.js-specific MCP server was not searched in depth. None surfaced.
- GitHub stars and last commits for the FFmpeg and YouTube MCP servers were not verified.
- I found no authoritative MCP tool-poisoning incident specific to these servers.

## Q3. Open-source "AI shorts / faceless video automation" repos: fit for 3D blocky cartoons?

### Takeaway
The big repos (MoneyPrinterTurbo, ShortGPT, short-video-maker) assemble stock footage + TTS + captions. They do not animate characters, so their fit for a blocky 3D story cartoon is poor. They are useful only as references for caption, TTS and assembly code. The blocky-specific repos in Q1 are a much better fit.

### Cited Findings
- **MoneyPrinterTurbo (harry0703)**:
  - Star counts: about 138.7k stars per a dev.to post (Nov 4, 2026); about 100.7k on Star History (Jul 31, 2026).
  - Turns a keyword or topic into a short video from stock footage, TTS and subtitles. Weak at long-form.
  - Star counts come from secondary sources and are unverified on GitHub.
  - — [dev.to](https://dev.to/creeta/101k-stars-and-cant-do-long-form-moneyprinterturbos-limit-26jk), [Star History](https://www.star-history.com/harry0703/moneyprinterturbo), [README](https://raw.githubusercontent.com/harry0703/MoneyPrinterTurbo/v1.3.11/README-en.md)
- **FujiwaraChoki/MoneyPrinter**: about 14.2k stars per Star History (Nov 22, 2026). — [Star History](https://www.star-history.com/fujiwarachoki/moneyprinter)
- **ShortGPT**: about 7.8k stars, MIT, from a single undated secondary source (unverified). — [search result: libhunt/aggregator](https://www.libhunt.com/r/MoneyPrinterTurbo)
- **gyoridavid/short-video-maker**: 1.5k stars, 476 forks, MIT, **archived (read-only)**.
  - Pipeline: Kokoro TTS + Whisper captions + Pexels footage + Remotion.
  - Exposes MCP (`create-short-video`, `get-video-status`) and REST.
  - Narration is **English only**, because kokoro-js lacks other languages, which makes it unusable for Thai as-is.
  - — [GitHub](https://github.com/gyoridavid/short-video-maker)
- **shortsbot** (see Q1) shows a Claude-driven blocky pipeline with Kokoro TTS and a TikTok draft upload. — [GitHub](https://github.com/jaewonjung297/shortsbot)

### Inferences
- Stock-footage generators cannot produce consistent original blocky characters. At best they help with the caption, audio-mix and upload stages.
- Kokoro-based pipelines are likely English-centric. Thai voice will probably require ElevenLabs or another Thai-capable TTS (support unverified here).

### Gaps
- AI-Youtube-Shorts-Generator was not checked. It is a clip-from-long-video tool by its name, with stars and date unverified.
- Last-commit dates for MoneyPrinterTurbo and ShortGPT were not verified directly on GitHub.
- Thai support in ElevenLabs and Kokoro was not verified in this pass.

## Q4. How real creators make Roblox-style / blocky story shorts in 2026

### Takeaway
Four routes coexist:
1. Roblox Studio driven by Claude via the Studio MCP (the original trend look).
2. Blender driven by a Claude skill (Blocktown, in-this-town-3d).
3. Code: three.js in one HTML file or in Remotion, rendered by headless Chrome/FFmpeg (VisualizeMy, playlikemen).
4. Prompt-to-video SaaS or AI video models (Clippie, Renoise, Revid).

ElevenLabs narration plus one-word bold captions is the common voice/caption pattern. Sources consistently warn against using Roblox logos, avatars or assets.

### Cited Findings
- The trend was originally animated inside Roblox. AI video models from a text prompt plus a character image are an alternative. The source warns not to copy Roblox logos, avatars or game assets. — [Oakgen](https://oakgen.ai/blog/in-this-town-roblox-meme-ai-video)
- A tutorial lists Roblox Studio + Claude Code + a screen recorder. — [videohighlight summary of YouTube qGhhl_mp5Pk](https://videohighlight.com/v/qGhhl_mp5Pk)
- **VisualizeMy method (Nov 24, 2026)**:
  - Tools: Claude-written three.js HTML, with MP4 output via Claude Code + headless Chrome + FFmpeg, or via screen-recording an artifact.
  - Voice: ElevenLabs (voices "Liam" and "Drew") or the creator's own voice.
  - Captions: one word at a time, large white letters with a dark outline, the key word in yellow, never over faces.
  - Length: the author's videos run 33–34 s; popular TikTok examples in Nov 2026 ran about 1–4 min.
  - Monetization note: TikTok Creator Rewards pays for original videos over 1 minute.
  - — [visualizemy.com](https://visualizemy.com/guides/how-to-make-in-this-town-videos)
- Blocktown's route uses Blender + Claude skill + ElevenLabs. It states TikTok Creator Rewards eligibility as 18+, 10K followers, 100K views in 30 days, and videos over 1 minute. — [blocktownstudio.com](https://blocktownstudio.com/)
- in-this-town-3d uses Blender with 2-min, 60 fps output and about 1.5 h renders on an M-series Mac. — [GitHub](https://github.com/vladgermanyuk/in-this-town-3d)
- SaaS route: Clippie (via Claude chat) and Renoise. Clippie states it is "not affiliated with or endorsed by Roblox Corporation; the name describes the art style". — [Clippie](https://clippie.ai/in-this-town-videos), [Renoise](https://renoise.ai/features/in-this-town-ai)

### Inferences
- The code route (three.js) the creator plans is a recognized 2026 route. It gives full control of original characters, makes Roblox IP problems easiest to avoid, and runs headless on cloud.
- The "Roblox" keyword is used heavily in titles and skill names across the niche. For a kids-oriented channel, avoid "Roblox" in titles, tags and thumbnails, and describe the look as "blocky toy" style. This reduces trademark and "made for kids"/misleading-metadata risk (an inference; check platform policy).

### Gaps
- Reddit threads (r/NewTubers, r/AIVideo, r/roblox) describing first-hand workflows were not found by search. Results were dominated by SaaS blogs. No first-hand Reddit evidence is available.
- I found no reliable data on how many blocky-story channels use Veo, Kling, Sora or Runway versus code.
- Kids-content (COPPA / "made for kids") implications were not researched here.

## Q5. Script/plot ideation practices for hook-based Shorts

### Takeaway
The niche has converged on a measurable formula:
- Open with the rule in the first sentence.
- Show townspeople and consequences.
- Introduce an outlier.
- Pause before the turn.
- End with a twist that loops to the opening.

Skills encode this as beat timings and checkers rather than free prompting. viewgum's skill is the most explicit, open (CC BY 4.0) template.

### Cited Findings
- **viewgum's formula**:
  - 11 measured beats: trouble at about 35% of runtime, idea at about 64%, twist at about 74%.
  - A 5-question rule test that every rule must pass before it is written.
  - 7 twist kinds, "from a wording gap to a hand-over".
  - Pace of about 264 wpm (seconds = words ÷ 4.4) and a median sentence of about 7 words.
  - Banned endings: dream, moral, "part two", follow request.
  - — [GitHub](https://github.com/viewgum/in-this-town-story-skill)
- **VisualizeMy's six-step shape**:
  - Rule in the first sentence, then 2–3 townspeople.
  - Narrator enters, then someone does the unexpected.
  - Pause of at least 0.7 s before the turn.
  - Kind or funny ending that returns to the opening frame.
  - About 75 words per 30 s.
  - — [visualizemy.com](https://visualizemy.com/guides/how-to-make-in-this-town-videos)
- Clippie summarizes the format as "a town rule, a narrator who does not fit it, and a public win". — [Clippie](https://clippie.ai/in-this-town-videos)
- in-this-town-3d includes a "story checker" script and claims patterns measured from 318 Shorts. — [GitHub](https://github.com/vladgermanyuk/in-this-town-3d)
- Blocktown includes "30 story ideas with a checklist" and a "style bible template". — [blocktownstudio.com](https://blocktownstudio.com/)

### Inferences
- English pacing rules do not carry over to Thai: about 264 wpm, 7-word sentences, and 75 words per 30 s all assume English words. Thai needs its own measure (syllables or characters per second), so recalibrate on Thai TTS output before adopting a checker.
- For 60–75 s, viewgum's beat percentages would land at roughly: trouble at 21–26 s, idea at 38–48 s, twist at 44–56 s. This is derived arithmetic, not a sourced claim.
- Writing the formula into a small self-authored skill (a rule test, beat sheet and checker) captures most of the value of third-party skills without the supply-chain risk. viewgum's CC BY 4.0 license allows adaptation with credit.

### Gaps
- No retention data (e.g., YouTube Shorts swipe-away rates) tied to these beat structures was found. The "measured" claims in the skills are self-reported.
- No Thai-language guidance for this format was found.

## Q6. Supply-chain risk of third-party Claude skills (Anthropic guidance)

### Takeaway
Anthropic's official position is to use skills only from trusted sources: ones you created yourself or got from Anthropic. If a skill comes from an unknown source, audit every file before use, because skills can run code with your machine's full network access in Claude Code. A ZIP from an unknown Google Drive owner is exactly the "untrusted or unknown source" case.

### Cited Findings
- Anthropic says to "Use Skills only from trusted sources: those you created yourself or obtained from Anthropic". The docs warn that a malicious skill "can direct Claude to call tools or run code in ways that don't match the Skill's stated purpose". — [Anthropic Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- For unknown sources, Anthropic advises "exercise extreme caution and thoroughly audit it before use", and names data exfiltration and unauthorized system access as possible results. — [same](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Anthropic's audit checklist:
  - Review SKILL.md, scripts, images and other resources.
  - Look for unexpected network calls.
  - Remember that external-URL fetching is risky, since dependencies can change later.
  - Watch for tool misuse and data exposure.
  - "Treat like installing software."
  - — [same](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- **In Claude Code, skills have "the same network access as any other program on the user's computer"**, unlike the API sandbox, which has no network. — [same](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Claude Enterprise can turn on Skill content scanning for claude.ai/Cowork uploads. It does not cover Skills API or Console uploads. — [same](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- **Claude Code specifics**:
  - The `` !`cmd` `` syntax in SKILL.md runs shell commands before the content reaches Claude. These injected commands "never prompt for permission while the skill renders" but are checked against permission rules, and they abort if not allowed outside auto mode.
  - PreToolUse hooks don't fire for them.
  - Setting `"disableSkillShellExecution": true` disables them.
  - A skill's `allowed-tools` can pre-approve tools; Claude Code applies a project skill's `allowed-tools` "even in a `-p` run in a folder you've never trusted".
  - — [Claude Code skills docs](https://code.claude.com/docs/en/skills)
- Ecosystem evidence (secondary): Koi Security audited 2,857 skills on ClawHub (the OpenClaw registry, not Anthropic's) and flagged 341 as malicious. — [search summary citing CSA / others](https://cloudsecurityalliance.org/blog/2026/06/25/5-claude-agent-skills-risks-every-ciso-should-know) (figure unverified at primary source)
- Further 2026 commentary on skill risks: [Red Hat Developer](https://developers.redhat.com/articles/2026/03/10/agent-skills-explore-security-threats-and-controls), [Snyk](https://snyk.io/fr/articles/ai-skills-new-agentic-attack-surface/), [Chainguard Agent Skills](https://www.chainguard.dev/unchained/introducing-chainguard-agent-skills)
- Several blocky repos instruct `curl … | bash` installers (playlikemen `install.sh`, in-this-town-3d `install.sh`), and these fetch further binaries and models. — [playlikemen](https://github.com/playlikemen/roblox-reels-skill), [vladgermanyuk](https://github.com/vladgermanyuk/in-this-town-3d)

### Inferences
- The Google Drive skill has four risk factors: unknown author, no version history, no public source to diff, and a niche full of bait-style "[Download Here]" ZIP re-uploads. Under Anthropic's own rule it should not be installed as-is.
- Safe options:
  - (a) Read it as text only, in a sandbox or VM, without Claude Code access to real credentials (YouTube OAuth, ElevenLabs key).
  - (b) Rewrite the useful ideas into a self-authored skill.
  - (c) Start from a readable MIT/CC-BY GitHub repo and pin a commit.
- Copyright and licensing: bundled audio (playlikemen's THIRD_PARTY_NOTICES; in-this-town-3d's ElevenLabs-generated SFX "you can use") and CC BY attribution (viewgum) must be tracked. A Drive copy may strip license files, leaving reuse rights unknown.

### Gaps
- No public malware report specific to "blocky-shorts" or "In This Town" skills was found. Absence of reports is not evidence of safety.
- The Koi Security / ClawHub figure was not verified at its primary source.
