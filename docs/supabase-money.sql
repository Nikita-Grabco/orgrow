-- =============================================================================
-- Orgrow · Dinero: ingresos y gastos
--
-- Aplicar a mano en el SQL Editor de Supabase. Es seguro repetirlo.
-- Los importes van en CÉNTIMOS de euro (entero > 0); el signo lo da `kind`.
-- `category` es el id de una categoría de la app (sin restricción cerrada, para poder
-- añadir categorías sin tocar la base de datos); la app muestra "Otros" si no la conoce.
-- Sin esta tabla la sección Dinero muestra un error al cargar; el resto de la app no se ve afectado.
-- =============================================================================

create table if not exists public.money_transactions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind         text not null check (kind in ('income', 'expense')),
  amount_cents bigint not null check (amount_cents > 0 and amount_cents <= 99999999999),
  category     text not null check (char_length(btrim(category)) between 1 and 40),
  date         date not null,
  note         text not null default '' check (char_length(note) <= 120),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists money_transactions_user_date_idx
  on public.money_transactions (user_id, date desc);

drop trigger if exists money_transactions_set_updated_at on public.money_transactions;
create trigger money_transactions_set_updated_at
  before update on public.money_transactions
  for each row execute function public.set_updated_at();

alter table public.money_transactions enable row level security;

revoke all on public.money_transactions from anon;
grant select, insert, update, delete on public.money_transactions to authenticated;

drop policy if exists "money: leer los propios" on public.money_transactions;
create policy "money: leer los propios"
  on public.money_transactions for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "money: crear los propios" on public.money_transactions;
create policy "money: crear los propios"
  on public.money_transactions for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "money: editar los propios" on public.money_transactions;
create policy "money: editar los propios"
  on public.money_transactions for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "money: borrar los propios" on public.money_transactions;
create policy "money: borrar los propios"
  on public.money_transactions for delete to authenticated
  using (user_id = (select auth.uid()));

-- Comprobación (a mano): debe devolver una fila con relrowsecurity = true.
--   select relname, relrowsecurity from pg_class where relname = 'money_transactions';
