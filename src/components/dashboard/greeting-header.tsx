import { Flame, ListChecks, Sparkles } from "lucide-react";
import { useMemo } from "react";

import { DayStrip } from "@/components/dashboard/day-strip";
import { WeatherWidget } from "@/components/dashboard/weather-widget";
import { useToday } from "@/hooks/use-today";
import { formatLongDate, getGreeting, toISODate } from "@/lib/dates";
import { greetingContext, nextFreeSlot } from "@/lib/greeting-context";
import { currentStreak, habitsForDay, indexLogs } from "@/lib/habits";
import { t } from "@/lib/i18n";
import { getActivitiesOn, getProgress, getTasksDueOn } from "@/lib/planner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/store/auth-store";
import { usePlanner } from "@/store/planner-store";

const CONFETTI = [
  { dx: "-46px", dy: "-40px" },
  { dx: "0px", dy: "-54px" },
  { dx: "46px", dy: "-38px" },
  { dx: "54px", dy: "6px" },
  { dx: "40px", dy: "44px" },
  { dx: "-6px", dy: "54px" },
  { dx: "-44px", dy: "40px" },
  { dx: "-56px", dy: "0px" },
];

export function GreetingHeader() {
  const { displayName } = useAuth();
  const { tasks, activities, habits, habitLogs } = usePlanner();
  const today = useToday();
  const todayISO = today ? toISODate(today) : null;

  const { total, completed, pending } = getProgress(getTasksDueOn(tasks, todayISO));
  const todayActivities = getActivitiesOn(activities, todayISO);
  const context = today
    ? greetingContext({
        pending,
        total,
        activities: todayActivities.length,
        freeSlot: nextFreeSlot(todayActivities, today.getHours() * 60 + today.getMinutes()),
      })
    : null;
  const index = useMemo(() => indexLogs(habitLogs), [habitLogs]);
  // La racha más larga entre los hábitos de hoy.
  const bestStreak = todayISO
    ? habitsForDay(habits, todayISO).reduce(
        (best, habit) => Math.max(best, currentStreak(habit, index, todayISO)),
        0,
      )
    : 0;

  const dayDone = total > 0 && completed === total;

  const [weekday, rest] = today ? formatLongDate(today).split(", ") : ["", ""];

  return (
    <header className="flex h-full flex-col justify-between gap-6 rounded-4xl bg-block p-5 text-on-block sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          <p
            aria-hidden="true"
            className="min-w-[1.1em] font-display text-[6.5rem] font-extrabold leading-[0.78] tracking-[-0.06em] tabular-nums sm:text-[10rem]"
          >
            {today ? today.getDate() : " "}
          </p>
          <p className="font-display text-2xl font-bold leading-[1.05] sm:text-4xl">
            {weekday}
            <br />
            {rest}
          </p>
        </div>
        <WeatherWidget />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">
            {today ? getGreeting(today.getHours()) : t("Hola")}, {displayName}
          </h1>
          {context && <p className="mt-1 text-base font-medium">{context}</p>}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 text-sm font-bold">
          {bestStreak > 1 && (
            <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-on-block/12 px-3.5">
              <Flame className="size-4" />
              {t("{n} días", { n: bestStreak })}
            </span>
          )}
          {total > 0 && (
            <span
              className={cn(
                "relative inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 tabular-nums",
                dayDone ? "animate-celebrate bg-on-block text-block" : "bg-on-block/12",
              )}
            >
              {dayDone ? <Sparkles className="size-4" /> : <ListChecks className="size-4" />}
              {dayDone
                ? t("¡Día completado!")
                : t("{completed} de {total} hechas", { completed, total })}
              {dayDone &&
                CONFETTI.map((piece, index) => (
                  <span
                    key={index}
                    aria-hidden="true"
                    className="animate-confetti pointer-events-none absolute left-1/2 top-1/2 size-1.5 rounded-full bg-on-block"
                    style={
                      {
                        "--dx": piece.dx,
                        "--dy": piece.dy,
                        animationDelay: `${index * 40}ms`,
                        opacity: 0,
                      } as React.CSSProperties
                    }
                  />
                ))}
            </span>
          )}
        </div>
      </div>

      <DayStrip
        activities={todayActivities}
        nowMinutes={today ? today.getHours() * 60 + today.getMinutes() : null}
      />
    </header>
  );
}
