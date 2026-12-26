import { CategoryIcon } from "@/components/common/category-icon";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, ListChecks, Plus } from "lucide-react";
import { useState } from "react";

import { Chip } from "@/components/common/chip";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { TodayTasks } from "@/components/dashboard/today-tasks";
import { TaskList } from "@/components/tasks/task-list";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { CATEGORIES, CATEGORY_IDS } from "@/config/categories";
import { useToday } from "@/hooks/use-today";
import { toISODate } from "@/lib/dates";
import { getProgress, groupTasksByDate } from "@/lib/planner";
import { cn } from "@/lib/utils";
import { usePlanner } from "@/store/planner-store";
import type { CategoryId } from "@/types/planner";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/tareas")({
  head: () => ({
    meta: [
      { title: t("Tareas — Orgrow") },
      { name: "description", content: t("Todas tus tareas por día y categoría, con su progreso.") },
      { property: "og:title", content: t("Tareas — Orgrow") },
      {
        property: "og:description",
        content: "Todas tus tareas por día y categoría, con su progreso.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TasksPage,
});

function TasksPage() {
  const { tasks, openAddTask, isReady } = usePlanner();
  const today = useToday();
  const [category, setCategory] = useState<CategoryId | "todas">("todas");
  const [showDone, setShowDone] = useState(false);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const pendingBy = (id: CategoryId | "todas") =>
    tasks.filter((task) => !task.completed && (id === "todas" || task.category === id)).length;
  const toggleGroup = (key: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  // Los grupos se calculan con todas las tareas (para que "2 de 5 completadas" sea cierto) y
  // después se ocultan las completadas si no se han pedido.
  const groups = groupTasksByDate(
    tasks.filter((task) => category === "todas" || task.category === category),
    today,
  )
    .map((group) => ({
      ...group,
      progress: getProgress(group.tasks),
      tasks: group.tasks.filter((task) => showDone || !task.completed),
    }))
    .filter((group) => group.tasks.length > 0);
  // "Hoy" ya lo cubre la tarjeta de arriba, así que no se repite como un grupo más.
  const todayISO = today ? toISODate(today) : null;
  const otherGroups = groups.filter((group) => group.key !== todayISO);
  const { pending } = getProgress(tasks);

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title={t("Tareas")}
        description={
          isReady
            ? t("Tienes {pending} tareas pendientes en total.", { pending })
            : t("Cargando tus tareas…")
        }
        actions={
          <>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-muted-foreground md:mr-3">
              <Switch checked={showDone} onCheckedChange={setShowDone} />
              {t("Mostrar completadas")}
            </label>
            <Button onClick={() => openAddTask()} className="hidden md:inline-flex">
              <Plus /> Nueva tarea
            </Button>
          </>
        }
      />

      <TodayTasks showDone={showDone} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
          <Chip selected={category === "todas"} onClick={() => setCategory("todas")}>
            {t("Todas")}
            <span className="ml-0.5 text-xs tabular-nums opacity-70">{pendingBy("todas")}</span>
          </Chip>
          {CATEGORY_IDS.map((id) => (
            <Chip key={id} selected={category === id} onClick={() => setCategory(id)}>
              <CategoryIcon id={id} />
              {CATEGORIES[id].label}
              <span className="ml-0.5 text-xs tabular-nums opacity-70">{pendingBy(id)}</span>
            </Chip>
          ))}
        </div>
      </div>

      {!isReady ? (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : groups.length === 0 ? (
        <EmptyState
          icon={<ListChecks />}
          title={t("Sin tareas con este filtro")}
          description={t("Prueba con otra categoría o añade una tarea nueva.")}
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          {otherGroups.map((group) => {
            const { progress } = group;
            const overdue = group.tone === "overdue";
            return (
              <section key={group.key} className="surface p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.key)}
                    aria-expanded={!collapsed.has(group.key)}
                    className="flex min-w-0 cursor-pointer items-center gap-2 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ChevronDown
                      className={cn(
                        "size-5 shrink-0 text-muted-foreground transition-transform",
                        collapsed.has(group.key) && "-rotate-90",
                      )}
                    />
                    <div>
                      <h2
                        className={cn(
                          "font-display text-2xl font-bold leading-none tracking-tight",
                          overdue ? "text-priority-high" : "text-foreground",
                        )}
                      >
                        {group.label}
                      </h2>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {progress.completed} de {progress.total} completadas
                      </p>
                    </div>
                  </button>
                  {!overdue && (
                    <Button
                      variant="soft"
                      size="icon-sm"
                      aria-label={t("Añadir tarea a {group}", { group: group.label })}
                      onClick={() => openAddTask(group.key === "undated" ? null : group.key)}
                    >
                      <Plus />
                    </Button>
                  )}
                </div>
                <div className="mb-4 h-2.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      overdue ? "bg-priority-high" : "bg-primary",
                    )}
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
                {!collapsed.has(group.key) && (
                  <TaskList tasks={group.tasks} emptyTitle="Sin tareas con este filtro" />
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
