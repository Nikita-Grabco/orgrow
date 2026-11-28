import { describe, expect, it } from "vitest";

import { categoryLabel, readCustomCategory } from "@/config/categories";
import { applyGoalPatch } from "@/lib/goals";
import { goalFromRow, goalToInsert, goalToUpdate, habitToInsert } from "@/services/mappers";
import type { Goal } from "@/types/planner";

const goal: Goal = {
  id: "g1",
  title: "Correr",
  category: "personal",
  dueDate: null,
  startDate: "2026-01-01",
  achievedAt: null,
  milestones: [],
  createdAt: 1,
  updatedAt: 1,
};

describe("categoría personalizada", () => {
  it("la etiqueta escrita a mano sustituye a la fija", () => {
    expect(categoryLabel({ category: "salud" })).toBe("Salud");
    expect(categoryLabel({ category: "personal", customCategory: " Deporte " })).toBe("Deporte");
  });

  it("readCustomCategory limpia, recorta y descarta vacíos", () => {
    expect(readCustomCategory("  Estudios ")).toBe("Estudios");
    expect(readCustomCategory("   ")).toBeUndefined();
    expect(readCustomCategory(5)).toBeUndefined();
    expect(readCustomCategory("x".repeat(80))).toHaveLength(30);
  });

  it("applyGoalPatch fija y limpia la categoría (null la quita)", () => {
    const withCustom = applyGoalPatch(goal, { customCategory: "Deporte" });
    expect(withCustom.customCategory).toBe("Deporte");
    expect(applyGoalPatch(withCustom, { title: "Otro" }).customCategory).toBe("Deporte");
    expect(applyGoalPatch(withCustom, { customCategory: null }).customCategory).toBeUndefined();
  });

  it("los mappers no envían la columna si no hay categoría (sigue funcionando sin el SQL)", () => {
    const base = { title: "x", category: "personal" as const, dueDate: null, milestones: [] };
    expect("custom_category" in goalToInsert(base)).toBe(false);
    expect(goalToInsert({ ...base, customCategory: "Deporte" }).custom_category).toBe("Deporte");
    expect(goalToUpdate({ customCategory: null }).custom_category).toBeNull();
    expect(goalToUpdate({ title: "x" })).not.toHaveProperty("custom_category");
    expect(
      habitToInsert({
        name: "h",
        kind: "check",
        target: 1,
        step: 1,
        unit: undefined,
        frequency: { type: "daily" },
        category: "salud",
        customCategory: "Deporte",
      }).custom_category,
    ).toBe("Deporte");
  });

  it("goalFromRow lee la columna y trata null/ausente como sin categoría", () => {
    const row = {
      id: "g",
      title: "t",
      category: "personal" as const,
      due_date: null,
      start_date: "2026-01-01",
      achieved_at: null,
      milestones: [],
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    };
    expect(goalFromRow({ ...row, custom_category: "Deporte" }).customCategory).toBe("Deporte");
    expect(goalFromRow({ ...row, custom_category: null }).customCategory).toBeUndefined();
    expect(goalFromRow(row).customCategory).toBeUndefined();
  });
});
