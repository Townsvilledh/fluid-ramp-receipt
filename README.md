# Fluid Ramp Receipt 🧾

**Paste a swap or ramp quote. Get a plain-language receipt that tells you if it is robbing you.**

Built by **Ethuram** — music producer and founder of [Fluid wallet](https://fluid-wallet.pages.dev), building from Badagry, Lagos, Nigeria.
Fireworks Ultra-fast Buildathon, solo Indie track, December 2026.

## The problem
Ramp and swap quotes advertise "zero fee" while hiding the cost in the exchange-rate spread.
A user in Lagos paying ₦17,500 for 10 USDT at a P2P rate of ₦1,550 is paying **12.90% over fair price** — and the quote never says so.
Small users get shut out twice: hidden spread, and minimums far above the $1 they actually have.

## What it does
Paste quote text like:

```
Pay 17500 NGN, receive 10 USDT, fee 0, P2P rate 1550
```

It parses both sides, the stated fee and the P2P reference, then verdicts against **Fluid law**:

1. **$1 minimum** — a route that cannot serve one dollar shuts out small money.
2. **4% all-in law** — true cost (fee + spread) at most ~4% over local P2P.

Output is a receipt: fair price, true all-in %, pass/fail per law, plain language.

## Run it
Open `index.html` in any browser. No build, no keys, works offline.
Tests: `node test.js` (4 hand-calculated cases).

## How it was built / model route — honest disclosure
- Verdict engine (`verdict.js`) is a **deterministic parser + arithmetic**, deliberately:
  money verdicts must be reproducible and hand-checkable, never model-guessed.
- Optional model hook: quote text can be pre-cleaned by an LLM before parsing
  (messy screenshots/chat quotes → canonical form). No model is required for the verdict.
- Fireworks Nexus: registered for the buildathon (Nexus Auto, open-weight option, OpenCode).
  Nexus usage proof is submitted privately to the organizers per the rules and is
  **not** in this public repo. No usage is claimed here beyond what that proof shows.
- AI coding assistance was used and is disclosed per buildathon rules; design, laws and
  product are Ethuram's, from Fluid wallet's ramp research.

## Limits judges should know
- Needs a P2P reference rate to expose spread; without one it says so instead of guessing.
- Parser covers common English quote formats; exotic formats may need the model-cleaning hook.
- $1 law check converts at the P2P rate given; live rate fetching is future work.
