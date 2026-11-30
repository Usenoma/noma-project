/**
 * ADMIN ops for NomaStaking (option A: you hold the ADMIN key too).
 *
 * Usage:
 *   ADMIN_KEY=<admin private key> npx tsx --env-file=.env scripts/admin-staking.ts addAsset <token>
 *   ADMIN_KEY=<admin private key> npx tsx --env-file=.env scripts/admin-staking.ts rotateExecutor <newExecutor>
 *   ADMIN_KEY=<admin private key> npx tsx --env-file=.env scripts/admin-staking.ts setActive <asset> <true|false>
 */
import { createWalletClient, createPublicClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { config } from "../src/config.js";

const [, , op, a1, a2] = process.argv;
const key = process.env.ADMIN_KEY;
if (!key || !op) {
  console.error("usage: ADMIN_KEY=<key> npx tsx --env-file=.env scripts/admin-staking.ts <addAsset|rotateExecutor|setActive> <args…>");
  process.exit(1);
}
const staking = config.NOMA_STAKING_ADDRESS as `0x${string}`;
if (!staking) {
  console.error("NOMA_STAKING_ADDRESS not configured");
  process.exit(1);
}

const RPC = config.CHAIN_RPC_URL!;
const chain = {
  id: config.CHAIN_ID ?? 4663,
  name: "Robinhood Chain",
  nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: [RPC] } },
} as const;
const account = privateKeyToAccount(key as `0x${string}`);
const wallet = createWalletClient({ account, chain, transport: http(RPC) });
const pub = createPublicClient({ chain, transport: http(RPC) });

const abi = [
  { name: "addRewardAsset", type: "function", stateMutability: "nonpayable", inputs: [{ name: "asset", type: "address" }], outputs: [] },
  { name: "rotateExecutor", type: "function", stateMutability: "nonpayable", inputs: [{ name: "newExecutor", type: "address" }], outputs: [] },
  { name: "setRewardAssetActive", type: "function", stateMutability: "nonpayable", inputs: [{ name: "asset", type: "address" }, { name: "active", type: "bool" }], outputs: [] },
] as const;

let fn: "addRewardAsset" | "rotateExecutor" | "setRewardAssetActive";
let args: readonly unknown[];
if (op === "addAsset") {
  fn = "addRewardAsset";
  args = [a1 as `0x${string}`];
} else if (op === "rotateExecutor") {
  fn = "rotateExecutor";
  args = [a1 as `0x${string}`];
} else if (op === "setActive") {
  fn = "setRewardAssetActive";
  args = [a1 as `0x${string}`, a2 === "true"];
} else {
  console.error("unknown op:", op);
  process.exit(1);
}

const hash = await wallet.writeContract({ address: staking, abi, functionName: fn, args: args as never });
console.log(`${fn} tx:`, hash);
const r = await pub.waitForTransactionReceipt({ hash });
console.log("status:", r.status);
