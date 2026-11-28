import { Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Chip } from "@/components/common/chip";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { categoriesFor, categoryFor, MAX_NOTE_LENGTH } from "@/config/money";
import { toISODate } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { centsToInput, formatMoney, parseAmountToCents } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useMoney } from "@/store/money-store";
import type { MoneyKind, MoneyTransaction, NewMoneyTransactionInput } from "@/types/money";

interface FormProps {
  mode: "create" | "edit";
  transaction?: MoneyTransaction | undefined;
  initialKind: MoneyKind;
  onSubmit: (input: NewMoneyTransactionInput) => void;
  onDelete?: (() => void) | undefined;
}

function MoneyForm({ mode, transaction, initialKind, onSubmit, onDelete }: FormProps) {
  const [kind, setKind] = useState<MoneyKind>(transaction?.kind ?? initialKind);
  const [amount, setAmount] = useState(transaction ? centsToInput(transaction.amountCents) : "");
  const [category, setCategory] = useState(
    transaction ? categoryFor(transaction.kind, transaction.category).id : "comida",
  );
  const [date, setDate] = useState(transaction?.date ?? toISODate(new Date()));
  const [note, setNote] = useState(transaction?.note ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const cents = parseAmountToCents(amount);
  const invalidAmount = amount.trim() !== "" && cents === null;
  const canSubmit = cents !== null && date !== "";

  function changeKind(next: MoneyKind) {
    if (next === kind) return;
    setKind(next);
    // Cada tipo tiene sus categorías: se elige la primera del nuevo tipo.
    setCategory(categoriesFor(next)[0]!.id);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (cents === null || !canSubmit) return;
    onSubmit({ kind, amountCents: cents, category, date, note: note.trim() });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex gap-2" role="group" aria-label={t("Tipo de movimiento")}>
        <Chip selected={kind === "expense"} onClick={() => changeKind("expense")}>
          {t("Gasto")}
        </Chip>
        <Chip selected={kind === "income"} onClick={() => changeKind("income")}>
          {t("Ingreso")}
        </Chip>
      </div>

      <div className="space-y-2">
        <Input
          autoFocus
          inputMode="decimal"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="0,00 €"
          aria-label={t("Importe en euros")}
          aria-invalid={invalidAmount}
          className="h-14 rounded-xl text-2xl font-bold tabular-nums"
        />
        {invalidAmount && (
          <p role="alert" className="text-xs font-semibold text-priority-high">
            {t("Escribe un importe válido, por ejemplo 12,50.")}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <p className="eyebrow">{t("Categoría")}</p>
        <div className="flex flex-wrap gap-2">
          {categoriesFor(kind).map((item) => (
            <Chip
              key={item.id}
              selected={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              <span className={cn("size-2 rounded-full", item.dot)} />
              {t(item.label)}
            </Chip>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="eyebrow">{t("Fecha")}</p>
          <Input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            aria-label={t("Fecha")}
            className="h-10 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <p className="eyebrow">{t("Nota (opcional)")}</p>
          <Input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={MAX_NOTE_LENGTH}
            placeholder={t("Supermercado, nómina…")}
            aria-label={t("Nota")}
            className="h-10 rounded-xl"
          />
        </div>
      </div>

      <DialogFooter className="gap-2 pt-2 sm:justify-between sm:gap-2">
        {mode === "edit" && onDelete ? (
          <Button
            type="button"
            variant="ghost"
            className="text-priority-high hover:text-priority-high"
            onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}
          >
            <Trash2 /> {confirmDelete ? t("Confirmar: se borra") : t("Eliminar")}
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" disabled={!canSubmit}>
          {mode === "edit" ? t("Guardar cambios") : t("Añadir")}
          {cents !== null && ` · ${formatMoney(cents)}`}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function MoneyDialog() {
  const {
    transactions,
    addTransaction,
    editTransaction,
    deleteTransaction,
    dialog,
    setDialogOpen,
  } = useMoney();
  const { open, mode, transactionId, kind } = dialog;
  const editing =
    mode === "edit" ? transactions.find((item) => item.id === transactionId) : undefined;

  useEffect(() => {
    if (open && mode === "edit" && !editing) setDialogOpen(false);
  }, [open, mode, editing, setDialogOpen]);

  function handleSubmit(input: NewMoneyTransactionInput) {
    if (mode === "edit" && editing) {
      editTransaction(editing.id, input);
      toast.success(t("Movimiento actualizado"));
    } else {
      addTransaction(input);
      toast.success(input.kind === "income" ? t("Ingreso añadido") : t("Gasto añadido"), {
        description: formatMoney(input.amountCents),
      });
    }
    setDialogOpen(false);
  }

  function handleDelete() {
    if (!editing) return;
    deleteTransaction(editing.id);
    toast.success(t("Movimiento eliminado"));
    setDialogOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setDialogOpen}>
      <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-3xl sm:max-w-lg sm:rounded-3xl">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-2xl font-semibold">
            {mode === "edit" ? t("Editar movimiento") : t("Nuevo movimiento")}
          </DialogTitle>
          <DialogDescription>{t("Apunta un gasto o un ingreso en euros.")}</DialogDescription>
        </DialogHeader>

        <MoneyForm
          key={`${mode}:${transactionId ?? "new"}:${kind}`}
          mode={mode}
          transaction={editing}
          initialKind={kind}
          onSubmit={handleSubmit}
          onDelete={editing ? handleDelete : undefined}
        />
      </DialogContent>
    </Dialog>
  );
}
