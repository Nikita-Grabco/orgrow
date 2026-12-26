import { ListChecks, Plus } from "lucide-react";

import { SectionCard } from "@/components/common/section-card";
import { ProgressRing } from "@/components/dashboard/progress-ring";
import { TaskList } from "@/components/tasks/task-list";
import { Skeleton } from "@/components/ui/skeleton";
import { useToday } from "@/hooks/use-today";
import { toISODate } from "@/lib/dates";
import { getProgress, getProgressMessage, getTasksDueOn } from "@/lib/planner";
import { t } from "@/lib/i18n";
import { usePlanner } from "@/store/planner-store";

/** Today's tasks with the completed percentage. */
export function TodayTasks({ showDone = true }: { showDone?: boolean }) {
  const { tasks, openAddTask, isReady } = usePlanner();
  const today = useToday();

  const todaysTasks = getTasksDueOn(tasks, today ? toISODate(today) : null);
  const { total, completed, pending, percent } = getProgress(todaysTasks);

  const visible = showDone ? todaysTasks : todaysTasks.filter((task) => !task.completed);
  // Todas hechas y ocultas no es lo mismo que no tener ninguna.
  const allDone = total > 0 && pending === 0;

  return (
    <SectionCard title={t("Tareas de hoy")} icon={<ListChecks />}>
      {!isReady ? (
        <Skeleton className="h-40 rounded-2xl" />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
          <div className="flex items-center justify-between gap-4 self-start rounded-3xl bg-block p-5 text-on-block lg:flex-col lg:items-stretch lg:gap-5">
            <ProgressRing
              value={percent}
              size={200}
              stroke={20}
              className="size-28 lg:mx-auto lg:size-48"
              trackClassName="stroke-on-block/15"
              barClassName="stroke-on-block"
            >
              <span className="font-display text-3xl font-extrabold leading-none tracking-[-0.04em] tabular-nums lg:text-5xl">
                {percent}%
              </span>
            </ProgressRing>
            <div className="min-w-0 max-lg:flex-1 lg:text-center">
              <p className="font-display text-lg font-bold leading-tight">
                {t(getProgressMessage(percent, total))}
              </p>
              <p className="mt-0.5 text-sm font-medium">
                {t("{completed} de {total} hechas", { completed, total })}
                {pending > 0 && ` · ${t("quedan {pending}", { pending })}`}
              </p>
            </div>
          </div>

          <div className="min-w-0">
            <TaskList
              tasks={visible}
              emptyTitle={allDone ? "¡Día completado!" : "Sin tareas para hoy"}
              emptyDescription={
                allDone ? "Has hecho todas las tareas de hoy." : "Añade una o disfruta del día."
              }
            />

            <button
              type="button"
              onClick={() => openAddTask()}
              className="mt-3 flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-secondary px-4 py-3.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <span className="grid size-6 place-items-center rounded-full bg-block text-on-block">
                <Plus className="size-3.5" />
              </span>
              {t("Añadir tarea para hoy")}
            </button>
          </div>
        </div>
      )}
    </SectionCard>
  );
}
