import { describe, expect, it } from "vitest";

import { buildDayPlan } from "@/lib/day-plan";
import type { Activity, Task } from "@/types/planner";

let counter = 0;
function task(overrides: Partial<Task>): Task {
  counter += 1;
  return {
    id: `t${counter}`,
    title: `Tarea ${counter}`,
    category: "personal",
    priority: "media",
    dueDate: "2026-12-01",
    completed: false,
    createdAt: counter,
    updatedAt: counter,
    ...overrides,
  };
}
function activity(overrides: Partial<Activity>): Activity {
  counter += 1;
  return {
    id: `a${counter}`,
    title: `Actividad ${counter}`,
    category: "personal",
    date: "2026-12-01",
    start: "10:00",
    createdAt: counter,
    updatedAt: counter,
    ...overrides,
  };
}

const TODAY = "2026-12-01";

describe("buildDayPlan", () => {
  it("sin fecha devuelve un plan vacío", () => {
    const plan = buildDayPlan([task({})], [activity({})], null, TODAY);
    expect(plan.isEmpty).toBe(true);
  });

  it("ordena por hora tareas con hora y actividades juntas", () => {
    const plan = buildDayPlan(
      [
        task({ id: "tarde", time: "15:00" }),
        task({ id: "manana", time: "09:00", endTime: "12:00" }),
      ],
      [activity({ id: "medio", start: "13:00", end: "14:00" })],
      TODAY,
      TODAY,
    );
    expect(plan.timed.map((e) => (e.kind === "task" ? e.task.id : e.activity.id))).toEqual([
      "manana",
      "medio",
      "tarde",
    ]);
    expect(plan.timed[0]?.end).toBe("12:00");
  });

  it("si dos se solapan se muestran las dos", () => {
    const plan = buildDayPlan(
      [task({ id: "a", time: "09:00", endTime: "11:00" })],
      [activity({ id: "b", start: "10:00", end: "10:30" })],
      TODAY,
      TODAY,
    );
    expect(plan.timed).toHaveLength(2);
  });

  it("a igual hora, la tarea va antes que la actividad", () => {
    const plan = buildDayPlan(
      [task({ id: "t", time: "10:00" })],
      [activity({ id: "a", start: "10:00" })],
      TODAY,
      TODAY,
    );
    expect(plan.timed[0]?.kind).toBe("task");
  });

  it("las tareas sin hora van aparte, pendientes primero y por prioridad", () => {
    const plan = buildDayPlan(
      [
        task({ id: "hecha", completed: true, priority: "alta" }),
        task({ id: "baja", priority: "baja" }),
        task({ id: "alta", priority: "alta" }),
      ],
      [],
      TODAY,
      TODAY,
    );
    expect(plan.untimed.map((t) => t.id)).toEqual(["alta", "baja", "hecha"]);
    expect(plan.total).toBe(3);
    expect(plan.done).toBe(1);
  });

  it("solo en hoy salen las atrasadas (días anteriores sin completar)", () => {
    const tasks = [
      task({ id: "ayer", dueDate: "2026-11-30" }),
      task({ id: "ayer-hecha", dueDate: "2026-11-29", completed: true }),
      task({ id: "sin-fecha", dueDate: null }),
    ];
    expect(buildDayPlan(tasks, [], TODAY, TODAY).overdue.map((t) => t.id)).toEqual(["ayer"]);
    expect(buildDayPlan(tasks, [], "2026-12-02", TODAY).overdue).toEqual([]);
    expect(buildDayPlan(tasks, [], "2026-11-30", TODAY).overdue).toEqual([]);
  });

  it("no mezcla tareas ni actividades de otros días", () => {
    const plan = buildDayPlan(
      [task({ dueDate: "2026-12-02", time: "09:00" })],
      [activity({ date: "2026-12-02" })],
      TODAY,
      TODAY,
    );
    expect(plan.isEmpty).toBe(true);
  });

  it("isEmpty es falso si solo hay atrasadas", () => {
    const plan = buildDayPlan([task({ dueDate: "2026-11-20" })], [], TODAY, TODAY);
    expect(plan.isEmpty).toBe(false);
    expect(plan.total).toBe(0);
  });
});
