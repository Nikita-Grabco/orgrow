-- =============================================================================
-- Orgrow · Inversiones: tus posiciones (una fila por activo)
--
-- Aplicar a mano en el SQL Editor de Supabase (primero DEV, luego PRODUCCIÓN).
-- Es seguro repetirlo. Requiere haber aplicado antes docs/supabase-investments-access.sql
-- (tabla feature_access) y docs/supabase-money.sql (función set_updated_at).
--
-- · symbol: símbolo en Twelve Data (AAPL, VOO, BTC/USD…).
-- · purchased_on: día de la primera compra (la gráfica de la cartera empieza ese día).
-- · quantity: unidades que tienes. avg_cost: precio medio de compra en EUROS por unidad.
-- · Solo ve y toca sus filas quien es dueño Y tiene el permiso `investments` (RLS).
-- =============================================================================

create table if not exists public.investments (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  symbol     text not null check (symbol ~ '^[A-Za-z0-9.\-/]{1,20}$'),
  name       text not null default '' check (char_length(name) <= 60),
  kind       text not null check (kind in ('stock', 'etf', 'crypto')),
  quantity   numeric not null check (quantity > 0 and quantity < 1000000000000),
  avg_cost   numeric not null check (avg_cost > 0 and avg_cost < 1000000000000),
  purchased_on date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, symbol)
);

-- Si la tabla ya existía de una versión anterior, se añade la fecha de la primera compra.
alter table public.investments add column if not exists purchased_on date not null default current_date;

drop trigger if exists investments_set_updated_at on public.investments;
create trigger investments_set_updated_at
  before update on public.investments
  for each row execute function public.set_updated_at();

alter table public.investments enable row level security;

drop policy if exists "investments_select_own" on public.investments;
drop policy if exists "investments_insert_own" on public.investments;
drop policy if exists "investments_update_own" on public.investments;
drop policy if exists "investments_delete_own" on public.investments;

create policy "investments_select_own" on public.investments
  for select to authenticated
  using (
    user_id = auth.uid()
    and exists (select 1 from public.feature_access f where f.user_id = auth.uid() and f.investments)
  );

create policy "investments_insert_own" on public.investments
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.feature_access f where f.user_id = auth.uid() and f.investments)
  );

create policy "investments_update_own" on public.investments
  for update to authenticated
  using (
    user_id = auth.uid()
    and exists (select 1 from public.feature_access f where f.user_id = auth.uid() and f.investments)
  )
  with check (user_id = auth.uid());

create policy "investments_delete_own" on public.investments
  for delete to authenticated
  using (user_id = auth.uid());

revoke all on public.investments from anon;
grant select, insert, update, delete on public.investments to authenticated;
