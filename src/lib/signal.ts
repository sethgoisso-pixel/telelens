export type Signal = { action: "BUY" | "SELL"; pair?: string; entry?: number; target?: number; stop?: number; raw: string; source?: "live" | "sim" };

const num = (s?: string) => (s ? Number(s.replace(/[ ,]/g, "")) : undefined);

export function parseSignal(text: string): Signal | null {
  const t = text.toUpperCase();
  const a = t.match(/\b(BUY|LONG|ACHAT|ACHETER|SELL|SHORT|VENTE|VENDRE)\b/);
  if (!a) return null;
  const action = /BUY|LONG|ACHAT|ACHETER/.test(a[1]!) ? "BUY" : "SELL";
  const n = "([0-9][0-9 ,]*\\.?[0-9]*)";
  const pick = (re: string) => num(t.match(new RegExp(re + "\\s*[:=@]?\\s*\\$?" + n))?.[1]?.trim());
  const pair = t.match(/\b(BTC|ETH|SOL)(?:\/?USDT?)?\b/)?.[1];
  const sig: Signal = { action, raw: text };
  if (pair) sig.pair = pair;
  const entry = pick("(?:ENTRY|ENTR[EÉ]E|@|AT)");
  const target = pick("(?:TP\\d?|TARGET|CIBLE|TAKE[- ]?PROFIT)");
  const stop = pick("(?:SL|STOP[- ]?LOSS|STOP)");
  if (entry !== undefined && !Number.isNaN(entry)) sig.entry = entry;
  if (target !== undefined && !Number.isNaN(target)) sig.target = target;
  if (stop !== undefined && !Number.isNaN(stop)) sig.stop = stop;
  return sig;
}
