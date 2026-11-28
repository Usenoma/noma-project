# Security

## Smart contracts

The staking contract `NomaStaking` has an internal security review covering static analysis
(Slither, all detectors), manual review and 24 Foundry tests including fuzzing:

- [Full review](contracts/SECURITY_REVIEW.md)

**Status:** internal review, not a substitute for an independent audit. The review found and
fixed 1 medium and 2 low issues (all resolved, with tests). Remaining items are documented as
intended behaviour or known trust assumptions.

The `$NOMA` token itself is a standard fixed-supply ERC-20 deployed through the Pons launchpad
factory; its creator tax (2.25%) funds the weekly reward stream and can only be claimed by the
Reward Engine Safe.

## Application

- Real PII is never stored by the Ghost Agent: profiles hold synthetic aliases only; approved
  real values are logged as shared (field only) and discarded.
- The API binds `HOST=127.0.0.1` on public servers (the frontend proxies `/api` over localhost).
- Ghost vault keys and order keys are hashed at rest and redacted from logs.
- Page fetches are SSRF-guarded on every redirect hop; the agent cannot buy outside NOMA's
  catalog and every purchase needs explicit user confirmation.

## Reporting a vulnerability

Open an issue in this repository or contact us via the links in the site footer. Please do not
disclose the details publicly before a fix is released.
