# Thai TTS options and Thai caption tooling (as of 2026-12-09)

Scope: Thai voiceover TTS for a monetized kids' cartoon Shorts channel (60–75 s vertical, pitch ×1.38, Kanit captions word/phrase-by-phrase, cloud rendering). Researched 2026-12-09 with roughly 25 tool calls. Nothing was installed or run. Where a fact could not be confirmed it is marked **unverified** or listed under Gaps.

---

## A1. edge-tts (rany2/edge-tts): credibility, licensing, legal status, reliability

### Takeaway
edge-tts is popular and actively maintained: about 12.8k stars, and v7.4.2 was released on 2026-11-30. It calls the undocumented Edge "Read Aloud" endpoint, gets no SLA, and accepts no custom SSML. Users report recurring 403 blocks. I found no Microsoft statement that permits commercial use of that endpoint. For a monetized channel, treat it as a prototyping tool and plan to move to Azure AI Speech, which offers the same Thai voices under a commercial ToS.

### Cited Findings
- 12.8k stars, 1.2k forks, 357 commits. The README says "No Edge or API key needed." — [GitHub rany2/edge-tts](https://github.com/rany2/edge-tts)
- Latest version is 7.4.2 (2026-11-30). Earlier releases: 7.4.1 and 7.4.0 (2026-11-29), 7.3.1 and 7.3.0 (2026-10-13). PyPI gives the license expression as "LGPL-3.0-only AND MIT". — [PyPI edge-tts](https://pypi.org/project/edge-tts/)
- The repo contains both `LICENSE` and `gpl-3.0.txt` files, which does not match PyPI's LGPL-3.0/MIT expression. Check the LICENSE file before relying on either. — [GitHub](https://github.com/rany2/edge-tts)
- The library supports `--rate`, `--volume` and `--pitch` (e.g. `--pitch=-5Hz`). The README says "Custom SSML isn't supported, because the service only accepts the SSML that Microsoft Edge itself generates." It can write SRT subtitles. — [GitHub](https://github.com/rany2/edge-tts)
- Users report `WSServerHandshakeError: 403` from the speech.platform.bing.com WebSocket on v7.2.1 — [GitHub issue #458](https://github.com/rany2/edge-tts/issues/458)
- A pyvideotrans post says 403 errors have been frequent since late the previous year, first only in China. Its suggested workarounds are lower concurrency, 3–5 s pauses, rotating IPs, or switching engines. — [pyvideotrans: replace edgetts](https://pyvideotrans.com/_posts/replace-edgetts), [pyvideotrans proxy post](https://pyvideotrans.com/en/_posts/edgetts-proxy)
- Microsoft rotates the `Sec-MS-GEC` / `SEC_MS_GEC_VERSION` token in step with Edge releases, and a stale version can cause 403s. Clients have to keep updating. — [msedge-tts AGENTS.md (docs.rs)](https://docs.rs/crate/msedge-tts/latest/source/AGENTS.md)
- Older issue threads discuss auth and blocking — [issue #74](https://github.com/rany2/edge-tts/issues/74), [issue #251](https://github.com/rany2/edge-tts/issues/251), [pyvideotrans 401 thread](https://bbs.pyvideotrans.com/show/1358)

### Inferences
- The library's own license (LGPL/MIT/GPL) only covers the client code. It says nothing about whether you may use the audio Microsoft's service returns. The voices behind the endpoint are the same Azure neural voices that Microsoft sells commercially. Using them through an undocumented consumer-browser endpoint for a monetized product is a ToS gray area at best. Unverified: I found no explicit Microsoft text that allows or forbids it.
- The project had three releases in two days (Nov 29–30, 2026), which looks like a quick fix after the protocol changed. That fits the "breaks without notice" risk. This is an inference; I did not read the changelog.
- Cloud rendering raises the risk further. Datacenter IPs and batch concurrency are the conditions reported to trigger 403s.

### Gaps
- No Microsoft ToS clause specific to the Read Aloud endpoint was found. The Microsoft Services Agreement and Edge terms were not reviewed in this session.
- I could not confirm whether edge-tts v7.x exposes WordBoundary or only SentenceBoundary metadata. Its SRT output suggests boundary events exist, but their granularity for Thai is unverified.

---

## A2. Azure AI Speech (the licensed route to the same voices)

### Takeaway
Azure offers three standard Thai neural voices: Premwadee (F), Niwat (M) and Achara (F). It also has two male MAI-Voice-2 "Neural HD" voices in public preview, Krit and Nattapong, which come with expressive styles. Thai supports visemes. The F0 free tier gives 0.5M characters per month. The commercial per-1M-character price could not be read because the pricing page renders "$-". Azure supports full SSML, including `<prosody pitch>` and WordBoundary events, so it fixes both of edge-tts's gaps.

### Cited Findings
- Thai voices: `th-TH-PremwadeeNeural` (Female), `th-TH-NiwatNeural` (Male), `th-TH-AcharaNeural` (Female) — all "Standard" neural — [Azure language support (TTS)](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)
- Neural HD voices: `th-TH-Krit:MAI-Voice-2` (M) and `th-TH-Nattapong:MAI-Voice-2` (M), each with a `-Flash` variant. Styles are adventurous, caringempathy, curious, encouraging, excited, friendlycheerful, nostalgic, reflective, saddisappointed and serious. Footnote 1 says they are in "public preview". — [same page](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)
- th-TH appears in the Visemes table with "Viseme ID" support. It also appears in the personal/professional voice tables (HD voice, neural voice, cross-lingual, multi-style, multilingual). — [same page](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)
- F0 tier: "0.5 million characters free per month" for Neural TTS. Commitment tiers are 80M, 400M and 2,000M characters per month. HD voices, AOAI voices, Custom Neural Voice and Personal Voice are excluded from the tiers. Dollar amounts render as "$-" in the fetched page. — [Azure Speech pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/)
- Azure also calls its pricing "estimates only" — [Azure Speech pricing](https://azure.microsoft.com/en-us/pricing/details/speech/)
- Footnote 2 says turbo voices "support the full set of SSML elements and more features (like word boundary), just like other Azure Speech voices." That implies standard Azure voices support word boundary. — [Azure language support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)

### Inferences
- At about 600–900 Thai characters per 60–75 s Short, the 0.5M/month free tier covers roughly 550–800 Shorts a month. That likely puts the channel's whole production on the free tier. This estimate is mine and the characters-per-Short figure is not sourced.
- Moving from edge-tts to Azure needs almost no creative change because the voice names are identical.
- Azure SSML `<prosody pitch="+x%">` changes pitch inside the synthesis engine, but a ×1.38 raise (about +5.6 semitones) may sound unnatural. Post-processing with FFmpeg may give a better cartoon timbre. Both need a listening test.

### Gaps
- The actual $/1M characters for Neural and Neural HD is unverified; the page did not render the prices. Use the Azure pricing calculator.
- The exact WordBoundary behavior for Thai is unverified. Thai has no spaces, so check whether Azure emits boundaries per Thai word as its own segmenter sees them.

---

## A3. Other commercial TTS: Google, Gemini, OpenAI, ElevenLabs, Amazon Polly, Botnoi, VAJA

### Takeaway
Google Cloud has the deepest Thai catalog: 30 Chirp3-HD voices, 1 Neural2 and 1 Standard. However, Chirp 3 HD has no SSML and no pitch parameter. Gemini 3.8 Flash TTS supports Thai with style prompts. OpenAI's Thai support is generic and its TTS models shut down on 2027-01-06. ElevenLabs lists Thai, and the commercial license starts on the $6/month Starter plan. Amazon Polly does not support Thai. Botnoi sells through AWS Marketplace, but its prices were not found.

### Comparison table

| Provider | Thai voices | Pitch / SSML | Word timestamps | Price / free tier | Commercial use | Source |
|---|---|---|---|---|---|---|
| edge-tts (unofficial) | Niwat, Premwadee (+Achara via same backend, unverified) | `--pitch` Hz/% only; no custom SSML | SRT output; Thai granularity unverified | Free, no key | No explicit permission found; gray area | [GitHub](https://github.com/rany2/edge-tts) |
| Azure AI Speech | Premwadee, Niwat, Achara; Krit and Nattapong MAI-Voice-2 HD (preview) | Full SSML incl. prosody | WordBoundary; Thai visemes supported | F0 0.5M chars/mo free; paid $ unverified | Yes (paid cloud service) | [Lang support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts), [Pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/) |
| Google Cloud TTS | 30 Chirp3-HD, Neural2-C (F), Standard-A (F) | Chirp 3 HD: no SSML, no pitch/rate params | Unverified | Unverified | Paid cloud service | [Google voice list](https://docs.cloud.google.com/text-to-speech/docs/list-voices-and-types) |
| Gemini 3.8 Flash TTS | Thai supported (not on Flash-Lite TTS) | Pitch only via `style` prompt, e.g. "high pitch, cheerful" | Not mentioned | Unverified | Unverified | [AI Studio speech docs](https://aistudio.google.com/docs/speech-generation) |
| OpenAI gpt-4o-mini-tts | Thai in Whisper-language list; "optimized for English" | Prompt-based tone/speed | Not mentioned | Unverified | Must disclose to users that the voice is AI | [OpenAI TTS guide](https://developers.openai.com/api/docs/guides/text-to-speech) |
| ElevenLabs | Thai among "90+ languages" (v4); per-model Thai coverage unverified | v3 audio tags (unverified for Thai) | Unverified | Free 10k credits; Starter $6, Creator $22, Pro $99 | License listed from Starter up; Free doesn't list it | [Languages](https://elevenlabs.io/languages), [Pricing](https://elevenlabs.io/pricing) |
| Amazon Polly | **None**: no th-TH in the language list | n/a | n/a | n/a | n/a | [Polly languages](https://docs.aws.amazon.com/polly/latest/dg/supported-languages.html) |
| Botnoi Voice (TH) | 200+ voices in 20+ languages per third-party directory | Unverified | Unverified | Metered via AWS Marketplace; free credits for new users | Unverified; contact vendor | [AWS Marketplace](https://aws.amazon.com/marketplace/pp/prodview-36kove2muvo2g), [SI Lab directory](https://www.thesilab.com/vendor-directory/botnoi-voice), [botnoi.ai FAQ](https://botnoi.ai/faq) |
| VAJA (NECTEC / AI for Thai) | Not researched | — | — | — | — | Gap |

### Cited Findings
- Chirp 3 HD "doesn't support SSML input, speaking rate and pitch-audio parameters" — [Google voice types](https://docs.cloud.google.com/text-to-speech/docs/list-voices-and-types)
- Gemini: `gemini-3.8-flash-tts` supports Thai, but `gemini-3.8-flash-lite-tts` does not list it. Pitch has no parameter and is steered via the `style` field. The docs advise English inline tags such as `<laugh>` even in non-English transcripts. — [AI Studio speech generation](https://aistudio.google.com/docs/speech-generation)
- OpenAI: `tts-1`, `tts-1-hd` and `gpt-4o-mini-tts` are deprecated and shut down on **January 6, 2027**, with `gpt-realtime-2.1-mini` via the Realtime API recommended instead. The usage policies require "a clear disclosure to end users that the TTS voice they are hearing is AI-generated". Custom voices need a consent recording. — [OpenAI TTS guide](https://developers.openai.com/api/docs/guides/text-to-speech)
- ElevenLabs model language counts: v4 90+, v3 70+, Multilingual v2 29, Flash v2.5 32 — [ElevenLabs languages](https://elevenlabs.io/languages)
- ElevenLabs overage is billed per minute: about $0.20 on Starter and $0.17 on Pro and above. TTS uses 1 credit per character. — [ElevenLabs pricing](https://elevenlabs.io/pricing)

### Inferences
- OpenAI TTS is a poor long-term choice because of the January 2027 shutdown. The AI-disclosure requirement also fits YouTube's synthetic-content labeling, but that is outside this note's scope.
- For a fixed cartoon voice, Google Chirp3-HD gives plenty of Thai voice variety. Pitch would have to be raised in post with FFmpeg because the API has no pitch control.

### Gaps
- Prices for Google Chirp3-HD/Neural2 per 1M characters and the free tier are unverified (pricing page not fetched).
- ElevenLabs: which models (v3, v4, Multilingual v2, Flash v2.5) include Thai is unverified, as are Thai quality reports.
- Botnoi Voice per-character prices and its commercial license or attribution terms were not found.
- VAJA / AI for Thai (NECTEC) pricing and terms were not researched in this session.

---

## A4. Open-source Thai TTS and voice cloning

### Takeaway
Licensing is the deciding factor here. `facebook/mms-tts-tha` is **CC-BY-NC 4.0** and cannot be used on a monetized channel. `VIZINTZOR/F5-TTS-THAI` is **CC-BY-4.0**, so commercial use is allowed with attribution, and it supports zero-shot cloning. Its quality is uneven on long texts and some words. SCB10X/Typhoon has released no open Thai TTS model; I found only an Isan TTS demo.

### Cited Findings
- `facebook/mms-tts-tha` license "CC-BY-NC 4.0"; VITS; non-deterministic without a fixed seed; about 5,539 downloads last month — [HF model card](https://huggingface.co/facebook/mms-tts-tha)
- F5-TTS-THAI license cc-by-4.0, fine-tuned from SWivid/F5-TTS on about 160 h of Common Voice Thai, about 300 h of the Porjai dataset and about 40 h of English. It has 56 likes and about 453 downloads per month. Recommended reference audio is 2–8 s. The card says "Long texts and some words may not be pronounced correctly." — [HF VIZINTZOR/F5-TTS-THAI](https://huggingface.co/VIZINTZOR/F5-TTS-THAI)
- Typhoon: SCB 10X announced a "Typhoon Isan TTS (Demo)" with no license or download found. Typhoon ASR models are MIT and the Typhoon-7B LLM is Apache-2.0. — [SCBX Typhoon Isan news](https://www.scbx.com/en/news/scb-10x-unveils-typhoon-isan/), [typhoon-whisper-large-v3](https://huggingface.co/typhoon-ai/typhoon-whisper-large-v3)

### Inferences
- With F5-TTS-THAI, the license of the reference voice matters too. Cloning a real person's voice, such as a famous Thai cartoon dubber, without written consent creates ethical and legal risk, and YouTube may treat it as impersonation. Use a self-recorded or licensed reference voice and keep the consent on file. The upstream SWivid/F5-TTS base license was not checked (gap).
- Self-hosting F5-TTS needs a GPU on the cloud renderer. For a 60–75 s clip, the managed APIs are likely cheaper and more reliable.

### Gaps
- The SWivid/F5-TTS base code and weights license (some F5 checkpoints were reported as CC-BY-NC) is unverified. It must be checked because it could override the CC-BY-4.0 on the fine-tune.
- OpenThaiGPT voice models and any 2026 Typhoon TTS release were not found.

---

## A5. Raising pitch without changing duration

### Takeaway
Use FFmpeg's `rubberband` filter (`pitch=1.38`) for a pitch shift that keeps duration and offers formant options. Alternatively use `asetrate=SR*1.38,aresample=SR,atempo=1/1.38`, which also preserves duration but shifts formants, giving a "chipmunk" sound that may suit cartoons. Because duration is preserved, TTS word timings stay valid for captions.

### Cited Findings
- No source was fetched in this session for FFmpeg filter docs; see Gaps.

### Inferences (unverified, from general knowledge, not fetched)
- `rubberband` requires an FFmpeg build compiled with `--enable-librubberband`, and many static builds lack it. `librubberband` is GPL, which matters if you distribute the binary but not for SaaS rendering.
- `atempo` only accepts values between 0.5 and 2.0 per instance in older FFmpeg; 1/1.38 ≈ 0.725 is within range.
- Either way the audio length is unchanged, so WordBoundary or alignment timestamps from the un-pitched TTS output can be reused directly.

### Gaps
- Confirm in the official FFmpeg filters doc (https://ffmpeg.org/ffmpeg-filters.html#rubberband and #atempo). Not fetched here.

---

## B1. Thai word segmentation

### Takeaway
PyThaiNLP (Apache-2.0 code, about 1.2k stars, v5.4.1) is the standard Thai segmentation library. Its `word_tokenize` handles splitting captions into words. Engine details (newmm, attacut, deepcut) were not confirmed from the README in this session.

### Cited Findings
- 1.2k stars, 307 forks. Code is Apache-2.0; data and models are CC0-1.0 and CC-BY-4.0. Latest release 5.4.1 (Python 3.9+). Provides `word_tokenize`, `sent_tokenize`, `subword_tokenize`, and links to `tokenization-benchmark.md`. — [GitHub PyThaiNLP](https://github.com/PyThaiNLP/pythainlp)

### Gaps
- The list of engines, and the stars, license and activity of attacut and deepcut, are unverified in this session.

---

## B2. Getting word timings for Thai

### Takeaway
The simplest route is TTS boundary events from Azure WordBoundary or edge-tts metadata, because the script is already known. Forced alignment is harder for Thai. WhisperX ships no Thai alignment model, so you must pass a Thai wav2vec2 model with `--align_model`. ctc-forced-aligner's default MMS model is CC-BY-NC.

### Cited Findings
- WhisperX `DEFAULT_ALIGN_MODELS_TORCH` and `DEFAULT_ALIGN_MODELS_HF` contain **no 'th' entry**. Calling `load_align_model('th')` raises a ValueError asking for `--align_model`. `LANGUAGES_WITHOUT_SPACES = ["ja","zh"]` does not include Thai, so Thai segmentation would need custom handling. — [whisperX alignment.py](https://github.com/m-bain/whisperX/blob/main/whisperx/alignment.py)
- ctc-forced-aligner: 582 stars, BSD-2-Clause code. The default model `MahmoudAshraf/mms-300m-1130-forced-aligner` is under "CC-BY-NC 4.0 License", and the README advises using a different model for commercial use. It supports 1,130 languages with a `--romanize` option. — [GitHub ctc-forced-aligner](https://github.com/MahmoudAshraf97/ctc-forced-aligner)
- Typhoon Whisper (Thai ASR) models are MIT licensed — [typhoon-whisper-large-v3](https://huggingface.co/typhoon-ai/typhoon-whisper-large-v3), [typhoon-whisper-turbo](https://huggingface.co/typhoon-ai/typhoon-whisper-turbo)

### Inferences
- Recommended pipeline: (1) segment the script with PyThaiNLP into caption words or phrases, (2) get WordBoundary offsets from Azure, (3) map Azure tokens to PyThaiNLP phrases by character offset, (4) since pitch-shifting preserves duration, reuse the timings unchanged. No ASR is needed.

### Gaps
- Thonburian Whisper's license and accuracy, MFA Thai acoustic model availability, and Thai WER benchmarks were not researched.

---

## B3. Rendering Thai captions (ASS/libass, Remotion, canvas)

### Takeaway
Thai stacked marks (upper vowel plus tone mark) are a known risk across shaping engines, and results depend on the font's OpenType tables. An FFmpeg-user report shows Thai tone marks hidden when hardcoding ASS. Test Kanit specifically in the chosen renderer before committing.

### Cited Findings
- An FFmpeg user hardcoding ASS saw the "2nd level thai character tone … getting hidden behind the main character" — [ffmpeg-user 2020-05](https://ffmpeg.org/pipermail/ffmpeg-user/2020-May/048727.html)
- Thai mark positioning depends on the font: y-offset applied with Leelawadee but not Angsa New — [HarfBuzz list 2019-11](https://lists.freedesktop.org/archives/harfbuzz/2019-November/007453.html)
- Wrong script tags in a font's OpenType tables stop HarfBuzz from applying Thai rules — [Mozilla bug 719366](https://bugzilla.mozilla.org/show_bug.cgi?id=719366)
- Stacked-mark ordering issues (Nikhahit vs tone mark) — [HarfBuzz list 2015-03](https://lists.freedesktop.org/archives/harfbuzz/2015-March/004732.html), [HarfBuzz 2012 thread](https://lists.freedesktop.org/archives/harfbuzz/2012-January/001758.html)

### Inferences
- Modern libass builds with HarfBuzz shaping usually render Kanit correctly (unverified). Make sure the cloud FFmpeg build links libass with HarfBuzz and has Kanit installed or loaded via `fontsdir`.
- Highlighting word by word in ASS with `\k` karaoke tags splits a Thai cluster when a tag boundary falls inside a grapheme cluster. Always cut at PyThaiNLP word boundaries, never per character.
- In the browser (Remotion or canvas), Chrome's HarfBuzz is generally reliable for Thai. Remotion's `@remotion/captions` was not researched (gap).

### Gaps
- Whether libass has open Thai issues, and the details of `@remotion/captions` (API, license), were not verified.

---

## B4. Fonts

### Cited Findings
- Kanit is licensed **OFL-1.1** (OFL.txt in the repo). It was "led by Cadson Demak", a Thai foundry, and has 18 styles. — [GitHub cadsondemak/kanit](https://github.com/cadsondemak/kanit)

### Inferences
- OFL-1.1 allows commercial use and embedding or burn-in in videos. Burned-in captions are not a redistribution of the font.
- Alternatives: Prompt and Mitr (also Cadson Demak) and Noto Sans Thai are generally OFL too (unverified this session).

### Gaps
- Licenses for Prompt, Mitr and Noto Sans Thai were not fetched.

---

## B5. Platform safe zones on a 1080×1920 canvas

### Takeaway
There is no official pixel spec for YouTube Shorts, and third-party guides disagree. A conservative approach is to keep captions inside the central 900×1400 area, or in practice within about 120 px of the top, outside the bottom 320 px, and outside the right 120 px.

### Cited Findings
- YouTube Shorts (third-party): central safe zone 984×1500, about 120 px top, about 300 px bottom, 96 px right — [adaptlypost 2026 guide](https://adaptlypost.com/blog/social-media-safe-zones-2026-complete-guide)
- TikTok: about 108 px top, 320 px bottom, 60 px left, 120 px right — [adaptlypost](https://adaptlypost.com/blog/social-media-safe-zones-2026-complete-guide), [Ignite Social](https://www.ignitesocialmedia.com/content-creation/what-are-the-safe-zones-for-tiktoks-and-instagram-reels/)
- Reels: 48 px side margins with a 984 px-wide graphic-safe area — [Canadian Tire brand guide](https://brand-qa2.canadiantire.ca/en/ctr/design-system/omni-channel/motion/margins-and-safe-space.html)
- 900×1400 is cited as a box visible on all three platforms. Reap calls its own numbers a "cautious first cut" and says no single permanent box exists. — [Reap](https://reap.video/blog/short-form-video-safe-zones)
- Socialync's YouTube row (288/672/48/192) is ambiguous — [Socialync](https://www.socialync.io/tools/safe-zones/youtube-shorts)

### Gaps
- No official YouTube, TikTok or Meta pixel spec was confirmed. Meta has an official Reels ad safe-zone checker, according to Reap, but it was not fetched.
