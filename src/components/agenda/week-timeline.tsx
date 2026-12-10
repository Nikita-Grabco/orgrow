import { CATEGORIES } from "@/config/categories";
import { useToday } from "@/hooks/use-today";
import { dayOfMonth, shortWeekday } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { getActivitiesOn } from "@/lib/planner";
import { timeToMinutes } from "@/lib/time";
import { cn } from "@/lib/utils";
import type { Activity } from "@/types/planner";

const HOUR_PX = 52;
const GRID = "grid grid-cols-[3rem_repeat(7,minmax(0,1fr))]";

interface WeekTimelineProps {
  dates: string[];
  activities: Activity[];
  todayISO: string | null;
  onSelectDay: (dateISO: string) => void;
}

/** Pantallas grandes: rejilla de horas con un bloque de color por actividad y la línea de ahora. */
export function WeekTimeline({ dates, activities, todayISO, onSelectDay }: WeekTimelineProps) {
  const now = useToday();
  const byDay = dates.map((dateISO) => getActivitiesOn(activities, dateISO));
  const all = byDay.flat();
  const firstHour = Math.max(
    0,
    Math.min(8, ...all.map((a) => Math.floor(timeToMinutes(a.start) / 60))),
  );
  const lastHour = Math.min(
    24,
    Math.max(21, ...all.map((a) => Math.ceil(timeToMinutes(a.end ?? a.start) / 60))),
  );
  const hours = Array.from({ length: lastHour - firstHour }, (_, i) => firstHour + i);
  const nowMinutes = now ? now.getHours() * 60 + now.getMinutes() : null;
  const nowTop =
    nowMinutes !== null && nowMinutes >= firstHour * 60 && nowMinutes <= lastHour * 60
      ? ((nowMinutes - firstHour * 60) * HOUR_PX) / 60
      : null;

  return (
    <div className="surface overflow-hidden">
      <div className={cn(GRID, "border-b border-border")}>
        <span />
        {dates.map((dateISO) => {
          const isToday = dateISO === todayISO;
          return (
            <button
              key={dateISO}
              type="button"
              onClick={() => onSelectDay(dateISO)}
              aria-label={t("Ver el día {day}", { day: dateISO })}
              className="flex cursor-pointer flex-col items-center gap-0.5 py-3 transition-colors hover:bg-secondary/50"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {shortWeekday(dateISO)}
              </span>
              <span
                className={cn(
                  "grid size-8 place-items-center rounded-full text-base font-bold tabular-nums",
                  isToday ? "bg-primary text-primary-foreground" : "text-foreground",
                )}
              >
                {dayOfMonth(dateISO)}
              </span>
            </button>
          );
        })}
      </div>

      <div className={cn(GRID, "relative")} style={{ height: hours.length * HOUR_PX }}>
        <div className="relative">
          {hours.map((hour) => (
            <span
              key={hour}
              className="absolute right-2 text-[11px] tabular-nums text-muted-foreground"
              style={{ top: (hour - firstHour) * HOUR_PX + 2 }}
            >
              {String(hour).padStart(2, "0")}:00
            </span>
          ))}
        </div>
        {dates.map((dateISO, column) => (
          <div
            key={dateISO}
            className={cn(
              "relative border-l border-border/60",
              dateISO === todayISO && "bg-primary-soft/20",
            )}
          >
            {hours.map((hour) => (
              <div
                key={hour}
                className="absolute inset-x-0 border-t border-border/40"
                style={{ top: (hour - firstHour) * HOUR_PX }}
              />
            ))}
            {byDay[column]?.map((activity) => {
              const start = timeToMinutes(activity.start);
              const end = Math.max(timeToMinutes(activity.end ?? activity.start), start + 40);
              const category = CATEGORIES[activity.category];
              return (
                <button
                  key={activity.id}
                  type="button"
                  onClick={() => onSelectDay(dateISO)}
                  title={`${activity.start} ${activity.title}`}
                  className={cn(
                    "absolute inset-x-1 cursor-pointer overflow-hidden rounded-lg border-l-4 px-1.5 py-1 text-left text-[11px] font-semibold leading-tight",
                    category.soft,
                    category.ink,
                    category.bar,
                  )}
                  style={{
                    top: ((start - firstHour * 60) * HOUR_PX) / 60,
                    height: ((end - start) * HOUR_PX) / 60 - 2,
                  }}
                >
                  <span className="block truncate">{activity.title}</span>
                  <span className="block tabular-nums opacity-80">{activity.start}</span>
                </button>
              );
            })}
          </div>
        ))}
        {nowTop !== null && (
          <div
            className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
            style={{ top: nowTop }}
          >
            <span className="ml-[2.6rem] size-2 rounded-full bg-priority-high" />
            <span className="h-px flex-1 bg-priority-high" />
          </div>
        )}
      </div>
    </div>
  );
}
