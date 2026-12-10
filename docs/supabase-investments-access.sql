-- =============================================================================
-- Orgrow · Permiso para la sección Inversiones
--
-- Aplicar a mano en el SQL Editor de Supabase (primero en DEV, luego en PRODUCCIÓN).
-- Es seguro repetirlo.
--
-- Cada usuario puede LEER solo su propia fila. Nadie puede crear ni cambiar filas desde la app:
-- el permiso lo das tú a mano desde el SQL Editor. Sin fila, o con investments = false, no hay acceso.
-- El servidor de cotizaciones (Twelve Data) comprueba este permiso antes de gastar créditos.
-- =============================================================================

create table if not exists public.feature_access (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  investments boolean not null default false
);

alter table public.feature_access enable row level security;

drop policy if exists "feature_access_select_own" on public.feature_access;
create policy "feature_access_select_own" on public.feature_access
  for select to authenticated
  using (user_id = auth.uid());

-- Sin políticas de insert/update/delete: solo se modifica desde el SQL Editor (rol postgres).
revoke all on public.feature_access from anon;
grant select on public.feature_access to authenticated;

-- ---------------------------------------------------------------------------
-- DAR ACCESO (ejecutar aparte, cambiando el correo por el de la cuenta):
--
--   insert into public.feature_access (user_id, investments)
--   select id, true from auth.users where email = 'CORREO_DE_LA_CUENTA'
--   on conflict (user_id) do update set investments = true;
--
-- QUITAR ACCESO:
--
--   update public.feature_access set investments = false
--   where user_id = (select id from auth.users where email = 'CORREO_DE_LA_CUENTA');
-- =============================================================================
