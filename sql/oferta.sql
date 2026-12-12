-- Oferta de bienvenida de 24 horas para usuarios gratis.
-- Guarda cuándo vio la oferta cada usuario (lo escribe solo el servidor).
alter table public.profiles add column if not exists offer_started_at timestamptz;
