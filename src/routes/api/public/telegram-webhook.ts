import { createFileRoute } from "@tanstack/react-router";
import { parseSignal } from "@/lib/signal";
import { webhookSecret } from "@/lib/telegram-secret";

export const Route = createFileRoute("/api/public/telegram-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = process.env["TELEGRAM_BOT_TOKEN"];
        if (!token) return new Response("Not configured", { status: 500 });
        const expected = await webhookSecret(token);
        if (request.headers.get("X-Telegram-Bot-Api-Secret-Token") !== expected) return new Response("Unauthorized", { status: 401 });
        const update = (await request.json().catch(() => null)) as any;
        const m = update?.message ?? update?.channel_post ?? update?.edited_message;
        const text = typeof m?.text === "string" ? m.text.slice(0, 2000) : "";
        const s = text ? parseSignal(text) : null;
        if (!s || typeof update.update_id !== "number") return Response.json({ ok: true, ignored: true });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin.from("telegram_signals").upsert({
          update_id: update.update_id, chat_id: m?.chat?.id ?? null, text, action: s.action,
          pair: s.pair ?? null, entry: s.entry ?? null, target: s.target ?? null, stop: s.stop ?? null,
        }, { onConflict: "update_id" });
        if (error) { console.error(error); return new Response("DB error", { status: 500 }); }
        return Response.json({ ok: true });
      },
    },
  },
});
