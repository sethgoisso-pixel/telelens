import { createServerFn } from "@tanstack/react-start";
import { tgGetUpdates } from "./telegram";

export const pollTelegram = createServerFn({ method: "POST" })
  .inputValidator((d: { offset: number }) => ({ offset: Math.max(0, Math.floor(Number(d?.offset) || 0)) }))
  .handler(async ({ data }) => {
    const token = process.env["TELEGRAM_BOT_TOKEN"];
    if (!token) return { ok: false as const, error: "no_token", messages: [] };
    try {
      const messages = await tgGetUpdates(token, data.offset);
      return { ok: true as const, error: null, messages: messages.map((m) => ({ update_id: m.update_id, text: m.text })) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "poll_failed", messages: [] };
    }
  });
