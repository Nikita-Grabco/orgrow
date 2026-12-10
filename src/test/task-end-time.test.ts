import { describe, expect, it } from "vitest";

import { applyTaskPatch } from "@/lib/planner";
import { taskFromRow, taskToInsert, taskToUpdate, type TaskRow } from "@/services/mappers";
import type { Task } from "@/types/planner";

const BASE_ROW: TaskRow = {
  id: "1",
  title: "Estudiar",
  category: "personal",
  priority: "media",
  due_date: "2026-12-01",
  due_time: "09:00:00",
  completed: false,
  completed_at: null,
  created_at: "2026-11-30T10:00:00Z",
  updated_at: "2026-11-30T10:00:00Z",
};

describe("hora de fin de las tareas", () => {
  it("lee la hora de fin recortando los segundos", () => {
    expect(taskFromRow({ ...BASE_ROW, due_end_time: "12:00:00" }).endTime).toBe("12:00");
  });

  it("distingue 'sin hora de fin' (null) de 'columna inexistente' (undefined)", () => {
    expect(taskFromRow({ ...BASE_ROW, due_end_time: null }).endTime).toBeNull();
    expect(taskFromRow(BASE_ROW).endTime).toBeUndefined();
  });

  it("no envía la columna si la tarea no trae hora de fin (servidor sin el SQL)", () => {
    const insert = taskToInsert({
      title: "x",
      category: "personal",
      priority: "media",
      dueDate: "2026-12-01",
    });
    expect("due_end_time" in insert).toBe(false);
    expect("due_end_time" in taskToUpdate({ title: "x" })).toBe(false);
  });

  it("envía la hora de fin y permite borrarla con null", () => {
    expect(taskToUpdate({ endTime: "12:00" })).toMatchObject({ due_end_time: "12:00" });
    expect(taskToUpdate({ endTime: null })).toMatchObject({ due_end_time: null });
  });

  it("applyTaskPatch conserva la hora de fin si no se toca y la cambia si se indica", () => {
    const task = { ...taskFromRow({ ...BASE_ROW, due_end_time: "12:00:00" }) } as Task;
    expect(applyTaskPatch(task, { title: "otro" }).endTime).toBe("12:00");
    expect(applyTaskPatch(task, { endTime: null }).endTime).toBeNull();
    expect(applyTaskPatch(task, { endTime: "13:30" }).endTime).toBe("13:30");
  });
});
