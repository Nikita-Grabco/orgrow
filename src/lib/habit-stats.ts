import { monthDatesISO, shiftISODate, shiftISOMonths, toISODate, weekDatesISO } from "@/lib/dates";
import {
  isDone,
  isScheduledOn,
  logValue,
  roundValue,
  type HabitLogIndex,
  type HeatLevel,
} from "@/lib/habits";
import type { Habit } from "@/types/planner";

/**
 * Estadísticas de hábitos (lógica pura). Un día "cuenta" para un hábito si le toca ese día y
 * ya existía (o tiene registro). Los hábitos "N veces por semana" no tienen días concretos, así
 * que quedan fuera de las cifras diarias y mensuales y solo salen en el detalle semanal.
 */

export interface RangeStats {
  scheduled: number;
  done: number;
  /** 0–100, o `null` si en ese periodo no tocaba ningún hábito. */
  rate: number | null;
}

function habitStart(habit: Habit): string {
  return toISODate(new Date(habit.createdAt));
}

function countsOn(habit: Habit, index: HabitLogIndex, date: string): boolean {
  if (!isScheduledOn(habit, date)) return false;
  return date >= habitStart(habit) || logValue(index, habit.id, date) > 0;
}

/** Hábitos que entran en las cifras diarias: activos y con días concretos. */
export function dailyHabits(habits: Habit[]): Habit[] {
  return habits.filter((habit) => !habit.archived && habit.frequency.type !== "weekly");
}

function toRate(done: number, scheduled: number): number | null {
  return scheduled > 0 ? Math.round((done / scheduled) * 100) : null;
}

export function dayStats(habits: Habit[], index: HabitLogIndex, date: string): RangeStats {
  let scheduled = 0;
  let done = 0;
  for (const habit of dailyHabits(habits)) {
    if (!countsOn(habit, index, date)) continue;
    scheduled += 1;
    if (isDone(habit, logValue(index, habit.id, date))) done += 1;
  }
  return { scheduled, done, rate: toRate(done, scheduled) };
}

/** Suma de los días de la lista que no son futuros. */
export function rangeStats(
  habits: Habit[],
  index: HabitLogIndex,
  dates: string[],
  todayISO: string,
): RangeStats {
  let scheduled = 0;
  let done = 0;
  for (const date of dates) {
    if (date > todayISO) continue;
    const day = dayStats(habits, index, date);
    scheduled += day.scheduled;
    done += day.done;
  }
  return { scheduled, done, rate: toRate(done, scheduled) };
}

/** Nivel de color 0–4 de un día según el porcentaje; `null` si no tocaba ningún hábito. */
export function rateLevel(rate: number | null): HeatLevel | null {
  if (rate === null) return null;
  if (rate <= 0) return 0;
  if (rate < 34) return 1;
  if (rate < 67) return 2;
  if (rate < 100) return 3;
  return 4;
}

export interface MonthRate extends RangeStats {
  /** "YYYY-MM". */
  month: string;
  /** Una fecha cualquiera del mes. */
  anchor: string;
}

/** Cumplimiento de los últimos `months` meses (el actual incluido), del más antiguo al actual. */
export function monthlyRates(
  habits: Habit[],
  index: HabitLogIndex,
  todayISO: string,
  months: number,
): MonthRate[] {
  return Array.from({ length: months }, (_, position) => {
    const anchor = shiftISOMonths(todayISO, -(months - 1 - position));
    const stats = rangeStats(habits, index, monthDatesISO(anchor), todayISO);
    return { ...stats, month: anchor.slice(0, 7), anchor };
  });
}

export interface WeekRate extends RangeStats {
  /** Lunes de la semana. */
  start: string;
}

/** Cumplimiento por semana dentro de un mes (las semanas parciales solo cuentan sus días del mes). */
export function monthWeekRates(
  habits: Habit[],
  index: HabitLogIndex,
  todayISO: string,
  anchor: string,
): WeekRate[] {
  const groups = new Map<string, string[]>();
  for (const date of monthDatesISO(anchor)) {
    const monday = weekDatesISO(date)[0] ?? date;
    groups.set(monday, [...(groups.get(monday) ?? []), date]);
  }
  return [...groups.entries()].map(([start, dates]) => ({
    start,
    ...rangeStats(habits, index, dates, todayISO),
  }));
}

export interface Streaks {
  current: number;
  best: number;
}

const STREAK_LOOKBACK = 365;

/**
 * Racha de días "perfectos" (todos los hábitos que tocaban, cumplidos). Los días sin hábitos
 * se saltan y hoy sin terminar no rompe la racha.
 */
