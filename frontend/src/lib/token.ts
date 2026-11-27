// Live $NOMA market data from the Pons public API (the launchpad that lists the token).
// Fetched on the server so the page has real numbers without a browser round-trip or CORS.

import { NOMA_TOKEN_ADDRESS } from "./abi";

export interface NomaToken {
  address: string;
  name: string;
  symbol: string;
  stage: string;
  description: string;
  createdAt: number;
  lastTradeAt: number | null;
  progress: number;
  raisedQuote: number;
  thresholdQuote: number;
  priceQuote: number;
  priceUsd: number | null;
  marketCapUsd: number | null;
  raisedUsd: number | null;
  volumeUsd: number | null;
  tradeCount: number;
  creatorTaxBps: number;
  quoteSymbol: string;
  quoteUsd: number | null;
  totalSupply: number | null;
  circulatingSupply: number | null;
  decimals: number | null;
  graduatedAt: number | null;
}

const PONS_API = "https://ponsfamily.com/api/launches";

interface PonsLaunch {
  address: string;
  name: string;
  symbol: string;
  stage: string;
  description: string;
  createdAt: number;
  lastTradeAt: number | null;
  progress: number;
  raisedQuote: number;
  thresholdQuote: number;
  priceQuote: number;
  priceUsd: number | null;
  marketCapUsd: number | null;
  raisedUsd: number | null;
  volumeUsd: number | null;
  tradeCount: number;
  creatorTaxBps: number;
  quote?: { symbol?: string };
  quoteUsd: number | null;
  totalSupply: number | null;
  circulatingSupply: number | null;
  decimals: number | null;
  graduatedAt: number | null;
}

export async function getNomaToken(): Promise<NomaToken | null> {
  if (!NOMA_TOKEN_ADDRESS) return null;
  try {
    const res = await fetch(`${PONS_API}/${NOMA_TOKEN_ADDRESS}`, {
      headers: { accept: "application/json" },
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const t = (await res.json()) as PonsLaunch;
    if (!t?.address) return null;
    return {
      address: t.address,
      name: t.name,
      symbol: t.symbol,
      stage: t.stage,
      description: t.description,
      createdAt: t.createdAt,
      lastTradeAt: t.lastTradeAt,
      progress: t.progress,
      raisedQuote: t.raisedQuote,
      thresholdQuote: t.thresholdQuote,
      priceQuote: t.priceQuote,
      priceUsd: t.priceUsd,
      marketCapUsd: t.marketCapUsd,
      raisedUsd: t.raisedUsd,
      volumeUsd: t.volumeUsd,
      tradeCount: t.tradeCount,
      creatorTaxBps: t.creatorTaxBps,
      quoteSymbol: t.quote?.symbol ?? "ETH",
      quoteUsd: t.quoteUsd,
      totalSupply: t.totalSupply,
      circulatingSupply: t.circulatingSupply,
      decimals: t.decimals,
      graduatedAt: t.graduatedAt,
    };
  } catch {
    return null;
  }
}
