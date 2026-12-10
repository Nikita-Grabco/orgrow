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

import { mergePosition } from "@/lib/investments";
import { createId } from "@/lib/planner";
import type { InvestmentsRepository } from "@/services/investments-repository";
import type { Investment, NewInvestmentInput } from "@/types/investments";

/** Estado de Inversiones. Solo se carga al abrir esa pestaña; sin copia sin conexión. */

export interface InvestmentDialogState {
  open: boolean;
  mode: "create" | "edit";
  investmentId?: string | undefined;
}

interface InvestmentsContextValue {
  investments: Investment[];
  isReady: boolean;
  loadError: string | null;
  /** Si la posición ya existía, suma la compra (cantidad y precio medio ponderado). */
  addInvestment: (input: NewInvestmentInput) => "created" | "merged";
  editInvestment: (id: string, input: NewInvestmentInput) => void;
  deleteInvestment: (id: string) => void;
  dialog: InvestmentDialogState;
  openAdd: () => void;
  openEdit: (id: string) => void;
  setDialogOpen: (open: boolean) => void;
}

const InvestmentsContext = createContext<InvestmentsContextValue | null>(null);

export function InvestmentsProvider({
  repository,
  children,
}: {
  repository: InvestmentsRepository;
  children: ReactNode;
}) {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<InvestmentDialogState>({ open: false, mode: "create" });

  const reload = useCallback(async () => {
    try {
      setInvestments(await repository.list());
      setLoadError(null);
    } catch (error) {
      console.error("[orgrow] No se pudieron cargar las inversiones", error);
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
      toast.error(message);
      void reload();
    },
    [reload],
  );

  const addInvestment = useCallback(
    (input: NewInvestmentInput) => {
      const existing = investments.find((item) => item.symbol === input.symbol);
      if (existing) {
        const merged = mergePosition(existing, {
          quantity: input.quantity,
          avgCost: input.avgCost,
        });
        const updated: Investment = {
          ...existing,
          ...merged,
          name: input.name || existing.name,
          purchasedOn:
            input.purchasedOn < existing.purchasedOn ? input.purchasedOn : existing.purchasedOn,
          updatedAt: Date.now(),
        };
        setInvestments((prev) => prev.map((item) => (item.id === existing.id ? updated : item)));
        void repository
          .update(updated)
          .catch((error: unknown) => reportError("No se pudo guardar la inversión", error));
        return "merged";
      }
      const now = Date.now();
      const created: Investment = { ...input, id: createId("i"), createdAt: now, updatedAt: now };
      setInvestments((prev) => [...prev, created]);
      void repository
        .create(created)
        .catch((error: unknown) => reportError("No se pudo guardar la inversión", error));
      return "created";
    },
    [investments, repository, reportError],
  );

  const editInvestment = useCallback(
    (id: string, input: NewInvestmentInput) => {
      const current = investments.find((item) => item.id === id);
      if (!current) return;
      const updated: Investment = { ...current, ...input, updatedAt: Date.now() };
      setInvestments((prev) => prev.map((item) => (item.id === id ? updated : item)));
      void repository
        .update(updated)
        .catch((error: unknown) => reportError("No se pudo guardar la inversión", error));
    },
    [investments, repository, reportError],
  );

  const deleteInvestment = useCallback(
    (id: string) => {
      setInvestments((prev) => prev.filter((item) => item.id !== id));
      void repository
        .remove(id)
        .catch((error: unknown) => reportError("No se pudo eliminar la inversión", error));
    },
    [repository, reportError],
  );

  const openAdd = useCallback(() => setDialog({ open: true, mode: "create" }), []);
  const openEdit = useCallback(
    (id: string) => setDialog({ open: true, mode: "edit", investmentId: id }),
    [],
  );
  const setDialogOpen = useCallback(
    (open: boolean) => setDialog((prev) => ({ ...prev, open })),
    [],
  );

  const value = useMemo<InvestmentsContextValue>(
    () => ({
      investments,
      isReady,
      loadError,
      addInvestment,
      editInvestment,
      deleteInvestment,
      dialog,
      openAdd,
      openEdit,
      setDialogOpen,
    }),
    [
      investments,
      isReady,
      loadError,
      addInvestment,
      editInvestment,
      deleteInvestment,
      dialog,
      openAdd,
      openEdit,
      setDialogOpen,
    ],
  );

  return <InvestmentsContext.Provider value={value}>{children}</InvestmentsContext.Provider>;
}

export function useInvestments(): InvestmentsContextValue {
  const context = useContext(InvestmentsContext);
  if (!context) throw new Error("useInvestments debe usarse dentro de <InvestmentsProvider>");
  return context;
}
