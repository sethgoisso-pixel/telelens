const base = (token: string) => `https://api.telegram.org/bot${token}`;
export async function tgGetMe(token: string) {
  const r = await fetch(`${base(token)}/getMe`).then((r) => r.json());
  if (!r.ok) throw new Error(r.description ?? "Token invalide");
  return r.result as { username: string };
}
export type TgMsg = { update_id: number; chat_id: number; text: string };
export async function tgGetUpdates(token: string, offset: number): Promise<TgMsg[]> {
  const r = await fetch(`${base(token)}/getUpdates?timeout=20&offset=${offset}`).then((r) => r.json());
  if (!r.ok) throw new Error(r.description ?? "Erreur polling");
  return (r.result as any[])
    .map((u) => { const m = u.message ?? u.channel_post ?? u.edited_message; return { update_id: u.update_id, chat_id: m?.chat?.id, text: m?.text ?? "" }; });
}
export async function tgSend(token: string, chat_id: number, text: string) {
  const r = await fetch(`${base(token)}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id, text }) }).then((r) => r.json());
  if (!r.ok) throw new Error(r.description ?? "Envoi échoué");
}
