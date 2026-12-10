import type { SupabaseClient } from "@supabase/supabase-js";

import { millisFromDb } from "@/services/mappers";
import { fail, fetchAll, removeById } from "@/services/supabase-repositories";
import type { Investment, InvestmentKind } from "@/types/investments";

export interface InvestmentsRepository {
  list(): Promise<Investment[]>;
  create(investment: Investment): Promise<Investment>;
  update(investment: Investment): Promise<Investment>;
  remove(id: string): Promise<void>;
}

export interface InvestmentRow {
  id: string;
  symbol: string;
  name: string;
  kind: InvestmentKind;
  /** `numeric` puede llegar como número o como texto. */
  quantity: number | string;
  avg_cost: number | string;
  purchased_on: string;
  created_at: string;
  updated_at: string;
}

const TABLE = "investments";

export function investmentFromRow(row: InvestmentRow): Investment {
  return {
    id: row.id,
    symbol: row.symbol,
    name: row.name ?? "",
    kind: row.kind,
    quantity: Number(row.quantity),
    avgCost: Number(row.avg_cost),
    purchasedOn: row.purchased_on,
    createdAt: millisFromDb(row.created_at),
    updatedAt: millisFromDb(row.updated_at),
  };
}

function toColumns(item: Investment) {
  return {
    symbol: item.symbol,
    name: item.name,
    kind: item.kind,
    quantity: item.quantity,
    avg_cost: item.avgCost,
    purchased_on: item.purchasedOn,
  };
}

export function createSupabaseInvestmentsRepository(client: SupabaseClient): InvestmentsRepository {
  return {
    async list() {
      const rows = await fetchAll<InvestmentRow>(client, TABLE, [
        { column: "created_at", ascending: true },
      ]);
      return rows.map(investmentFromRow);
    },

    async create(item) {
      const { data, error } = await client
        .from(TABLE)
        .insert({ id: item.id, ...toColumns(item) })
        .select()
        .single<InvestmentRow>();
      if (error) fail(error);
      return investmentFromRow(data);
    },

    async update(item) {
      const { data, error } = await client
        .from(TABLE)
        .update(toColumns(item))
        .eq("id", item.id)
        .select()
        .maybeSingle<InvestmentRow>();
      if (error) fail(error);
      if (!data) throw new Error(`No existe la inversión "${item.id}"`);
      return investmentFromRow(data);
    },

    remove: (id) => removeById(client, TABLE, id),
  };
}
