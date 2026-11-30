import { compareTime } from "@/lib/time";
import type { Activity, Priority, Task } from "@/types/planner";

/**
 * "Mi día": las tareas y actividades de un día ordenadas de arriba abajo.
 *
 * - `overdue`: tareas de días anteriores sin completar (solo se muestran en "hoy").
 * - `timed`: tareas con hora y actividades, por hora de inicio. Si dos se solapan se
 *   muestran las dos, una detrás de otra.
 * - `untimed`: tareas del día sin hora, pendientes primero.
 */

export type DayPlanEntry =
  | { kind: "task"; start: string; end: string | null; task: Task }
  | { kind: "activity"; start: string; end: string | null; activity: Activity };

export interface DayPlan {
  overdue: Task[];
  timed: DayPlanEntry[];
  untimed: Task[];
  /** Tareas del día (sin contar las atrasadas) y cuántas están hechas. */
  total: number;
  done: number;
  isEmpty: boolean;
}

const priorityRank: Record<Priority, number> = { alta: 0, media: 1, baja: 2 };

function byPendingThenPriority(a: Task, b: Task): number {
  return (
    Number(a.completed) - Number(b.completed) ||
    priorityRank[a.priority] - priorityRank[b.priority] ||
    a.createdAt - b.createdAt
  );
}

export function buildDayPlan(
  tasks: Task[],
  activities: Activity[],
  dateISO: string | null,
  todayISO: string | null,
): DayPlan {
  if (!dateISO) {
    return { overdue: [], timed: [], untimed: [], total: 0, done: 0, isEmpty: true };
  }

  const dayTasks = tasks.filter((task) => task.dueDate === dateISO);
  const dayActivities = activities.filter((activity) => activity.date === dateISO);

  const overdue =
    todayISO !== null && dateISO === todayISO
      ? tasks
          .filter((task) => !task.completed && task.dueDate !== null && task.dueDate < todayISO)
          .sort(
            (a, b) =>
              (a.dueDate ?? "").localeCompare(b.dueDate ?? "") ||
              compareTime(a.time, b.time) ||
              priorityRank[a.priority] - priorityRank[b.priority],
          )
      : [];

  const timed: DayPlanEntry[] = [
    ...dayTasks
      .filter((task) => task.time !== undefined)
      .map((task): DayPlanEntry => ({
        kind: "task",
        start: task.time ?? "",
        end: task.endTime ?? null,
        task,
      })),
    ...dayActivities.map((activity): DayPlanEntry => ({
      kind: "activity",
      start: activity.start,
      end: activity.end ?? null,
      activity,
    })),
  ].sort(
    (a, b) =>
      a.start.localeCompare(b.start) ||
      (a.end ?? a.start).localeCompare(b.end ?? b.start) ||
      Number(a.kind === "activity") - Number(b.kind === "activity"),
  );

  const untimed = dayTasks.filter((task) => task.time === undefined).sort(byPendingThenPriority);

  const done = dayTasks.filter((task) => task.completed).length;

  return {
    overdue,
    timed,
    untimed,
    total: dayTasks.length,
    done,
    isEmpty: overdue.length === 0 && timed.length === 0 && untimed.length === 0,
  };
}
