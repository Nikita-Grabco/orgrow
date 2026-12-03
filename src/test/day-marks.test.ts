import { beforeEach, describe, expect, it } from "vitest";

import { applyDayMarkPatch, clampEnd, markCellStyle, marksOn, markLength } from "@/lib/day-marks";
import { assignBackupIds, createBackup, parseBackup } from "@/lib/backup";
import { createLocalDayMarksRepository } from "@/services/day-marks-repository";
import { STORAGE_KEYS } from "@/services/planner-storage";
import type { DayMark } from "@/types/planner";

function make(overrides: Partial<DayMark> = {}): DayMark {
  return {
    id: "m1",
    title: "Semana de exámenes",
    color: "rojo",
    startDate: "2026-12-07",
    endDate: "2026-12-11",
    createdAt: 1,
    updatedAt: 1,
    ...overrides,
  };
}

describe("day marks", () => {
  it("encuentra las marcas que cubren un día, extremos incluidos", () => {
    const marks = [
      make(),
      make({ id: "m2", startDate: "2026-12-10", endDate: "2026-12-10", createdAt: 2 }),
    ];
    expect(marksOn(marks, "2026-12-06")).toEqual([]);
    expect(marksOn(marks, "2026-12-07").map((m) => m.id)).toEqual(["m1"]);
    expect(marksOn(marks, "2026-12-10").map((m) => m.id)).toEqual(["m1", "m2"]);
    expect(marksOn(marks, "2026-12-11").map((m) => m.id)).toEqual(["m1"]);
    expect(marksOn(marks, "2026-12-12")).toEqual([]);
    expect(marksOn(marks, null)).toEqual([]);
  });

  it("cuenta los días y no deja el fin antes del inicio", () => {
    expect(markLength(make())).toBe(5);
    expect(markLength(make({ endDate: "2026-12-07" }))).toBe(1);
    expect(clampEnd("2026-12-07", "2026-12-01")).toBe("2026-12-07");
    expect(clampEnd("2026-12-07", null)).toBe("2026-12-07");
    expect(clampEnd("2026-12-07", "2026-12-20")).toBe("2026-12-20");
  });

  it("al editar corrige el fin si queda antes del inicio", () => {
    const edited = applyDayMarkPatch(make(), { startDate: "2026-12-15" });
    expect(edited.endDate).toBe("2026-12-15");
    expect(applyDayMarkPatch(make(), { title: "Otro" }).title).toBe("Otro");
  });

  it("usa la marca más reciente para el estilo de la casilla", () => {
    expect(markCellStyle([])).toBeUndefined();
    const style = markCellStyle([make(), make({ id: "m2", color: "azul" })]);
    expect(String(style?.backgroundColor)).toContain("--color-personal");
  });
});

describe("day marks: almacenamiento y copia", () => {
  beforeEach(() => localStorage.clear());

  it("guarda, edita y borra en local", async () => {
    const repo = createLocalDayMarksRepository();
    await repo.create(make());
    await repo.update(make({ title: "Exámenes finales" }));
    expect((await repo.list())[0]?.title).toBe("Exámenes finales");
    await repo.remove("m1");
    expect(await repo.list()).toEqual([]);
  });

  it("descarta marcas con color o fecha inválidos al leer", async () => {
    localStorage.setItem(
      STORAGE_KEYS.dayMarks,
      JSON.stringify({
        schemaVersion: 1,
        seeded: true,
        items: [
          make(),
          { ...make({ id: "x" }), color: "fucsia" },
          { ...make({ id: "y" }), startDate: "mañana" },
        ],
      }),
    );
    const list = await createLocalDayMarksRepository().list();
    expect(list.map((m) => m.id)).toEqual(["m1"]);
  });

  it("va y vuelve en la copia de seguridad, dejando fuera lo inválido", () => {
    const file = createBackup(
      { tasks: [], notes: [], activities: [], habits: [], habitLogs: [], dayMarks: [make()] },
      null,
      new Date("2026-12-01T00:00:00Z"),
    );
    const broken = JSON.parse(JSON.stringify(file)) as typeof file;
    broken.data.dayMarks = [
      ...(broken.data.dayMarks ?? []),
      { ...make({ id: "z" }), color: "fucsia" as never },
    ];
    const result = parseBackup(JSON.stringify(broken));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.backup.payload.dayMarks?.map((m) => m.id)).toEqual(["m1"]);
    expect(result.backup.skipped).toBe(1);
    const assigned = assignBackupIds(result.backup, "11111111-1111-4111-8111-111111111111");
    expect(assigned.dayMarks).toHaveLength(1);
    expect(assigned.dayMarks?.[0]?.id).not.toBe("m1");
  });
});
