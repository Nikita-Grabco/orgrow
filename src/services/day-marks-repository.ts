import { MARK_COLOR_IDS } from "@/config/day-marks";
import { isValidISODate } from "@/lib/dates";
import { clampEnd } from "@/lib/day-marks";
import { createId } from "@/lib/planner";
import { loadCollection, saveCollection, STORAGE_KEYS } from "@/services/planner-storage";
import type { DayMark } from "@/types/planner";

/** Same four-method contract as the other repositories, so Supabase can replace it. */
export interface DayMarksRepository {
  list(): Promise<DayMark[]>;
  create(mark: DayMark): Promise<DayMark>;
  update(mark: DayMark): Promise<DayMark>;
  remove(id: string): Promise<void>;
}

const STORAGE_KEY = STORAGE_KEYS.dayMarks;

function normalize(value: unknown, now: number): DayMark | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;

  const title = typeof raw["title"] === "string" ? raw["title"].trim() : "";
  const color = MARK_COLOR_IDS.find((id) => id === raw["color"]);
  const startDate = raw["startDate"];
  if (!title || !color || typeof startDate !== "string" || !isValidISODate(startDate)) return null;

  return {
    id: typeof raw["id"] === "string" && raw["id"] ? raw["id"] : createId("m"),
    title,
    color,
    startDate,
    endDate: clampEnd(startDate, typeof raw["endDate"] === "string" ? raw["endDate"] : null),
    createdAt: typeof raw["createdAt"] === "number" ? raw["createdAt"] : now,
    updatedAt: typeof raw["updatedAt"] === "number" ? raw["updatedAt"] : now,
  };
}

function load(): DayMark[] {
  const stored = loadCollection<unknown>(STORAGE_KEY);
  if (!stored) return [];
  const now = Date.now();
  return stored.items
    .map((item) => normalize(item, now))
    .filter((item): item is DayMark => item !== null);
}

function persist(marks: DayMark[]): void {
  if (!saveCollection(STORAGE_KEY, marks)) {
    throw new Error("No se pudieron guardar las marcas en este navegador");
  }
}

export function createLocalDayMarksRepository(): DayMarksRepository {
  return {
    async list() {
      return load();
    },

    async create(mark) {
      persist([...load(), mark]);
      return mark;
    },

    async update(mark) {
      const marks = load();
      const index = marks.findIndex((item) => item.id === mark.id);
      if (index === -1) throw new Error(`No existe la marca "${mark.id}"`);
      const next = [...marks];
      next[index] = mark;
      persist(next);
      return mark;
    },

    async remove(id) {
      const marks = load();
      const next = marks.filter((mark) => mark.id !== id);
      if (next.length !== marks.length) persist(next);
    },
  };
}
