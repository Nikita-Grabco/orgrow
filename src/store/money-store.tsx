import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { createId } from "@/lib/planner";
import { t } from "@/lib/i18n";
import type { MoneyRepository } from "@/services/money-repository";
import type {
  MoneyKind,
  MoneyTransaction,
  MoneyTransactionPatch,
  NewMoneyTransactionInput,
} from "@/types/money";

/**
 * Estado de la sección Dinero. Va aparte del planificador: solo se carga al entrar en
 * `/dinero`, y de momento no tiene copia sin conexión (requiere estar conectado).
 * Misma idea que `usePlanner`: actualización optimista y, si el guardado falla, se avisa y se recarga.
 */

export interface MoneyDialogState {
  open: boolean;
  mode: "create" | "edit";
  transactionId?: string | undefined;
  /** Tipo con el que se abre el formulario al crear. */
  kind: MoneyKind;
}

interface MoneyContextValue {
  transactions: MoneyTransaction[];
  isReady: boolean;
  /** Mensaje si no se pudieron cargar los movimientos (por ejemplo, falta aplicar el SQL). */
  loadError: string | null;
  addTransaction: (input: NewMoneyTransactionInput) => void;
  editTransaction: (id: string, patch: MoneyTransactionPatch) => void;
  deleteTransaction: (id: string) => void;
  reload: () => Promise<void>;
  dialog: MoneyDialogState;
  openAdd: (kind?: MoneyKind) => void;
  openEdit: (id: string) => void;
  setDialogOpen: (open: boolean) => void;
}

const MoneyContext = createContext<MoneyContextValue | null>(null);

export function MoneyProvider({
  repository,
  children,
}: {
  repository: MoneyRepository;
  children: ReactNode;
}) {
  const [transactions, setTransactions] = useState<MoneyTransaction[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<MoneyDialogState>({
    open: false,
    mode: "create",
    kind: "expense",
  });

  const reload = useCallback(async () => {
    try {
      setTransactions(await repository.list());
      setLoadError(null);
    } catch (error) {
      console.error("[orgrow] No se pudieron cargar los movimientos", error);
      setLoadError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsReady(true);
    }
  }, [repository]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const reportError = useCallback(
    (message: string, error: unknown) => {
      console.error(`[orgrow] ${message}`, error);
      toast.error(t(message));
      void reload();
    },
    [reload],
  );

  const addTransaction = useCallback(
    (input: NewMoneyTransactionInput) => {
      const now = Date.now();
      const transaction: MoneyTransaction = {
        ...input,
        id: createId("m"),
        createdAt: now,
        updatedAt: now,
      };
      setTransactions((prev) => [transaction, ...prev]);
      void repository
        .create(transaction)
        .catch((error: unknown) => reportError("No se pudo guardar el movimiento", error));
    },
    [repository, reportError],
  );

  const editTransaction = useCallback(
    (id: string, patch: MoneyTransactionPatch) => {
      const current = transactions.find((item) => item.id === id);
      if (!current) return;
      const updated: MoneyTransaction = { ...current, ...patch, updatedAt: Date.now() };
      setTransactions((prev) => prev.map((item) => (item.id === id ? updated : item)));
      void repository
        .update(updated)
        .catch((error: unknown) => reportError("No se pudo guardar el movimiento", error));
    },
    [transactions, repository, reportError],
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      setTransactions((prev) => prev.filter((item) => item.id !== id));
      void repository
        .remove(id)
        .catch((error: unknown) => reportError("No se pudo eliminar el movimiento", error));
    },
    [repository, reportError],
  );

  const openAdd = useCallback(
    (kind: MoneyKind = "expense") => setDialog({ open: true, mode: "create", kind }),
    [],
  );
  const openEdit = useCallback(
    (id: string) => setDialog({ open: true, mode: "edit", transactionId: id, kind: "expense" }),
    [],
  );
  const setDialogOpen = useCallback(
    (open: boolean) => setDialog((prev) => ({ ...prev, open })),
    [],
  );

  const value = useMemo<MoneyContextValue>(
    () => ({
      transactions,
      isReady,
      loadError,
      addTransaction,
      editTransaction,
      deleteTransaction,
      reload,
      dialog,
      openAdd,
      openEdit,
      setDialogOpen,
    }),
    [
      transactions,
      isReady,
      loadError,
      addTransaction,
      editTransaction,
      deleteTransaction,
      reload,
      dialog,
      openAdd,
      openEdit,
      setDialogOpen,
    ],
  );

  return <MoneyContext.Provider value={value}>{children}</MoneyContext.Provider>;
}

export function useMoney(): MoneyContextValue {
  const context = useContext(MoneyContext);
  if (!context) throw new Error("useMoney debe usarse dentro de <MoneyProvider>");
  return context;
}
