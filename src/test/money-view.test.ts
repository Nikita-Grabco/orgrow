import { describe, expect, it } from "vitest";

import { resolveMoneyTab } from "@/lib/money-view";

describe("resolveMoneyTab", () => {
  it("sin permiso nunca enseña Inversiones, ni pidiéndolo en la dirección", () => {
    expect(resolveMoneyTab("inversiones", false)).toBe("gestion");
    expect(resolveMoneyTab("gestion", false)).toBe("gestion");
    expect(resolveMoneyTab(undefined, false)).toBe("gestion");
    expect(resolveMoneyTab("cualquier-cosa", false)).toBe("gestion");
  });

  it("con permiso enseña Inversiones solo si se pide", () => {
    expect(resolveMoneyTab("inversiones", true)).toBe("inversiones");
    expect(resolveMoneyTab("gestion", true)).toBe("gestion");
    expect(resolveMoneyTab(undefined, true)).toBe("gestion");
  });
});
