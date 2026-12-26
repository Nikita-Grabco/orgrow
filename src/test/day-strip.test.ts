import { describe, expect, it } from "vitest";

import { layoutDayStrip } from "@/lib/day-strip";
import type { Activity } from "@/types/planner";

const activity = (id: string, start: string, end?: string): Activity => ({
  id,
  title: id,
  category: "trabajo",
  date: "2026-12-26",
  start,
  end,
  createdAt: 0,
  updatedAt: 0,
});

describe("layoutDayStrip", () => {
  it("un día vacío tiene una fila y va de 8 a 22", () => {
    const strip = layoutDayStrip([]);
    expect(strip.lanes).toBe(1);
    expect(strip.hours).toEqual([8, 10, 12, 14, 16, 18, 20, 22]);
    expect(strip.position(15 * 60)).toBe(50);
  });

  it("las que se solapan van en filas distintas y la fila se reutiliza", () => {
    const { blocks, lanes } = layoutDayStrip([
      activity("a", "10:00", "12:00"),
      activity("b", "11:00", "13:00"),
      activity("c", "12:00", "14:00"),
    ]);
    expect(lanes).toBe(2);
    expect(blocks.map((b) => b.lane)).toEqual([0, 1, 0]);
  });

  it("se estira si hace falta y nada se sale por la derecha", () => {
    const { blocks, hours } = layoutDayStrip([activity("a", "04:30"), activity("b", "23:50")]);
    expect(hours[0]).toBe(4);
    expect(hours.at(-1)).toBe(24);
    for (const block of blocks) {
      expect(block.left).toBeGreaterThanOrEqual(0);
      expect(block.left + block.width).toBeLessThanOrEqual(100.0001);
    }
  });
});
