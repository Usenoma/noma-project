import type { Metadata } from "next";
import { ContractChip } from "@/components/ContractChip";
import { SectionHead } from "@/components/SectionHead";
import { Stat } from "@/components/Stat";
import { NOMA_BUY_URL, NOMA_TOKEN_ADDRESS } from "@/lib/abi";
import { dateOnly, relativeTime, usdCompact, usdPrice } from "@/lib/format";
import { getNomaToken } from "@/lib/token";

export const metadata: Metadata = {
  title: "$NOMA",
  description:
    "The $NOMA token on Robinhood Chain: live price, market cap, supply, the Pons launchpad and how it funds staking rewards.",
};

export const revalidate = 60;

function fmtNum(n: number | null | undefined, maxDecimals = 0): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", { maximumFractionDigits: maxDecimals });
}

export default async function TokenPage() {
  const token = await getNomaToken();
  const progressPct = token ? Math.min(Math.max(token.progress * 100, 0), 100) : null;

  return (
    <div className="flex flex-col gap-14">
      <div>
        <div className="rule-label">the token</div>
        <h1 className="mt-4 text-4xl tracking-[-0.045em] sm:text-5xl xl:text-6xl">
          $NOMA<span className="text-accent">.</span>
        </h1>
        <p className="mt-3 max-w-2xl text-base text-ink-dim">
          The reward token, not the currency of the marketplace — products are still paid in USDG or
          ETH. Every trade pays a creator tax that funds the weekly ZEC and stock rewards for stakers.
        </p>
        {NOMA_TOKEN_ADDRESS ? (
          <ContractChip address={NOMA_TOKEN_ADDRESS} href={NOMA_BUY_URL} />
        ) : null}
      </div>

      {token ? (
        <>
          <section aria-label="Live market figures">
            <div className="grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-4">
              <Stat
                label="price"
                value={usdPrice(token.priceUsd)}
                caption={
                  Number.isFinite(token.priceQuote) ? `${token.priceQuote.toExponential(3)} ${token.quoteSymbol}` : undefined
                }
                tone="accent"
              />
              <Stat label="market cap" value={usdCompact(token.marketCapUsd)} />
              <Stat
                label="volume"
                value={usdCompact(token.volumeUsd)}
                caption={`${fmtNum(token.tradeCount)} trades`}
              />
              <Stat
                label="raised"
                value={usdCompact(token.raisedUsd)}
                caption={`of ${usdCompact(token.thresholdQuote * (token.quoteUsd ?? 0))} target`}
              />
            </div>
            <p className="mt-3 font-mono text-[0.66rem] tracking-[0.14em] text-ink-dim uppercase">
              live from Pons · updated {token.lastTradeAt ? relativeTime(new Date(token.lastTradeAt * 1000).toISOString()) : "—"}
            </p>
          </section>

          <section>
            <SectionHead
              num="01"
              title="Launch progress"
              lead={`$NOMA is still on its Pons bonding curve. Once it reaches the target the pool graduates and trading moves to the open market.`}
            />
            <div className="border border-line bg-bg-raised p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <span className="font-mono text-[0.66rem] tracking-[0.16em] text-ink-dim uppercase">
                  raised
                </span>
                <span className="tnum font-mono text-sm">
                  {fmtNum(token.raisedQuote, 4)} / {fmtNum(token.thresholdQuote, 2)} {token.quoteSymbol}
                </span>
              </div>
              <div
                className="mt-3 h-2 w-full overflow-hidden bg-line"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPct ?? 0}
                aria-label="bonding curve progress"
              >
                <div className="h-full bg-accent" style={{ width: `${progressPct ?? 0}%` }} />
              </div>
              <div className="mt-2 flex flex-wrap justify-between gap-2 font-mono text-[0.66rem] text-ink-dim">
                <span className="tnum">{(progressPct ?? 0).toFixed(2)}% of the curve</span>
                <span>
                  {token.stage === "graduated" && token.graduatedAt
                    ? `graduated ${dateOnly(new Date(token.graduatedAt * 1000).toISOString())}`
                    : `created ${dateOnly(new Date(token.createdAt * 1000).toISOString())}`}
                </span>
              </div>
            </div>
          </section>

          <section>
            <SectionHead
              num="02"
              title="Supply and tax"
              lead="Fixed supply, no mint. The creator tax is charged on each trade in the quote asset, never in $NOMA."
            />
            <div className="border border-line">
              {[
                ["total supply", `${fmtNum(token.totalSupply)} ${token.symbol}`],
                ["circulating", `${fmtNum(token.circulatingSupply)} ${token.symbol}`],
                ["decimals", fmtNum(token.decimals)],
                ["creator tax", `${(token.creatorTaxBps / 100).toFixed(2)}% per trade`],
                ["quote asset", `${token.quoteSymbol}${token.quoteUsd ? ` · $${fmtNum(token.quoteUsd, 2)}` : ""}`],
                ["chain", "Robinhood Chain · 4663"],
              ].map(([term, note]) => (
                <div
                  key={term}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line px-4 py-3 last:border-b-0"
                >
                  <span className="font-mono text-sm text-ink-dim">{term}</span>
                  <span className="tnum text-right font-mono text-sm">{note}</span>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : (
        <section>
          <SectionHead
            num="01"
            title="Live figures unavailable"
            lead="The token is deployed, but the market data could not be read right now. The contract and the launchpad link above are still correct."
          />
        </section>
      )}

      <section>
        <SectionHead
          num="03"
          title="How it earns"
          lead="Holding $NOMA earns nothing on its own. Rewards are streamed to staked $NOMA over seven days, in ZEC and the Stock of the Week."
        />
        <div className="border border-line bg-bg-raised p-5">
          <ol className="flex flex-col gap-3">
            {[
              ["trade", "every buy and sell on Pons pays the creator tax"],
              ["claim", "the Reward Engine Safe claims the accrued fees"],
              ["swap", "fees are swapped 50/50 into ZEC and the Stock of the Week"],
              ["stream", "both are streamed to stakers over seven days, claimable anytime"],
            ].map(([term, note], i) => (
              <li key={term} className="flex gap-4">
                <span className="tnum font-mono text-xs text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-sm">
                  <span className="text-ink">{term}</span>
                  <span className="text-ink-dim"> — {note}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-4 border-t border-line pt-3 text-sm text-ink-dim">
            Staking opens when NomaStaking is deployed. The token is live; the staking contract is not
            yet, so today the tax accrues to the Reward Engine Safe.
          </p>
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-center gap-3">
          <a href={NOMA_BUY_URL} target="_blank" rel="noreferrer" className="btn">
            Buy $NOMA on Pons
            <span aria-hidden className="ml-2 font-mono text-[0.7rem]">↗</span>
          </a>
          <a href="/docs#token" className="btn-pill">
            Read the token docs
            <span className="pill-dot" aria-hidden>→</span>
          </a>
        </div>
        <p className="mt-4 max-w-2xl text-sm text-ink-dim">
          Verify the address before trading. Nothing else using the name $NOMA is operated by us — the
          contract above is the only one.
        </p>
      </section>
    </div>
  );
}
