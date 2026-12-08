# Placeholders & Client Replacement Guide

All placeholder figures, contact points, and illustrative calculator constants are isolated in [`content/figures.ts`](./content/figures.ts) so J&J Equity Group can swap in final verified values without touching layout or animation components.

## 1. Numeric & Copy Placeholders (`content/figures.ts`)

| Constant | Current Placeholder | Purpose | Location Used |
|---|---|---|---|
| `FIRM_META.phoneDisplay` | `[XXX-XXX-XXXX]` | Advisor tap-to-call display string | Sticky mobile CTA, `/quote`, Demo Hub |
| `FIRM_META.phoneHref` | `tel:+10000000000` | Click-to-call `tel:` URI | Mobile CTA & `/quote` |
| `FIRM_META.advisorEmail` | `advisory@jandjequitygroup.com` | Displayed institutional contact email | `/quote` & footers |
| `PLACEHOLDER_FIGURES.closeDays` | `[X]` | Real Estate closing speed claim | Concept 4 Proof & Process |
| `PLACEHOLDER_FIGURES.offerHours` | `[48]` | Direct acquisition offer turnaround | Concept 4 Proof & Process |
| `PLACEHOLDER_FIGURES.paymentYears` | `[X]` | Settlement payment horizon headline | Concept 4 Proof |
| `PLACEHOLDER_FIGURES.defaultMonthlyLabel` | `[$850]` | Default monthly payout reference | Concept 2 & estimator |
| `PLACEHOLDER_FIGURES.defaultLumpSumLabel` | `[$XXX,XXX]` | Uncalculated lump sum display label | Concept 2 copy fallback |
| `ILLUSTRATIVE_ESTIMATOR.illustrativeAnnualDiscountRate` | `0.085` (8.5%) | Illustrative demo discount factor (not a live offer) | Concept 2 Estimator & `/quote` |

## 2. Generated Kaseya Center & Downtown Miami Image Assets (`public/images/`)

All imagery was bespoke-generated for J&J Equity Group's Downtown Miami / Kaseya Center corridor presence:

- `public/images/miami-kaseya-navy-split.png` — Concept 4 Left Half (Real Estate Acquisitions blue-hour twilight backdrop)
- `public/images/miami-settlement-alabaster.png` — Concept 4 Right Half (Structured Settlements warm alabaster & brass light backdrop)
- `public/images/miami-real-estate-detail.png` — Concept 4 Real Estate Proof Panel waterfront tower detail
- `public/images/miami-kaseya-dusk-panorama.png` — Concept 4 Post-Doors reveal & Demo Hub hero panorama
- `public/images/miami-liquidity-horizon.png` — Concept 2 alternate wide Biscayne Bay silhouette backdrop
- `public/images/concept2-kaseya-waiting-dusk.png` — Concept 2 Chapters 01 Waiting & 02 Life Events Kaseya Center backdrop
- `public/images/concept2-kaseya-compression-gold.png` — Concept 2 Chapter 03 Compression & Process aerial Downtown Miami backdrop
- `public/images/concept2-kaseya-lump-finale.png` — Concept 2 Chapter 04 Lump Sum Finale backdrop
- `public/images/concept2-3d-kaseya-neon-gold.png` — Concept 2 3D Overhaul Hero & Preloader night-gold Kaseya Center backdrop (Codex CLI `image_gen`)
- `public/images/concept2-3d-vault-gold-sculpture.png` — Concept 2 3D Showcase sculptural champagne-gold vault artwork (Codex CLI `image_gen`)
- `public/images/concept2-3d-miami-penthouse-dusk.png` — Concept 2 3D Showcase Downtown Miami penthouse terrace overlooking Kaseya Center (Codex CLI `image_gen`)
- `public/brand/jj-equity-logo.png` & `public/brand/jj-mark.png` — Official transparent J&J Equity Group client logo & emblem extracted from client upload
- `public/frames/hero/` (119 WebP frames) & `public/media/hero-loop.mp4` — Google Flow Veo 3.1 aerial dusk push-in over Biscayne Bay, Kaseya Center & Downtown Miami
- `public/frames/acquisition/` (95 WebP frames) & `public/media/acquisition-loop.mp4` — Google Flow Veo 3.1 Downtown Miami luxury penthouse architectural pan
- `public/media/settlement-loop.mp4` — Google Flow Veo 3.1 obsidian & champagne-gold macro light prism time-convergence loop
- `public/media/atlas-skyline-loop.mp4` & `public/media/atlas-skyline-poster.webp` — Google Flow Veo 3.1 golden-hour Biscayne Bay & Kaseya Center horizon aerial loop (`localhost:3001`)
- `public/media/atlas-monolith-loop.mp4` & `public/media/atlas-monolith-poster.webp` — Google Flow Veo 3.1 twilight obsidian skyscraper glass facade upward pedestal loop (`localhost:3001`)

## 3. Compliance Reminder

Before production release, client counsel must review:
1. State Structured Settlement Protection Act (SSPA) disclosures & discount-rate requirements.
2. Internal Revenue Code §5891 qualified order references.
3. Removal of bracketed placeholders in `content/figures.ts` and connection of `/quote` to a production CRM / backend endpoint.
