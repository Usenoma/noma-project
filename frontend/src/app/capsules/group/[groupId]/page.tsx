"use client";

import Link from "next/link";
import { use } from "react";
import useSWR from "swr";
import { getCapsuleGroup } from "@/lib/api";
import { usd } from "@/lib/format";
import { StateWord } from "@/components/StateWord";

export default function CapsuleGroupPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = use(params);
  const { data, error } = useSWR(groupId ? ["capsule-group", groupId] : null, () => getCapsuleGroup(groupId), {
    refreshInterval: (latest) => {
      const live = ["awaiting_payment", "paid", "fulfilling"].some((s) =>
        latest?.items.some((i) => i.status === s),
      );
      return live ? 5_000 : 0;
    },
  });

  if (error) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="rule-label">capsule</div>
        <p className="mt-4 text-sm text-ink-dim">no capsule purchase with this id.</p>
        <Link href="/capsules" className="mt-4 inline-block font-mono text-sm text-accent hover:underline">
          ← all capsules
        </Link>
      </div>
    );
  }
  if (!data) {
    return <p className="font-mono text-sm text-ink-dim">loading capsule…</p>;
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <div className="rule-label">capsule</div>
        <h1 className="mt-3 text-3xl font-medium tracking-[-0.04em]">Your capsule orders</h1>
        <p className="tnum mt-1 font-mono text-xs text-ink-dim">
          group {data.group_id} · each item is its own order
        </p>
      </div>
      <div className="border border-line">
        {data.items.map((item) => (
          <div
            key={item.order_id}
            className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line px-4 py-3 last:border-b-0"
          >
            <span className="text-sm">{item.item}</span>
            <span className="tnum font-mono text-sm">{usd(item.price_usd)}</span>
            <span className="flex items-center gap-3">
              <StateWord state={item.status} />
              <Link
                href={`/order/${item.order_id}`}
                className="font-mono text-[0.66rem] tracking-[0.16em] text-accent uppercase hover:underline"
              >
                open →
              </Link>
            </span>
          </div>
        ))}
      </div>
      <Link href="/capsules" className="font-mono text-sm text-accent hover:underline">
        ← all capsules
      </Link>
    </div>
  );
}
