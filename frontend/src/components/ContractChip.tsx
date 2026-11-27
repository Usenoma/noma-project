"use client";

import { useState } from "react";

// The $NOMA contract in the hero: address, one-tap copy, and the Pons launchpad link.
export function ContractChip({ address, href }: { address: string; href: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setFailed(false);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable — say so instead of failing silently
      setCopied(false);
      setFailed(true);
      setTimeout(() => setFailed(false), 2000);
    }
  }

  return (
    <div className="hero-rise delay-5 mt-6 inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 border border-line-strong bg-black/40 py-1 pl-3 font-mono text-[0.62rem] tracking-[0.1em] uppercase backdrop-blur-sm">
      <span className="text-ink-dim">$NOMA</span>
      <span
        className="tnum min-w-0 break-all text-[0.66rem] normal-case tracking-normal text-ink"
        title={address}
      >
        {address}
      </span>
      <span className="flex items-center gap-1 border-l border-line pl-1">
        <button
          type="button"
          onClick={copy}
          aria-label="copy $NOMA contract address"
          className={`inline-flex min-h-11 items-center px-2 tracking-[0.1em] uppercase transition-colors ${
            failed ? "text-warn" : copied ? "text-accent" : "text-ink-dim hover:text-accent"
          }`}
        >
          {failed ? "failed" : copied ? "copied" : "copy"}
        </button>
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label="buy $NOMA on Pons"
          title="buy $NOMA on Pons"
          className="inline-flex min-h-11 items-center px-2 text-ink-dim transition-colors hover:text-accent"
        >
          <span aria-hidden>↗</span>
        </a>
      </span>
      <span role="status" aria-live="polite" className="sr-only">
        {failed ? "copy failed, select the address instead" : copied ? "contract address copied" : ""}
      </span>
    </div>
  );
}
