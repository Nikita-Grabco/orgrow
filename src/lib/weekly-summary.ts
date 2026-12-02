import { shiftISODate, toISODate } from "@/lib/dates";
import { habitsForDay, isDone, logValue, type HabitLogIndex } from "@/lib/habits";
import { t } from "@/lib/i18n";
import type { Habit, Task } from "@/types/planner";

export interface DaySummary {
  date: string;
  tasks: number;
  habits: number;
}

/** Los últimos 7 días (el último es hoy): tareas completadas y hábitos cumplidos. */
export function weeklySummary(
  tasks: Task[],
  habits: Habit[],
  index: HabitLogIndex,
  todayISO: string,
): DaySummary[] {
  const doneByDay = new Map<string, number>();
  for (const task of tasks) {
    if (!task.completed || !task.completedAt) continue;
    const day = toISODate(new Date(task.completedAt));
    doneByDay.set(day, (doneByDay.get(day) ?? 0) + 1);
  }
  return Array.from({ length: 7 }, (_, i) => {
    const date = shiftISODate(todayISO, i - 6);
    return {
      date,
      tasks: doneByDay.get(date) ?? 0,
      habits: habitsForDay(habits, date).filter((h) => isDone(h, logValue(index, h.id, date)))
        .length,
    };
  });
}

/** Mensaje de ánimo según lo hecho en la semana. */
export function weeklyMessage(days: DaySummary[]): string {
  const total = days.reduce((sum, d) => sum + d.tasks + d.habits, 0);
  const active = days.filter((d) => d.tasks + d.habits > 0).length;
  if (total === 0) return t("Una semana tranquila. Empieza con algo pequeño hoy.");
  if (active >= 6) return t("¡Semana redonda! Casi todos los días has avanzado.");
  if (active >= 4) return t("Muy buen ritmo esta semana. Sigue así.");
  return t("Has avanzado {n} días esta semana. Cada paso cuenta.", { n: active });
}
