import { CategoryBadge } from "@/components/tasks/category-badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { dueDateLabel, formatCountdown, minutesUntil } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { groupActivitiesByDate } from "@/lib/planner";
import { cn } from "@/lib/utils";
import { CATEGORIES } from "@/config/categories";
import { usePlanner } from "@/store/planner-store";
import type { Activity } from "@/types/planner";

interface UpcomingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  upcoming: Activity[];
  today: Date | null;
}

/** Mini pantalla con todo lo que viene, agrupado por día, para no cargar "Mi día". */
export function UpcomingDialog({ open, onOpenChange, upcoming, today }: UpcomingDialogProps) {
  const { openEditActivity } = usePlanner();
  const groups = groupActivitiesByDate(upcoming);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto overflow-x-hidden sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("Próximos eventos")}</DialogTitle>
          <DialogDescription>
            {t("{n} por delante. Toca uno para verlo o editarlo.", { n: upcoming.length })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {groups.map((group) => (
            <section key={group.date}>
              <p className="eyebrow mb-1.5">{dueDateLabel(group.date, today)}</p>
              <ul className="flex flex-col gap-1.5">
                {group.activities.map((activity) => {
                  const category = CATEGORIES[activity.category];
                  const countdown = today
                    ? formatCountdown(minutesUntil(activity.date, activity.start, today))
                    : null;
                  return (
                    <li key={activity.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onOpenChange(false);
                          openEditActivity(activity.id);
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-3 rounded-xl border-l-[3px] px-3 py-2.5 text-left transition-colors hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          category.bar,
                          category.soft,
                        )}
                      >
                        <span className="w-11 shrink-0 text-sm font-bold tabular-nums text-foreground">
                          {activity.start}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-foreground">
                            {activity.title}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {[activity.location, countdown].filter(Boolean).join(" · ")}
                          </span>
                        </span>
                        <span className="hidden shrink-0 sm:inline-flex">
                          <CategoryBadge category={activity.category} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
