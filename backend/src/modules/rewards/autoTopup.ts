/**
 * Auto top-up (option A): any ERC-20 sent to the owner-held EXECUTOR wallet is detected from
 * Transfer logs and streamed automatically via notifyReward. The owner never runs a command —
 * sending the reward token IS the top-up.
 *
 * Only assets already listed by ADMIN are watched, and only the received amounts are notified,
 * so a stray token sent to the wallet is ignored unless the token was listed as a reward asset.
 */
import { erc20Abi, nomaStakingAbi } from "../../chain/abis/index.js";
import { chain, walletFor } from "../../chain/client.js";
import { config } from "../../config.js";
import { redis } from "../../redis.js";
import { logger } from "../../lib/logger.js";
import type { Address, Hex } from "viem";

const cursorKey = (asset: string) => `reward:auto-topup:${asset.toLowerCase()}`;

export async function autoTopupRewards(): Promise<void> {
  if (!config.NOMA_STAKING_ADDRESS || !config.REWARD_EXECUTOR_PRIVATE_KEY) return;
  const executorWallet = walletFor(config.REWARD_EXECUTOR_PRIVATE_KEY as Hex, "reward-executor");
  const executor = executorWallet.account.address;
  const staking = config.NOMA_STAKING_ADDRESS as Address;
  const client = chain();

  const count = (await client.readContract({
    address: staking,
    abi: nomaStakingAbi,
    functionName: "rewardAssetsLength",
  })) as bigint;

  for (let i = 0n; i < count; i++) {
    const asset = (await client.readContract({
      address: staking,
      abi: nomaStakingAbi,
      functionName: "rewardAssets",
      args: [i],
    })) as Address;
    try {
      const state = await client.readContract({
        address: staking,
        abi: nomaStakingAbi,
        functionName: "rewardState",
        args: [asset],
      });
      if (!state[0]) continue; // listed flag

      const cursor = await redis.get(cursorKey(asset));
      const head = await client.getBlockNumber();
      const fromBlock = cursor !== null ? BigInt(cursor) + 1n : head;
      if (fromBlock > head) continue;

      const logs = await client.getContractEvents({
        address: asset,
        abi: erc20Abi,
        eventName: "Transfer",
        args: { to: executor },
        fromBlock,
        toBlock: head,
      });
      await redis.set(cursorKey(asset), head.toString(), "EX", 8 * 24 * 3600);

      let received = 0n;
      for (const log of logs) {
        const v = (log.args as { value?: bigint }).value;
        if (v != null && v > 0n) received += v;
      }
      if (received === 0n) continue;

      // notifyReward pulls the tokens via safeTransferFrom: the executor must approve the
      // staking contract for at least the received amount.
      const approveHash = await executorWallet.writeContract({
        address: asset,
        abi: erc20Abi,
        functionName: "approve",
        args: [staking, received],
      });
      await client.waitForTransactionReceipt({ hash: approveHash });

      const hash = await executorWallet.writeContract({
        address: staking,
        abi: nomaStakingAbi,
        functionName: "notifyReward",
        args: [asset, received],
      });
      logger.info({ asset, received: received.toString(), tx: hash }, "auto top-up: notifyReward");
    } catch (err) {
      logger.warn({ asset, err: String(err).slice(0, 200) }, "auto top-up failed for asset");
    }
  }
}
