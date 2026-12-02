import { AlertCircle, CalendarPlus, ListChecks, Plus } from "lucide-react";

import { ActivityItem } from "@/components/activities/activity-list";
import { EmptyState } from "@/components/common/empty-state";
import { TaskItem } from "@/components/tasks/task-item";
import { Button } from "@/components/ui/button";
import { useToday } from "@/hooks/use-today";
import { toISODate } from "@/lib/dates";
import { buildDayPlan } from "@/lib/day-plan";
import { t } from "@/lib/i18n";
import { usePlanner } from "@/store/planner-store";

function Heading({ children, tone }: { children: string; tone?: "danger" }) {
  return (
    <p
      className={
        tone === "danger"
          ? "eyebrow mb-1.5 flex items-center gap-1.5 text-priority-high"
          : "eyebrow mb-1.5"
      }
    >
      {tone === "danger" && <AlertCircle className="size-3.5" />}
      {children}
    </p>
  );
}

/**
 * "Mi día": lo planificado en un día, de arriba abajo. Las tareas se marcan como hechas
 * aquí mismo; si no hay nada, se ofrece añadir.
 */
export function DayPlan({ dateISO }: { dateISO: string | null }) {
  const { tasks, activities, openAddTask, openAddActivity } = usePlanner();
  const today = useToday();
  const todayISO = today ? toISODate(today) : null;
  const plan = buildDayPlan(tasks, activities, dateISO, todayISO);

  const addButtons = (
    <div className="flex flex-wrap justify-center gap-2">
      <Button variant="soft" size="sm" disabled={!dateISO} onClick={() => openAddTask(dateISO)}>
        <Plus /> {t("Tarea")}
      </Button>
      <Button variant="soft" size="sm" disabled={!dateISO} onClick={() => openAddActivity(dateISO)}>
        <CalendarPlus /> {t("Actividad")}
      </Button>
    </div>
  );

  if (plan.isEmpty) {
    return (
      <div className="space-y-3">
        <EmptyState
          icon={<ListChecks />}
          title={t("Nada planificado este día")}
          description={t("Añade una tarea o una actividad para empezar a organizarlo.")}
        />
        {addButtons}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {plan.total > 0 && (
        <p className="text-xs font-medium text-muted-foreground">
          {t("{done} de {total} tareas hechas", { done: plan.done, total: plan.total })}
        </p>
      )}

      {plan.overdue.length > 0 && (
        <div>
          <Heading tone="danger">{t("Atrasadas")}</Heading>
          <ul className="-mx-2 flex flex-col gap-0.5 sm:-mx-3">
            {plan.overdue.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </ul>
        </div>
      )}

      {plan.timed.length > 0 && (
        <div>
          <Heading>{t("Con hora")}</Heading>
          <ul className="flex flex-col gap-1.5">
            {plan.timed.map((entry) =>
              entry.kind === "task" ? (
                <TaskItem key={`t-${entry.task.id}`} task={entry.task} />
              ) : (
                <ActivityItem key={`a-${entry.activity.id}`} activity={entry.activity} />
              ),
            )}
          </ul>
        </div>
      )}

      {plan.untimed.length > 0 && (
        <div>
          <Heading>{t("Sin hora")}</Heading>
          <ul className="-mx-2 flex flex-col gap-0.5 sm:-mx-3">
            {plan.untimed.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </ul>
        </div>
      )}

      {addButtons}
    </div>
  );
}
