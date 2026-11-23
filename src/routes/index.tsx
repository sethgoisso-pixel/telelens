import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Hud } from "@/components/Hud";
import { PAIRS, fetchMarket, type Pair } from "@/lib/market";
import { parseSignal, type Signal } from "@/lib/signal";
import { tgGetMe, tgGetUpdates, tgSend } from "@/lib/telegram";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TeleLens HUD — Simulateur Even Realities G2" },
      { name: "description", content: "HUD 640×200 pour lunettes G2 : prix crypto en direct et signaux Telegram." },
      { property: "og:title", content: "TeleLens HUD" },
      { property: "og:description", content: "HUD 640×200 pour lunettes G2 : prix crypto en direct et signaux Telegram." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const card = "rounded-lg border border-border bg-card p-4 space-y-3";
const label = "font-mono text-xs uppercase tracking-widest text-muted-foreground";
const input = "w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm outline-none focus:ring-2 focus:ring-ring";
const btn = "rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-40";
const btn2 = "rounded-md border border-border bg-secondary px-4 py-2 text-sm text-secondary-foreground transition hover:bg-accent";

function Index() {
  const [time, setTime] = useState("--:--");
  const [battery, setBattery] = useState(87);
  const [pair, setPair] = useState<Pair>("BTC");
  const [mk, setMk] = useState<{ points: number[]; price?: number | undefined; change?: number | undefined }>({ points: [] });
  const [token, setToken] = useState("");
  const [show, setShow] = useState(false);
  const [tg, setTg] = useState<"off" | "connecting" | "live" | "error">("off");
  const [bot, setBot] = useState("");
  const [err, setErr] = useState("");
  const [signal, setSignal] = useState<Signal | null>(null);
  const [chatId, setChatId] = useState<number | null>(null);
  const [ack, setAck] = useState(false);
  const [draft, setDraft] = useState("BTC/USDT BUY @ 64000 TP: 67500 SL: 62800");
  const [log, setLog] = useState<string[]>([]);
  const live = useRef(false);
  const addLog = (s: string) => setLog((l) => [`${new Date().toLocaleTimeString("fr-FR")} ${s}`, ...l].slice(0, 30));

  useEffect(() => {
    const t = () => setTime(new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }));
    t(); const i = setInterval(t, 1000);
    const b = setInterval(() => setBattery((v) => Math.max(5, v - 1)), 90000);
    return () => { clearInterval(i); clearInterval(b); };
  }, []);

  useEffect(() => {
    let on = true;
    const load = () => fetchMarket(pair).then((m) => on && setMk(m)).catch(() => on && addLog("Prix indisponibles"));
    load(); const i = setInterval(load, 5000);
    return () => { on = false; clearInterval(i); };
  }, [pair]);

  const receive = (text: string, from: string) => {
    const s = parseSignal(text);
    addLog(`${from}: ${text.slice(0, 60)}`);
    if (s) { setSignal(s); setAck(false); if (s.pair && (PAIRS as readonly string[]).includes(s.pair)) setPair(s.pair as Pair); }
  };

  const connect = async () => {
    setErr(""); setTg("connecting");
    try {
      const me = await tgGetMe(token.trim());
      setBot(me.username); setTg("live"); live.current = true; addLog(`Connecté à @${me.username}`);
      let offset = 0;
      while (live.current) {
        try {
          const ups = await tgGetUpdates(token.trim(), offset);
          for (const u of ups) { offset = u.update_id + 1; if (u.chat_id) setChatId(u.chat_id); if (u.text) receive(u.text, "Telegram"); }
        } catch (e) { setTg("error"); setErr(String((e as Error).message)); live.current = false; }
      }
    } catch (e) { setTg("error"); setErr(String((e as Error).message)); }
  };
  const disconnect = () => { live.current = false; setTg("off"); addLog("Déconnecté"); };
  useEffect(() => () => { live.current = false; }, []);

  const tap = async () => {
    if (!signal || ack) return;
    setAck(true);
    const msg = `✅ ACK G2 — ${signal.action} ${signal.pair ?? pair} TP ${signal.target ?? "-"} SL ${signal.stop ?? "-"}`;
    if (tg === "live" && chatId) {
      try { await tgSend(token.trim(), chatId, msg); addLog("Confirmation envoyée au bot"); } catch (e) { addLog(`Échec envoi : ${(e as Error).message}`); }
    } else addLog("Tap simulé (pas de chat Telegram actif)");
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
      <header className="flex items-baseline justify-between">
        <h1 className="font-mono text-xl font-semibold tracking-tight text-primary">TELELENS<span className="text-muted-foreground">/HUD</span></h1>
        <span className={label}>Even Realities G2 · 640×200</span>
      </header>

      <section className="space-y-2">
        <Hud time={time} battery={battery} tg={tg} pair={pair} price={mk.price} change={mk.change} points={mk.points} signal={signal} ack={ack} onTap={tap} />
        <p className="text-center font-mono text-xs text-muted-foreground">Double-cliquez sur l'écran pour simuler le tap sur la branche</p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className={card}>
          <p className={label}>Telegram Bot</p>
          <div className="flex gap-2">
            <input className={input} type={show ? "text" : "password"} autoComplete="off" placeholder="123456:ABC-DEF…" value={token} onChange={(e) => setToken(e.target.value)} disabled={tg === "live"} />
            <button className={btn2} onClick={() => setShow((s) => !s)}>{show ? "Masquer" : "Voir"}</button>
          </div>
          {tg === "live" ? <button className={btn2} onClick={disconnect}>Déconnecter @{bot}</button> : <button className={btn} disabled={!token.trim() || tg === "connecting"} onClick={connect}>Démarrer le polling</button>}
          {err && <p className="font-mono text-xs text-destructive">{err}</p>}
          <p className="text-xs text-muted-foreground">Le token reste dans ce navigateur, jamais enregistré. Envoyez un message à votre bot pour le voir apparaître sur le HUD.</p>
        </div>

        <div className={card}>
          <p className={label}>Paire de marché · Binance 5s</p>
          <div className="grid grid-cols-3 gap-2">
            {PAIRS.map((p) => <button key={p} onClick={() => setPair(p)} className={p === pair ? btn : btn2}>{p}</button>)}
          </div>
          <p className="font-mono text-2xl text-primary">{mk.price?.toLocaleString("en-US", { maximumFractionDigits: 2 }) ?? "…"} <span className="text-sm text-muted-foreground">USDT</span></p>
        </div>

        <div className={card}>
          <p className={label}>Simulateur de signal</p>
          <textarea className={input + " min-h-20"} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            <button className={btn} onClick={() => receive(draft, "Simulé")}>Envoyer au HUD</button>
            <button className={btn2} onClick={() => setDraft("SOL SHORT entrée 152 cible 140 stop 158")}>Exemple SELL</button>
          </div>
          {signal === null && <p className="text-xs text-muted-foreground">Mots-clés reconnus : BUY/LONG/ACHAT, SELL/SHORT/VENTE, TP/cible, SL/stop.</p>}
        </div>

        <div className={card}>
          <p className={label}>Action tactile</p>
          <button className={btn + " w-full py-4"} disabled={!signal || ack} onClick={tap}>{ack ? "✓ Confirmé" : "Tap sur la branche → confirmer"}</button>
          <div className="max-h-40 space-y-1 overflow-y-auto font-mono text-xs text-muted-foreground">
            {log.length ? log.map((l, i) => <p key={i}>{l}</p>) : <p>Journal vide</p>}
          </div>
        </div>
      </section>
    </main>
  );
}
