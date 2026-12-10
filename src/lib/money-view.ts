export type MoneyTab = "gestion" | "inversiones";

/**
 * Pestaña de Dinero que se enseña. "Inversiones" solo existe para quien tiene el permiso:
 * sin él, cualquier petición (incluida la dirección escrita a mano) cae en "Gestión".
 */
export function resolveMoneyTab(requested: unknown, hasInvestmentsAccess: boolean): MoneyTab {
  return requested === "inversiones" && hasInvestmentsAccess ? "inversiones" : "gestion";
}
