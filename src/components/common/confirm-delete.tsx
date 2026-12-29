import { useRef, useSyncExternalStore } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";

interface DeleteRequest {
  /** La pregunta: "¿Eliminar esta tarea?". */
  title: string;
  /** Qué se borra (su nombre) o qué se pierde con ello. */
  description: string;
  onConfirm: () => void;
}

interface State {
  open: boolean;
  request: DeleteRequest | null;
}

const CLOSED: State = { open: false, request: null };
let state: State = CLOSED;
const listeners = new Set<() => void>();

function setState(next: State) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Pregunta antes de borrar. Se llama desde cualquier sitio, como `toast()`. */
export function confirmDelete(request: DeleteRequest) {
  setState({ open: true, request });
}

/**
 * El diálogo de `confirmDelete`; se monta una sola vez, en `AppShell`. Al no colgar de la fila que
 * se borra, sus toques no llegan a los gestos de deslizar de esa fila ni del calendario.
 */
export function ConfirmDeleteHost() {
  const { open, request } = useSyncExternalStore(
    subscribe,
    () => state,
    () => CLOSED,
  );
  const returnFocus = useRef<Element | null>(null);

  // El contenido se conserva al cerrar para que no se vacíe durante la animación.
  const close = () => setState({ open: false, request });

  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && close()}>
      <AlertDialogContent
        className="w-[calc(100%-2rem)] max-w-sm rounded-3xl"
        onOpenAutoFocus={() => {
          returnFocus.current = document.activeElement;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const target = returnFocus.current;
          if (target instanceof HTMLElement && target.isConnected) target.focus();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-xl font-bold">
            {request?.title}
          </AlertDialogTitle>
          <AlertDialogDescription className="line-clamp-4 break-words text-base">
            {request?.description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:space-x-0">
          <AlertDialogCancel className="mt-0">{t("Cancelar")}</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={() => {
              close();
              request?.onConfirm();
            }}
          >
            {t("Sí, eliminar")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
