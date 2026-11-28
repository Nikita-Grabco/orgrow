import type { SupabaseClient } from "@supabase/supabase-js";

import { millisFromDb } from "@/services/mappers";
import { fail, fetchAll, removeById } from "@/services/supabase-repositories";
import type { MoneyKind, MoneyTransaction } from "@/types/money";

/** Mismo contrato de cuatro métodos que los demás repositorios. */
export interface MoneyRepository {
  list(): Promise<MoneyTransaction[]>;
  create(transaction: MoneyTransaction): Promise<MoneyTransaction>;
  update(transaction: MoneyTransaction): Promise<MoneyTransaction>;
  remove(id: string): Promise<void>;
}

export interface MoneyTransactionRow {
  id: string;
  kind: MoneyKind;
  /** `bigint` puede llegar como número o como texto según el cliente. */
  amount_cents: number | string;
  category: string;
  date: string;
  note: string;
  created_at: string;
  updated_at: string;
}

const TABLE = "money_transactions";

export function moneyFromRow(row: MoneyTransactionRow): MoneyTransaction {
  return {
    id: row.id,
    kind: row.kind,
    amountCents: Number(row.amount_cents),
    category: row.category,
    date: row.date,
    note: row.note ?? "",
    createdAt: millisFromDb(row.created_at),
    updatedAt: millisFromDb(row.updated_at),
  };
}

function toColumns(tx: MoneyTransaction) {
  return {
    kind: tx.kind,
    amount_cents: tx.amountCents,
    category: tx.category,
    date: tx.date,
    note: tx.note,
  };
}

export function moneyToInsert(tx: MoneyTransaction) {
  return { id: tx.id, ...toColumns(tx) };
}

export function moneyToUpdate(tx: MoneyTransaction) {
  return toColumns(tx);
}

export function createSupabaseMoneyRepository(client: SupabaseClient): MoneyRepository {
  return {
    async list() {
      const rows = await fetchAll<MoneyTransactionRow>(client, TABLE, [
        { column: "date", ascending: false },
        { column: "created_at", ascending: false },
      ]);
      return rows.map(moneyFromRow);
    },

    async create(tx) {
      const { data, error } = await client
        .from(TABLE)
        .insert(moneyToInsert(tx))
        .select()
        .single<MoneyTransactionRow>();
      if (error) fail(error);
      return moneyFromRow(data);
    },

    async update(tx) {
      const { data, error } = await client
        .from(TABLE)
        .update(moneyToUpdate(tx))
        .eq("id", tx.id)
        .select()
        .maybeSingle<MoneyTransactionRow>();
      if (error) fail(error);
      if (!data) throw new Error(`No existe el movimiento "${tx.id}"`);
      return moneyFromRow(data);
    },

    remove: (id) => removeById(client, TABLE, id),
  };
}
