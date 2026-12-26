import type { MarkColorId } from "@/types/planner";
import { t } from "@/lib/i18n";

/** Colores de las marcas de día. Solo tokens del tema; clases literales para Tailwind. */
export const MARK_COLOR_IDS: readonly MarkColorId[] = [
  "violeta",
  "azul",
  "turquesa",
  "rojo",
  "ambar",
  "gris",
];

export const MARK_COLORS: Record<
  MarkColorId,
  { label: string; dot: string; soft: string; ink: string; bar: string; cssVar: string }
> = {
  violeta: {
    get label() {
      return t("Violeta");
    },
    dot: "bg-work",
    soft: "bg-work/20",
    ink: "text-work-ink",
    bar: "bg-work",
    cssVar: "var(--color-work)",
  },
  azul: {
    get label() {
      return t("Azul");
    },
    dot: "bg-personal",
    soft: "bg-personal/20",
    ink: "text-personal-ink",
    bar: "bg-personal",
    cssVar: "var(--color-personal)",
  },
  turquesa: {
    get label() {
      return t("Turquesa");
    },
    dot: "bg-health",
    soft: "bg-health/20",
    ink: "text-health-ink",
    bar: "bg-health",
    cssVar: "var(--color-health)",
  },
  rojo: {
    get label() {
      return t("Rojo");
    },
    dot: "bg-priority-high",
    soft: "bg-priority-high/20",
    ink: "text-priority-high",
    bar: "bg-priority-high",
    cssVar: "var(--color-priority-high)",
  },
  ambar: {
    get label() {
      return t("Ámbar");
    },
    dot: "bg-priority-medium",
    soft: "bg-priority-medium/20",
    ink: "text-priority-medium",
    bar: "bg-priority-medium",
    cssVar: "var(--color-priority-medium)",
  },
  gris: {
    get label() {
      return t("Gris");
    },
    dot: "bg-priority-low",
    soft: "bg-priority-low/20",
    ink: "text-muted-foreground",
    bar: "bg-priority-low",
    cssVar: "var(--color-priority-low)",
  },
};
