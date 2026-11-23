import type { Signal } from "@/lib/signal";

type Props = { time: string; battery: number; tg: "off" | "connecting" | "live" | "error"; pair: string; price?: number | undefined; change?: number | undefined; points: number[]; signal: Signal | null; ack: boolean; onTap: () => void };

const fmt = (n?: number) => (n === undefined ? "—" : n >= 1000 ? n.toLocaleString("en-US", { maximumFractionDigits: 0 }) : n.toFixed(2));

export function Hud({ time, battery, tg, pair, price, change, points, signal, ack, onTap }: Props) {
  const min = Math.min(...points), max = Math.max(...points);
  const path = points.length > 1 ? points.map((p, i) => `${(i / (points.length - 1)) * 300},${70 - ((p - min) / (max - min || 1)) * 66 - 2}`).join(" ") : "";
  const tgLabel = { off: "TG OFF", connecting: "TG …", live: "TG ●LIVE", error: "TG ERR" }[tg];
  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox="0 0 640 200" onDoubleClick={onTap} className="hud-scan block aspect-[16/5] w-full min-w-[320px] cursor-pointer select-none rounded-md border border-border bg-hud-bg font-mono text-hud" role="img" aria-label="HUD G2">
        <g fill="currentColor" className="hud-glow" fontSize="14">
          <text x="16" y="24">{time}</text>
          <text x="320" y="24" textAnchor="middle" className={tg === "live" ? "" : "fill-hud-dim"}>{tgLabel}</text>
          <text x="624" y="24" textAnchor="end">BAT {battery}%</text>
          <line x1="16" x2="624" y1="34" y2="34" stroke="currentColor" strokeOpacity=".3" />
          <text x="16" y="60" fontSize="13" className="fill-hud-dim">{pair}/USDT</text>
          <text x="16" y="88" fontSize="26" fontWeight="600">{fmt(price)}</text>
          <text x="16" y="110" fontSize="13">{change === undefined ? "" : `${change >= 0 ? "▲" : "▼"} ${change.toFixed(2)}% 24h`}</text>
          <g transform="translate(16,118)"><polyline points={path} fill="none" stroke="currentColor" strokeWidth="1.6" /></g>
          <line x1="336" x2="336" y1="44" y2="186" stroke="currentColor" strokeOpacity=".3" />
          {signal ? (
            <>
              <text x="352" y="66" fontSize="22" fontWeight="600">{signal.action === "BUY" ? "▲ BUY" : "▼ SELL"} {signal.pair ?? pair}{signal.entry ? ` @${fmt(signal.entry)}` : ""}</text>
              <text x="352" y="98" fontSize="17">TP {fmt(signal.target)}</text>
              <text x="352" y="124" fontSize="17">SL {fmt(signal.stop)}</text>
              <text x="352" y="180" fontSize="11" className={ack ? "" : "hud-blink"}>{ack ? "✓ ACK SENT" : "DOUBLE-TAP FRAME › ACK / ORDER"}</text>
            </>
          ) : (
            <text x="352" y="100" fontSize="14" className="fill-hud-dim">AWAITING SIGNAL…</text>
          )}
        </g>
      </svg>
    </div>
  );
}
