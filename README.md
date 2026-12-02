# Bangla Dialect Translator — বাংলা উপভাষা অনুবাদক

**Live: https://bangla-dialect-translator.vercel.app/**

Translate between Bangladeshi dialects and Standard Bangla: **Standard Bangla, Noakhali, Barishal, Chittagong, Sylhet, Mymensingh, Rangpur and Dhakaiya** — in any direction.

This is a separate project from Chithi.

## Screenshot

![Bangla Dialect Translator](screenshot.png)

## What it is (beta)

- **Translate tab** — dialect pickers, swap control, Bengali / Roman script detection, word-level change chips, a self-rated confidence label, and a Standard Bangla "bridge check" on dialect → dialect routes.
- **Phrasebook tab** — prompt sentences across 10 everyday domains (Greetings, Family, Food, Work, Health, Transport, School, Money, Weather, Festivals), a form to save your own verified pairs, and a correction review queue ("Suggest a better translation").
- **Dialects tab** — distance from Standard, Saptak pair counts, per-dialect BLEU, quality notes, and the six ranked hard problems.
- **Research tab** — feasibility verdict, datasets, ranked models, the P0–P3 roadmap, open questions and sources.
- **History & favourites** — saved in the browser (localStorage) in this standalone build.

## Engine — read this first

This standalone build uses a **transparent rule / phrase engine, not a neural model**:

1. Exact phrasebook / verified-example matches first.
2. Then word-by-word mapping through Standard Bangla as a pivot.

Attested word pairs from the research are: আমি → মুই, বাড়ি → ঘর, করছি → কইরদ্দাম (Sylheti). All other mappings are best-effort, labelled beta, and correctable in the app.

**Do not claim it is a neural model.** The P3 replacement is a fine-tuned **BanglaT5** model (see below). Sylheti and Chittagonian are near-separate languages and will sometimes be wrong — that is labelled in the app.

Expected quality from the research (BanglaT5, Dwadash): dialect → Standard BLEU ~40–55 for close dialects, ~43–46 for Chittagonian/Sylheti; Standard → dialect ~10–12 BLEU worse.

## Run it locally

```bash
npm install
npm run dev
# open http://localhost:3000
npm run build
npm start
```

## Deploy on Vercel

1. Push this folder to GitHub: **`t4sn33m-s4h4t/bangla-dialect-translator-`** (note the trailing hyphen — that repo already exists, public, empty at creation).
2. In Vercel, **Add New → Project → Import** that repo. Framework: Next.js. Leave the defaults.
3. No environment variables are needed for the standalone build.
4. Deploy. Every push to `main` redeploys automatically.

## Adding a model server later (P3)

1. Fine-tune `csebuetnlp/banglat5` (or start from `tamimaungan/BanglaDINT-T5`) on the Saptak / Vashantor merged data, dialect → Standard first.
2. Quantise INT8 with CTranslate2 — CPU-servable under 1.5 GB RAM.
3. Host it on a small VPS (not a free-tier demo — the Dwadash demo was observed falling asleep) behind one `/translate` endpoint.
4. Set `MODEL_API_URL` (and `MODEL_API_KEY` if needed) in `.env.local` / Vercel, and call that endpoint before the rule engine, keeping the rule engine as a fallback for frequent phrases.
5. Keep the "beta / may be wrong" label and the correction path — corrections are the training data for v2 (target 2,000–3,000 pairs per dialect).

## Data & licences — check before commercial launch

- Saptak / Dwadash: Mendeley `v9cf66fk2t/2` — licence not stated on the landing page; verify.
- ONUBAD: licence conflict (CC BY 4.0 vs CC BY-NC) — verify.
- 5-DIALECTS-BN: no public download link was confirmed.
- NLLB-200: CC BY-NC (research, not production).

## Research sources

- 5-DIALECTS-BN, arXiv:2609.09964
- Dwadash / Saptak, arXiv:2608.12018
- Vashantor, arXiv:2311.11142
- BanglaDINT-T5: https://huggingface.co/tamimaungan/BanglaDINT-T5
- BanglaT5: https://huggingface.co/csebuetnlp/banglat5
