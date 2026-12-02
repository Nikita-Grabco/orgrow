import { Cake, Heart, Star, type LucideIcon } from "lucide-react";

import type { SpecialDateKind } from "@/types/planner";
import { t } from "@/lib/i18n";

export const SPECIAL_DATE_KINDS: Record<
  SpecialDateKind,
  { label: string; icon: LucideIcon; yearLabel: string }
> = {
  cumpleanos: {
    get label() {
      return t("Cumpleaños");
    },
    icon: Cake,
    get yearLabel() {
      return t("Año de nacimiento (opcional)");
    },
  },
  aniversario: {
    get label() {
      return t("Aniversario");
    },
    icon: Heart,
    get yearLabel() {
      return t("Año en que empezó (opcional)");
    },
  },
  otra: {
    get label() {
      return t("Otra fecha");
    },
    icon: Star,
    get yearLabel() {
      return t("Año (opcional)");
    },
  },
};

export const SPECIAL_DATE_KIND_IDS = Object.keys(SPECIAL_DATE_KINDS) as SpecialDateKind[];

/** Opciones de aviso, en días antes. */
export const SPECIAL_DATE_REMINDERS: { value: number | null; label: string }[] = [
  {
    value: null,
    get label() {
      return t("Sin aviso");
    },
  },
  {
    value: 0,
    get label() {
      return t("El mismo día");
    },
  },
  {
    value: 1,
    get label() {
      return t("1 día antes");
    },
  },
  {
    value: 7,
    get label() {
      return t("1 semana antes");
    },
  },
];
