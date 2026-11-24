import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Hud } from "@/components/Hud";
import { fetchMarket, PAIRS, type Pair } from "@/lib/market";
import { simulateTelegramSignal } from "@/lib/simulation";
import { parseSignal, type Signal } from "@/lib/signal";
import { pollTelegram } from "@/lib/telegram.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TeleLens HUD — Écran lunettes 576×288" },
      { name: "description", content: "Affichage monochrome vert 576×288 : Bitcoin en direct et simulation tactile de signaux Telegram." },
      { property: "og:title", content: "TeleLens HUD — Écran lunettes 576×288" },
      { property: "og:description", content: "Bitcoin en direct et signaux Telegram simulés sur un écran de lunettes monochrome vert." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const [time, setTime] = useState("--:--");
  const [mk, setMk] = useState<{ points: number[]; price?: number; change?: number }>({ points: [] });
  const [marketError, setMarketError] = useState(false);
  const [signal, setSignal] = useState<Signal | null>(null);
  const [live, setLive] = useState(false);
  const pair: Pair = signal?.source === "live" && (PAIRS as readonly string[]).includes(signal.pair ?? "") ? (signal.pair as Pair) : "BTC";

  useEffect(() => {
    let active = true, offset = 0;
    const loop = async () => {
      while (active) {
        try {
          const r = await pollTelegram({ data: { offset } });
          if (!active) return;
          setLive(r.ok);
          for (const m of r.messages) {
            offset = Math.max(offset, m.update_id + 1);
            const s = parseSignal(m.text);
            if (s) setSignal({ ...s, source: "live" });
          }
          if (!r.ok) await new Promise((res) => setTimeout(res, 5000));
        } catch { setLive(false); await new Promise((res) => setTimeout(res, 5000)); }
      }
    };
    void loop();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    setMk({ points: [] });
    const load = async () => {
      try {
        const data = await fetchMarket(pair);
        if (!Number.isFinite(data.price) || data.price <= 0) throw new Error("Prix indisponible");
        if (active) { setMk(data); setMarketError(false); }
      } catch { if (active) setMarketError(true); }
    };
    void load();
    const timer = setInterval(load, 5000);
    return () => { active = false; clearInterval(timer); };
  }, [pair]);

  return (
    <main className="h-dvh w-full bg-hud-bg">
      <Button variant="ghost" aria-label="Simuler un signal Telegram au prix Bitcoin en direct" onClick={() => setSignal(simulateTelegramSignal(marketError || pair !== "BTC" ? undefined : mk.price))} className="hud-touch h-full w-full rounded-none p-0 text-hud hover:bg-hud-bg focus-visible:ring-inset">
        <Hud time={time} battery={87} price={mk.price} change={mk.change} points={mk.points} signal={signal} live={live} pair={pair} marketError={marketError} />
      </Button>
    </main>
  );
}
