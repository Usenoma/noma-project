/**
 * One-off backfill: purchases made before FEATURE_SUBSCRIPTION_GUARDIAN was enabled never ran
 * maybeRecordSubscription, so delivered VPS orders with a known payer are missing from the
 * dashboard. This records the single real VPS purchase (2026-10-24, 30 days) for its payer.
 * The anvil-key test order is intentionally NOT backfilled.
 *
 * Usage: npx tsx --env-file=.env scripts/backfill-subscriptions.ts
 */
import { recordSubscription } from "../src/modules/subscriptions/service.js";

const ORDER_ID = "179155fc-addd-4e3a-b691-e936ee2ba034";
const OWNER = "0x8e4f2c7fc0593d19eb549dcc6d6ee76af0645ffe";
const SERVICE = "VPS 1 vCPU / 1 GB RAM / 25 GB SSD, London (30 days)";
const PRICE_USD = "14.04";
const DURATION_DAYS = 30;
const CREATED_AT = Date.parse("2026-10-24T14:56:01.068Z");

await recordSubscription({
  owner: OWNER,
  service: SERVICE,
  supplierId: "bitlaunch",
  orderId: ORDER_ID,
  renewalAt: new Date(CREATED_AT + DURATION_DAYS * 86_400_000),
  priceUsd: PRICE_USD,
});
console.log(`backfilled subscription for ${OWNER} (order ${ORDER_ID})`);
process.exit(0);
