import { describe, expect, it } from "vitest";

import { greetingContext, nextFreeSlot } from "@/lib/greeting-context";
import type { Activity } from "@/types/planner";

const act = (start: string, end?: string) => ({ start, end }) as Activity;

describe("nextFreeSlot", () => {
  it("salta las horas ocupadas", () => {
    expect(nextFreeSlot([act("15:00", "16:30")], 15 * 60 + 10)).toBe("17:00");
  });
  it("devuelve la hora siguiente si está libre", () => {
    expect(nextFreeSlot([], 10 * 60 + 5)).toBe("11:00");
  });
  it("devuelve null si ya es tarde", () => {
    expect(nextFreeSlot([], 21 * 60)).toBeNull();
  });
});

describe("greetingContext", () => {
  it("con pendientes y hueco", () => {
    expect(greetingContext({ pending: 3, total: 3, activities: 0, freeSlot: "16:00" })).toBe(
      "Tienes 3 cosas pendientes y un hueco libre a las 16:00",
    );
  });
  it("día completado", () => {
    expect(greetingContext({ pending: 0, total: 2, activities: 0, freeSlot: null })).toContain(
      "Todo hecho",
    );
  });
  it("día vacío", () => {
    expect(greetingContext({ pending: 0, total: 0, activities: 0, freeSlot: null })).toContain(
      "Día libre",
    );
  });
});
