-- =====================================================================
-- Actividad de los usuarios: sesiones completas, duración, contadores
-- del perfil y último inicio de sesión.
-- Se puede correr más de una vez sin problema.
-- =====================================================================

-- 1) practice_sessions: cada fila se guarda al TERMINAR una práctica,
--    así que toda fila es una sesión completa.
alter table public.practice_sessions add column if not exists completed boolean;
alter table public.practice_sessions add column if not exists status text;
alter table public.practice_sessions add column if not exists duration_minutes integer;

alter table public.practice_sessions alter column completed set default true;
alter table public.practice_sessions alter column status set default 'completed';

update public.practice_sessions
   set completed = true, status = 'completed'
 where completed is distinct from true or status is distinct from 'completed';

-- 2) profiles: contadores calculados desde practice_sessions.
--    Detecta el nombre real de las columnas de minutos y promedio.
alter table public.profiles add column if not exists total_sessions integer default 0;
alter table public.profiles add column if not exists last_login timestamptz;

do $$
declare
  mcol text; acol text; extra text := '';
begin
  select column_name into mcol from information_schema.columns
   where table_schema = 'public' and table_name = 'profiles'
     and column_name in ('total_minutes','total_practice_minutes','practice_minutes','minutes_practiced','total_time_minutes')
   limit 1;
  select column_name into acol from information_schema.columns
   where table_schema = 'public' and table_name = 'profiles'
     and column_name in ('average_score','avg_score','average','avg_score_percent')
   limit 1;
  if mcol is not null then
    extra := extra || format(', %I = coalesce((select sum(coalesce(duration_minutes,0)) from public.practice_sessions s where s.user_id = uid), 0)', mcol);
  end if;
  if acol is not null then
    extra := extra || format(', %I = (select round(avg(score)) from public.practice_sessions s where s.user_id = uid and score is not null)', acol);
  end if;

  execute format($f$
    create or replace function public.refresh_profile_stats(uid uuid)
    returns void language plpgsql security definer set search_path = public as $body$
    begin
      update public.profiles
         set total_sessions = (select count(*) from public.practice_sessions s where s.user_id = uid)%s
       where id = uid;
    end $body$;
  $f$, extra);

  raise notice 'Columna de minutos: %, columna de promedio: %', coalesce(mcol,'(no existe)'), coalesce(acol,'(no existe)');
end $$;

create or replace function public.on_practice_session_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    perform public.refresh_profile_stats(old.user_id);
    return old;
  end if;
  perform public.refresh_profile_stats(new.user_id);
  return new;
end $$;

drop trigger if exists practice_session_stats on public.practice_sessions;
create trigger practice_session_stats
  after insert or update or delete on public.practice_sessions
  for each row execute function public.on_practice_session_change();

-- 3) last_login: se copia de Authentication cada vez que alguien inicia sesión.
create or replace function public.on_auth_sign_in()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.last_sign_in_at is distinct from old.last_sign_in_at then
    update public.profiles set last_login = new.last_sign_in_at where id = new.id;
  end if;
  return new;
end $$;

drop trigger if exists on_auth_sign_in on auth.users;
create trigger on_auth_sign_in
  after update of last_sign_in_at on auth.users
  for each row execute function public.on_auth_sign_in();

-- 4) Rellenar los datos que ya existen.
update public.profiles p set last_login = u.last_sign_in_at
  from auth.users u where u.id = p.id;

select public.refresh_profile_stats(p.id) from public.profiles p;

-- 5) Comprobación (debería mostrar números mayores que 0).
select
  (select count(*) from public.profiles where total_sessions > 0)  as perfiles_con_sesiones,
  (select count(*) from public.profiles where last_login is not null) as perfiles_con_last_login,
  (select count(*) from public.practice_sessions where completed)  as sesiones_completas,
  (select count(*) from public.practice_sessions)                  as sesiones_totales,
  (select string_agg(column_name, ', ' order by ordinal_position) from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles')      as columnas_de_profiles;
