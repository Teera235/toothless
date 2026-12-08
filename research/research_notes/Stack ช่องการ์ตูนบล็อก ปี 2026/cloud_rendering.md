# Cloud rendering for programmatic 3D cartoon videos (three.js / Remotion / Blender), Dec 2026

Workload assumed: 3–5 vertical clips/week, 60–75 s, 1080×1920 @30fps = 1,800–2,250 frames per clip, about 13–22 renders/month, plus FFmpeg mux. Researched 2026-12-09. Prices were fetched from live pages on that date unless marked "unverified" or "stale".

## 1. Remotion Lambda / Remotion Cloud Run: license, pricing, WebGL support, speed

### Takeaway
A solo creator or a company of up to 3 people can use Remotion for free, so the license costs nothing here. Lambda is very cheap for 2D (about $0.02 for a 1-min video), but it has no GPU, so three.js runs through CPU software GL (`swangle`) and will be much slower and cost more. Remotion Cloud Run is "Alpha, not actively developed", so avoid it.

### Cited Findings
- Free License: "individuals and companies of up to 3 people." — [Remotion pricing](https://www.remotion.dev/docs/license/pricing)
- Company License: "Remotion for Automators" costs $0.01/render, billed in blocks of 1,000 renders ($10), with a $100/month minimum. "Remotion for Creators" costs $25/month per seat. Enterprise starts at $500/month. — [Remotion pricing](https://www.remotion.dev/docs/license/pricing)
- The license docs also have pages on "Automatic billing", "Telemetry" (render-usage reporting) and "5.0 License changes", which suggests Remotion 5.0 changed licensing terms. I did not read the details. — [Remotion license index](https://www.remotion.dev/docs/license)
- Lambda cost examples (2048 MB, us-east-1, Remotion 4.0.381):
  - 1-min video (1,440 frames): $0.017 warm (18.91 s), $0.021 cold.
  - 10-min HD video: about $0.10.
  - 10-s 4K video: $0.013 (45 s).
  - Other costs are S3 storage and bandwidth and CloudWatch Logs. A Company License is needed for teams of 4+.
  - The page has no WebGL/three.js benchmark. — [Remotion Lambda cost example](https://www.remotion.dev/docs/lambda/cost-example)
- "AWS Lambda instances have no GPU, so it is not possible to use it." The same page lists WebGL/Three.js among GPU-accelerated content. — [Remotion GPU docs](https://www.remotion.dev/docs/gpu)
- `--gl` options:
  - `swangle` is the default on Lambda and Cloud Run. It is recommended for machines without a GPU, and renders "may be slow".
  - `angle` is the default in Remotion 5.0 and is recommended on desktops for WebGL/Three.js. It has known memory leaks, so split long renders into parts.
  - `angle-egl` is the option for Linux cloud instances with a GPU.
  - `vulkan` has been available since v4.0.41.
  - In Remotion 4.0, `angle` fails on GitHub Actions because the runners have no GPU.
  
  — [Remotion GL options](https://www.remotion.dev/docs/gl-options)
- Remotion's official cloud GPU recipe:
  - Instance: AWS EC2 `g4dn.xlarge` in us-east-1, "$375 per month" at default configuration. You may need a quota increase for "Running On-Demand G and VT instances".
  - Setup: Ubuntu 22.04, NVIDIA 535 driver, Node 20, Remotion ≥ 4.0.248.
  - Flags: `--chrome-mode="chrome-for-testing" --gl=vulkan`. `npx remotion gpu` verifies acceleration.
  - The guide gives no numbers, only "significantly faster". A separate guide covers Docker. — [Remotion cloud GPU guide](https://www.remotion.dev/docs/miscellaneous/cloud-gpu)
- Remotion Cloud Run is "in Alpha status and not actively being developed".
  - Limits: max 32 GB memory, 8 vCPU, 60-min timeout.
  - GPU is not mentioned.
  - Companies that need a license must cover cloud renders with an Automators plan. — [Remotion Cloud Run docs](https://www.remotion.dev/docs/cloudrun)

### Inferences
- At 13–22 renders/month, a solo or ≤3-person setup pays $0 for the Remotion license. If the team grows to 4+, the Automators plan's $100/month minimum would be the largest cost in the whole pipeline. Creators at $25/seat may be cheaper for a single seat. Check which tier applies to cloud renders.
- Lambda compute for a 2D 1-min clip is about $0.02. For a three.js scene under `swangle`, my unverified guess is 5–20× more time per frame. Even then, each render probably costs well under $1, and the monthly total is likely under $10–20. Lambda chunks frames across many functions in parallel, which hides the slowness of CPU rendering.
- If you go with Remotion, Lambda (`swangle`) is the simplest serverless choice. If you need GPU, use a GPU VM or container with `angle-egl` or `vulkan`, not Lambda or Cloud Run.

### Gaps
- No published benchmark for @remotion/three on Lambda with `swangle` (seconds per frame or cost). Unverified.
- The exact contents of the Remotion "5.0 License changes" page were not read.
- Whether Remotion Cloud Run can attach Cloud Run GPUs: unverified, and unlikely given its Alpha, inactive status.

## 2. GitHub Actions as a cheap renderer

### Takeaway
For public repos, standard Linux runners are free and do not count against the allowance. That makes a public-repo GitHub Actions job running headless Chrome with software GL the cheapest option, at $0. Private repos on the Free plan include $12/month of usage, about 2,000 Linux minutes. GPU runners exist but are always billed, even on public repos, at about $0.052–$0.07/min (sources conflict).

### Cited Findings
- Included usage is now expressed in dollars: Free plan $12/month, Pro $18/month, for private repos.
- On public repos, standard GitHub-hosted runners are free.
- Per-minute rates:
  - Linux 2-core: $0.006
  - Linux 1-core slim: $0.002
  - Linux arm64 2-core: $0.005
  - Windows: $0.010
  - macOS: $0.062
- Self-hosted runner usage is listed as "remains free". — [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- Larger runners:
  - Linux 4-core: $0.012/min; 8-core: $0.022/min.
  - Arm 4-core: $0.008; arm 8-core: $0.014.
  - GPU Linux 4-core (`linux_4_core_gpu`): $0.052/min. GPU Windows: $0.102/min. — [GitHub runner pricing reference](https://docs.github.com/en/billing/reference/actions-runner-pricing)
- Conflict: a search snippet of the same docs family showed the GPU Linux 4-core at $0.07/min. The fetched live page shows $0.052. Treat the price as $0.052–0.07 and unverified.
- "Included minutes cannot be used for larger runners… always be charged for, including in public repositories." — [GitHub billing docs (via search)](https://docs.github.com/en/billing/managing-billing-for-github-actions/about-billing-for-github-actions)
- GitHub's GPU runner spec is 4 vCPU, 1× Tesla T4 (16 GB VRAM), 28 GB RAM. This comes only from a third-party article and is unverified against GitHub docs. — [dev.to](https://dev.to/kalemi/github-actions-larger-runners-pricing-4ghg)
- Remotion notes that `angle` fails on GitHub Actions in v4 because there is no GPU. Use `swangle`/`swiftshader` there. — [Remotion GL options](https://www.remotion.dev/docs/gl-options)

### Inferences
- Example budget: 2,250 frames at an assumed 0.5–2 s/frame on a 2-core SwiftShader runner (unverified) is about 19–75 min per render.
  - Public repo: $0.
  - Private repo: 22 renders × 75 min = 1,650 min × $0.006 = about $9.90/month, which fits in the Free plan's $12.
  - A 4-core larger runner roughly halves the wall time at 2× the price, and is always billed.
- GPU runner: at an assumed ~5–10 min per render, it costs about $0.26–$0.70 per render. Needs a paid org/plan with a payment method.
- Risk with public repos: scripts, assets and workflow logs are public. Keep proprietary characters and assets out, or pull them at runtime from a private bucket using a secret.
- Output delivery: upload the MP4 as a workflow artifact, or push it to cloud storage. Artifact retention limits apply (see Gaps).

### Gaps
- Hosted job timeout (I recall 6 h) and artifact retention defaults were not re-checked. Unverified.
- I found no measured seconds-per-frame for three.js on GitHub's 2-core runners.

## 3. GPU and cloud options: Cloud Run jobs, AWS, Modal, RunPod, Vast.ai, Lambda Labs, Fly.io, Hetzner

### Takeaway
For a pay-per-second GPU with free credits, Modal fits best: L4 at about $0.74/hr and $30/month in free credits on the Starter plan, which likely covers this whole workload. Cloud Run jobs now support L4 GPUs in asia-southeast1 (Singapore), with drivers preinstalled and a minimum of 4 vCPU/16 GiB. RunPod Community Cloud is the cheapest raw GPU (L4 about $0.22/hr, RTX 4090 about $0.34/hr), but trust in its hosts is lower. Fly.io GPUs were retired in mid-2026.

### Cited Findings
- **Google Cloud Run jobs GPU**
  - GPU types: NVIDIA L4 (24 GB) and RTX PRO 6000 Blackwell (96 GB), 1 GPU per instance.
  - asia-southeast1 is listed for both.
  - Minimum resources: L4 needs 4 CPU and 16 GiB; RTX PRO 6000 needs 20 CPU and 80 GiB.
  - Drivers are preinstalled (580.x, CUDA 13.0).
  - New projects get an automatic quota of 3 GPUs per region.
  - GPU is billed for the whole instance lifecycle, and jobs use no-zonal-redundancy pricing.
  - The page does not say whether GPU for jobs is GA or preview. — [Cloud Run jobs GPU](https://docs.cloud.google.com/run/docs/configuring/jobs/gpu)
- Cloud Run L4 price in search snippets: $0.0001867/s without zonal redundancy (about $0.67/hr) and $0.0002909/s with zonal redundancy. The region is not confirmed; Singapore may be higher. CPU/memory are billed on top. GPU needs instance-based billing. — [Cloud Run pricing](https://cloud.google.com/run/pricing) (the page was too large to fetch; figures come from search snippets and are unverified for asia-southeast1)
- **Modal**
  - GPU per second: T4 $0.000150 (about $0.54/hr), L4 $0.000206 (about $0.74/hr), A10 $0.000275 (about $0.99/hr), L40S about $1.99/hr.
  - CPU: $0.0000131 per physical core per second. Memory: $0.00000222 per GiB per second.
  - Starter plan: $0 with $30/month in free credits. Team plan: $250/month with $100 in credits. — [Modal pricing](https://modal.com/pricing)
- **RunPod**
  - Pods: RTX 4090 Community $0.34/hr, Secure $0.69–0.89/hr (RunPod's own pages disagree). L4 Community $0.22/hr, Secure $0.39–0.43/hr.
  - Serverless: L4/A5000/3090 class about $1.10/hr; 4090 PRO $1.15/hr.
  
  — [RunPod pricing](https://www.runpod.io/pricing), [RunPod RTX 4090](https://www.runpod.io/gpu-models/rtx-4090), [RunPod serverless pricing](https://www.runpod.io/serverless/gpu-pricing)
- **AWS EC2 g4dn.xlarge (T4)**: about $375/month on-demand, or about $0.51/hr. This is Remotion's derived figure. — [Remotion cloud GPU guide](https://www.remotion.dev/docs/miscellaneous/cloud-gpu)
- **Fly.io**
  - GPUs were deprecated as of July 31, 2026, and the docs say they are unavailable after August 1.
  - Fly's CTO said GPUs had "very few users" and were costly to run. Fly Machines and its PaaS features continue. — [Fly community announcement](https://community.fly.io/t/gpu-migration-fly-io-gpus-will-be-deprecated-as-of-july-31-2026/27110), [Fly blog "We Were Wrong About GPUs"](https://fly.io/blog/wrong-about-gpu/)

### Inferences (per-render estimates, all unverified assumptions)
- **GPU path.** Assume three.js with GPU capture at about 5–15 fps (screenshot or `beginFrame` per frame) plus encode. That is about 3–8 min of wall time per 2,250-frame clip, plus 1–3 min of container start-up. Estimates per render:
  - Modal L4: about 10 min × ($0.74 + CPU) per hour ≈ $0.15. A month (22 renders) is about $3–4, inside the $30 free credits.
  - Cloud Run L4 in Singapore: about $0.67/hr GPU plus 4 vCPU/16 GiB ≈ $0.15–0.25 per render. Low latency to Thailand, but billing setup and quota checks are needed.
  - RunPod L4 Community: about $0.04–0.06 per render, but you manage pod start/stop, and per-second serverless is about 5× the pod rate.
  - EC2 g4dn spot: likely cheapest on AWS but has operational overhead (quota, AMI, drivers). Spot price unverified.
- **CPU-only path.** Cloud Run jobs (CPU) or Modal CPU with `--use-angle=gl` (llvmpipe) is probably good enough for simple cartoon scenes (see section 4).
- **Trust.** Big-cloud and Modal workloads run on vetted infrastructure. RunPod Community Cloud and Vast.ai run on third-party hosts, so do not put long-lived secrets or unreleased IP there.

### Gaps
- **Vast.ai, Lambda Labs (Lambda Cloud), Hetzner**: no 2026 pricing fetched (tool-call budget). From memory and unverified: Hetzner has no cheap hourly GPU; its GEX dedicated GPU servers are billed monthly with a setup fee, which is overkill here. Vast.ai is a marketplace with the lowest prices and the most variable host trust. Lambda's focus is on A100/H100-class GPUs, which is overkill.
- Cloud Run CPU vCPU-second and GiB-second rates and free tier: not fetched (page too large). Unverified.
- AWS Batch and g5 spot pricing: not fetched.

## 4. Known issues and tips: headless Chrome WebGL without a GPU, capture methods

### Takeaway
SwiftShader, Chrome's default CPU fallback, is slow. Switching ANGLE to Mesa llvmpipe (`--use-angle=gl` plus Xvfb) gave about a 4× speed-up in one production report. Never add `--disable-gpu`. Newer Chromium needs an explicit `--enable-unsafe-swiftshader` opt-in for the SwiftShader WebGL fallback. On GPU Linux, use `angle-egl` or `vulkan` with Chrome for Testing.

### Cited Findings
- Microlink's production report, on GPU-less hardware with the same 3D chart:
  - SwiftShader took about 24 s per render (24–31 s in their benchmark). llvmpipe took about 6 s, or 7–14 s under load.
  - The fix was `--use-angle=gl`. It needs an X display (Xvfb) and `LIBGL_ALWAYS_SOFTWARE=1`.
  - `--disable-gpu` forces SwiftShader back on, and `--in-process-gpu` breaks the GL surface.
  - Without a display, WebGL silently falls back and the output "looks like success". Verify that the renderer reports `llvmpipe`.
  - They built a newer Mesa from source because Ubuntu jammy's is too old.
  - Shader-heavy pages can capture black frames because of a first-paint race. — [Microlink: WebGL without a GPU](https://microlink.io/blog/webgl-without-a-gpu)
- Chromium describes SwiftShader as a CPU implementation for headless or GPU-less systems. Automatic SwiftShader WebGL fallback is deprecated, so you need `--enable-unsafe-swiftshader`. — [Chromium SwiftShader doc](https://chromium.googlesource.com/chromium/src/+/da170c2267b2201954efe1c8fa5d2d89ab09f7bf/docs/gpu/swiftshader.md), per search summary
- Google's guide: headless Chrome disables the GPU by default. On Linux GPU hosts, use flags like `--use-angle=vulkan` and check `chrome://gpu` to confirm the renderer. — [Chrome for Developers: WebGPU/WebGL in headless Chrome](https://developer.chrome.com/blog/supercharge-web-ai-testing)
- Community reports: `--use-cmd-decoder=passthrough` was faster than SwiftShader for one user. Others saw black screens in GPU mode with Puppeteer while SwiftShader worked. These are anecdotal. — [three.js forum](https://discourse.threejs.org/t/running-threejs-on-headless-chromium-using-gpu/18080)
- Remotion on GPU cloud: `--chrome-mode="chrome-for-testing" --gl=vulkan` (EC2 guide) or `angle-egl`. — [Remotion cloud GPU](https://www.remotion.dev/docs/miscellaneous/cloud-gpu), [GL options](https://www.remotion.dev/docs/gl-options)

### Inferences
- For deterministic frame-accurate output, drive time manually. Set the three.js clock to `frame/30` per frame and capture each frame: a screenshot to PNG/JPEG piped to FFmpeg, or `canvas.toBlob`. Puppeteer `screencast` is real-time and drops frames under slow software GL, so it is not suitable for a 30fps master. Remotion already does deterministic frame stepping.
- A WebCodecs VideoEncoder inside the page avoids per-frame screenshot IPC. In headless or GPU-less containers it may lack hardware encoders, so verify (unverified).
- Add a CI assertion that `WEBGL_debug_renderer_info` reports the expected renderer (llvmpipe, SwiftShader or NVIDIA). That prevents silent black or 2D-fallback renders.

### Gaps
- I found no standardized fps benchmark comparing three.js under SwiftShader, llvmpipe and a GPU in Puppeteer.

## 5. Blender route: cloud farms

### Takeaway
SheepIt is a free community farm for Blender only, with a points system. It is credible (running since 2007) but you must contribute compute to earn priority, and project files are shared with volunteer machines. Self-hosted Flamenco on rented GPUs, or commercial farms, are the alternatives. None were priced here.

### Cited Findings
- SheepIt has been free since 2007, with no subscription or card.
  - Points: ordering a frame deducts 10 × render minutes; rendering for others earns 38 × minutes. Points are not transferable.
  - It supports Cycles, EEVEE and Workbench only.
  - News from August 2026 lists Blender 5.2 support and AMD/Apple GPU support. — [SheepIt FAQ](https://www.sheepit-renderfarm.com/faq), [SheepIt site](https://sheepit-renderfarm.com/index.php), [Super Renders Farm article (competitor)](https://superrendersfarm.com/article/sheepit-render-farm-free-point-system-blender-users)
- Fox Renderfarm offers a $25 trial voucher. This is a competitor's promo claim. — [Fox Renderfarm](https://www.foxrenderfarm.com/share/free-online-render-farm-recommended)

### Inferences
- At about 2,000 frames per clip, EEVEE on a single rented L4 (Modal, RunPod or Cloud Run) running `blender -b` is probably simpler than a farm. SheepIt queue times and file sharing make it a poor fit for a recurring production schedule. Unverified.

### Gaps
- Flamenco (Blender's self-hosted farm manager) and commercial farm prices (GarageFarm, RebusFarm, iRender) were not fetched.

## 6. Non-local orchestration (Claude Code cloud sessions, GitHub Actions, artifacts) and security

### Takeaway
A practical loop: edit code and scenes in a GitHub repo, possibly from Claude Code on the web, which runs in Anthropic-managed VMs. A push or `workflow_dispatch` triggers GitHub Actions. Actions either renders on the runner (CPU) or calls Modal, Cloud Run or Lambda (GPU), then uploads the MP4 as an artifact or to a bucket. Keep cloud credentials in GitHub Secrets or OIDC, never in the repo.

### Cited Findings
- Claude Code on the web clones the repo into an Anthropic-managed VM and runs an optional setup script.
  - Each environment has a network access level: Trusted (default, package registries and allowlisted domains) or Custom (your own domain list), plus environment variables and a setup script.
  - GitHub operations go through a separate proxy.
  - Cloud sessions count toward plan usage limits. — [Claude Code cloud environments](https://code.claude.com/docs/en/cloud-environments.md), [Claude Code on the web](https://code.claude.com/docs/en/claude-code-on-the-web)
- Self-hosted GitHub runners are listed as free. — [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

### Inferences (security)
- **Secrets.**
  - Prefer GitHub OIDC federation to AWS or GCP (short-lived tokens) over long-lived access keys.
  - Use Modal tokens as GitHub Secrets. Scope IAM to one bucket and one function.
  - Never echo secrets in public-repo logs.
  - Pull requests from forks do not receive secrets, so keep it that way.
- **Claude Code cloud sessions.** Environment variables set there are visible to the agent. Do not put cloud admin keys in them. Let GitHub Actions hold the render credentials and have the agent only push commits or trigger workflows.
- **Marketplace GPUs (RunPod Community, Vast.ai).** Hosts are third parties. Treat assets and any secrets on those machines as exposed.
- **Cost guardrails.** Set GCP/AWS budget alerts and Modal spending limits. Make sure GPU instances shut down: Cloud Run jobs and Modal do this by design, and an always-on EC2 box at $375/month is the main risk of a cost blow-up.

### Gaps
- Exact Claude Code on the web limits (session length, VM size, whether it has a GPU) were not found. Assume no GPU (unverified), so it is not a render host itself.
