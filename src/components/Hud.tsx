import type { Signal } from "@/lib/signal";

type Props = {
  time: string;
  battery: number;
  price?: number | undefined;
  change?: number | undefined;
  points: number[];
  signal: Signal | null;
  marketError: boolean;
  live?: boolean;
  pair?: string;
};

const fmt = (n?: number) => n === undefined ? "—" : n.toLocaleString("en-US", { maximumFractionDigits: 2 });

export function Hud({ time, battery, price, change, points, signal, marketError, live, pair = "BTC" }: Props) {
  const min = Math.min(...points), max = Math.max(...points);
  const path = points.length > 1 ? points.map((p, i) => `${24 + (i / (points.length - 1)) * 528},${172 - ((p - min) / (max - min || 1)) * 45}`).join(" ") : "";
  return (
    <svg viewBox="0 0 576 288" className="hud-display block w-full font-mono text-hud" role="img" aria-label={`HUD des lunettes — ${pair} en direct`} >
      <g fill="currentColor">
        <text x="24" y="28" fontSize="13">{time}</text>
        <text x="288" y="28" textAnchor="middle" fontSize="12">{live ? "TG · LIVE" : signal ? "TG · SIM" : "TG · OFF"}</text>
        <text x="552" y="28" textAnchor="end" fontSize="13">BAT {battery}%</text>
        <text x="24" y="64" fontSize="13">{pair} / USDT</text>
        <text x="24" y="104" fontSize="34" fontWeight="600">{fmt(price)}</text>
        <text x="552" y="99" textAnchor="end" fontSize="14">{change === undefined ? (marketError ? "PRIX INDISPONIBLE" : "CONNEXION…") : `${change >= 0 ? "▲" : "▼"} ${Math.abs(change).toFixed(2)}%`}</text>
        <polyline points={path} fill="none" stroke="currentColor" strokeWidth="1.5" />
        {signal && <g aria-live="polite">
          <text x="24" y="211" fontSize="21" fontWeight="600">{signal.action === "BUY" ? "▲" : "▼"} {signal.action} {signal.pair ?? pair} @ {fmt(signal.entry)}</text>
          <text x="24" y="246" fontSize="17">TP {fmt(signal.target)}</text>
          <text x="552" y="246" textAnchor="end" fontSize="17">SL {fmt(signal.stop)}</text>
          <text x="24" y="274" fontSize="10">{signal.source === "live" ? "SIGNAL TELEGRAM REÇU" : "SIGNAL TELEGRAM SIMULÉ"}</text>
        </g>}
      </g>
    </svg>
  );
}
