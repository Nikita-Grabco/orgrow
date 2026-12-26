import { Clapperboard, ListChecks, ListTodo, ShoppingCart, type LucideIcon } from "lucide-react";

import { t } from "@/lib/i18n";
import type { CategoryId, ListKind } from "@/types/planner";

interface ListKindConfig {
  /** Va delante del título en el texto guardado: así se reconoce el tipo. No cambiarlos. */
  emoji: string;
  icon: LucideIcon;
  /** Fondo de la tarjeta, y el mismo color como texto (sobre botones oscuros). */
  block: string;
  ink: string;
  /** Categoría de la tarea al pulsar "Añadir a tareas". */
  category: CategoryId;
  /** Con comas se añaden varios a la vez; no en títulos de películas ni en frases. */
  splitCommas: boolean;
  label: string;
  title: string;
  placeholder: string;
  allDone: string;
  clear: string;
  progress: (done: number, total: number) => string;
}

export const LIST_KINDS: Record<ListKind, ListKindConfig> = {
  compra: {
    emoji: "🛒",
    icon: ShoppingCart,
    block: "bg-health",
    ink: "text-health",
    category: "hogar",
    splitCommas: true,
    get label() {
      return t("Compra");
    },
    get title() {
      return t("Lista de la compra");
    },
    get placeholder() {
      return t("Añade productos: leche, pan…");
    },
    get allDone() {
      return t("¡Todo comprado!");
    },
    get clear() {
      return t("Quitar comprados");
    },
    progress: (done, total) => t("{done} de {total} comprados", { done, total }),
  },
  hacer: {
    emoji: "✅",
    icon: ListTodo,
    block: "bg-personal",
    ink: "text-personal",
    category: "personal",
    splitCommas: false,
    get label() {
      return t("Cosas que hacer");
    },
    get title() {
      return t("Cosas que quiero hacer");
    },
    get placeholder() {
      return t("Añade algo que quieras hacer…");
    },
    get allDone() {
      return t("¡Todo hecho!");
    },
    get clear() {
      return t("Quitar hechas");
    },
    progress: (done, total) => t("{done} de {total} hechas", { done, total }),
  },
  ver: {
    emoji: "🎬",
    icon: Clapperboard,
    block: "bg-home",
    ink: "text-home",
    category: "personal",
    splitCommas: false,
    get label() {
      return t("Películas y series");
    },
    get title() {
      return t("Películas y series por ver");
    },
    get placeholder() {
      return t("Añade una película o serie…");
    },
    get allDone() {
      return t("¡Todo visto!");
    },
    get clear() {
      return t("Quitar vistas");
    },
    progress: (done, total) => t("{done} de {total} vistas", { done, total }),
  },
  otra: {
    emoji: "📋",
    icon: ListChecks,
    block: "bg-work",
    ink: "text-work",
    category: "personal",
    splitCommas: false,
    get label() {
      return t("Otra cosa");
    },
    get title() {
      return t("Mi lista");
    },
    get placeholder() {
      return t("Añade un elemento…");
    },
    get allDone() {
      return t("¡Lista completada!");
    },
    get clear() {
      return t("Quitar marcados");
    },
    progress: (done, total) => t("{done} de {total} marcados", { done, total }),
  },
};

export const LIST_KIND_IDS = Object.keys(LIST_KINDS) as ListKind[];
