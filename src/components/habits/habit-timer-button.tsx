import { Check, Pause, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useHabitTimers } from "@/hooks/use-habit-timers";
import { formatClock, isPaused, timerElapsedMs } from "@/lib/habit-timer";
import { cn } from "@/lib/utils";
import type { Habit } from "@/types/planner";
import { t } from "@/lib/i18n";

/**
 * Cronómetro de un hábito de tiempo: ▶ empieza; ⏸ pausa (el reloj se queda quieto);
 * ▶ sigue desde donde se pausó; ✓ termina y suma el tiempo al día.
 */
export function HabitTimerButton({ habit }: { habit: Habit }) {
  const { timers, now, start, pause, resume, stop } = useHabitTimers();
  const timer = timers[habit.id];

  if (!timer) {
    return (
      <Button
        variant="outline"
        size="icon-sm"
        onClick={() => start(habit)}
        aria-label={`Cronometrar ${habit.name}`}
        className="shrink-0 rounded-full"
      >
        <Play />
      </Button>
    );
  }

  const paused = isPaused(timer);

  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-2 rounded-full border py-1 pl-3 pr-1 transition-colors",
        paused ? "border-border bg-secondary" : "border-primary/30 bg-primary-soft",
      )}
    >
      <span className="relative flex size-2" aria-hidden>
        {!paused && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
        )}
        <span
          className={cn(
            "relative inline-flex size-2 rounded-full",
            paused ? "bg-muted-foreground" : "bg-primary",
          )}
        />
      </span>

      <span
        role="timer"
        aria-label={paused ? t("Cronómetro en pausa") : t("Cronómetro en marcha")}
        className={cn(
          "text-sm font-bold tabular-nums",
          paused ? "text-muted-foreground" : "text-primary",
        )}
      >
        {formatClock(timerElapsedMs(timer, now))}
      </span>

      <div className="flex items-center gap-1">
        {paused ? (
          <Button
            size="icon-sm"
            onClick={() => resume(habit)}
            aria-label={t("Reanudar el cronómetro de {name}", { name: habit.name })}
            className="rounded-full"
          >
            <Play />
          </Button>
        ) : (
          <Button
            size="icon-sm"
            onClick={() => pause(habit)}
            aria-label={t("Pausar el cronómetro de {name}", { name: habit.name })}
            className="rounded-full"
          >
            <Pause />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => stop(habit)}
          aria-label={t("Terminar y guardar el tiempo de {name}", { name: habit.name })}
          className="rounded-full text-muted-foreground hover:text-foreground"
        >
          <Check />
        </Button>
      </div>
    </div>
  );
}
