import { describe, expect, it } from "vitest";

import {
  mergePosition,
  normalizeSymbol,
  parseDecimal,
  portfolioSeries,
  tickerOf,
} from "@/lib/investments";

describe("parseDecimal", () => {
  it("acepta coma, punto y miles", () => {
    expect(parseDecimal("12,5", 8)).toBe(12.5);
    expect(parseDecimal("0.045", 8)).toBe(0.045);
    expect(parseDecimal("1.234,56", 6)).toBe(1234.56);
    expect(parseDecimal("1,234.56", 6)).toBe(1234.56);
    expect(parseDecimal("1.234.567", 2)).toBe(1234567);
  });
  it("rechaza vacío, cero, negativos, letras y demasiados decimales", () => {
    for (const bad of ["", "0", "-3", "abc", "1,2,3x", "0,123456789"]) {
      expect(parseDecimal(bad, 8)).toBeNull();
    }
  });
});

describe("símbolos", () => {
  it("normaliza y completa la cripto", () => {
    expect(normalizeSymbol(" aapl ", "stock")).toBe("AAPL");
    expect(normalizeSymbol("btc", "crypto")).toBe("BTC/USD");
    expect(normalizeSymbol("eth/eur", "crypto")).toBe("ETH/EUR");
    expect(tickerOf("BTC/USD")).toBe("BTC");
  });
});

describe("mergePosition", () => {
  it("suma cantidad y pondera el precio medio", () => {
    const merged = mergePosition({ quantity: 10, avgCost: 100 }, { quantity: 10, avgCost: 200 });
    expect(merged.quantity).toBe(20);
    expect(merged.avgCost).toBe(150);
  });
});

describe("portfolioSeries", () => {
  const dates = ["2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04"];
  const values = { A: [10, 11, 12, 13], B: [100, 100, 110, 120] };

  it("empieza el primer día con algo comprado y suma cada posición desde su fecha", () => {
    const result = portfolioSeries(
      [
        { symbol: "A", qty: 2, purchasedOn: "2026-01-02" },
        { symbol: "B", qty: 1, purchasedOn: "2026-01-03" },
      ],
      dates,
      values,
    );
    expect(result.map((p) => p.t)).toEqual(["2026-01-02", "2026-01-03", "2026-01-04"]);
    expect(result.map((p) => p.v)).toEqual([22, 24 + 110, 26 + 120]);
  });

  it("sin posiciones devuelve una serie vacía", () => {
    expect(portfolioSeries([], dates, values)).toEqual([]);
  });
});
