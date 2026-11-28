import { toISODate } from "@/lib/dates";
import { roundValue } from "@/lib/habits";
import type { Habit } from "@/types/planner";

/**
 * Cronómetro de hábitos de tiempo, por dispositivo (localStorage). Se guarda el
 * tiempo ya acumulado y, si está en marcha, la hora del último arranque: el
 * transcurrido se calcula con el reloj, así que sigue contando aunque se cierre
 * la app. Pausar congela lo acumulado y reanudar sigue desde ahí; el tiempo se
 * suma al registro del día solo al terminar.
 */

export interface RunningTimer {
  /** Epoch millis del último arranque; `null` mientras está en pausa. */
  startedAt: number | null;
  /** Milisegundos ya contados antes del último arranque. */
  accumulated: number;
  /** Día del hábito al que se suma el tiempo, "YYYY-MM-DD". */
  date: string;
}

export type TimerMap = Record<string, RunningTimer>;

export const HABIT_TIMERS_KEY = "orgrow:habit-timers";

/** Segundos que vale una unidad del hábito, o `null` si no es un hábito de tiempo. */
export function secondsPerUnit(habit: Habit): number | null {
  if (habit.kind === "time") return 60;
  if (habit.kind !== "count") return null;
  const unit = habit.unit?.trim().toLowerCase();
  if (unit === "min" || unit === "minutos") return 60;
  if (unit === "h" || unit === "horas") return 3600;
  return null;
}

export function isTimedHabit(habit: Habit): boolean {
  return secondsPerUnit(habit) !== null;
}

/** Milisegundos a unidades del hábito (min u h). */
export function unitsFromMs(habit: Habit, milliseconds: number): number {
  const perUnit = secondsPerUnit(habit);
  if (perUnit === null) return 0;
  return Math.max(0, milliseconds) / 1000 / perUnit;
}

/** Unidades del hábito (min u h) que han pasado entre dos instantes. */
export function elapsedUnits(habit: Habit, startedAt: number, now: number): number {
  return unitsFromMs(habit, now - startedAt);
}

export function isPaused(timer: RunningTimer): boolean {
  return timer.startedAt === null;
}

/** Tiempo total contado por un cronómetro: lo acumulado más el tramo en marcha. */
export function timerElapsedMs(timer: RunningTimer, now: number): number {
  const running = timer.startedAt === null ? 0 : Math.max(0, now - timer.startedAt);
  return timer.accumulated + running;
}

/** Valor del día tras sumar el cronómetro, sin pasar de la meta. */
export function valueAfterTimer(habit: Habit, current: number, elapsed: number): number {
  return roundValue(Math.min(habit.target, current + elapsed));
}

/** Si lo registrado más el cronómetro ya alcanza la meta. */
export function reachesTarget(habit: Habit, current: number, elapsed: number): boolean {
  return current + elapsed >= habit.target;
}

/** "01:23:45" */
export function formatClock(milliseconds: number): string {
  const total = Math.max(0, Math.floor(milliseconds / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((part) => String(part).padStart(2, "0")).join(":");
}

export function parseTimers(raw: string | null): TimerMap {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return {};
    const result: TimerMap = {};
    for (const [habitId, value] of Object.entries(data)) {
      if (typeof value !== "object" || value === null) continue;
      const { startedAt, accumulated, date } = value as Record<string, unknown>;
      if (typeof date !== "string") continue;
      const paused = startedAt === null;
      if (!paused && !(typeof startedAt === "number" && Number.isFinite(startedAt))) continue;
      const saved =
        typeof accumulated === "number" && Number.isFinite(accumulated) && accumulated > 0
          ? accumulated
          : 0;
      result[habitId] = {
        startedAt: paused ? null : (startedAt as number),
        accumulated: saved,
        date,
      };
    }
    return result;
  } catch {
    return {};
  }
}

/* ---- Almacén compartido entre pantallas (inicio y hábitos) ---- */

const EMPTY: TimerMap = {};
let timers: TimerMap = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function readStorage(): TimerMap {
  try {
    return parseTimers(window.localStorage.getItem(HABIT_TIMERS_KEY));
  } catch {
    return {};
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function persist(next: TimerMap) {
  timers = Object.keys(next).length === 0 ? EMPTY : next;
  try {
    window.localStorage.setItem(HABIT_TIMERS_KEY, JSON.stringify(timers));
  } catch {
    // sin storage: el cronómetro solo dura mientras la app siga abierta
  }
  emit();
}

export function subscribeTimers(listener: () => void): () => void {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    const stored = readStorage();
    timers = Object.keys(stored).length === 0 ? EMPTY : stored;
    // Otra pestaña ha cambiado los cronómetros.
    window.addEventListener("storage", (event) => {
      if (event.key === HABIT_TIMERS_KEY) {
        const next = readStorage();
        timers = Object.keys(next).length === 0 ? EMPTY : next;
        emit();
      }
    });
  }
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getTimers(): TimerMap {
  return timers;
}

export function getServerTimers(): TimerMap {
  return EMPTY;
}

export function startTimer(habitId: string, now: Date): void {
  if (timers[habitId]) return;
  persist({
    ...timers,
    [habitId]: { startedAt: now.getTime(), accumulated: 0, date: toISODate(now) },
  });
}

/** Congela el tiempo contado hasta ahora. */
export function pauseTimer(habitId: string, now: Date): void {
  const timer = timers[habitId];
  if (!timer || timer.startedAt === null) return;
  persist({
    ...timers,
    [habitId]: { ...timer, startedAt: null, accumulated: timerElapsedMs(timer, now.getTime()) },
  });
}

/** Sigue desde donde se pausó. */
export function resumeTimer(habitId: string, now: Date): void {
  const timer = timers[habitId];
  if (!timer || timer.startedAt !== null) return;
  persist({ ...timers, [habitId]: { ...timer, startedAt: now.getTime() } });
}

/** Quita el cronómetro y devuelve lo que llevaba, o `null` si no estaba en marcha. */
export function takeTimer(habitId: string): RunningTimer | null {
  const running = timers[habitId];
  if (!running) return null;
  const { [habitId]: _removed, ...rest } = timers;
  persist(rest);
  return running;
}
