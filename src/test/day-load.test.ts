import { describe, expect, it } from "vitest";

import { loadLevel, loadStyle } from "@/lib/day-load";

describe("day-load", () => {
  it("escala la intensidad", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 20].map(loadLevel)).toEqual([0, 1, 2, 2, 3, 3, 4, 4]);
  });
  it("un día libre no tiene estilo", () => {
    expect(loadStyle(0)).toBeUndefined();
    expect(loadStyle(3)?.backgroundColor).toContain("var(--color-primary)");
  });
});
