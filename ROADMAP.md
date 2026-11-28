# NOMA — Roadmap (next 2 weeks)

Window: 2026-11-28 → 2026-12-12. Goal: take staking from "contract ready, not
deployed" to "live on mainnet with a working stake/claim UI", and clear the
small launch-blocking gaps. Everything below is grounded in the current live
state, not aspirations.

## Week 1 — 2026-11-28 → 2026-12-04: close gaps, deploy staking

### 1. Launch polish (Day 1)

- [ ] **Explorer links.** Set `NEXT_PUBLIC_EXPLORER_URL` (Robinhood Chain explorer)
      and confirm `TxLink` renders clickable tx hashes on the Rewards page. Currently
      tx hashes are plain text.
- [ ] **Creator-tax copy fix.** Site/docs still say "1% creator tax"; the live Pons
      launch is 2.25% (225 bps, verified on-chain via the Pons API). Update homepage,
      docs §10, and `/token` so the public number matches reality.
- [ ] **README badges/status.** Add a short "status" note to the README so visitors
      see what is live (market, agent, token) vs pending (staking).

### 2. Deploy NomaStaking on Robinhood Chain mainnet (Day 2–3)

- [ ] **Decide the 3 launch parameters** (blocking):
  - `NOMA_TOKEN` — fixed: `0x7e46d54c56f15feb87b3327ab9fe9214597c1bbd`
  - `ADMIN` — proposed: a second Safe or hardware wallet (must be ≠ EXECUTOR)
  - `EXECUTOR` — the Reward Engine Safe (creator-fee recipient + `notifyReward`)
- [ ] **Deploy via the rehearsed flow** (see `contracts/README.md`): deploy
      `NomaStaking(noma, admin, safe, 604800, 604800)`, then `addRewardAsset(ZEC)`.
- [ ] **Wire the backend env**: `NOMA_STAKING_ADDRESS`, keep `STOCK_TOKEN_SOURCE`
      empty (deferred) until the stock side is decided.
- [ ] **Verify on-chain**: stake → requestUnstake → withdraw after cooldown,
      `earned` view, one full `notifyReward` stream claim.

### 3. Staking UI (Day 3–5)

- [ ] **Rewards page panel** becomes live (already gated on
      `NOMA_STAKING_ADDRESS` + `NOMA_TOKEN_ADDRESS`): show balance, allowance,
      stake amount input, cooldown countdown, claimable per asset.
- [ ] **Wallet lookup** already reads `earned`/`totalClaimed`; verify it renders
      with the real deployed contract.
- [ ] **Copy:** the launch-time "staking is not live yet" text is replaced by the
      real panel everywhere it appears.

### 4. First reward cycle rehearsal (Day 5–7)

- [ ] **Reward executor end-to-end:** propose Safe tx A (sweep + claim from Pons Fee
      Escrow) and tx B (approve + `notifyReward`) for the live contract; owners sign
      in Safe{Wallet}.
- [ ] **Rewards page proof:** ZEC pool and stock pool numbers switch from the
      rehearsal values to the real streamed amounts, verified against on-chain data.

## Week 2 — 2026-12-05 → 2026-12-12: harden, automate, ship gated features

### 5. GENESIS + collection (Day 8–9)

- [ ] **Week-1 checkpoint:** reward-executor checkpoints stakers who earned during
      the first stream; collection page shows GENESIS status with the claim tx hash.
- [ ] **Validate `claimAll` history** shows per-asset claims in `/collection/:address`.

### 6. Automation + ops (Day 9–11)

- [ ] **Swap automation research:** evaluate DEX routing on Robinhood Chain so the
      50/50 ZEC/Stock swap can move from manual Safe-owner execution to a proposed
      transaction (currently TODO in `backend.md`).
- [ ] **Alerts:** confirm the low-balance / unclaimed-escrow alerts fire on the live
      deployment; tune thresholds.

### 7. Ship the next gated features (Day 10–12)

- [ ] **Exposure Receipt first (smallest surface):** turn on
      `NEXT_PUBLIC_FEATURE_EXPOSURE_RECEIPT`, verify the checkout "what this order
      shares" receipt and the post-payment Privacy Receipt on the order page, then
      keep it on.
- [ ] **Ghost Checkout second:** enable `NEXT_PUBLIC_FEATURE_GHOST_CHECKOUT`;
      confirm alias generation (per provider, per order), the checkout preview
      (`you: real@example.com → supplier: noma+7f2a@…`), and alias revocation on
      the order page.
- [ ] **Digital Capsules third:** publish `NEXT_PUBLIC_FEATURE_CAPSULES` with one
      real capsule (e.g. *Launch a Website*), end-to-end test the N+1 order
      flow — parent capsule order plus per-item orders, failure of one item
      refunds only that item.
- [ ] **Subscription Guardian last:** enable the flag and verify the renewal
      dashboard renders on orders that are subscriptions; leave it visible only if
      the data is real.

## Known blockers / decisions needed (any of these can slip the plan)

1. **Stock Token source** — deferred; without it the stock side of rewards stays
   manual (ZEC-only stream is fine for week 1).
2. **ZEC form** — wrapped ZEC on Robinhood Chain vs native ZEC. Week-1 rehearsal
   can run with any ERC-20 placeholder; the real asset needs this decision.
3. **Minimum stake** (if any) for eligibility — affects copy + staking UX.
4. **Legal review** of the reward mechanism — required before staking is marketed;
   schedule it in parallel with week 1.
5. **Swap routing** — if no DEX exists on Robinhood Chain, the manual Safe-owner
   swap stays for now; do not block the launch on it.

## Out of scope for these 2 weeks

RewardVault contract; Autopilot, Burner, One Balance; independent contract
audit (scheduled separately from this roadmap).
