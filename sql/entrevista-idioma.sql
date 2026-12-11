-- Devolver la entrevista en vivo cuando el oficial la termina porque el alumno no entiende inglés.
-- last_live_started_at: cuándo empezó la última entrevista en vivo.
-- last_live_refund_at: cuándo se devolvió una por última vez (máximo una cada 7 días).
alter table public.profiles add column if not exists last_live_started_at timestamptz;
alter table public.profiles add column if not exists last_live_refund_at timestamptz;
