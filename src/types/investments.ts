export type InvestmentKind = "stock" | "etf" | "crypto";

export interface Investment {
  id: string;
  /** Símbolo en Twelve Data: "AAPL", "VOO", "BTC/USD". */
  symbol: string;
  name: string;
  kind: InvestmentKind;
  quantity: number;
  /** Precio medio de compra, en euros por unidad. */
  avgCost: number;
  /** Día de la primera compra, "YYYY-MM-DD". La cartera cuenta este activo desde ese día. */
  purchasedOn: string;
  createdAt: number;
  updatedAt: number;
}

export type NewInvestmentInput = Pick<
  Investment,
  "symbol" | "name" | "kind" | "quantity" | "avgCost" | "purchasedOn"
>;
