import { useSyncExternalStore } from "react";

import { getLanguage, subscribeLanguage, type Language } from "@/lib/i18n";

/** Idioma actual; el servidor siempre pinta en español. */
export function useLanguage(): Language {
  return useSyncExternalStore(subscribeLanguage, getLanguage, () => "es");
}
