import type { Signal } from "./signal";

export function simulateTelegramSignal(price: number | undefined): Signal | null {
  if (price === undefined || !Number.isFinite(price) || price <= 0) return null;
  return {
    action: "BUY",
    pair: "BTC",
    entry: price,
    target: Math.round(price * 1.03 * 100) / 100,
    stop: Math.round(price * 0.99 * 100) / 100,
    raw: `Signal Telegram simulé — BUY BTC @ ${price}`,
  };
}
