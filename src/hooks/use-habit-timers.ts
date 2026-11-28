import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { indexLogs, logValue } from "@/lib/habits";
import {
  getServerTimers,
  getTimers,
  pauseTimer,
  reachesTarget,
  resumeTimer,
  startTimer,
  subscribeTimers,
  takeTimer,
  timerElapsedMs,
  unitsFromMs,
  valueAfterTimer,
} from "@/lib/habit-timer";
import { usePlanner } from "@/store/planner-store";
import type { Habit } from "@/types/planner";

/**
 * Cronómetros de hábitos. Se pueden pausar y reanudar; el tiempo se suma al
 * registro del día al terminar, o solo cuando llega a la meta.
 */
export function useHabitTimers() {
  const { habits, habitLogs, setHabitValue } = usePlanner();
  const timers = useSyncExternalStore(subscribeTimers, getTimers, getServerTimers);
  const [now, setNow] = useState(() => Date.now());
  // Solo hace falta el reloj de 1 s mientras algún cronómetro esté contando (no en pausa).
  const running = Object.values(timers).some((timer) => timer.startedAt !== null);

  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const index = useMemo(() => indexLogs(habitLogs), [habitLogs]);

  const stop = useCallback(
    (habit: Habit) => {
      const taken = takeTimer(habit.id);
      if (!taken) return;
      const elapsed = unitsFromMs(habit, timerElapsedMs(taken, Date.now()));
      const current = logValue(index, habit.id, taken.date);
      setHabitValue(habit.id, taken.date, valueAfterTimer(habit, current, elapsed));
    },
    [index, setHabitValue],
  );

  const start = useCallback((habit: Habit) => startTimer(habit.id, new Date()), []);
  const pause = useCallback((habit: Habit) => pauseTimer(habit.id, new Date()), []);
  const resume = useCallback((habit: Habit) => resumeTimer(habit.id, new Date()), []);

  // Al llegar a la meta el hábito se da por cumplido y el cronómetro se para.
  useEffect(() => {
    for (const habit of habits) {
      const timer = timers[habit.id];
      if (!timer) continue;
      if (timer.startedAt === null) continue;
      const elapsed = unitsFromMs(habit, timerElapsedMs(timer, now));
      if (reachesTarget(habit, logValue(index, habit.id, timer.date), elapsed)) stop(habit);
    }
  }, [habits, index, now, stop, timers]);

  return { timers, now, start, pause, resume, stop };
}
