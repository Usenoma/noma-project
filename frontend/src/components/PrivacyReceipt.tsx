"use client";

import { categoryLabel } from "@/lib/format";
import { FEATURES } from "@/lib/features";
import type { RequiredField } from "@/lib/types";
import { FigureBox } from "./FigureBox";

/**
 * NOMA Exposure Receipt — post-payment half (gated). The same receipt shown before payment,
 * now stamped with the order time and a retention note, so the buyer keeps a record of exactly
 * what the order shared with the supplier.
 */
export function PrivacyReceipt({
  category,
  createdAt,
  requiredFields,
  values,
}: {
  category: string;
  createdAt: string;
  requiredFields: RequiredField[];
  values: Record<string, string>;
}) {
  if (!FEATURES.exposureReceipt) return null;

  const fields = requiredFields ?? [];
  const shared = fields.filter((f) => values[f.name]?.trim());

  return (
    <FigureBox caption="fig. — what this order shared">
      <div className="flex flex-col gap-2 font-mono text-sm">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-ink-dim">recipient</span>
          <span className="text-right">the {categoryLabel(category)} supplier</span>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-ink-dim">purpose</span>
          <span className="text-right">deliver this order only</span>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-ink-dim">order time</span>
          <span className="tnum text-right">{new Date(createdAt).toLocaleString("en-US", { hour12: false })}</span>
        </div>
        {shared.length === 0 ? (
          <p className="border-t border-line pt-2 text-ink-dim">
            this order shared no personal data with the supplier.
          </p>
        ) : (
          <div className="border-t border-line pt-2">
            <div className="mb-1 text-[0.7rem] tracking-widest text-ink-dim uppercase">provided</div>
            {shared.map((f) => (
              <div key={f.name} className="flex items-baseline justify-between gap-4 py-0.5">
                <span className="text-ink-dim">{f.label}</span>
                <span className="text-right break-all">{values[f.name]}</span>
              </div>
            ))}
          </div>
        )}
        <p className="border-t border-line pt-2 text-xs text-ink-dim">
          stored encrypted; shown only to the order-key holder. Nothing else was shared with
          anyone.
        </p>
      </div>
    </FigureBox>
  );
}
