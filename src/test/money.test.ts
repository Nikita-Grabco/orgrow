import { afterEach, describe, expect, it } from "vitest";

import { categoryFor } from "@/config/money";
import { setLanguage } from "@/lib/i18n";
import {
  centsToInput,
  cumulativeExpenseSeries,
  expenseChangePercent,
  forecastMonth,
  formatMoney,
  groupByDay,
  monthKeyOf,
  parseAmountToCents,
  shiftMonthKey,
  summarize,
} from "@/lib/money";
import type { MoneyKind, MoneyTransaction } from "@/types/money";

let counter = 0;
function tx(
  kind: MoneyKind,
  amountCents: number,
  date: string,
  category = "otros",
): MoneyTransaction {
  counter += 1;
  return {
    id: `t${counter}`,
    kind,
    amountCents,
    category,
    date,
    note: "",
    createdAt: counter,
    updatedAt: counter,
  };
}

afterEach(() => setLanguage("es"));

describe("importes", () => {
  it("interpreta formatos habituales en céntimos", () => {
    expect(parseAmountToCents("12")).toBe(1200);
    expect(parseAmountToCents("12,5")).toBe(1250);
    expect(parseAmountToCents("12.50")).toBe(1250);
    expect(parseAmountToCents("0,05")).toBe(5);
    expect(parseAmountToCents("1.234,56")).toBe(123456);
    expect(parseAmountToCents("1,234.56")).toBe(123456);
    expect(parseAmountToCents("1.234")).toBe(123400);
    expect(parseAmountToCents("1.234.567")).toBe(123456700);
    expect(parseAmountToCents(" 7 € ")).toBe(700);
  });

  it("rechaza lo que no es un importe válido", () => {
    for (const bad of [
      "",
      "abc",
      "-5",
      "0",
      "0,00",
      "12,345",
      "1,2,3",
      "12.5.5",
      "1e3",
      "999999999999",
    ]) {
      expect(parseAmountToCents(bad), bad).toBeNull();
    }
  });

  it("no pierde céntimos por decimales flotantes", () => {
    expect(parseAmountToCents("19,99")).toBe(1999);
    expect(parseAmountToCents("0,29")).toBe(29);
    expect(parseAmountToCents("1.005,10")).toBe(100510);
  });

  it("formatea en euros según el idioma", () => {
    expect(formatMoney(123456).replace(/\s/g, " ")).toBe("1234,56 €");
    expect(formatMoney(-500, { signed: true })).toContain("5,00");
    setLanguage("en");
    expect(formatMoney(123456)).toBe("€1,234.56");
  });

  it("centsToInput deja el importe editable", () => {
    expect(centsToInput(1250)).toBe("12,50");
    setLanguage("en");
    expect(centsToInput(1250)).toBe("12.50");
  });
});

describe("meses y resumen", () => {
  it("claves de mes", () => {
    expect(monthKeyOf("2026-11-29")).toBe("2026-11");
    expect(shiftMonthKey("2026-11", 1)).toBe("2026-12");
    expect(shiftMonthKey("2026-01", -1)).toBe("2025-12");
  });

  const data = [
    tx("income", 200000, "2026-11-01", "nomina"),
    tx("expense", 50000, "2026-11-02", "vivienda"),
    tx("expense", 3000, "2026-11-03", "comida"),
    tx("expense", 2000, "2026-11-03", "comida"),
    tx("expense", 1500, "2026-11-10", "categoria-vieja"),
    tx("expense", 9999, "2026-10-30", "comida"),
  ];

  it("suma ingresos, gastos y saldo solo del mes pedido", () => {
    const s = summarize(data, "2026-11");
    expect(s.income).toBe(200000);
    expect(s.expense).toBe(56500);
    expect(s.balance).toBe(143500);
    expect(s.count).toBe(5);
  });

  it("agrupa por categoría, de más a menos, y junta las desconocidas en Otros", () => {
    const s = summarize(data, "2026-11");
    expect(s.expenseByCategory).toEqual([
      { category: "vivienda", cents: 50000 },
      { category: "comida", cents: 5000 },
      { category: "otros", cents: 1500 },
    ]);
    expect(categoryFor("expense", "categoria-vieja").id).toBe("otros");
    expect(s.incomeByCategory).toEqual([{ category: "nomina", cents: 200000 }]);
  });

  it("mes vacío", () => {
    expect(summarize(data, "2027-01")).toMatchObject({
      income: 0,
      expense: 0,
      balance: 0,
      count: 0,
    });
  });

  it("variación del gasto", () => {
    expect(expenseChangePercent(150, 100)).toBe(50);
    expect(expenseChangePercent(50, 100)).toBe(-50);
    expect(expenseChangePercent(50, 0)).toBeNull();
  });
});

