import { t } from "@/lib/i18n";
import type { SyncStatus } from "@/services/sync-status";

/** Texto del aviso de conexión, o `null` si todo está al día y no hay que decir nada. */
export function connectionMessage({ online, pending, syncing }: SyncStatus): string | null {
  const one = pending === 1;
  const changes = one ? t("1 cambio") : t("{n} cambios", { n: pending });

  if (!online) {
    return pending > 0
      ? one
        ? t("Sin conexión · {changes} pendiente de enviar", { changes })
        : t("Sin conexión · {changes} pendientes de enviar", { changes })
      : t("Sin conexión · puedes seguir usando la app, se guardará al volver");
  }
  if (pending > 0) {
    return syncing
      ? t("Enviando {changes}…", { changes })
      : t("{changes} sin enviar · reintentando", { changes });
  }
  return null;
}
