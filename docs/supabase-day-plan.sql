-- =============================================================================
-- Orgrow · Mi día: hora de fin opcional en las tareas
-- Aplicar a mano en el SQL Editor de Supabase (primero en DESARROLLO, luego en
-- producción, ANTES de subir el código). Es seguro repetirlo.
-- La hora de inicio ya existía (`due_time`). `due_end_time` permite planificar
-- bloques ("de 9:00 a 12:00"). Solo vale si hay hora de inicio y es posterior.
-- Sin esta columna la app sigue funcionando: simplemente no guarda la hora de fin.
-- =============================================================================

alter table public.tasks
  add column if not exists due_end_time time;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'tasks_due_end_time_check' and conrelid = 'public.tasks'::regclass
  ) then
    alter table public.tasks
      add constraint tasks_due_end_time_check
      check (due_end_time is null or (due_time is not null and due_end_time > due_time));
  end if;
end $$;
