import { getDaysInMonth } from "date-fns";

import { categoryFor } from "@/config/money";
import { MAX_AMOUNT_CENTS } from "@/config/money";
import { parseISODate, shiftISOMonths } from "@/lib/dates";
import { getLanguage } from "@/lib/i18n";
import type { MoneyKind, MoneyTransaction } from "@/types/money";

/* -------------------------------------------------------------------------- */
/* Importes: siempre en céntimos (enteros), nunca con decimales flotantes     */
/* -------------------------------------------------------------------------- */

/** "12,5", "12.50", "1.234,56" o "1,234.56" → céntimos; `null` si no es un importe válido > 0. */
export function parseAmountToCents(input: string): number | null {
  const text = input.replace(/[\s€]/g, "");
  if (!/^\d[\d.,]*$/.test(text)) return null;

  const lastComma = text.lastIndexOf(",");
  const lastDot = text.lastIndexOf(".");
  let integer: string;
  let decimals = "";

  if (lastComma !== -1 && lastDot !== -1) {
    // Los dos separadores: el último es el decimal y el otro agrupa miles.
    const decimalAt = Math.max(lastComma, lastDot);
    integer = text.slice(0, decimalAt).replace(/[.,]/g, "");
    decimals = text.slice(decimalAt + 1);
  } else if (lastComma !== -1 || lastDot !== -1) {
    const separator = lastComma !== -1 ? "," : ".";
    const parts = text.split(separator);
    const last = parts[parts.length - 1] ?? "";
    if (parts.length > 2 || last.length === 3) {
      // Varios separadores iguales, o tres cifras detrás: son miles ("1.234", "1.234.567").
      // Una sola coma con tres cifras ("12,345") es ambigua: se rechaza en vez de adivinar.
      if (last.length !== 3 || (separator === "," && parts.length === 2)) return null;
      integer = parts.join("");
    } else {
      integer = parts[0] ?? "";
      decimals = last;
    }
  } else {
    integer = text;
  }

  if (!/^\d+$/.test(integer) || (decimals !== "" && !/^\d{1,2}$/.test(decimals))) return null;
  const cents = Number(integer) * 100 + Number(decimals.padEnd(2, "0") || "0");
  return cents > 0 && cents <= MAX_AMOUNT_CENTS ? cents : null;
}

/** 123456 → "1234,56 €" (o "€1,234.56" en inglés). */
export function formatMoney(cents: number, options: { signed?: boolean } = {}): string {
  const locale = getLanguage() === "en" ? "en-IE" : "es-ES";
  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    ...(options.signed ? { signDisplay: "exceptZero" as const } : {}),
  });
  return formatter.format(cents / 100);
}

/** Céntimos → texto editable para el campo de importe ("12,50"). */
export function centsToInput(cents: number): string {
  const text = (cents / 100).toFixed(2);
  return getLanguage() === "en" ? text : text.replace(".", ",");
}

/* -------------------------------------------------------------------------- */
/* Meses                                                                      */
/* -------------------------------------------------------------------------- */

/** "2026-11" del día o mes dado ("YYYY-MM-DD" o "YYYY-MM"). */
export function monthKeyOf(iso: string): string {
  return iso.slice(0, 7);
}

export function shiftMonthKey(key: string, months: number): string {
  return monthKeyOf(shiftISOMonths(`${key}-01`, months));
}

export function inMonth(transactions: MoneyTransaction[], key: string): MoneyTransaction[] {
  return transactions.filter((tx) => monthKeyOf(tx.date) === key);
}

/* -------------------------------------------------------------------------- */
/* Resumen                                                                    */
/* -------------------------------------------------------------------------- */

export interface CategoryTotal {
  category: string;
  cents: number;
}

export interface MonthSummary {
  income: number;
  expense: number;
  /** Ingresos menos gastos del mes. */
  balance: number;
  count: number;
  /** Gasto por categoría, de más a menos. */
  expenseByCategory: CategoryTotal[];
  incomeByCategory: CategoryTotal[];
}

function totalsByCategory(transactions: MoneyTransaction[], kind: MoneyKind): CategoryTotal[] {
  const totals = new Map<string, number>();
  for (const tx of transactions) {
    if (tx.kind !== kind) continue;
    // Un id desconocido se junta con "Otros" para no crear porciones sueltas.
    const id = categoryFor(kind, tx.category).id;
    totals.set(id, (totals.get(id) ?? 0) + tx.amountCents);
  }
  return [...totals.entries()]
    .map(([category, cents]) => ({ category, cents }))
    .sort((a, b) => b.cents - a.cents);
}

