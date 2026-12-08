# Publishing/scheduling tooling and platform policies for a Thai AI/code-generated kids' blocky-cartoon Shorts channel (as of 9 Dec 2026)

Scope: YouTube Shorts, TikTok and Facebook Reels. Videos are 60–75 s, 3–5 a week, and the owner reviews every file before it posts. Research ran on 9 Dec 2026. Pages were read through a fetch-and-summarise tool, so check exact wording on the live page before relying on it. Nothing was installed, signed into or submitted.

---

## A1. YouTube Data API v3: uploading, quota, scheduling, Made for Kids and synthetic-media flags

### Takeaway
The figure "videos.insert costs 1,600 units out of 10,000 a day" is **stale**. Upload cost fell to about 100 units in Dec 2025. Since June 2026, uploads use their own quota bucket, with a default of 100 `videos.insert` calls a day at 1 unit each. On 2 Nov 2026, YouTube also ended the 2020 rule that kept uploads from unverified (unaudited) API projects private. The API exposes `status.containsSyntheticMedia` (since Oct 2024), so a script can set the AI-disclosure flag.

### Cited Findings
| Item | Current state (Dec 2026) | Source |
|---|---|---|
| Upload quota | `videos.insert` "uses the dedicated Video Uploads quota bucket". The default is 100 uploads a day and 100 a minute per project. | [videos.insert reference](https://developers.google.com/youtube/v3/docs/videos/insert) |
| Default quotas | "100 `search.list` calls, 100 `videos.insert` calls, and 10,000 units per day" for everything else. "A video upload costs 1 unit." The default is "subject to change." | [Getting started](https://developers.google.com/youtube/v3/getting-started) |
| Quota history | 4 Dec 2025: upload cost changed "from approximately 1600 units to approximately 100 units". 1 Jun 2026: granular quota buckets, with `videos.insert` and `search.list` each in their own bucket. | [Revision history](https://developers.google.com/youtube/v3/revision_history) |
| Private lock for unverified projects | 2 Nov 2026: "uploads from unverified projects are no longer restricted to private viewing mode". This reverses the 28 Jul 2020 policy that required an audit. Default privacy is now `public`. | [Revision history](https://developers.google.com/youtube/v3/revision_history) |
| Default privacy pitfall | If `status.privacyStatus` is omitted, it defaults to public. A human-review workflow should therefore always send `private` or `publishAt` explicitly. | [videos.insert](https://developers.google.com/youtube/v3/docs/videos/insert); [Revision history](https://developers.google.com/youtube/v3/revision_history) |
| Synthetic-media flag | Added 30 Oct 2024. Indicate altered or synthetic content by setting "`status.containsSyntheticMedia`" via `videos.insert` or `videos.update`. | [Revision history](https://developers.google.com/youtube/v3/revision_history) |
| Made for Kids fields | 15 Oct 2026: `status.selfDeclaredMadeForKids` and `status.madeForKids` are "only updated if specified in the request" and are not overwritten when omitted. | [Revision history](https://developers.google.com/youtube/v3/revision_history) |
| Shorts custom thumbnails | 3 Nov 2026: `thumbnails.set` now supports custom thumbnails for Shorts (`shortsAspectRatio`). | [Revision history](https://developers.google.com/youtube/v3/revision_history) |
| Shorts view counting | 31 Mar 2025: Shorts views count on each play or replay. 27 Aug 2026: views count for all formats as soon as playback starts. | [Revision history](https://developers.google.com/youtube/v3/revision_history) |
| OAuth scopes accepted for insert | `youtube.upload` (narrowest), `youtube`, `youtube.force-ssl`, `youtubepartner` | [videos.insert](https://developers.google.com/youtube/v3/docs/videos/insert) |
| Request shape | Must be a media upload. Metadata-only requests fail with a 400. | [videos.insert](https://developers.google.com/youtube/v3/docs/videos/insert) |

### Inferences
- At 3–5 uploads a week, the 100-a-day upload bucket is not a constraint. The old 1,600-unit cost would also have allowed about 6 a day.
- Recommended review-gated flow: upload with `privacyStatus=private` and `publishAt=<datetime>` (`status.publishAt` is the scheduling field; the insert page I fetched did not mention it, so confirm on the [videos resource page](https://developers.google.com/youtube/v3/docs/videos)). Also set `selfDeclaredMadeForKids` and `containsSyntheticMedia` explicitly. The owner can still unschedule in Studio.
- Request only the `youtube.upload` scope. Keep the refresh token in the OS keychain or a secret manager, not in a plaintext `.env` file in the repo. A leaked refresh token with `youtube` or `force-ssl` scope can delete videos and edit the channel.

### Gaps
- The `status.publishAt` field and its rules (the video must be private) were not confirmed on a page fetched this session.
- The Nov 2026 lifting of the private lock comes from the revision-history summary only. Confirm on that page before relying on it.

---

## A2. TikTok Content Posting API (Direct Post and Upload-to-inbox)

### Takeaway
Direct Post needs an approved `video.publish` scope. Until the client passes TikTok's audit, every post is forced to private (`SELF_ONLY`) and at most 5 users can post in a 24-hour window. The **Upload** (inbox/draft) route sends the file to the creator's TikTok inbox to finish in the app. That route fits an "owner reviews before posting" rule naturally. I found no official statement on availability in Thailand.

### Cited Findings
| Item | Detail | Source |
|---|---|---|
| Audit gate | "All content posted by unaudited clients will be restricted to private viewing mode". The API client must pass an audit to lift this. | [Content Posting API – Get started (Direct Post)](https://developers.tiktok.com/doc/content-posting-api-get-started) |
| Limits before audit | Up to 5 users can post in a 24-hour window, `SELF_ONLY` viewership only, and the posting accounts must be private. | [Content sharing guidelines](https://developers.tiktok.com/doc/content-sharing-guidelines) |
| Per-creator cap | About 15 Direct Post posts a day per creator account, shared across all API clients | [Content sharing guidelines](https://developers.tiktok.com/doc/content-sharing-guidelines) |
| Required UX | Show a preview. Make the user pick privacy from a dropdown with no default. Get express consent before upload. No promotional watermarks. Preset titles and hashtags must be editable. Show the creator's nickname. | [Content sharing guidelines](https://developers.tiktok.com/doc/content-sharing-guidelines) |
| Commercial-content toggle | Off by default; options are "Your brand" or "Branded content", and branded content cannot be private | [Content sharing guidelines](https://developers.tiktok.com/doc/content-sharing-guidelines) |
| Upload to inbox (draft) | `/v2/post/publish/inbox/video/init/` with the `video.upload` scope. The user "must click on inbox notifications to continue the editing flow in TikTok". Supports `FILE_UPLOAD` or `PULL_FROM_URL` (verified domain required). | [Get started – Upload](https://developers.tiktok.com/doc/content-posting-api-get-started-upload-content) |
| AIGC flag in API | Not mentioned on the Direct Post get-started page | [Get started](https://developers.tiktok.com/doc/content-posting-api-get-started) |

### Inferences
- A solo creator building a personal tool will probably never pass the audit, which is aimed at apps for many creators. Upload-to-inbox is then the practical way to push from a render pipeline: the owner opens TikTok, reviews, adds the AI label and posts. Third-party schedulers (A4) that already hold an audited TikTok app avoid this problem.

### Gaps
- Whether the Content Posting API and its audit are open to Thai developer accounts or Thai creator accounts: **unverified**.
- Whether the API exposes an AIGC disclosure field (`is_aigc` or similar): **unverified** from official pages this session.
- Rate limit on pending inbox shares: not stated on the fetched page.

---

## A3. Meta Graph API: Facebook Page Reels (`/{page-id}/video_reels`)

### Takeaway
Reels can be API-published only to **Pages**, not personal profiles. Publishing is a three-step flow (start, upload, finish), and native scheduling runs 10 minutes to 29 days ahead. The limit is 30 API-published Reels per Page per 24 hours. A 60–75 s video fits the 3–90 s spec.

### Cited Findings
| Item | Detail | Source |
|---|---|---|
| Endpoint and flow | `POST /{page-id}/video_reels` with `upload_phase=start`, then upload to `rupload.facebook.com/video-upload/{video-id}`, then `upload_phase=finish`. The docs list `finish` in the enum but also say "complete" in one place, so test both. | [Reels Publishing guide](https://developers.facebook.com/docs/video-api/guides/reels-publishing) |
| Scheduling | `video_state=SCHEDULED` with `scheduled_publish_time` (Unix time). Must be "greater than 10 minutes from the current time and within 29 days". `DRAFT` is also supported. | [Reels Publishing guide](https://developers.facebook.com/docs/video-api/guides/reels-publishing) |
| Specs | 3–90 s, 9:16, 1080×1920 recommended (540×960 minimum), 24–60 fps, MP4 H.264/H.265, AAC 48 kHz | [Reels Publishing guide](https://developers.facebook.com/docs/video-api/guides/reels-publishing) |
| Permissions | `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, plus a Page token from a user with the `CREATE_CONTENT` task | [Reels Publishing guide](https://developers.facebook.com/docs/video-api/guides/reels-publishing) |
| Rate limit | "30 API-published posts within a 24-hour moving period" | [Reels Publishing guide](https://developers.facebook.com/docs/video-api/guides/reels-publishing) |
| Limitations | Pages only. Audience must be Public. Hosted-file uploads are rejected if robots.txt blocks `facebookexternalhit`. The app must show users a sharing disclosure. | [Reels Publishing guide](https://developers.facebook.com/docs/video-api/guides/reels-publishing) |

### Inferences
- `video_state=DRAFT` gives a review gate inside Meta: the owner approves it in Business Suite. For a single Page, the free native Meta Business Suite scheduler is enough, and no app review is needed.
- Security: a long-lived Page token with `pages_manage_posts` lets anyone holding it post as the Page. Store it as a secret and rotate it.

### Gaps
- Whether a self-built app needs Meta App Review for these permissions when it only manages the developer's own Page (Development mode) was not checked this session. **Unverified.**

---

## A4. Third-party schedulers, posting APIs, open-source tools and MCP servers

### Takeaway
For 3–5 videos a week, the cheapest safe setup is the **native schedulers**: YouTube Studio, Meta Business Suite and TikTok's own scheduler. These need no third-party OAuth. If one tool for all three platforms is wanted, Buffer or Publer (about $5–6 per channel a month) or Metricool (free or $20+) are the low-cost SaaS options. For developers, Upload-Post (from $16–24 a month, MIT-licensed MCP) and Postiz (AGPL-3.0, self-hostable, MCP included) are the main options. Pricing below is mostly from secondary comparison sites, many of them vendor-written, so verify it on vendor pages.

### Cited Findings: SaaS schedulers
| Tool | Price (2026, indicative) | Platforms and notes | Source |
|---|---|---|---|
| Buffer | Free: 3 channels, 10 queued posts each. Essentials about $5 per channel a month yearly, $6 monthly. | Says it can auto-publish TikTok or send a reminder to finish in the app; YouTube Shorts and FB Reels support not confirmed in sources | [poster.ly](https://www.poster.ly/guides/cheapest-social-media-scheduler-2026); [ripclip](https://ripclip.org/social-media-scheduler-pricing-compared) |
| Publer | Free tier; paid from about $5 per account a month (one source: about $12 Pro) | Sources conflict on price | [poster.ly](https://www.poster.ly/guides/cheapest-social-media-scheduler-2026); [surferstack](https://surferstack.com/guides/social-media-scheduling-tool-pricing-in-2026-what-you-actually-pay-per-post-per-platform-per-seat) |
| Metricool | Free: 1 brand, about 20 posts a month. Paid from $20 a month. | Strong on analytics | [uxerwave](https://uxerwave.com/social-media/buffer-vs-later-vs-hootsuite-vs-metricool/) |
| Later | No free plan. From $18.75 a month yearly (1 social set, 8 profiles). | Visual-first | [uxerwave](https://uxerwave.com/social-media/buffer-vs-later-vs-hootsuite-vs-metricool/) |
| Hootsuite | No free plan. About $99 per user a month yearly; some sources say $249. | Enterprise-oriented; prices conflict | [stork.ai](https://www.stork.ai/blog/hootsuite-buffer-alternatives-2026) |

### Cited Findings: developer APIs and MCP
| Tool | Price | License | MCP | Source |
|---|---|---|---|---|
| Upload-Post | Free: 10 uploads a month, 2 profiles, **no TikTok**. Basic $24 a month ($16 yearly), 5 profiles. Pro $50, 25 profiles. | MCP open source (MIT) | Hosted at `mcp.upload-post.com/mcp` | [Blotato: Upload-Post pricing](https://www.blotato.com/blog/upload-post-pricing) (competitor-written); [dev.to comparison, Oct 2026](https://dev.to/perufitlife/9-social-media-posting-apis-compared-by-price-october-2026-read-from-each-pricing-page-509b) |
| Blotato | Starter about $29 a month (5 or 20 accounts; sources conflict), Creator $97, Agency $499. 7-day trial excludes API. | Proprietary | Hosted at `mcp.blotato.com/mcp` | [PlugKit](https://www.plugkit.co/blog/blotato-pricing-api-alternatives/); [Upload-Post comparison](https://www.upload-post.com/ayrshare-vs-zernio-vs-blotato/) (competitor-written) |
| Ayrshare | Premium $149 a month (1 profile), Launch $299 (10 profiles), Business from $599 | Proprietary | Hosted at `api.ayrshare.com/mcp` | [Blotato: Ayrshare alternatives](https://www.blotato.com/blog/ayrshare-alternatives) (competitor-written) |
| Postiz | Self-host free; Postiz Cloud paid | **AGPL-3.0** | Hosted MCP server, CLI and public API "included on every plan" | [GitHub gitroomhq/postiz-app](https://github.com/gitroomhq/postiz-app); [postiz llms.txt](https://postiz.com/llms.txt) |
| Postiz stars | About 40,074 (directory, updated 28 Oct 2026); another source says 32k+ | – | – | [openalternative](https://openalternative.co/postiz); [ecosyste.ms](https://awesome.ecosyste.ms/projects/github.com%2Fgitroomhq%2Fpostiz-app) |

### Inferences
- Security model for any third-party scheduler: you grant it OAuth tokens for all three accounts, and the vendor stores them server-side. A vendor breach or a malicious MCP prompt could publish or delete content. Prefer tools whose posts can be created as **drafts** and need human approval. Use least-privilege scopes, such as YouTube `youtube.upload`. Never paste tokens into an LLM chat. Self-hosted Postiz keeps tokens on your own infrastructure, but then you own the patching. The AGPL only matters if you modify the code and offer it to others as a service.
- A hosted posting MCP connected to Claude could post autonomously. To keep "owner reviews every file", configure it to create drafts or schedules only, or don't connect it.
- An audited scheduler app is the only practical way to Direct Post publicly to TikTok without your own audit (A2).

### Gaps
- Which SaaS tools support Thai TikTok, YouTube and Facebook accounts specifically: not found. Most are global, but this is **unverified**.
- Mixpost (open source), n8n workflow templates and Hootsuite or Later Shorts/Reels specifics were not researched in depth. No sourced facts.
- Details of the native schedulers (YouTube Studio schedule; Meta Business Suite planner, free; TikTok desktop or app scheduler and its horizon) were not fetched this session. Widely known to exist, but **unverified** here.
- Whether there is an official YouTube, TikTok or Meta MCP server for posting: none found. **Unverified.**

---

## B1. YouTube monetization: inauthentic content, AI disclosure, Made for Kids, YPP thresholds

### Takeaway
(1) The biggest risk is the **inauthentic content** policy. It was renamed from "repetitious" on 15 Jul 2025 and clarified in July 2026 into three categories. It explicitly lists "AI-generated content made with generic or unoriginal templates" and "templated storylines". It is enforced **channel-wide**. (2) A stylized blocky cartoon generally does **not** need altered/synthetic disclosure, because the rule targets realistic content. If disclosed, it only gets a description label and no monetization penalty. (3) A blocky toy-style Thai kids' cartoon would very likely count as **Made for Kids**, because YouTube's factors cite animated characters, toys and simple songs. That means no personalized ads, no comments and much lower RPM. (4) The 2027 claim is **verified on an official YouTube Help page**: from 1 Feb 2027, *new* applicants need 1,000 subscribers plus 20M Shorts views in 90 days (or 8,000 watch hours). Existing partners must keep 10M Shorts views per 90 days to keep earning from the Shorts pool.

### Cited Findings
**Inauthentic content and AI**
- The policy page now uses the heading "Generic or Repetitive Content". A 15 Jul 2025 note says "repetitious content" was renamed "inauthentic content" to clarify that it covers mass-produced content — [YouTube channel monetization policies](https://support.google.com/youtube/answer/1311392)
- Not allowed: templated storylines where characters face the same situation with the same outcome; channels whose videos are interchangeable; "AI-generated content made with generic or unoriginal templates". Allowed: a reused intro or outro, and series where each video has a distinct storyline — [answer/1311392](https://support.google.com/youtube/answer/1311392)
- Six low-quality principles apply to Made for Kids content, including "Strange use of children's characters", "Hard-to-follow content" and "Deceptively educational content". A channel focused on low-quality MFK content may be suspended from YPP — [answer/1311392](https://support.google.com/youtube/answer/1311392)
- July 2026 clarification: three categories (generic or repetitive; unsatisfying or off-putting; AI personas on sensitive topics). YouTube calls it a clarification, not a new policy. AI use alone is not disqualifying — [Tubefilter, 13 Jul 2026](https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/); [TechCrunch, 20 Jul 2026](https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/)

**Altered or synthetic disclosure**
- Disclosure is required for content that "seems realistic". "Creators don't need to disclose non-realistic content that's made with AI". The examples of non-realistic content include an AI-generated animation "in a fully animated video". Using AI for scripts, titles or thumbnails counts as a minor edit — [Disclosing use of altered or synthetic content](https://support.google.com/youtube/answer/14328491)
- Disclose in Studio under Attributes → "AI use". For animated content, the label appears in the expanded description. YouTube may auto-label based on C2PA metadata or detection. Disclosure "does not limit a video's audience or affect monetization". Repeatedly failing to disclose can lead to YPP suspension — [answer/14328491](https://support.google.com/youtube/answer/14328491)
- The API field `status.containsSyntheticMedia` exists — [Revision history](https://developers.google.com/youtube/v3/revision_history)

**Made for Kids (COPPA)**
- Factors include "characters, celebrities, or toys that appeal to children… including animated characters or cartoon figures", "play-acting, simple songs or games", and language "intended for children to understand". Animated content aimed at a general audience should be set as not made for kids. "It is your legal responsibility to comply with COPPA" — [Determining if your content is made for kids](https://support.google.com/youtube/answer/9528076)
- Some features are unavailable on MFK content because they "may rely on user data". The list is at [answer/9527654](https://support.google.com/youtube/answer/9527654#what_happens) (not fetched) — [answer/9684541](https://support.google.com/youtube/answer/9684541)
- Secondary report: MFK RPM is about $1–3 versus $5–15 for general audiences (a 50–80% cut). Comments, notification bell, end screens, memberships, Super Chat and Super Stickers are disabled. Cites an FTC penalty of $53,088 per violation — [TechTimes, 13 Jul 2026](https://www.techtimes.com/articles/320340/20260713/ai-kids-cartoon-gold-rush-has-hidden-tax-coppa-cuts-revenue-80.htm) (secondary; RPM figures not from YouTube)

**YPP thresholds**
- Current ad-revenue tier: 1,000 subscribers plus 4,000 watch hours in 365 days **or** 10M Shorts views in 90 days. Updated terms must be accepted by 31 Jan 2027 — [How to earn money on YouTube](https://support.google.com/youtube/answer/72857)
- From 1 Feb 2027: "8,000 qualified watch hours in the last 365 days, or 20M qualified Shorts views in the last 90 days… in addition to still needing 1k subscribers". "If you are already in YPP, your status is not impacted." Partners "will now need to maintain 10M qualified Shorts views over the last 90 days" for the Shorts pool; this does not affect long-form earnings — [Changes to the YouTube Partner Program (answer/12843009)](https://support.google.com/youtube/answer/12843009); announced about 10 Aug 2026 — [YouTube Blog](https://blog.youtube/news-and-events/youtube-partner-program-updates-2027-new-opportunities-earn/); [TechTimes, 11 Aug 2026](https://www.techtimes.com/articles/323954/20260811/youtube-partner-program-doubles-entry-bar-adds-monthly-shorts-earnings-gate.htm)
- The lower fan-funding tier (500 subscribers plus 3,000 hours or 3M Shorts views) is reportedly unchanged — [TechTimes](https://www.techtimes.com/articles/323954/20260811/youtube-partner-program-doubles-entry-bar-adds-monthly-shorts-earnings-gate.htm) (secondary)

### Inferences
- **Status of the user's claim:** the claim "from 1 Feb 2027 new channels need 1,000 subscribers + 20M Shorts views in 90 days" is **verified** (Help answer/12843009). The 8,000-watch-hour alternative is missing from the claim.
- 20M views in 90 days is about 222k views a day. Combined with MFK RPMs, a Shorts-only route into YPP after Feb 2027 is a very high bar for a new channel. Applying **before 1 Feb 2027** under the 10M rule (if reachable) or building long-form watch hours changes the economics a lot.
- A code-rendered series of 3–5 near-identical-format videos a week fits the description of "templated storylines" unless each episode has a distinct story, characters develop and the voice is original. Treat the variety of each episode as a compliance requirement.
- Disclosure: tick "AI use = No" for purely stylized animation, or "Yes" if AI voice or realistic elements are used. Disclosure carries no penalty, so disclosing when in doubt is the lower-risk choice.

### Gaps
- The exact list of disabled MFK features from YouTube's own page (answer/9527654) was not fetched.
- Whether Thai-specific (non-US) child-directed rules apply beyond COPPA: not researched.

---

## B2. TikTok Creator Rewards Program and AIGC labeling

### Takeaway
The official TikTok Creator Rewards page could not be read (it redirected to a JavaScript shell). Most 2026 secondary sources say the program runs only in about 8 markets (US, UK, DE, FR, JP, KR, BR, MX) and **not in Thailand**. Treat Thai availability as **unverified, probably not available**. Separately, TikTok requires a label on realistic AI content and auto-labels C2PA-tagged uploads.

### Cited Findings
- Eight-country list (US, UK, Germany, France, Japan, South Korea, Brazil, Mexico); Thailand absent; videos must be at least 1 minute — [monetizednow](https://monetizednow.com/creator-rewards-countries); Thailand "not available" — [moneycalculatortiktok](https://moneycalculatortiktok.site/blog/tiktok-creator-rewards-thailand/). Some sites list Thailand as eligible (e.g. [influencersgonewild](https://influencersgonewild.ai/tiktok-monetization-eligible-countries/)), but they are lower-quality and internally inconsistent.
- Official URL (redirects, contents not readable this session): [TikTok Support – Creator Rewards Program](https://support.tiktok.com/en/business-and-creator/creator-rewards-program/creator-rewards-program)
- AIGC: creators label content that is completely generated or significantly edited by AI. TikTok auto-labels content made with its AI effects or carrying C2PA Content Credentials, and auto labels can't be removed — [TikTok Support: About AI-generated content](https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content); [TikTok transparency](https://www.tiktok.com/transparency/en/supporting-responsible-transparent-ai-generated-content/)
- TikTok adopted C2PA in May 2024 and announced invisible-watermark testing in Nov 2025 — [Content Authenticity Initiative](https://contentauthenticity.org/blog/tiktok-joins-content-authenticity-efforts); [TikTok Newsroom, Nov 2025](https://newsroom.tiktok.com/more-ways-to-spot-shape-and-understand-ai-content?lang=en)

### Inferences
- The 60–75 s length clears the "over 1 minute" Creator Rewards rule. If CRP is not offered in Thailand, though, TikTok revenue would come from other programs (e.g. Subscriptions, LIVE gifts, TikTok Shop affiliate in Thailand), none verified here.
- TikTok accounts must be 18+ to monetize, and content aimed at under-13s has its own restrictions. Not verified this session.

### Gaps
- Official eligibility text (10K followers, 100K views in 30 days, 18+): not confirmed from TikTok pages this session. Commonly reported, but **unverified** here.
- Whether TikTok's rules on "unoriginal / low-quality" or AI mass content reduce CRP eligibility: not verified.

---

## B3. Facebook content monetization and Meta AI labeling

### Takeaway
Facebook Content Monetization (Reels, photos, text, stories in one program) is **invite-only**. Its page is served in Thai and has an "express interest" path in the professional dashboard. No official country list confirming Thailand was found. Meta's Dec 2026 update makes undisclosed **realistic** AI content ineligible for recommendations. Stylized cartoons are likely outside the "photorealistic" trigger.

### Cited Findings
- "ปัจจุบันโปรแกรมนี้เปิดให้เข้าร่วมเฉพาะผู้ที่ได้รับเชิญเท่านั้น" ("currently invite-only"). Open sign-up is planned "soon" with no date. Express interest via Dashboard → การสร้างรายได้ (Monetization) → การสร้างรายได้จากเนื้อหา (Content monetization). No country list and no originality rules on the page — [Meta for Creators: Facebook content monetization](https://creators.facebook.com/tools/facebook-content-monetization)
- Secondary: Thailand listed in a 2026 country list for the program; Stars available in Thailand — [lilachbullock](https://www.lilachbullock.com/facebook-monetization-requirements-eligible-countries/) (secondary, **unverified**)
- Meta "AI info" label: renamed from "Made with AI" on 1 Jul 2024. Edited-only content moved to the post menu on 12 Sep 2024. On 2 Dec 2026, undisclosed realistic AI content (photorealistic images or video, realistic-sounding audio), and in some cases the profiles posting it, become "ineligible to appear in recommendations". Creators are notified and can self-disclose or request review — [Meta Newsroom: labeling AI-generated content (updated)](https://about.fb.com/news/2024/04/metas-approach-to-labeling-ai-generated-content-and-manipulated-media/)

### Inferences
- An AI-generated **voice** that sounds realistic could trigger the "realistic-sounding audio" rule even when the visuals are blocky. Self-disclose if TTS or voice cloning is used.

### Gaps
- Official Meta eligibility country list and Partner Monetization Policies (originality and "unoriginal content" rules): not fetched. Thai eligibility is **unverified**.

---

## B4. Trademark: "Roblox" in titles and tags; YouTube misleading metadata

### Takeaway
Roblox's official guidelines bar general use of the Roblox logo and tilt (outside the "ON ROBLOX" badge) and bar "Roblox" or "Blox" in experience titles. No official rule explicitly covering a non-Roblox video titled with "Roblox" was found. Using the name for content that is not Roblox content risks (a) a trademark or impersonation complaint and (b) YouTube's deceptive-metadata and clickbait rules. Avoid it, or use descriptive wording such as "blocky toy cartoon".

### Cited Findings
- The Roblox logo and tilt are "not permitted for general use on any creative materials" except the official badge. "Roblox" or "Blox" are barred in experience titles created on or after 22 Jun 2022 — [Roblox IP / brand guidelines (create.roblox.com)](https://create.roblox.com/docs/production/publishing/ip-guidelines.md); [DevForum: Update to Roblox Licensing Program & Brand Guidelines](https://devforum.roblox.com/t/update-to-roblox-licensing-program-brand-guidelines/1843674)
- Roblox staff: creators may keep using avatars in social content and monetize it (this concerns actual Roblox content) — [DevForum thread](https://devforum.roblox.com/t/update-to-roblox-licensing-program-brand-guidelines/1843674)
- The Roblox Help article on name and logo use returned HTTP 403 — [en.help.roblox.com/115001708126](https://en.help.roblox.com/hc/articles/115001708126)
- YouTube bans "maliciously misleading titles, thumbnails, descriptions, or imagery to trick users" and "misleading viewers to boost content engagement" — [YouTube Spam, deceptive practices & scams policy](https://support.google.com/youtube/answer/2801973)

### Inferences
- "Roblox" in titles or tags of non-Roblox videos aimed at kids combines trademark risk with the misleading-metadata policy and the MFK "sensational or misleading" low-quality principle (B1). That stacks three risks for little benefit.

### Gaps
- No explicit Roblox statement on using the word in third-party video titles. Forum claims are **unverified**.

---

## B5. Creator reports of demonetization of AI, faceless and kids-cartoon channels (2025–2026)

### Takeaway
Enforcement is real but inconsistent. Hand-animated kids channels have been hit with "inauthentic content" notices that cite no specific violation, while some AI channels were left alone. Large waves of terminations of AI channels were reported in Dec 2025 and Jan 2026. Appeals are reportedly template-driven.

### Cited Findings
- *Sydney the Song Cat*, a hand-drawn 2D kids channel and a YPP member for years, was demonetized on 12 Apr 2026 for "inauthentic content" with no specific violation cited. The appeal was closed with template replies, with reapplication possible after 3 months. The creator says it was "not an accusation of AI use" and suspects audio carried over from TikTok — [Cartoon Brew](https://www.cartoonbrew.com/shorts/nathan-little-sydney-the-song-cat-youtube-260600.html)
- Reported: Screen Culture and KH Studio terminated Dec 2025 (AI fake trailers). 16 channels terminated Jan 2026 (4.7B views). A Fairplay open letter of 1 Apr 2026 (200+ signatories) cites Kapwing research that 21% of Shorts recommended to new users were AI slop. Neal Mohan's 2026 letter lists "managing AI slop" as a priority — [TechTimes, 13 Jul 2026](https://www.techtimes.com/articles/320340/20260713/ai-kids-cartoon-gold-rush-has-hidden-tax-coppa-cuts-revenue-80.htm) (secondary aggregation; original outlets not checked)
- A reported AI kids channel earning about $4.25M a year was pulled in early 2026 (attributed to Fortune and TechCrunch) — [alici.ai](https://alici.ai/blog/youtube-ai-monetization-compliance-2026) (vendor blog, **unverified**)

### Inferences
- For a code-rendered channel, the practical defences are: distinct episode stories, consistent named characters with arcs, original Thai voice and script, varied music (avoid audio reused across platforms), a visible human creator or studio identity, and keeping the source project files as proof of original creation for appeals.

### Gaps
- Reddit threads (r/PartneredYoutube, r/NewTubers) were not fetched, so first-hand creator reports beyond the Cartoon Brew case are not included.
