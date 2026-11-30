# Local Model Lab · 端侧小模型实验室 (preview)

Catalogue of small open models (≤ 9.5B params, GGUF) that run locally on phones and laptops.
Data: public Hugging Face Hub API (`/api/models`, `/api/models/{id}/tree/main`), model-card `license` metadata. Repos without an explicit license are excluded.
Refresh: GitHub Actions hourly (`7 * * * *` UTC) + weekly keepalive → GitHub Pages. 10 locales.
Memory = suggested quant file × 1.2 (estimate). Tokens/s is not shown unless a reproducible public benchmark is cited.
