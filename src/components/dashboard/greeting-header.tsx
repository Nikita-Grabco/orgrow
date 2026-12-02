import { Flame, Sparkles } from "lucide-react";
import { useMemo } from "react";

import { ProgressRing } from "@/components/dashboard/progress-ring";
import { WeatherWidget } from "@/components/dashboard/weather-widget";
import { useToday } from "@/hooks/use-today";
import { formatLongDate, getGreeting, toISODate } from "@/lib/dates";
import { greetingContext, nextFreeSlot } from "@/lib/greeting-context";
import { currentStreak, habitsForDay, indexLogs } from "@/lib/habits";
import { t } from "@/lib/i18n";
import { getActivitiesOn, getProgress, getTasksDueOn } from "@/lib/planner";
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

  const { total, completed, percent, pending } = getProgress(getTasksDueOn(tasks, todayISO));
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

  return (
    <header className="surface p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <div className={dayDone ? "relative animate-celebrate" : "relative"}>
            <ProgressRing value={percent} size={84} stroke={9}>
              <p className="text-lg font-extrabold tabular-nums leading-none text-foreground">
                {completed}/{total}
              </p>
            </ProgressRing>
            {dayDone &&
              CONFETTI.map((piece, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  className="animate-confetti pointer-events-none absolute left-1/2 top-1/2 size-1.5 rounded-full bg-primary"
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
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">
              {today ? getGreeting(today.getHours()) : t("Hola")},{" "}
              <em className="not-italic text-primary">{displayName}</em>
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground sm:text-base">
              <span className="inline-block min-h-[1em]">
                {today ? formatLongDate(today) : " "}
              </span>
              {dayDone && (
                <span className="animate-celebrate inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
                  <Sparkles className="size-3.5" />
                  {t("¡Día completado!")}
                </span>
              )}
              {bestStreak > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary">
                  <Flame className="size-3.5" />
                  {t("{n} días", { n: bestStreak })}
                </span>
              )}
            </p>
            {context && <p className="mt-1.5 text-sm font-medium text-foreground/80">{context}</p>}
          </div>
        </div>
        <WeatherWidget />
      </div>
    </header>
  );
}
