import { EN } from "@/i18n/en";

/**
 * Idioma de la interfaz. El texto original está en español y hace de clave:
 * `t("Tareas de hoy")` devuelve el texto en inglés si ese es el idioma elegido, y
 * el propio texto si no hay traducción (nada se rompe por una traducción que falte).
 * Admite huecos: `t("{done} de {total} hechas", { done, total })`.
 *
 * Es un módulo con estado (sin hooks) para poder usarlo también en funciones
 * puras como las de `dates.ts`. Al cambiar de idioma la pantalla se vuelve a
 * montar (ver `AuthGate`), así que no hace falta suscribir cada componente.
 */

export type Language = "es" | "en";

/** Los nombres de idioma se escriben en el propio idioma y no se traducen. */
export const LANGUAGE_OPTIONS: readonly { value: Language; label: string }[] = [
  { value: "es", label: "Español" },
  { value: "en", label: "English" },
];

export const LANGUAGE_STORAGE_KEY = "orgrow:language";

export function parseLanguage(value: string | null | undefined): Language {
  return value === "en" ? "en" : "es";
}

// Empieza siempre en español (también en el cliente) para que la hidratación coincida con el
// HTML del servidor; el idioma guardado se aplica justo después con `loadStoredLanguage`.
let current: Language = "es";
const listeners = new Set<() => void>();

export function getLanguage(): Language {
  return current;
}

export function subscribeLanguage(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function apply(next: Language) {
  if (next === current) return;
  current = next;
  if (typeof document !== "undefined") document.documentElement.lang = next;
  for (const listener of listeners) listener();
}

/** Lee el idioma guardado en este dispositivo y lo aplica. */
export function loadStoredLanguage(): void {
  try {
    apply(parseLanguage(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)));
  } catch {
    /* sin almacenamiento: se queda en español */
  }
}

export function setLanguage(next: Language): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
  } catch {
    /* sin almacenamiento: el cambio vale solo hasta recargar */
  }
  apply(next);
}

export function t(text: string, values?: Record<string, string | number>): string {
  const translated = current === "en" ? (EN[text] ?? text) : text;
  if (!values) return translated;
  return translated.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