describe("previsión de fin de mes", () => {
  const month = [tx("income", 100000, "2026-11-01"), tx("expense", 30000, "2026-11-10")];

  it("proyecta el ritmo actual hasta fin de mes", () => {
    const summary = summarize(month, "2026-11");
    const f = forecastMonth(summary, "2026-11", "2026-11-10")!;
    expect(f.daysInMonth).toBe(30);
    expect(f.daysRemaining).toBe(20);
    expect(f.dailyAverage).toBe(3000);
    expect(f.projectedExpense).toBe(30000 + 3000 * 20);
    expect(f.projectedBalance).toBe(100000 - 90000);
    expect(f.onTrack).toBe(true);
    expect(f.recommendedDaily).toBe(Math.floor(70000 / 20));
  });

  it("avisa si a este ritmo no llegas", () => {
    const summary = summarize(
      [tx("income", 50000, "2026-11-01"), tx("expense", 30000, "2026-11-10")],
      "2026-11",
    );
    expect(forecastMonth(summary, "2026-11", "2026-11-10")!.onTrack).toBe(false);
  });

  it("el último día del mes no queda nada por gastar", () => {
    const summary = summarize(month, "2026-11");
    const f = forecastMonth(summary, "2026-11", "2026-11-30")!;
    expect(f.daysRemaining).toBe(0);
    expect(f.recommendedDaily).toBe(0);
    expect(f.projectedExpense).toBe(30000);
  });

  it("sin previsión fuera del mes en curso o sin gastos", () => {
    const summary = summarize(month, "2026-11");
    expect(forecastMonth(summary, "2026-11", "2026-12-02")).toBeNull();
    expect(forecastMonth(summary, "2026-11", null)).toBeNull();
    expect(forecastMonth(summarize([], "2026-11"), "2026-11", "2026-11-10")).toBeNull();
  });

  it("la serie acumulada une lo real con lo previsto en el día de hoy", () => {
    const summary = summarize(month, "2026-11");
    const f = forecastMonth(summary, "2026-11", "2026-11-10");
    const series = cumulativeExpenseSeries(month, "2026-11", f);
    expect(series).toHaveLength(30);
    expect(series[8]).toEqual({ day: 9, actual: 0 });
    expect(series[9]).toEqual({ day: 10, actual: 30000, projected: 30000 });
    expect(series[10]).toEqual({ day: 11, projected: 33000 });
    expect(series[29]).toEqual({ day: 30, projected: 90000 });
  });

  it("sin previsión la serie es solo lo real", () => {
    const series = cumulativeExpenseSeries(month, "2026-11", null);
    expect(series[29]).toEqual({ day: 30, actual: 30000 });
  });
});

describe("lista por días", () => {
  it("agrupa, ordena y calcula el neto de cada día", () => {
    const groups = groupByDay([
      tx("expense", 1000, "2026-11-02"),
      tx("income", 5000, "2026-11-03"),
      tx("expense", 500, "2026-11-03"),
    ]);
    expect(groups.map((g) => g.date)).toEqual(["2026-11-03", "2026-11-02"]);
    expect(groups[0]!.net).toBe(4500);
    expect(groups[0]!.transactions).toHaveLength(2);
    expect(groups[1]!.net).toBe(-1000);
  });
});
