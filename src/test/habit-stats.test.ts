import { describe, expect, it } from "vitest";

import { shiftISODate } from "@/lib/dates";
import {
  bestHabitStreak,
  dayStats,
  habitRanking,
  habitWeeklySeries,
  monthlyRates,
  monthWeekRates,
  perfectDayStreaks,
  rateLevel,
  weekdayRates,
} from "@/lib/habit-stats";
import { indexLogs } from "@/lib/habits";
import type { Habit, HabitLog } from "@/types/planner";

// 2026-11-25 es miércoles.
const TODAY = "2026-11-25";

function makeHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: "h1",
    name: "Leer",
    kind: "check",
    target: 1,
    step: 1,
    frequency: { type: "daily" },
    category: "personal",
    archived: false,
    createdAt: new Date(2026, 0, 1).getTime(),
    updatedAt: 1,
    ...overrides,
  };
}

function logs(habitId: string, dates: string[], value = 1): HabitLog[] {
  return dates.map((date) => ({ id: `${habitId}${date}`, habitId, date, value }));
}

const lastDays = (n: number) => Array.from({ length: n }, (_, i) => shiftISODate(TODAY, -i));

describe("habit stats", () => {
  it("calcula el cumplimiento de un día y deja fuera archivados y semanales", () => {
    const a = makeHabit({ id: "a" });
    const b = makeHabit({ id: "b" });
    const weekly = makeHabit({ id: "w", frequency: { type: "weekly", times: 3 } });
    const archived = makeHabit({ id: "x", archived: true });
    const index = indexLogs(logs("a", [TODAY]));
    expect(dayStats([a, b, weekly, archived], index, TODAY)).toEqual({
      scheduled: 2,
      done: 1,
      rate: 50,
    });
  });

  it("no cuenta los días anteriores a la creación del hábito", () => {
    const habit = makeHabit({ createdAt: new Date(2026, 10, 24).getTime() });
    expect(dayStats([habit], indexLogs([]), "2026-11-20").scheduled).toBe(0);
    expect(dayStats([habit], indexLogs([]), TODAY).scheduled).toBe(1);
  });

  it("asigna niveles de color", () => {
    expect([null, 0, 20, 50, 80, 100].map(rateLevel)).toEqual([null, 0, 1, 2, 3, 4]);
  });

  it("agrupa por meses con el actual al final y sin contar el futuro", () => {
    const habit = makeHabit();
    const index = indexLogs(logs("h1", ["2026-11-01", "2026-11-02", "2026-10-05"]));
    const months = monthlyRates([habit], index, TODAY, 3);
    expect(months.map((m) => m.month)).toEqual(["2026-09", "2026-10", "2026-11"]);
    expect(months[2]).toMatchObject({ scheduled: 25, done: 2, rate: 8 });
    expect(months[1]).toMatchObject({ scheduled: 31, done: 1 });
  });

  it("reparte el mes por semanas", () => {
    const weeks = monthWeekRates([makeHabit()], indexLogs([]), TODAY, TODAY);
    expect(weeks[0]?.start).toBe("2026-10-26");
    expect(weeks.reduce((sum, w) => sum + w.scheduled, 0)).toBe(25);
  });

  it("calcula la racha de días perfectos, con hoy pendiente sin romperla", () => {
    const habit = makeHabit();
    const index = indexLogs(logs("h1", ["2026-11-24", "2026-11-23", "2026-11-22", "2026-11-19"]));
    expect(perfectDayStreaks([habit], index, TODAY)).toEqual({ current: 3, best: 3 });
    const withToday = indexLogs(logs("h1", [TODAY, "2026-11-24"]));
    expect(perfectDayStreaks([habit], withToday, TODAY).current).toBe(2);
    expect(bestHabitStreak(habit, index, TODAY)).toBe(3);
  });

  it("agrupa el cumplimiento por día de la semana", () => {
    const habit = makeHabit();
    const index = indexLogs(logs("h1", lastDays(14)));
    const rates = weekdayRates([habit], index, TODAY, 14);
    expect(rates).toHaveLength(7);
    expect(rates.every((r) => r.rate === 100)).toBe(true);
  });

  it("construye la serie semanal de un hábito de cantidad", () => {
    const habit = makeHabit({ kind: "count", target: 2, step: 1 });
    const index = indexLogs([...logs("h1", ["2026-11-23"], 3), ...logs("h1", ["2026-11-24"], 1)]);
    const series = habitWeeklySeries(habit, index, TODAY, 2);
    expect(series).toHaveLength(2);
    expect(series[1]).toMatchObject({ start: "2026-11-23", total: 4, rate: 33 });
  });

  it("valora los hábitos semanales por veces a la semana y ordena el ranking", () => {
    const weekly = makeHabit({ id: "w", frequency: { type: "weekly", times: 2 } });
    const daily = makeHabit({ id: "d" });
    const index = indexLogs([...logs("w", ["2026-11-23", "2026-11-24"]), ...logs("d", [TODAY])]);
    const series = habitWeeklySeries(weekly, index, TODAY, 1);
    expect(series[0]?.rate).toBe(100);
    const ranking = habitRanking([daily, weekly], index, TODAY);
    expect(ranking[0]?.habit.id).toBe("w");
  });
});
