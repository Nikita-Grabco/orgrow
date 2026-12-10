import {
  Bell,
  Briefcase,
  Heart,
  House,
  Lightbulb,
  ListTodo,
  User,
  type LucideIcon,
} from "lucide-react";

import type { CategoryId, NoteKind, Priority } from "@/types/planner";
import { t } from "@/lib/i18n";

/** Visual config per category. Class names are literal so Tailwind can detect them. */
export const CATEGORIES: Record<
  CategoryId,
  { label: string; icon: LucideIcon; dot: string; soft: string; ink: string; bar: string }
> = {
  trabajo: {
    get label() {
      return t("Trabajo");
    },
    icon: Briefcase,
    dot: "bg-work",
    soft: "bg-work-soft",
    ink: "text-work-ink",
    bar: "border-work",
  },
  personal: {
    get label() {
      return t("Personal");
    },
    icon: User,
    dot: "bg-personal",
    soft: "bg-personal-soft",
    ink: "text-personal-ink",
    bar: "border-personal",
  },
  salud: {
    get label() {
      return t("Salud");
    },
    icon: Heart,
    dot: "bg-health",
    soft: "bg-health-soft",
    ink: "text-health-ink",
    bar: "border-health",
  },
  hogar: {
    get label() {
      return t("Hogar");
    },
    icon: House,
    dot: "bg-home",
    soft: "bg-home-soft",
    ink: "text-home-ink",
    bar: "border-home",
  },
};

export const CATEGORY_IDS = Object.keys(CATEGORIES) as CategoryId[];

/** Longitud máxima de una categoría escrita a mano. */
export const MAX_CUSTOM_CATEGORY = 30;

/** Valida una categoría escrita a mano leída de almacenamiento o de una copia. */
export function readCustomCategory(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const clean = value.trim().slice(0, MAX_CUSTOM_CATEGORY);
  return clean || undefined;
}

/** Etiqueta a mostrar: la escrita a mano si existe; si no, la de la categoría fija. */
export function categoryLabel(item: {
  category: CategoryId;
  customCategory?: string | undefined;
}): string {
  return item.customCategory?.trim() || CATEGORIES[item.category].label;
}

export const PRIORITIES: Record<Priority, { label: string; dot: string }> = {
  alta: {
    get label() {
      return t("Alta");
    },
    dot: "bg-priority-high",
  },
  media: {
    get label() {
      return t("Media");
    },
    dot: "bg-priority-medium",
  },
  baja: {
    get label() {
      return t("Baja");
    },
    dot: "bg-priority-low",
  },
};

export const PRIORITY_IDS = Object.keys(PRIORITIES) as Priority[];

export const NOTE_KINDS: Record<
  NoteKind,
  { label: string; icon: LucideIcon; soft: string; ink: string }
> = {
  idea: {
    get label() {
      return t("Idea");
    },
    icon: Lightbulb,
    soft: "bg-home-soft",
    ink: "text-home-ink",
  },
  "por-hacer": {
    get label() {
      return t("Por hacer");
    },
    icon: ListTodo,
    soft: "bg-work-soft",
    ink: "text-work-ink",
  },
  recordatorio: {
    get label() {
      return t("Recordatorio");
    },
    icon: Bell,
    soft: "bg-personal-soft",
    ink: "text-personal-ink",
  },
};

export const NOTE_KIND_IDS = Object.keys(NOTE_KINDS) as NoteKind[];
