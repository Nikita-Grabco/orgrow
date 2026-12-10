import { createServerFn } from "@tanstack/react-start";

import { parseTimeSeries, type MarketSeries } from "@/lib/market";

/**
 * Cotizaciones desde Twelve Data. Se llama SOLO desde el servidor: la clave (variable de entorno
 * `TWELVE_DATA_API_KEY`, sin prefijo VITE_) nunca llega al navegador ni al repositorio.
 *
 * Acceso: solo responde a usuarios con sesión y con `investments = true` en `feature_access`
 * (ver `docs/supabase-investments-access.sql`). Se comprueba aquí, en el servidor, con el token
 * del propio usuario: Supabase aplica RLS y solo devuelve su fila, así que no hace falta ninguna
 * clave de administrador.
 */

export interface MarketResult {
  /** `false` si el usuario no tiene permiso para las inversiones. */
  allowed: boolean;
  /** `false` si el servidor no tiene clave de Twelve Data configurada. */
  configured: boolean;
  series: Record<string, MarketSeries>;
  errors: Record<string, string>;
  /** `true` si algún símbolo no se pudo actualizar y se devuelve el último dato guardado. */
  stale?: boolean;
}

const SYMBOL = /^[A-Za-z0-9.\-/]{1,20}$/;
const MAX_SYMBOLS = 12;
/** Créditos por minuto del plan gratuito (1 crédito = 1 símbolo pedido). */
const MAX_PER_REQUEST = 8;
const TTL_MS = 30 * 60 * 1000;
/** Histórico diario: ~5 años. */
const OUTPUT_SIZE = 1300;

/** Caché por símbolo: si dos usuarios comparten un símbolo, se gasta un solo crédito. */
const cache = new Map<string, { at: number; series: MarketSeries }>();

function readEnv(name: string): string {
  const fromVite = (import.meta.env as Record<string, unknown>)[name];
  const value = typeof fromVite === "string" ? fromVite : process.env[name];
  return (value ?? "").trim();
}

/** Pregunta a Supabase, con el token del usuario, si tiene el permiso de inversiones. */
async function hasInvestmentsAccess(accessToken: string): Promise<boolean> {
  const url = readEnv("VITE_SUPABASE_URL").replace(/\/+$/, "");
  const apikey = readEnv("VITE_SUPABASE_PUBLISHABLE_KEY");
  if (!url || !apikey) return false;
  try {
    const response = await fetch(`${url}/rest/v1/feature_access?select=investments&limit=1`, {
      headers: { apikey, Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return false;
    const rows: unknown = await response.json();
    return (
      Array.isArray(rows) &&
      (rows[0] as { investments?: unknown } | undefined)?.investments === true
    );
  } catch {
    return false;
  }
}

export const getMarketSeries = createServerFn({ method: "POST" })
  .validator((input: { symbols: string[]; accessToken: string }) => {
    const symbols = Array.isArray(input?.symbols) ? input.symbols : [];
    if (
      symbols.length === 0 ||
      symbols.length > MAX_SYMBOLS ||
      !symbols.every((s) => typeof s === "string" && SYMBOL.test(s))
    ) {
      throw new Error("Símbolos no válidos");
    }
    const token = typeof input?.accessToken === "string" ? input.accessToken : "";
    if (token.length < 20 || token.length > 4000) throw new Error("Sesión no válida");
    return { symbols: [...new Set(symbols)].sort(), accessToken: token };
  })
  .handler(async ({ data }): Promise<MarketResult> => {
    // 1. Permiso: antes de tocar la clave o la caché.
    if (!(await hasInvestmentsAccess(data.accessToken))) {
      return { allowed: false, configured: true, series: {}, errors: {} };
    }

    const key = readEnv("TWELVE_DATA_API_KEY");
    if (!key) return { allowed: true, configured: false, series: {}, errors: {} };

    // 2. Qué hay que pedir: solo lo que falta o caducó (y hasta el tope por minuto).
    const now = Date.now();
    const expired = data.symbols.filter((s) => {
      const hit = cache.get(s);
      return !hit || now - hit.at >= TTL_MS;
    });
    const toFetch = expired.slice(0, MAX_PER_REQUEST);
    const deferred = expired.slice(MAX_PER_REQUEST);

    const errors: Record<string, string> = {};
    if (toFetch.length > 0) {
      const url =
        "https://api.twelvedata.com/time_series" +
        `?symbol=${encodeURIComponent(toFetch.join(","))}&interval=1day&outputsize=${OUTPUT_SIZE}&order=ASC&apikey=${encodeURIComponent(key)}`;
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
        const json: unknown = await response.json();
        const parsed = parseTimeSeries(json, toFetch);
        for (const [symbol, series] of Object.entries(parsed.series)) {
          cache.set(symbol, { at: now, series });
        }
        Object.assign(errors, parsed.errors);
      } catch {
        // No se devuelve el detalle del error: la URL lleva la clave.
        for (const s of toFetch) errors[s] = "No se pudo contactar con el servicio de cotizaciones";
      }
    }
    for (const s of deferred) errors[s] = "Pendiente: se cargará en la próxima visita";

    // 3. Respuesta: lo fresco, y si algo no se pudo actualizar, el último dato guardado.
    const series: Record<string, MarketSeries> = {};
    let stale = false;
    for (const symbol of data.symbols) {
      const hit = cache.get(symbol);
      if (!hit) continue;
      series[symbol] = hit.series;
      if (errors[symbol]) {
        stale = true;
        delete errors[symbol];
      }
    }
    return { allowed: true, configured: true, series, errors, ...(stale ? { stale } : {}) };
  });
