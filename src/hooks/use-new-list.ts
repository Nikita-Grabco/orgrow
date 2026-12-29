import { useCallback, useSyncExternalStore } from "react";

import { LIST_KINDS } from "@/config/list-kinds";
import { serializeChecklist } from "@/lib/checklist";
import { usePlanner } from "@/store/planner-store";
import type { ListKind } from "@/types/planner";

/**
 * Lista recién creada que espera el foco. Vive fuera de la página de Notas porque también se crea
 * desde el botón +, en cualquier sección. Se pide cuando el menú termina de cerrarse; antes, el
 * propio menú le quitaría el foco.
 */
let focusSince: number | null = null;
const listeners = new Set<() => void>();

/** Da el foco a la lista creada desde ese momento; `null` cuando ya lo ha recibido. */
export function focusNewList(since: number | null) {
  focusSince = since;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useNewListFocus(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => focusSince,
    () => null,
  );
}

/** Crea una lista vacía y devuelve el momento, para `focusNewList`. */
export function useCreateList(): (kind: ListKind) => number {
  const { addNote } = usePlanner();
  return useCallback(
    (kind) => {
      const since = Date.now();
      addNote({
        content: serializeChecklist({ kind, title: LIST_KINDS[kind].title, items: [] }),
        kind: "por-hacer",
      });
      return since;
    },
    [addNote],
  );
}
