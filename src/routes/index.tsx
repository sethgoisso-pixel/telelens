import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Hud } from "@/components/Hud";
import { fetchMarket, PAIRS, type Pair } from "@/lib/market";
import { simulateTelegramSignal } from "@/lib/simulation";
import { parseSignal, type Signal } from "@/lib/signal";
import { supabase } from "@/integrations/supabase/client";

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
    type Row = { action: string; pair: string | null; entry: number | null; target: number | null; stop: number | null; text: string };
    const apply = (r: Row) => {
      const s: Signal = { action: r.action === "SELL" ? "SELL" : "BUY", raw: r.text, source: "live" };
      if (r.pair) s.pair = r.pair;
      if (r.entry != null) s.entry = Number(r.entry);
      if (r.target != null) s.target = Number(r.target);
      if (r.stop != null) s.stop = Number(r.stop);
      setSignal(s);
    };
    void supabase.from("telegram_signals").select("action,pair,entry,target,stop,text").order("created_at", { ascending: false }).limit(1)
      .then(({ data }) => { if (data?.[0]) apply(data[0] as Row); });
    const channel = supabase
      .channel(`tg-signals-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "telegram_signals" }, (p) => apply(p.new as Row))
      .subscribe((status) => setLive(status === "SUBSCRIBED"));
    return () => { void supabase.removeChannel(channel); };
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
