---
name: toothless-publish
description: PUBLISH stage - write title/description/hashtags, then upload a QA-passed episode to YouTube Shorts, TikTok and Facebook Reels through the owner's Chrome as PRIVATE drafts, and switch to public or scheduled only after the owner's explicit yes. Use when an episode is approved for upload or the owner asks to post.
---

# PUBLISH: private first, public on a yes

## Gate (iron law 3)

1. Upload as **Private** (YouTube) / **Only me** or draft (TikTok, Facebook).
2. Send the owner one message per batch: links to the private uploads, titles, schedule times.
3. Switch to Public/Scheduled **only after the owner's yes to that message** in chat. "Upload it" or a standing instruction is not the yes. A yes covers the items listed in that message only.

## Metadata (Thai, kid-safe, no Roblox)

- **Title** = the hook sentence, ≤ 60 chars, + ` #shorts`. Example: `ในเมืองนี้ ทุกคนมีต้นไม้บนหัว 🌱 #shorts`
- **Description**: 1–2 lines retelling the hook as a question to the viewer ("ถ้าเป็นเธอ ต้นไม้บนหัวจะเป็นแบบไหน?"), then `#การ์ตูน #นิทาน #การ์ตูนสั้น #นิทานก่อนนอน #Toothless`. Never `#roblox`, `#minecraft`, or Toothless-the-dragon tags/images.
- **Audience**: YouTube "Yes, it's made for kids" (main audience is children, legal requirement; it disables comments/notification bell and personalised ads). TikTok/Facebook: follow each platform's child-directed content rules; the account owner must be an adult (the owner).
- **Altered/synthetic content**: not required for clearly animated content; answer "No" unless a realistic person/voice clone is used.
- Pinned comment (TikTok/Facebook only): the viewer question again.

## Upload through Chrome (claude-in-chrome, owner's personal account)

Load the Chrome tools in one ToolSearch call. Confirm the account avatar/email in the top-right is the owner's personal account before any upload; stop if it's a work account.

- **YouTube**: studio.youtube.com → Create → Upload videos → file `out/<id>.mp4` → title/description → Audience: made for kids → Visibility: Private → Save. Copy the Shorts URL.
- **TikTok**: tiktok.com/tiktokstudio/upload → file → caption (title + hashtags) → Who can watch: Only me → Post. (Or save as draft.)
- **Facebook Reels**: business.facebook.com → Create reel → file → caption → Publish later/Draft.
- File upload needs the extension's file_upload tool; if blocked, ask the owner to drag the file in, then continue.

After the owner's yes: set Public now, or Schedule at the slot in `stories/registry.json` (default 18:30 Asia/Bangkok, after school). Record URLs and publish times in the registry, status → `published`.

## Later: API upload

YouTube Data API uploads from unverified projects are locked to private until Google's audit passes, so Chrome is the path until the owner has a verified GCP project. TikTok Content Posting API also needs app review.
