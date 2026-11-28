-- =============================================================================
-- Orgrow · Categoría escrita a mano en hábitos y objetivos ("Otro")
--
-- Aplicar a mano en el SQL Editor de Supabase. Es seguro repetirlo.
-- `category` sigue siendo una de las cuatro fijas (da el color); `custom_category`
-- guarda el texto libre que se muestra en su lugar (deporte, estudios…).
-- Aplicar ANTES de usar la opción "Otro"; sin esta columna, guardar fallará.
-- =============================================================================

alter table public.habits
  add column if not exists custom_category text
    check (custom_category is null or char_length(btrim(custom_category)) between 1 and 30);

alter table public.goals
  add column if not exists custom_category text
    check (custom_category is null or char_length(btrim(custom_category)) between 1 and 30);

-- Comprobación (a mano): deben salir dos filas.
--   select table_name from information_schema.columns
--   where table_schema = 'public' and column_name = 'custom_category';
