/**
 * Manual reward top-up for NomaStaking (option A: you hold the EXECUTOR key).
 *
 * Usage:
 *   TOPUP_KEY=<executor private key> npx tsx --env-file=.env scripts/topup-reward.ts <asset> <amount> <decimals>
 *
 * Example (list the asset first via ADMIN, then):
 *   TOPUP_KEY=0x... npx tsx --env-file=.env scripts/topup-reward.ts 0x123... 100 18
 *
 * Flow: approve NomaStaking to pull <amount>, then notifyReward streams it over 7 days.
 * The asset must already be listed by ADMIN (addRewardAsset).
 */
import { createWalletClient, createPublicClient, http, parseUnits } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { config } from "../src/config.js";

const [, , assetRaw, amountRaw, decimalsRaw] = process.argv;
if (!assetRaw || !amountRaw || !decimalsRaw) {
  console.error("usage: TOPUP_KEY=<key> npx tsx --env-file=.env scripts/topup-reward.ts <asset> <amount> <decimals>");
  process.exit(1);
}
const key = process.env.TOPUP_KEY;
if (!key) {
  console.error("TOPUP_KEY not set");
  process.exit(1);
}

const asset = assetRaw as `0x${string}`;
const amount = parseUnits(amountRaw, Number(decimalsRaw));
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

console.log(`executor: ${account.address}`);
console.log(`asset:    ${asset}`);
console.log(`amount:   ${amount} (${amountRaw} units)`);

const erc20 = {
  address: asset,
  abi: [
    { name: "approve", type: "function", stateMutability: "nonpayable", inputs: [{ name: "spender", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ type: "bool" }] },
    { name: "balanceOf", type: "function", stateMutability: "view", inputs: [{ name: "a", type: "address" }], outputs: [{ type: "uint256" }] },
  ],
} as const;

const balance = await pub.readContract({ ...erc20, functionName: "balanceOf", args: [account.address] });
if (balance < amount) {
  console.error(`executor balance ${balance} < amount ${amount}`);
  process.exit(1);
}

const a1 = await wallet.writeContract({ ...erc20, functionName: "approve", args: [staking, amount] });
console.log("approve tx:", a1);
await pub.waitForTransactionReceipt({ hash: a1 });

const a2 = await wallet.writeContract({
  address: staking,
  abi: [{ name: "notifyReward", type: "function", stateMutability: "nonpayable", inputs: [{ name: "asset", type: "address" }, { name: "amount", type: "uint256" }], outputs: [] }],
  functionName: "notifyReward",
  args: [asset, amount],
});
console.log("notifyReward tx:", a2);
const r = await pub.waitForTransactionReceipt({ hash: a2 });
console.log("status:", r.status);
