import { t } from "@/lib/i18n";
import { timeToMinutes } from "@/lib/time";
import type { Activity } from "@/types/planner";

const DAY_START = 8 * 60;
const DAY_END = 21 * 60;

/** Primera hora en punto libre (sin actividades) entre ahora y las 21:00, o null. */
export function nextFreeSlot(activities: Activity[], nowMinutes: number): string | null {
  const from = Math.max(DAY_START, Math.ceil(nowMinutes / 60) * 60);
  for (let start = from; start + 60 <= DAY_END; start += 60) {
    const busy = activities.some((activity) => {
      const a = timeToMinutes(activity.start);
      const b = Math.max(timeToMinutes(activity.end ?? activity.start), a + 1);
      return a < start + 60 && b > start;
    });
    if (!busy) return `${String(start / 60).padStart(2, "0")}:00`;
  }
  return null;
}

interface ContextInput {
  pending: number;
  total: number;
  activities: number;
  freeSlot: string | null;
}

/** Frase corta bajo el saludo según cómo va el día. */
export function greetingContext({ pending, total, activities, freeSlot }: ContextInput): string {
  if (total > 0 && pending === 0) return t("Todo hecho por hoy. ¡Disfruta el resto del día!");
  if (pending > 0) {
    const base =
      pending === 1
        ? t("Tienes 1 cosa pendiente")
        : t("Tienes {n} cosas pendientes", { n: pending });
    return freeSlot ? `${base} ${t("y un hueco libre a las {time}", { time: freeSlot })}` : base;
  }
  if (activities > 0) {
    return activities === 1
      ? t("Hoy tienes 1 actividad")
      : t("Hoy tienes {n} actividades", { n: activities });
  }
  return t("Hoy no tienes nada planeado. Día libre.");
}
