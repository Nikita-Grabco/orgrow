import { Gift } from "lucide-react";
import { loadStyle } from "@/lib/day-load";

import { CATEGORIES } from "@/config/categories";
import { dayOfMonth, isSameMonthISO, monthGridISO, weekdayInitials } from "@/lib/dates";
import { getActivitiesOn } from "@/lib/planner";
import { markCellStyle, marksOn } from "@/lib/day-marks";
import { MARK_COLORS } from "@/config/day-marks";
import { specialDatesOn } from "@/lib/special-dates";
import { cn } from "@/lib/utils";
import type { Activity, DayMark, SpecialDate, Task } from "@/types/planner";
import { t } from "@/lib/i18n";

interface MonthViewProps {
  anchorISO: string;
  activities: Activity[];
  specialDates: SpecialDate[];
  dayMarks: DayMark[];
  tasks: Task[];
  todayISO: string | null;
  onSelectDay: (dateISO: string) => void;
}

/** Full month grid. Clicking a day opens it in the day view. */
export function MonthView({
  anchorISO,
  activities,
  specialDates,
  dayMarks,
  tasks,
  todayISO,
  onSelectDay,
}: MonthViewProps) {
  const dates = monthGridISO(anchorISO);

  return (
    <div className="surface p-2 sm:p-4">
      <div className="grid grid-cols-7 gap-1 pb-2">
        {weekdayInitials().map((initial) => (
          <span key={initial} className="text-center text-xs font-semibold text-muted-foreground">
            {initial}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {dates.map((dateISO) => {
          const dayActivities = getActivitiesOn(activities, dateISO);
          const daySpecial = specialDatesOn(specialDates, dateISO);
          const dayMarkList = marksOn(dayMarks, dateISO);
          const pendingTasks = tasks.filter(
            (task) => task.dueDate === dateISO && !task.completed,
          ).length;
          const inMonth = isSameMonthISO(dateISO, anchorISO);
          const isToday = dateISO === todayISO;

          return (
            <button
              key={dateISO}
              type="button"
              onClick={() => onSelectDay(dateISO)}
              aria-label={t("Ver el día {day}", { day: dayOfMonth(dateISO) })}
              style={markCellStyle(dayMarkList) ?? loadStyle(dayActivities.length + pendingTasks)}
              className={cn(
                "flex min-h-16 cursor-pointer flex-col gap-1 rounded-2xl border-2 border-transparent bg-secondary/60 p-2 text-left transition-colors hover:border-input sm:min-h-28",
                !inMonth && "opacity-35",
                isToday && "border-foreground hover:border-foreground",
              )}
            >
              <span
                className={cn(
                  "font-display text-lg font-bold leading-none tabular-nums text-foreground",
                )}
              >
                {dayOfMonth(dateISO)}
              </span>

              <div className="flex flex-wrap gap-0.5">
                {daySpecial.length > 0 && <span className="size-1.5 rounded-full bg-primary" />}
                {dayMarkList.slice(0, 2).map((mark) => (
                  <span
                    key={mark.id}
                    className={cn("size-1.5 rounded-sm", MARK_COLORS[mark.color].dot)}
                  />
                ))}
                {dayActivities.slice(0, 4).map((activity) => (
                  <span
                    key={activity.id}
                    className={cn("size-1.5 rounded-full", CATEGORIES[activity.category].dot)}
                  />
                ))}
              </div>

              <div className="mt-auto flex flex-col gap-0.5">
                {dayMarkList.slice(-1).map((mark) => (
                  <span
                    key={mark.id}
                    className={cn(
                      "hidden truncate text-[11px] font-bold sm:block",
                      MARK_COLORS[mark.color].ink,
                    )}
                  >
                    {mark.title}
                  </span>
                ))}
                {daySpecial.slice(0, 1).map((item) => (
                  <span
                    key={item.id}
                    className="hidden items-center gap-0.5 truncate text-[11px] font-semibold text-primary sm:flex"
                  >
                    <Gift className="size-2.5 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </span>
                ))}
                {dayActivities.slice(0, 1).map((activity) => (
                  <span
                    key={activity.id}
                    className={cn(
                      "hidden truncate rounded-md px-1.5 py-0.5 text-[11px] font-bold text-on-block sm:block",
                      CATEGORIES[activity.category].dot,
                    )}
                  >
                    {activity.start} {activity.title}
                  </span>
                ))}
                {pendingTasks > 0 && (
                  <span className="text-[11px] font-semibold text-muted-foreground sm:hidden">
                    {pendingTasks}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
