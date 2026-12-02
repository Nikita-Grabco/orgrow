import { BarChart3 } from "lucide-react";
import { useMemo } from "react";

import { useToday } from "@/hooks/use-today";
import { shortWeekday, toISODate } from "@/lib/dates";
import { indexLogs } from "@/lib/habits";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { weeklyMessage, weeklySummary } from "@/lib/weekly-summary";
import { usePlanner } from "@/store/planner-store";

const BAR_AREA = 72;

/** Barras de los últimos 7 días: tareas hechas y hábitos cumplidos. */
export function WeeklySummary() {
  const { tasks, habits, habitLogs } = usePlanner();
  const today = useToday();
  const todayISO = today ? toISODate(today) : null;
  const index = useMemo(() => indexLogs(habitLogs), [habitLogs]);
  const days = useMemo(
    () => (todayISO ? weeklySummary(tasks, habits, index, todayISO) : []),
    [tasks, habits, index, todayISO],
  );
  if (days.length === 0) return null;

  const max = Math.max(1, ...days.map((d) => d.tasks + d.habits));
  const tasksTotal = days.reduce((sum, d) => sum + d.tasks, 0);
  const habitsTotal = days.reduce((sum, d) => sum + d.habits, 0);

  return (
    <section className="surface space-y-4 p-5 sm:p-6" aria-label={t("Resumen semanal")}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
          <BarChart3 className="size-4 text-primary" />
          {t("Resumen semanal")}
        </h2>
        <p className="text-xs font-semibold tabular-nums text-muted-foreground">
          {t("{tasks} tareas · {habits} hábitos", { tasks: tasksTotal, habits: habitsTotal })}
        </p>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => {
          const taskH = (day.tasks / max) * BAR_AREA;
          const habitH = (day.habits / max) * BAR_AREA;
          const isToday = day.date === todayISO;
          return (
            <div key={day.date} className="flex flex-col items-center gap-1.5">
              <div
                className="flex w-full max-w-9 flex-col justify-end overflow-hidden rounded-lg bg-secondary"
                style={{ height: BAR_AREA }}
                title={t("{tasks} tareas · {habits} hábitos", {
                  tasks: day.tasks,
                  habits: day.habits,
                })}
              >
                <div className="bg-work" style={{ height: habitH }} />
                <div className="bg-primary" style={{ height: taskH }} />
              </div>
              <span
                className={cn(
                  "text-[11px] font-semibold uppercase",
                  isToday ? "text-primary" : "text-muted-foreground",
                )}
              >
                {shortWeekday(day.date).slice(0, 1)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-primary" /> {t("Tareas")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-work" /> {t("Hábitos")}
        </span>
      </div>
      <p className="text-sm font-medium text-foreground/80">{weeklyMessage(days)}</p>
    </section>
  );
}
