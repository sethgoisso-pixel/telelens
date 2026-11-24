CREATE TABLE public.telegram_signals (
  update_id bigint PRIMARY KEY,
  chat_id bigint,
  text text NOT NULL,
  action text NOT NULL,
  pair text,
  entry numeric,
  target numeric,
  stop numeric,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.telegram_signals TO anon, authenticated;
GRANT ALL ON public.telegram_signals TO service_role;
ALTER TABLE public.telegram_signals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signals are readable by the HUD" ON public.telegram_signals FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX idx_telegram_signals_created ON public.telegram_signals (created_at DESC);
ALTER PUBLICATION supabase_realtime ADD TABLE public.telegram_signals;