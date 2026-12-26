import { describe, expect, it } from "vitest";

import { LIST_KIND_IDS } from "@/config/list-kinds";
import { addItems, parseChecklist, serializeChecklist, splitItems } from "@/lib/checklist";

describe("listas con casillas", () => {
  it("se guarda y se vuelve a leer igual", () => {
    const list = {
      kind: "compra" as const,
      title: "Lista de la compra",
      items: [
        { text: "Leche", done: false },
        { text: "Pan [integral]", done: true },
      ],
    };
    expect(serializeChecklist(list)).toBe(
      "🛒 Lista de la compra\n- [ ] Leche\n- [x] Pan [integral]",
    );
    expect(parseChecklist(serializeChecklist(list))).toEqual(list);
  });

  it("una lista vacía sigue siendo lista, también tras el trim de las notas", () => {
    const content = serializeChecklist({ kind: "ver", title: "Pelis", items: [] });
    expect(parseChecklist(content.trim())).toEqual({ kind: "ver", title: "Pelis", items: [] });
  });

  it('cada tipo se reconoce al leerlo y sin tipo es "otra"', () => {
    for (const kind of LIST_KIND_IDS) {
      const list = { kind, title: "Mi lista", items: [{ text: "Uno", done: false }] };
      expect(parseChecklist(serializeChecklist(list))).toEqual(list);
    }
    expect(parseChecklist("Viaje\n- [ ] Billetes")).toMatchObject({ kind: "otra", title: "Viaje" });
  });

  it("las notas normales no se confunden con listas", () => {
    expect(parseChecklist("Lista de la compra")).toBeNull();
    expect(parseChecklist("Viaje\nLisboa en primavera")).toBeNull();
    expect(parseChecklist("Viaje\n- [ ] Billetes\ny algo más")).toBeNull();
    expect(parseChecklist("- [ ] sin título")).toBeNull();
  });

  it("separa varios productos sin romper los decimales", () => {
    expect(splitItems("leche, pan ,, huevos", true)).toEqual(["leche", "pan", "huevos"]);
    expect(splitItems("agua 1,5 L, sal", true)).toEqual(["agua 1,5 L", "sal"]);
    expect(splitItems("- arroz\n* [ ] tomate\n\nCoca-Cola", true)).toEqual([
      "arroz",
      "tomate",
      "Coca-Cola",
    ]);
  });

  it("en una lista de películas las comas forman parte del título", () => {
    expect(splitItems("El bueno, el feo y el malo\nAlien", false)).toEqual([
      "El bueno, el feo y el malo",
      "Alien",
    ]);
  });

  it("no repite un producto: lo vuelve a poner por comprar", () => {
    const list = {
      kind: "compra" as const,
      title: "Compra",
      items: [{ text: "Leche", done: true }],
    };
    expect(addItems(list, ["leche", "Pan"]).items).toEqual([
      { text: "Leche", done: false },
      { text: "Pan", done: false },
    ]);
  });
});
