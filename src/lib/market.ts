export const PAIRS = ["BTC", "ETH", "SOL"] as const;
export type Pair = (typeof PAIRS)[number];
export async function fetchMarket(pair: Pair) {
  const sym = `${pair}USDT`;
  const [k, t] = await Promise.all([
    fetch(`https://api.binance.com/api/v3/klines?symbol=${sym}&interval=1m&limit=60`).then((r) => r.json()),
    fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${sym}`).then((r) => r.json()),
  ]);
  return {
    points: (k as unknown[][]).map((c) => Number(c[4])),
    price: Number(t.lastPrice),
    change: Number(t.priceChangePercent),
  };
}
