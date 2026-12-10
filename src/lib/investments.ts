import type { MarketPoint } from "@/lib/market";
import type { InvestmentKind } from "@/types/investments";

/** "12,5", "1.234,56", "0.045" → número > 0 con como mucho `maxDecimals` decimales; si no, `null`. */
export function parseDecimal(input: string, maxDecimals: number): number | null {
  const text = input.replace(/[\s€$]/g, "");
  if (!/^\d[\d.,]*$/.test(text)) return null;

  const lastComma = text.lastIndexOf(",");
  const lastDot = text.lastIndexOf(".");
  let normalized: string;
  if (lastComma !== -1 && lastDot !== -1) {
    // Los dos separadores: el último es el decimal y el otro agrupa miles.
    const decimalAt = Math.max(lastComma, lastDot);
    normalized = `${text.slice(0, decimalAt).replace(/[.,]/g, "")}.${text.slice(decimalAt + 1)}`;
  } else if (lastComma !== -1 || lastDot !== -1) {
    const separator = lastComma !== -1 ? "," : ".";
    const parts = text.split(separator);
    // Varios separadores iguales ("1.234.567"): son miles.
    normalized = parts.length > 2 ? parts.join("") : `${parts[0]}.${parts[1]}`;
  } else {
    normalized = text;
  }

  const decimals = normalized.split(".")[1] ?? "";
  if (decimals.length > maxDecimals) return null;
  const value = Number(normalized);
  return Number.isFinite(value) && value > 0 && value < 1e12 ? value : null;
}

/** Mayúsculas y sin espacios. En cripto, "BTC" se entiende como "BTC/USD". */
export function normalizeSymbol(input: string, kind: InvestmentKind): string {
  const symbol = input.trim().toUpperCase().replace(/\s+/g, "");
  return kind === "crypto" && symbol !== "" && !symbol.includes("/") ? `${symbol}/USD` : symbol;
}

export const SYMBOL_PATTERN = /^[A-Z0-9.\-/]{1,20}$/;

/** Lo que se enseña como nombre corto: "BTC/USD" → "BTC". */
export function tickerOf(symbol: string): string {
  return symbol.split("/")[0] ?? symbol;
}

/** Suma una compra a una posición: cantidades sumadas y precio medio ponderado. */
export function mergePosition(
  current: { quantity: number; avgCost: number },
  added: { quantity: number; avgCost: number },
): { quantity: number; avgCost: number } {
  const quantity = current.quantity + added.quantity;
  const avgCost = (current.quantity * current.avgCost + added.quantity * added.avgCost) / quantity;
  return { quantity, avgCost };
}

/**
 * Valor de la cartera por día. Cada posición cuenta desde el día de su primera compra, y la serie
 * empieza el primer día en que hay algo comprado (antes no había cartera).
 * Aproximación: usa la cantidad actual de cada posición desde esa fecha.
 */
export function portfolioSeries(
  holdings: { symbol: string; qty: number; purchasedOn: string }[],
  dates: string[],
  values: Record<string, number[]>,
): MarketPoint[] {
  const points: MarketPoint[] = [];
  dates.forEach((t, i) => {
    let v = 0;
    for (const h of holdings) {
      if (t >= h.purchasedOn) v += h.qty * (values[h.symbol]?.[i] ?? 0);
    }
    if (v > 0 || points.length > 0) points.push({ t, v });
  });
  return points;
}
