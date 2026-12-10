/* Datos de mercado: lógica pura (sin red) para tratar las respuestas de Twelve Data. */

export interface MarketPoint {
  /** Día, "YYYY-MM-DD". */
  t: string;
  v: number;
}

export interface MarketSeries {
  currency: string;
  points: MarketPoint[];
}

type Json = Record<string, unknown>;

function isObject(value: unknown): value is Json {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Interpreta la respuesta de `time_series` de Twelve Data. Con un solo símbolo la respuesta es el
 * objeto directamente; con varios viene un objeto por símbolo. Un error global (límite, clave
 * inválida) se aplica a todos los símbolos.
 */
export function parseTimeSeries(
  json: unknown,
  symbols: string[],
): { series: Record<string, MarketSeries>; errors: Record<string, string> } {
  const series: Record<string, MarketSeries> = {};
  const errors: Record<string, string> = {};
  if (!isObject(json)) {
    for (const s of symbols) errors[s] = "Respuesta no válida";
    return { series, errors };
  }

  const globalError =
    json["status"] === "error" && typeof json["message"] === "string" ? json["message"] : null;
  if (globalError) {
    for (const s of symbols) errors[s] = globalError;
    return { series, errors };
  }

  for (const symbol of symbols) {
    const entry = symbols.length === 1 ? json : json[symbol];
    if (!isObject(entry)) {
      errors[symbol] = "Sin datos";
      continue;
    }
    if (entry["status"] === "error") {
      errors[symbol] = typeof entry["message"] === "string" ? entry["message"] : "Error";
      continue;
    }
    const values = Array.isArray(entry["values"]) ? entry["values"] : [];
    const points: MarketPoint[] = [];
    for (const row of values) {
      if (!isObject(row)) continue;
      const t = typeof row["datetime"] === "string" ? row["datetime"].slice(0, 10) : "";
      const v = Number(row["close"]);
      if (/^\d{4}-\d{2}-\d{2}$/.test(t) && Number.isFinite(v) && v > 0) points.push({ t, v });
    }
    points.sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));
    if (points.length === 0) {
      errors[symbol] = "Sin datos";
      continue;
    }
    const meta = isObject(entry["meta"]) ? entry["meta"] : {};
    series[symbol] = {
      currency: typeof meta["currency"] === "string" ? meta["currency"] : "USD",
      points,
    };
  }
  return { series, errors };
}

/** Valor de una serie ordenada en un día: el último punto igual o anterior (o el primero). */
export function valueOn(points: MarketPoint[], day: string): number {
  let lo = 0;
  let hi = points.length - 1;
  let found = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (points[mid]!.t <= day) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return points[found]!.v;
}

/** Pasa una serie en dólares a euros con la serie EUR/USD (dólares por euro). */
export function usdToEur(points: MarketPoint[], eurUsd: MarketPoint[]): MarketPoint[] {
  return points.map((p) => ({ t: p.t, v: p.v / valueOn(eurUsd, p.t) }));
}

/** Alinea varias series en un calendario común, repitiendo el último valor conocido. */
export function alignSeries(map: Record<string, MarketPoint[]>): {
  dates: string[];
  values: Record<string, number[]>;
} {
  const all = new Set<string>();
  for (const points of Object.values(map)) for (const p of points) all.add(p.t);
  const dates = [...all].sort();
  const values: Record<string, number[]> = {};
  for (const [key, points] of Object.entries(map)) {
    let i = 0;
    let last = points[0]?.v ?? 0;
    values[key] = dates.map((d) => {
      while (i < points.length && points[i]!.t <= d) {
        last = points[i]!.v;
        i++;
      }
      return last;
    });
  }
  return { dates, values };
}
