<p align="center">
  <a href="https://siinxu.github.io/local-model-lab/en/"><img src="docs/images/banner.jpg" alt="Local Model Lab: small open models that run on your phone or laptop" width="100%"></a>
</p>

<h1 align="center">Local Model Lab</h1>

<p align="center">
  <a href="https://siinxu.github.io/local-model-lab/en/"><img alt="Live preview" src="https://img.shields.io/badge/live-siinxu.github.io%2Flocal--model--lab-ff5a1f?style=flat-square"></a>
  <a href="https://github.com/SiinXu/local-model-lab/actions/workflows/build.yml"><img alt="Refresh data & deploy" src="https://img.shields.io/github/actions/workflow/status/SiinXu/local-model-lab/build.yml?branch=main&label=hourly%20refresh%20%26%20deploy&style=flat-square"></a>
  <a href="https://github.com/SiinXu/local-model-lab/actions/workflows/keepalive.yml"><img alt="Keepalive" src="https://img.shields.io/github/actions/workflow/status/SiinXu/local-model-lab/keepalive.yml?branch=main&label=keepalive&style=flat-square"></a>
  <img alt="Update frequency" src="https://img.shields.io/badge/updates-hourly%20%40%20%3A07%20UTC-ffb020?style=flat-square">
  <img alt="Model licenses" src="https://img.shields.io/badge/models-explicit%20licenses%20only-ffd166?style=flat-square">
  <img alt="Languages" src="https://img.shields.io/badge/languages-10-e8e2d8?style=flat-square">
</p>

<p align="center"><b>A self-updating catalog of small open models (≤ 9.5B parameters) you can run offline on a phone or laptop, with memory estimates, one-line install commands, benchmark scores and explicit licenses.</b></p>

<p align="center">
  <a href="https://siinxu.github.io/local-model-lab/en/">Live preview</a> ·
  <a href="#features">Features</a> ·
  <a href="#data-sources--licenses">Data &amp; licenses</a> ·
  <a href="#how-it-stays-up-to-date">Auto-update</a> ·
  <a href="#run-locally">Run locally</a>
</p>

> **Status:** preview on GitHub Pages only. The planned domain `local.incidental.site` is **not bound yet**.

## Screenshots

<table>
  <tr>
    <td width="72%"><img src="docs/images/desktop-picks.jpg" alt="Top picks: bento grid with a featured model"></td>
    <td width="28%" rowspan="2"><img src="docs/images/mobile-catalog.jpg" alt="Mobile catalog, two-column cards"></td>
  </tr>
  <tr>
    <td><img src="docs/images/desktop-catalog.jpg" alt="Catalog cards: parameter-size numeral, specs row, memory bar"></td>
  </tr>
  <tr>
    <td><img src="docs/images/desktop-rank.jpg" alt="Benchmark ranking with podium"></td>
    <td><img src="docs/images/mobile-hero.jpg" alt="Mobile hero with WebGL thermal-chip shader"></td>
  </tr>
</table>

## Features

| | |
|---|---|
| 🔥 **Thermal-chip hero** | Full-bleed WebGL shader of a heating silicon die; falls back to a static frame on slow GPUs and honours `prefers-reduced-motion`. |
| 🧮 **Will it run?** | Pick a phone / laptop / Apple Silicon preset or type your RAM. Reads `navigator.deviceMemory` and probes WebGPU, then labels every model *Runs*, *Tight* or *Won't fit*. |
| 🎯 **Use-case wizard** | Chat, code, vision, multilingual or tiny-phone: recommendations come only from real metadata (tags, languages, size, scores). |
| 🏆 **Rank** | Sort by benchmark average, score per GB, downloads or likes. Each score links to its source and submission date; models without a score are simply not ranked. |
| ⚖️ **Compare** | Put 2–3 models side by side (params, quant, memory, benchmarks, license). The selection lives in the URL, so it is shareable. |
| 🧪 **Try it in your browser** | Runs SmolLM2-135M / 360M Instruct locally with transformers.js on WebGPU (WASM fallback), loaded only after you click and after a download-size warning. |
| 📋 **Install snippets** | Copy-ready Ollama and llama.cpp commands for macOS, Windows and Linux on every model page. |
| 🌍 **10 languages** | Simplified Chinese, Traditional Chinese, English, Japanese, Korean, Spanish, French, German, Portuguese, Russian. A CI check blocks Chinese text on non-Chinese pages. |

