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

### 2. Deploy NomaStaking on Robinhood Chain mainnet (done 2026-11-29, option A)

- [x] **Decide the 3 launch parameters:** `NOMA_TOKEN` = the live Pons token,
      `ADMIN` and `EXECUTOR` = two generated wallets the owner holds (option A:
      owner-held EXECUTOR instead of a Safe, for manual top-ups; `rotateExecutor`
      can move to a Safe later).
- [x] **Deploy via the rehearsed flow:** broadcast to mainnet from the refund
      wallet (no roles), tx `0x939a2fb2…` → `NomaStaking = 0x065457a48Eeae1255DAc58375b94812e94753457`.
      Roles verified on-chain (ADMIN + EXECUTOR both true), cooldown/duration 7d.
- [x] **Wire the backend env**: `NOMA_STAKING_ADDRESS` set and workers restarted.
- [x] **Operator scripts:** `scripts/admin-staking.ts` (addRewardAsset /
      rotateExecutor / setActive) and `scripts/topup-reward.ts` (approve +
      notifyReward) so rewards can be funded manually.
- [ ] **Verify on-chain:** full stake → unstake → withdraw cycle with a real
      reward asset once the ZEC/token decision lands.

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

### 7. Ship the next gated features (done 2026-11-28)

- [x] **Exposure Receipt first (smallest surface):** turned on
      `NEXT_PUBLIC_FEATURE_EXPOSURE_RECEIPT`; the checkout "what this order
      shares" receipt works and the post-payment Privacy Receipt now renders on
      the order page, stamped with order time.
- [x] **Ghost Checkout second:** enabled `NEXT_PUBLIC_FEATURE_GHOST_CHECKOUT`
      with server-side alias generation (browser cannot bypass), the aliases
      table written per order, and per-alias retirement from the order page.
- [x] **Digital Capsules third:** published `NEXT_PUBLIC_FEATURE_CAPSULES`; the
      buy flow reports failed items instead of aborting, and a new group status
      page shows live per-item state after checkout.
- [x] **Subscription Guardian last:** enabled the flag; repeat purchases now
      extend the existing record as a renewal with price-change events. The
      dashboard renders and stays empty until real VPS purchases attach wallets.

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
