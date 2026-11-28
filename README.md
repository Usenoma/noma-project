# NOMA

**Give AI power. Not your privacy.**

NOMA is a privacy-first commerce layer on Robinhood Chain. It lets you buy real digital
services with crypto — eSIM data plans, VPS, AI credits, gift cards — and delegate research or
tasks to an AI agent that works under explicit privacy rules you set.

No accounts, no email signups, no profiles. An order key or a wallet signature is your
credential, and everything you buy stays tied to that key.

## What you can do

**Buy digital services with crypto.** Browse the marketplace, pay wallet-to-wallet straight from
your own wallet, and receive the delivered product in your order vault. NOMA never custodies
funds and never holds your keys.

**Get AI credits without an account.** Buy a NOMA key and use it as an OpenAI-compatible
endpoint — your key carries its own spending limit and expiry, and you keep it out of any
provider dashboard.

**Hand research to the Ghost Agent.** It browses the open web for you, stores only synthetic
aliases instead of your real details, and asks permission before touching anything that matters.
Every session produces a receipt of exactly what was shared and what was discarded.

**Pay for agent work with limits.** Ghost Payment budgets each task and confirms every purchase
with you before it happens — the agent can only buy inside NOMA's catalog.

**Earn through the reward layer.** Staking, lookups and collection endpoints activate once
`$NOMA` is live on-chain.

## How payments work

You pay from your own wallet to a fixed receiving address, and the unique amount identifies your
order. No deposit addresses to manage, no custodial balance to trust, no refund pipeline holding
your money — if something goes wrong, funds sit at the payment address until an operator
resolves it.

## Built for privacy by default

- Real personal data is never stored: agent profiles contain synthetic aliases only, and approved
  real values are logged as shared (field only) and immediately discarded.
- Order keys and vault keys are hashed at rest and redacted from logs.
- Page fetching is SSRF-guarded, and the agent cannot buy outside the catalog.

## Status

Live today: the market (eSIM, AI credits, VPN, proxy, VPS, gift cards), wallet-to-wallet
checkout, order vault, the shopping agent, the Ghost Agent, and the live reward engine
(real on-chain numbers). `$NOMA` trades on Pons with a 2.25% creator tax.

Coming next: NomaStaking deployment and the staking UI. See `ROADMAP.md` for the two-week plan.

## Where to find it

Live at **[usenoma.org](https://usenoma.org)**.

## About this repository

The public commit timeline begins on 2026-11-06, the day the GitHub account was created. The
project itself was built over the preceding weeks and was imported into this repository on that
date, which is why the earliest commits carry that timestamp.

## Security

- The staking contract `NomaStaking` has an internal security review (Slither, manual review,
  24 Foundry tests incl. fuzzing) — see [SECURITY.md](SECURITY.md) and the
  [full review](contracts/SECURITY_REVIEW.md). It is not yet independently audited.
- The `$NOMA` token is a fixed-supply ERC-20 deployed through the Pons launchpad factory; its
  2.25% creator tax funds the weekly reward stream and can only be claimed by the Reward Engine
  Safe.

A separate set of capabilities — Ghost Checkout, Digital Capsules, Exposure Receipt and
Subscription Guardian — is built and waiting behind feature flags for a later launch.