Each card shows the parameter count as a large numeral whose colour runs from gold (tiny) to red (≈ 9B), the org avatar from the Hugging Face API, quantization, file size, an estimated memory bar against your budget, and the benchmark average only when one exists.

## Data sources & licenses

| Source | What we use | License / terms |
|---|---|---|
| [Hugging Face Hub API](https://huggingface.co/docs/hub/api) (`/api/models`, `/api/models/{id}/tree/main`, author avatars) | GGUF repos ≤ 9.5B params, file sizes, downloads, likes, tags | Each model's own license from its model card metadata, shown on every card and linked to the repo. Repos **without an explicit license are excluded**. |
| [Open LLM Leaderboard v2 — `open-llm-leaderboard/contents`](https://huggingface.co/datasets/open-llm-leaderboard/contents) via the datasets-server API | Average, IFEval, BBH, MATH Lvl 5, GPQA, MUSR, MMLU-PRO | Archived; last modified **2025-03-20**. The dataset card declares no license, so only individual scores are shown, each attributed and linked to the source. |
| [transformers.js](https://github.com/huggingface/transformers.js) (`@huggingface/transformers@3`) | In-browser demo runtime | Apache-2.0 |
| [HuggingFaceTB/SmolLM2-135M-Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct), [SmolLM2-360M-Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-360M-Instruct) | Demo models | Apache-2.0 |

Memory is an estimate (suggested quant file × 1.2). Tokens/s is never shown unless a reproducible public benchmark is cited. Nothing is invented: if a field is missing, it is hidden.

## How it stays up to date

```text
GitHub Actions cron  7 * * * *  (hourly, :07 UTC)
  ├─ scripts/fetch.mjs   Hugging Face Hub API → data/models.json   (3 attempts; on failure keep last good data)
  ├─ scripts/bench.mjs   Open LLM Leaderboard → data/leaderboard.json (cached 7 days; keeps cache on failure)
  ├─ scripts/build.mjs   static pages for 10 locales + one page per model
  ├─ scripts/check-i18n.py  fail the build if Chinese leaks into non-Chinese pages
  ├─ commit data only when the model list actually changed
  └─ deploy to GitHub Pages
Keepalive cron  23 4 * * 1  (weekly) re-enables the schedule and makes an empty commit
                              if the repo has been quiet for 45 days (GitHub disables crons after 60).
```

It runs fully unattended: no AI quota, no paid API, no server. A failed fetch triggers a GitHub Actions failure email while the site keeps serving the last good data. The page shows "last updated N minutes ago", computed in the browser from the real data timestamp.

## Tech stack

- Plain Node.js (no framework) static generator, vanilla JS, one CSS file
- WebGL fragment shader, IntersectionObserver reveals, pointer tilt (desktop only)
- Type: Inter Tight (display), Geist (text), Geist Mono (specs and commands)
- Palette: near-black graphite with molten gold → orange → red heat accents; no blue or purple
- Anti-scraping: `robots.txt` blocks AI crawlers (GPTBot, CCBot, ClaudeBot, Bytespider …) while allowing search engines, `noai` meta, and no bulk JSON endpoint

## Run locally

```bash
git clone https://github.com/SiinXu/local-model-lab.git && cd local-model-lab
node scripts/fetch.mjs        # Node 20+, refresh data/models.json
node scripts/bench.mjs        # optional, uses the 7-day cache
node scripts/build.mjs        # writes ./public
python3 scripts/check-i18n.py
python3 -m http.server 8080 -d public   # open http://localhost:8080/en/
```

Pushing to `main` deploys automatically.
