import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight, Gift } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { useSwipeNav } from "@/hooks/use-swipe-nav";
import { t } from "@/lib/i18n";

import { DayPlan } from "@/components/day/day-plan";
import { Chip } from "@/components/common/chip";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/config/categories";
import { MARK_COLORS } from "@/config/day-marks";
import { useToday } from "@/hooks/use-today";
import {
  dayOfMonth,
  isSameMonthISO,
  longDateLabel,
  monthGridISO,
  monthLabel,
  shiftISOMonths,
  toISODate,
  weekdayInitials,
} from "@/lib/dates";
import { loadStyle } from "@/lib/day-load";
import { markCellStyle, marksOn } from "@/lib/day-marks";
import { specialDatesOn } from "@/lib/special-dates";
import { getActivitiesOn } from "@/lib/planner";
import { cn } from "@/lib/utils";
import { usePlanner } from "@/store/planner-store";

/** Month calendar with its events, plus the agenda of the selected day beside it. */
export function CalendarPanel({ side }: { side?: ReactNode }) {
  const { activities, tasks, specialDates, dayMarks, openEditSpecialDate } = usePlanner();
  const today = useToday();
  const todayISO = today ? toISODate(today) : null;

  const [anchorISO, setAnchorISO] = useState<string | null>(null);
  const [selectedISO, setSelectedISO] = useState<string | null>(null);

  // `today` only exists after hydration: start on the current month and day.
  useEffect(() => {
    if (todayISO) {
      setAnchorISO((current) => current ?? todayISO);
      setSelectedISO((current) => current ?? todayISO);
    }
  }, [todayISO]);

  const anchor = anchorISO ?? todayISO;
  const selected = selectedISO ?? todayISO;
  const dates = anchor ? monthGridISO(anchor) : [];
  const swipe = useSwipeNav((direction) => {
    if (anchor) setAnchorISO(shiftISOMonths(anchor, direction));
  });

  const selectedSpecial = specialDatesOn(specialDates, selected);
  const isTodaySelected = selected !== null && selected === todayISO;

  return (
    <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
      <section className="surface min-w-0 lg:col-span-7">
        <div className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="min-w-0 font-display text-3xl font-extrabold tracking-tight text-foreground">
              <span className="line-clamp-2">
                {selected ? (isTodaySelected ? t("Mi día") : longDateLabel(selected)) : " "}
              </span>
            </h2>
            <Link
              to="/agenda"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              Agenda <ArrowRight className="size-3" />
            </Link>
          </div>

          {selectedSpecial.length > 0 && (
            <ul className="mb-5 space-y-1.5">
              {selectedSpecial.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => openEditSpecialDate(item.id)}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-2xl bg-sun px-4 py-3 text-left text-sm font-bold text-on-block"
                  >
                    <Gift className="size-4 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <DayPlan dateISO={selected} />
        </div>
      </section>
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
        <section className="surface min-w-0 select-none p-5 sm:p-6" {...swipe}>
          <div className="mb-3 flex items-center gap-2">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={t("Mes anterior")}
              onClick={() => anchor && setAnchorISO(shiftISOMonths(anchor, -1))}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={t("Mes siguiente")}
              onClick={() => anchor && setAnchorISO(shiftISOMonths(anchor, 1))}
            >
              <ChevronRight />
            </Button>
            <h2 className="min-w-0 flex-1 truncate font-display text-2xl font-bold tracking-tight text-foreground">
              {anchor ? monthLabel(anchor) : " "}
            </h2>
            {todayISO && (anchor !== todayISO || selected !== todayISO) && (
              <Chip
                onClick={() => {
                  setAnchorISO(todayISO);
                  setSelectedISO(todayISO);
                }}
              >
                {t("Hoy")}
              </Chip>
            )}
          </div>

          <div className="grid grid-cols-7 gap-1 pb-1">
            {weekdayInitials().map((initial) => (
              <span
                key={initial}
                className="text-center text-xs font-semibold text-muted-foreground"
              >
                {initial}
              </span>
            ))}
          </div>

          <div
            key={anchor ?? "init"}
            className="grid grid-cols-7 gap-1 animate-in fade-in slide-in-from-right-3 duration-300 motion-reduce:animate-none"
          >
            {dates.map((dateISO) => {
              const dayActivities = getActivitiesOn(activities, dateISO);
              const daySpecial = specialDatesOn(specialDates, dateISO);
              const dayMarkList = marksOn(dayMarks, dateISO);
              const pendingTasks = tasks.filter(
                (task) => task.dueDate === dateISO && !task.completed,
              ).length;
              const inMonth = anchor !== null && isSameMonthISO(dateISO, anchor);
              const isToday = dateISO === todayISO;
              const isSelected = dateISO === selected;

              return (
                <button
                  key={dateISO}
                  type="button"
                  onClick={() => setSelectedISO(dateISO)}
                  aria-label={t("Ver el día {day}", { day: dayOfMonth(dateISO) })}
                  aria-pressed={isSelected}
                  style={
                    markCellStyle(dayMarkList) ?? loadStyle(dayActivities.length + pendingTasks)
                  }
                  className={cn(
                    "flex min-h-12 min-w-0 cursor-pointer flex-col items-center gap-1 justify-center rounded-2xl border-2 border-transparent p-1 text-center transition-colors hover:border-input",
                    !inMonth && "opacity-35",
                    isSelected && "border-foreground hover:border-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-6 place-items-center rounded-full text-sm font-semibold leading-none tabular-nums",
                      isToday ? "bg-foreground text-background" : "text-foreground",
                    )}
                  >
                    {dayOfMonth(dateISO)}
                  </span>

                  <div className="flex flex-wrap justify-center gap-0.5">
                    {daySpecial.length > 0 && <span className="size-1.5 rounded-full bg-primary" />}
                    {dayMarkList.slice(0, 2).map((mark) => (
                      <span
                        key={mark.id}
                        className={cn("size-1.5 rounded-sm", MARK_COLORS[mark.color].dot)}
                      />
                    ))}
                    {pendingTasks > 0 && (
                      <span className="size-1.5 rounded-full bg-muted-foreground/70" />
                    )}
                    {dayActivities.slice(0, 4).map((activity) => (
                      <span
                        key={activity.id}
                        className={cn("size-1.5 rounded-full", CATEGORIES[activity.category].dot)}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {side}
      </div>
    </div>
  );
}
