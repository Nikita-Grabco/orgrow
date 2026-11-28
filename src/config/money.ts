import type { MoneyKind } from "@/types/money";

/**
 * Categorías de dinero. `color` usa tokens de `src/styles.css` (nada de colores en crudo);
 * se pasa como `var(--…)` a las gráficas y como `dot` a los puntos de la lista. Se reutilizan los
 * tokens existentes (los más distintos entre sí) para no tocar `styles.css`.
 */
export interface MoneyCategory {
  id: string;
  kind: MoneyKind;
  label: string;
  /** Variable CSS del color, para SVG (gráficas). */
  color: string;
  /** Clase de Tailwind equivalente, para puntos y chips. */
  dot: string;
}

export const MONEY_CATEGORIES: readonly MoneyCategory[] = [
  {
    id: "comida",
    kind: "expense",
    label: "Comida",
    color: "var(--priority-medium)",
    dot: "bg-priority-medium",
  },
  {
    id: "transporte",
    kind: "expense",
    label: "Transporte",
    color: "var(--personal)",
    dot: "bg-personal",
  },
  {
    id: "vivienda",
    kind: "expense",
    label: "Vivienda",
    color: "var(--priority-low)",
    dot: "bg-priority-low",
  },
  { id: "ocio", kind: "expense", label: "Ocio", color: "var(--work)", dot: "bg-work" },
  { id: "salud", kind: "expense", label: "Salud", color: "var(--health)", dot: "bg-health" },
  {
    id: "compras",
    kind: "expense",
    label: "Compras",
    color: "var(--priority-high)",
    dot: "bg-priority-high",
  },
  {
    id: "suscripciones",
    kind: "expense",
    label: "Suscripciones",
    color: "var(--primary)",
    dot: "bg-primary",
  },
  {
    id: "otros",
    kind: "expense",
    label: "Otros",
    color: "var(--muted-foreground)",
    dot: "bg-muted-foreground",
  },
  { id: "nomina", kind: "income", label: "Nómina", color: "var(--health)", dot: "bg-health" },
  {
    id: "extra",
    kind: "income",
    label: "Ingreso extra",
    color: "var(--primary)",
    dot: "bg-primary",
  },
  { id: "otros-ingreso", kind: "income", label: "Otros", color: "var(--home)", dot: "bg-home" },
];

export const EXPENSE_CATEGORIES = MONEY_CATEGORIES.filter((c) => c.kind === "expense");
export const INCOME_CATEGORIES = MONEY_CATEGORIES.filter((c) => c.kind === "income");

export function categoriesFor(kind: MoneyKind): readonly MoneyCategory[] {
  return kind === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

/** La categoría, o "Otros" del mismo tipo si el id no existe (por ejemplo, una antigua). */
export function categoryFor(kind: MoneyKind, id: string): MoneyCategory {
  const all = categoriesFor(kind);
  return all.find((c) => c.id === id) ?? all[all.length - 1]!;
}

/** Longitud máxima de una nota y tope razonable de importe (999.999.999,99 €). */
export const MAX_NOTE_LENGTH = 120;
export const MAX_AMOUNT_CENTS = 99_999_999_999;
