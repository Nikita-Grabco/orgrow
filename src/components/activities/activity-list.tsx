import { MapPin, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { confirmDelete } from "@/components/common/confirm-delete";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/config/categories";
import { cn } from "@/lib/utils";
import { usePlanner } from "@/store/planner-store";
import type { Activity } from "@/types/planner";
import { t } from "@/lib/i18n";

/** One activity, same interaction model as `TaskItem`: click or pencil to edit. */
export function ActivityItem({
  activity,
  showDate = false,
}: {
  activity: Activity;
  showDate?: boolean;
}) {
  const { openEditActivity, deleteActivity } = usePlanner();
  const category = CATEGORIES[activity.category];

  return (
    <li className="group flex items-stretch gap-3">
      <div className="w-12 shrink-0 pt-3">
        <p className="font-display text-lg font-bold leading-none tabular-nums text-foreground">
          {activity.start}
        </p>
        {activity.end && (
          <p className="mt-1 text-xs tabular-nums text-muted-foreground">{activity.end}</p>
        )}
      </div>

      <div
        className={cn(
          "flex min-w-0 flex-1 items-center gap-2 rounded-2xl py-3 pl-4 pr-2 text-on-block",
          category.dot,
        )}
      >
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => openEditActivity(activity.id)}
            aria-label={`Editar "${activity.title}"`}
            className="block w-full cursor-pointer rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="line-clamp-2 text-base font-bold leading-snug">{activity.title}</span>
          </button>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            {activity.location && (
              <span className="inline-flex min-w-0 items-center gap-1 font-medium">
                <MapPin className="size-3 shrink-0" />
                <span className="truncate">{activity.location}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1 font-medium">
              <category.icon className="size-3 shrink-0" aria-hidden="true" />
              {category.label}
            </span>
            {showDate && <span>{activity.date}</span>}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100">
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-on-block hover:bg-on-block/15 hover:text-on-block max-sm:hidden"
            aria-label={`Editar "${activity.title}"`}
            onClick={() => openEditActivity(activity.id)}
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-on-block hover:bg-on-block/15 hover:text-on-block"
            aria-label={`Eliminar "${activity.title}"`}
            onClick={() =>
              confirmDelete({
                title: t("¿Eliminar esta actividad?"),
                description: activity.title,
                onConfirm: () => {
                  deleteActivity(activity.id);
                  toast(t("Actividad eliminada"), { description: activity.title });
                },
              })
            }
          >
            <Trash2 />
          </Button>
        </div>
      </div>
    </li>
  );
}

export function ActivityList({
  activities,
  showDate = false,
}: {
  activities: Activity[];
  showDate?: boolean;
}) {
  return (
    <ul className="flex flex-col gap-1.5">
      {activities.map((activity) => (
        <ActivityItem key={activity.id} activity={activity} showDate={showDate} />
      ))}
    </ul>
  );
}
