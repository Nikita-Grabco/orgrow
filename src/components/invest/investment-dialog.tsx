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
import { toISODate } from "@/lib/dates";
import { normalizeSymbol, parseDecimal, SYMBOL_PATTERN } from "@/lib/investments";
import { useInvestments } from "@/store/investments-store";
import type { Investment, InvestmentKind, NewInvestmentInput } from "@/types/investments";

const KINDS: { id: InvestmentKind; label: string; hint: string }[] = [
  { id: "stock", label: "Acción", hint: "AAPL, MSFT, NVDA…" },
  { id: "etf", label: "ETF", hint: "VOO, VT, QQQ…" },
  { id: "crypto", label: "Cripto", hint: "BTC, ETH, SOL…" },
];

const num = (value: number) => String(value).replace(".", ",");

function InvestmentForm({
  investment,
  onSubmit,
  onDelete,
}: {
  investment?: Investment | undefined;
  onSubmit: (input: NewInvestmentInput) => void;
  onDelete?: (() => void) | undefined;
}) {
  const [kind, setKind] = useState<InvestmentKind>(investment?.kind ?? "stock");
  const [symbol, setSymbol] = useState(investment?.symbol ?? "");
  const [name, setName] = useState(investment?.name ?? "");
  const [quantity, setQuantity] = useState(investment ? num(investment.quantity) : "");
  const [invested, setInvested] = useState(
    investment ? num(Math.round(investment.quantity * investment.avgCost * 100) / 100) : "",
  );
  const today = toISODate(new Date());
  const [purchasedOn, setPurchasedOn] = useState(investment?.purchasedOn ?? today);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const normalized = normalizeSymbol(symbol, kind);
  const qty = parseDecimal(quantity, 8);
  const total = parseDecimal(invested, 2);
  // El precio medio sale de lo invertido entre las unidades: no hay que calcularlo a mano.
  const cost = qty !== null && total !== null ? total / qty : null;
  const symbolOk = SYMBOL_PATTERN.test(normalized);
  const dateOk = purchasedOn !== "" && purchasedOn <= today;
  const canSubmit = symbolOk && qty !== null && cost !== null && dateOk;
  const hint = KINDS.find((item) => item.id === kind)!.hint;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSubmit || qty === null || cost === null) return;
    onSubmit({
      symbol: normalized,
      name: name.trim(),
      kind,
      quantity: qty,
      avgCost: cost,
      purchasedOn,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex gap-2" role="group" aria-label="Tipo de inversión">
        {KINDS.map((item) => (
          <Chip key={item.id} selected={kind === item.id} onClick={() => setKind(item.id)}>
            {item.label}
          </Chip>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="eyebrow">Símbolo</p>
          <Input
            autoFocus
            value={symbol}
            onChange={(event) => setSymbol(event.target.value)}
            placeholder={hint}
            maxLength={20}
            aria-label="Símbolo"
            aria-invalid={symbol.trim() !== "" && !symbolOk}
            className="h-10 rounded-xl uppercase"
          />
          {kind === "crypto" && (
            <p className="text-xs text-muted-foreground">Se entiende en dólares: BTC = BTC/USD.</p>
          )}
        </div>
        <div className="space-y-2">
          <p className="eyebrow">Nombre (opcional)</p>
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            placeholder="Apple Inc."
            aria-label="Nombre"
            className="h-10 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <p className="eyebrow">Cantidad que tienes ahora</p>
          <Input
            inputMode="decimal"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            placeholder="12 o 0,045"
            aria-label="Cantidad"
            aria-invalid={quantity.trim() !== "" && qty === null}
            className="h-10 rounded-xl tabular-nums"
          />
        </div>
        <div className="space-y-2">
          <p className="eyebrow">Total invertido (€)</p>
          <Input
            inputMode="decimal"
            value={invested}
            onChange={(event) => setInvested(event.target.value)}
            placeholder="1800,00"
            aria-label="Total invertido en euros"
            aria-invalid={invested.trim() !== "" && total === null}
            className="h-10 rounded-xl tabular-nums"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <p className="eyebrow">Fecha de la primera compra</p>
          <Input
            type="date"
            value={purchasedOn}
            max={today}
            onChange={(event) => setPurchasedOn(event.target.value)}
            aria-label="Fecha de la primera compra"
            aria-invalid={!dateOk}
            className="h-10 rounded-xl"
          />
          <p className="text-xs text-muted-foreground">
            Si no te acuerdas, pon una fecha aproximada. La gráfica de tu cartera empieza ese día.
          </p>
        </div>
      </div>
      {cost !== null && (
        <p className="text-sm font-medium">
          Precio medio:{" "}
          {new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: "EUR",
            maximumFractionDigits: 4,
          }).format(cost)}{" "}
          por unidad
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        Pon cuántas unidades tienes y cuánto has pagado en total por ellas (con comisiones, si
        quieres). El precio medio se calcula solo. Si ya tienes este activo, la compra se suma a tu
        posición.
      </p>

      <DialogFooter className="gap-2 pt-2 sm:justify-between sm:gap-2">
        {investment && onDelete ? (
          <Button
            type="button"
            variant="ghost"
            className="text-priority-high hover:text-priority-high"
            onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}
          >
            <Trash2 /> {confirmDelete ? "Confirmar: se borra" : "Eliminar"}
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" disabled={!canSubmit}>
          {investment ? "Guardar cambios" : "Añadir"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function InvestmentDialog() {
  const { investments, addInvestment, editInvestment, deleteInvestment, dialog, setDialogOpen } =
    useInvestments();
  const { open, mode, investmentId } = dialog;
  const editing =
    mode === "edit" ? investments.find((item) => item.id === investmentId) : undefined;

  useEffect(() => {
    if (open && mode === "edit" && !editing) setDialogOpen(false);
  }, [open, mode, editing, setDialogOpen]);

  function handleSubmit(input: NewInvestmentInput) {
    if (mode === "edit" && editing) {
      editInvestment(editing.id, input);
      toast.success("Inversión actualizada");
    } else {
      const result = addInvestment(input);
      toast.success(result === "merged" ? "Sumado a tu posición" : "Inversión añadida");
    }
    setDialogOpen(false);
  }

  function handleDelete() {
    if (!editing) return;
    deleteInvestment(editing.id);
    toast.success("Inversión eliminada");
    setDialogOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setDialogOpen}>
      <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-3xl sm:max-w-lg sm:rounded-3xl">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-2xl font-semibold">
            {mode === "edit" ? "Editar inversión" : "Nueva inversión"}
          </DialogTitle>
          <DialogDescription>
            Apunta lo que tienes: cuántas unidades y cuánto has invertido.
          </DialogDescription>
        </DialogHeader>
        <InvestmentForm
          key={`${mode}:${investmentId ?? "new"}`}
          investment={editing}
          onSubmit={handleSubmit}
          onDelete={editing ? handleDelete : undefined}
        />
      </DialogContent>
    </Dialog>
  );
}
