import { afterEach, describe, expect, it } from "vitest";

import {
  dueDateLabel,
  formatCountdown,
  getGreeting,
  monthLabel,
  weekdayInitials,
} from "@/lib/dates";
import { EN } from "@/i18n/en";
import { getLanguage, parseLanguage, setLanguage, t } from "@/lib/i18n";

afterEach(() => {
  setLanguage("es");
  window.localStorage.clear();
});

describe("i18n", () => {
  it("por defecto es español y devuelve el texto tal cual", () => {
    expect(getLanguage()).toBe("es");
    expect(t("Tareas de hoy")).toBe("Tareas de hoy");
    expect(t("{completed} de {total} hechas", { completed: 2, total: 5 })).toBe("2 de 5 hechas");
  });

  it("en inglés traduce, rellena huecos y cae al español si falta la clave", () => {
    setLanguage("en");
    expect(getLanguage()).toBe("en");
    expect(t("Tareas de hoy")).toBe("Today's tasks");
    expect(t("{completed} de {total} hechas", { completed: 2, total: 5 })).toBe("2 of 5 done");
    expect(t("Texto sin traducir")).toBe("Texto sin traducir");
    expect(window.localStorage.getItem("orgrow:language")).toBe("en");
    expect(document.documentElement.lang).toBe("en");
  });

  it("parseLanguage ignora valores desconocidos", () => {
    expect(parseLanguage("en")).toBe("en");
    expect(parseLanguage("fr")).toBe("es");
    expect(parseLanguage(null)).toBe("es");
  });

  it("las fechas siguen el idioma", () => {
    expect(getGreeting(8)).toBe("Buenos días");
    expect(dueDateLabel(null, null)).toBe("Sin fecha");
    expect(formatCountdown(90)).toBe("en 1 h 30 min");
    expect(monthLabel("2026-11-10")).toBe("Noviembre de 2026");
    expect(weekdayInitials()[2]).toBe("X");

    setLanguage("en");
    expect(getGreeting(8)).toBe("Good morning");
    expect(dueDateLabel(null, null)).toBe("No date");
    expect(formatCountdown(90)).toBe("in 1 h 30 min");
    expect(formatCountdown(3 * 24 * 60)).toBe("in 3 days");
    expect(monthLabel("2026-11-10")).toBe("November 2026");
    expect(weekdayInitials()[2]).toBe("W");
  });

  it("no hay traducciones con huecos distintos al original", () => {
    for (const [es, en] of Object.entries(EN)) {
      const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort().join(",");
      expect(holes(en), es).toBe(holes(es));
    }
  });
});
