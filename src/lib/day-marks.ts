import type { CSSProperties } from "react";

import { MARK_COLORS } from "@/config/day-marks";
import { isValidISODate } from "@/lib/dates";
import type { DayMark, DayMarkPatch } from "@/types/planner";

/** Marcas que cubren un día (inicio y fin incluidos), las más antiguas primero. */
export function marksOn(marks: DayMark[], dateISO: string | null): DayMark[] {
  if (!dateISO) return [];
  return marks
    .filter((mark) => mark.startDate <= dateISO && dateISO <= mark.endDate)
    .sort((a, b) => a.createdAt - b.createdAt);
}

/** Fin válido: nunca antes del inicio. */
export function clampEnd(startDate: string, endDate: string | null | undefined): string {
  return endDate && isValidISODate(endDate) && endDate >= startDate ? endDate : startDate;
}

/** Cuántos días abarca (1 si es un solo día). */
export function markLength(mark: Pick<DayMark, "startDate" | "endDate">): number {
  const ms = Date.parse(`${mark.endDate}T00:00:00Z`) - Date.parse(`${mark.startDate}T00:00:00Z`);
  return Math.round(ms / 86_400_000) + 1;
}

export function applyDayMarkPatch(mark: DayMark, patch: DayMarkPatch): DayMark {
  const next: DayMark = {
    ...mark,
    ...Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined)),
    updatedAt: Date.now(),
  };
  return { ...next, endDate: clampEnd(next.startDate, next.endDate) };
}

/** Fondo y borde de la casilla de un día con marca (si hay varias, manda la más reciente). */
export function markCellStyle(marks: DayMark[]): CSSProperties | undefined {
  const mark = marks[marks.length - 1];
  if (!mark) return undefined;
  const color = MARK_COLORS[mark.color].cssVar;
  return {
    backgroundColor: `color-mix(in oklab, ${color} 26%, transparent)`,
    borderColor: `color-mix(in oklab, ${color} 70%, transparent)`,
  };
}