export function perfectDayStreaks(
  habits: Habit[],
  index: HabitLogIndex,
  todayISO: string,
): Streaks {
  let best = 0;
  let run = 0;
  let current = 0;
  for (let back = STREAK_LOOKBACK; back >= 0; back -= 1) {
    const date = shiftISODate(todayISO, -back);
    const day = dayStats(habits, index, date);
    if (day.scheduled === 0) continue;
    if (day.done === day.scheduled) {
      run += 1;
      best = Math.max(best, run);
    } else if (date === todayISO) {
      // Hoy aún hay tiempo: se conserva la racha que traía.
    } else {
      run = 0;
    }
    current = run;
  }
  return { current, best };
}

/** Mejor racha histórica (último año) de un hábito con días concretos. */
export function bestHabitStreak(habit: Habit, index: HabitLogIndex, todayISO: string): number {
  if (habit.frequency.type === "weekly") return 0;
  let best = 0;
  let run = 0;
  for (let back = STREAK_LOOKBACK; back >= 0; back -= 1) {
    const date = shiftISODate(todayISO, -back);
    if (!isScheduledOn(habit, date)) continue;
    if (isDone(habit, logValue(index, habit.id, date))) {
      run += 1;
      best = Math.max(best, run);
    } else if (date !== todayISO) {
      run = 0;
    }
  }
  return best;
}

export interface WeekdayRate extends RangeStats {
  /** 0 = lunes … 6 = domingo. */
  weekday: number;
}

/** Cumplimiento medio por día de la semana en los últimos `days` días. */
export function weekdayRates(
  habits: Habit[],
  index: HabitLogIndex,
  todayISO: string,
  days: number,
): WeekdayRate[] {
  const acc = Array.from({ length: 7 }, () => ({ scheduled: 0, done: 0 }));
  for (let back = 0; back < days; back += 1) {
    const date = shiftISODate(todayISO, -back);
    const weekday = (new Date(`${date}T00:00:00`).getDay() + 6) % 7;
    const day = dayStats(habits, index, date);
    const slot = acc[weekday];
    if (slot) {
      slot.scheduled += day.scheduled;
      slot.done += day.done;
    }
  }
  return acc.map((slot, weekday) => ({
    weekday,
    ...slot,
    rate: toRate(slot.done, slot.scheduled),
  }));
}

export interface HabitWeek {
  /** Lunes de la semana. */
  start: string;
  /** 0–100, o `null` si no hay datos. */
  rate: number | null;
  /** Suma de lo registrado esa semana (vasos, minutos…); en "check", los días hechos. */
  total: number;
}

/** Serie semanal de un hábito: últimas `weeks` semanas, de la más antigua a la actual. */
export function habitWeeklySeries(
  habit: Habit,
  index: HabitLogIndex,
  todayISO: string,
  weeks: number,
): HabitWeek[] {
  const currentMonday = weekDatesISO(todayISO)[0] ?? todayISO;
  return Array.from({ length: weeks }, (_, position) => {
    const start = shiftISODate(currentMonday, -(weeks - 1 - position) * 7);
    const dates = weekDatesISO(start).filter((date) => date <= todayISO);
    let total = 0;
    let daysDone = 0;
    let scheduled = 0;
    for (const date of dates) {
      const value = logValue(index, habit.id, date);
      total += habit.kind === "check" ? (value >= 1 ? 1 : 0) : value;
      if (isDone(habit, value)) daysDone += 1;
      if (countsOn(habit, index, date)) scheduled += 1;
    }
    let rate: number | null;
    if (habit.frequency.type === "weekly") {
      const reached = dates.length === 7 || daysDone > 0;
      rate = reached ? Math.round(Math.min(1, daysDone / habit.frequency.times) * 100) : null;
    } else {
      rate = toRate(Math.min(daysDone, scheduled), scheduled);
    }
    return { start, rate, total: roundValue(total) };
  });
}

export interface HabitRate {
  habit: Habit;
  /** 0–100, o `null` si aún no hay datos. */
  rate: number | null;
}

/** Cumplimiento de cada hábito en los últimos 30 días (4 semanas para los semanales), mejor primero. */
export function habitRanking(habits: Habit[], index: HabitLogIndex, todayISO: string): HabitRate[] {
  const dates = Array.from({ length: 30 }, (_, back) => shiftISODate(todayISO, -back));
  return habits
    .filter((habit) => !habit.archived)
    .map((habit) => {
      if (habit.frequency.type === "weekly") {
        const rates = habitWeeklySeries(habit, index, todayISO, 4)
          .map((week) => week.rate)
          .filter((value): value is number => value !== null);
        const rate = rates.length
          ? Math.round(rates.reduce((sum, value) => sum + value, 0) / rates.length)
          : null;
        return { habit, rate };
      }
      const stats = rangeStats([habit], index, dates, todayISO);
      return { habit, rate: stats.rate };
    })
    .sort((a, b) => (b.rate ?? -1) - (a.rate ?? -1));
}
