import { describe, expect, it } from "vitest";

import { alignSeries, parseTimeSeries, usdToEur, valueOn } from "@/lib/market";

describe("parseTimeSeries", () => {
  it("lee varios símbolos y ordena de más antiguo a más nuevo", () => {
    const json = {
      AAPL: {
        meta: { currency: "USD" },
        status: "ok",
        values: [
          { datetime: "2026-01-03", close: "12.5" },
          { datetime: "2026-01-02", close: "10" },
        ],
      },
      "BTC/USD": { status: "error", message: "No disponible" },
    };
    const { series, errors } = parseTimeSeries(json, ["AAPL", "BTC/USD"]);
    expect(series["AAPL"]?.points.map((p) => p.t)).toEqual(["2026-01-02", "2026-01-03"]);
    expect(series["AAPL"]?.currency).toBe("USD");
    expect(errors["BTC/USD"]).toBe("No disponible");
  });

  it("con un solo símbolo la respuesta es el objeto directo", () => {
    const json = {
      meta: { currency: "EUR" },
      status: "ok",
      values: [{ datetime: "2026-01-02 00:00:00", close: "5" }],
    };
    expect(parseTimeSeries(json, ["X"]).series["X"]?.points).toEqual([{ t: "2026-01-02", v: 5 }]);
  });

  it("un error global (límite de uso) se aplica a todos", () => {
    const { series, errors } = parseTimeSeries({ status: "error", code: 429, message: "Límite" }, [
      "A",
      "B",
    ]);
    expect(Object.keys(series)).toHaveLength(0);
    expect(errors).toEqual({ A: "Límite", B: "Límite" });
  });

  it("descarta filas inválidas", () => {
    const json = {
      meta: {},
      status: "ok",
      values: [
        { datetime: "x", close: "1" },
        { datetime: "2026-01-02", close: "abc" },
      ],
    };
    expect(parseTimeSeries(json, ["A"]).errors["A"]).toBe("Sin datos");
  });
});

describe("conversión y alineado", () => {
  it("valueOn usa el último punto igual o anterior", () => {
    const pts = [
      { t: "2026-01-02", v: 1 },
      { t: "2026-01-05", v: 2 },
    ];
    expect(valueOn(pts, "2026-01-04")).toBe(1);
    expect(valueOn(pts, "2026-01-05")).toBe(2);
    expect(valueOn(pts, "2025-12-01")).toBe(1);
  });

  it("usdToEur divide por dólares por euro", () => {
    const [point] = usdToEur([{ t: "2026-01-02", v: 110 }], [{ t: "2026-01-02", v: 1.1 }]);
    expect(point?.v).toBeCloseTo(100, 6);
  });

  it("alignSeries repite el último valor en días sin dato", () => {
    const { dates, values } = alignSeries({
      a: [
        { t: "2026-01-02", v: 1 },
        { t: "2026-01-04", v: 3 },
      ],
      b: [{ t: "2026-01-03", v: 10 }],
    });
    expect(dates).toEqual(["2026-01-02", "2026-01-03", "2026-01-04"]);
    expect(values["a"]).toEqual([1, 1, 3]);
    expect(values["b"]).toEqual([10, 10, 10]);
  });
});
