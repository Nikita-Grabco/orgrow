/* -------------------------------------------------------------------------- */
/* Dinero: ingresos y gastos (euros, importes en céntimos)                    */
/* -------------------------------------------------------------------------- */

export type MoneyKind = "income" | "expense";

export interface MoneyTransaction {
  id: string;
  kind: MoneyKind;
  /** Importe en céntimos de euro, siempre positivo; el signo lo da `kind`. */
  amountCents: number;
  /** Id de una categoría de `src/config/money.ts`. Un id desconocido se muestra como "Otros". */
  category: string;
  /** Día del movimiento, "YYYY-MM-DD" local. */
  date: string;
  note: string;
  createdAt: number;
  updatedAt: number;
}

export type NewMoneyTransactionInput = Pick<
  MoneyTransaction,
  "kind" | "amountCents" | "category" | "date" | "note"
>;

export type MoneyTransactionPatch = Partial<NewMoneyTransactionInput>;
