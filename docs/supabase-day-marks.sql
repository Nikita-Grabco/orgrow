-- =============================================================================
-- Orgrow · Marcas de día (festivos, semana de exámenes, vacaciones…)
--
-- Aplicar a mano en el SQL Editor de Supabase (primero en DEV, luego en
-- PRODUCCIÓN, antes de subir el código). Es seguro repetirlo.
-- Una marca colorea uno o varios días seguidos: de `start_date` a `end_date`
-- (ambos incluidos; iguales si es un solo día).
-- =============================================================================

create table if not exists public.day_marks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(btrim(title)) between 1 and 80),
  color       text not null default 'violeta'
                check (color in ('violeta', 'azul', 'turquesa', 'rojo', 'ambar', 'gris')),
  start_date  date not null,
  end_date    date not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (end_date >= start_date),
  -- Tope razonable para que una marca no cubra décadas por error.
  check (end_date - start_date <= 366)
);

create index if not exists day_marks_user_idx on public.day_marks (user_id, start_date);

drop trigger if exists day_marks_set_updated_at on public.day_marks;
create trigger day_marks_set_updated_at
  before update on public.day_marks
  for each row execute function public.set_updated_at();

alter table public.day_marks enable row level security;

revoke all on public.day_marks from anon;
grant select, insert, update, delete on public.day_marks to authenticated;

drop policy if exists "day_marks: leer las propias" on public.day_marks;
create policy "day_marks: leer las propias"
  on public.day_marks for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "day_marks: crear las propias" on public.day_marks;
create policy "day_marks: crear las propias"
  on public.day_marks for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "day_marks: editar las propias" on public.day_marks;
create policy "day_marks: editar las propias"
  on public.day_marks for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "day_marks: borrar las propias" on public.day_marks;
create policy "day_marks: borrar las propias"
  on public.day_marks for delete to authenticated
  using (user_id = (select auth.uid()));

-- Comprobación (a mano): debe devolver una fila con relrowsecurity = true.
--   select relname, relrowsecurity from pg_class where relname = 'day_marks';