export function summarize(transactions: MoneyTransaction[], key: string): MonthSummary {
  const month = inMonth(transactions, key);
  const sum = (kind: MoneyKind) =>
    month.filter((tx) => tx.kind === kind).reduce((total, tx) => total + tx.amountCents, 0);
  const income = sum("income");
  const expense = sum("expense");
  return {
    income,
    expense,
    balance: income - expense,
    count: month.length,
    expenseByCategory: totalsByCategory(month, "expense"),
    incomeByCategory: totalsByCategory(month, "income"),
  };
}

/** Variación del gasto frente a otro mes, en %. `null` si el otro mes no tuvo gasto. */
export function expenseChangePercent(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

/* -------------------------------------------------------------------------- */
/* Previsión de fin de mes                                                    */
/* -------------------------------------------------------------------------- */

export interface Forecast {
  daysInMonth: number;
  /** Día del mes en que estamos (1-31). */
  dayOfMonth: number;
  daysRemaining: number;
  /** Gasto medio por día transcurrido. */
  dailyAverage: number;
  /** Gasto total del mes si sigues a este ritmo. */
  projectedExpense: number;
  /** Ingresos del mes menos el gasto previsto (no se supone ningún ingreso más). */
  projectedBalance: number;
  /** Cuánto puedes gastar al día hasta fin de mes sin quedarte en negativo. */
  recommendedDaily: number;
  onTrack: boolean;
}

/**
 * Solo hay previsión para el mes en curso y cuando ya hay algún gasto. Es una
 * proyección lineal del ritmo actual: sencilla y fácil de entender, no una predicción
 * de gastos que aún no han ocurrido (alquiler, recibos…).
 */
export function forecastMonth(
  summary: MonthSummary,
  key: string,
  todayISO: string | null,
): Forecast | null {
  if (!todayISO || monthKeyOf(todayISO) !== key || summary.expense <= 0) return null;

  const daysInMonth = getDaysInMonth(parseISODate(`${key}-01`));
  const dayOfMonth = Number(todayISO.slice(8, 10));
  const daysRemaining = Math.max(0, daysInMonth - dayOfMonth);
  const dailyAverage = Math.round(summary.expense / dayOfMonth);
  const projectedExpense = summary.expense + dailyAverage * daysRemaining;
  const projectedBalance = summary.income - projectedExpense;
  const recommendedDaily =
    daysRemaining > 0 ? Math.max(0, Math.floor(summary.balance / daysRemaining)) : 0;

  return {
    daysInMonth,
    dayOfMonth,
    daysRemaining,
    dailyAverage,
    projectedExpense,
    projectedBalance,
    recommendedDaily,
    onTrack: projectedBalance >= 0,
  };
}

export interface CumulativePoint {
  day: number;
  /** Gasto acumulado real hasta ese día (solo hasta hoy). */
  actual?: number;
  /** Gasto acumulado previsto (desde hoy hasta fin de mes). */
  projected?: number;
}

/** Serie del gasto acumulado día a día, con la previsión enlazada a lo real en el día de hoy. */
export function cumulativeExpenseSeries(
  transactions: MoneyTransaction[],
  key: string,
  forecast: Forecast | null,
): CumulativePoint[] {
  const daysInMonth = getDaysInMonth(parseISODate(`${key}-01`));
  const perDay = new Array<number>(daysInMonth + 1).fill(0);
  for (const tx of inMonth(transactions, key)) {
    if (tx.kind === "expense") {
      const day = Number(tx.date.slice(8, 10));
      perDay[day] = (perDay[day] ?? 0) + tx.amountCents;
    }
  }

  const lastActualDay = forecast ? forecast.dayOfMonth : daysInMonth;
  const points: CumulativePoint[] = [];
  let running = 0;
  for (let day = 1; day <= daysInMonth; day += 1) {
    running += perDay[day] ?? 0;
    const point: CumulativePoint = { day };
    if (day <= lastActualDay) point.actual = running;
    if (forecast && day >= forecast.dayOfMonth) {
      point.projected = running + forecast.dailyAverage * (day - forecast.dayOfMonth);
    }
    points.push(point);
  }
  return points;
}

/* -------------------------------------------------------------------------- */
/* Lista                                                                      */
/* -------------------------------------------------------------------------- */

export interface DayGroup {
  date: string;
  transactions: MoneyTransaction[];
  /** Ingresos menos gastos de ese día. */
  net: number;
}

/** Movimientos agrupados por día, el más reciente primero. */
export function groupByDay(transactions: MoneyTransaction[]): DayGroup[] {
  const groups = new Map<string, MoneyTransaction[]>();
  for (const tx of [...transactions].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt,
  )) {
    const list = groups.get(tx.date);
    if (list) list.push(tx);
    else groups.set(tx.date, [tx]);
  }
  return [...groups.entries()].map(([date, list]) => ({
    date,
    transactions: list,
    net: list.reduce((n, tx) => n + (tx.kind === "income" ? tx.amountCents : -tx.amountCents), 0),
  }));
}
