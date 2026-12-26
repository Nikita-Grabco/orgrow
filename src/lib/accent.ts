/**
 * Color de acento de la app. Cambia solo el matiz (`--hue` en `styles.css`); el brillo y la
 * saturación siguen siendo los del tema. Se guarda en este dispositivo.
 */
export type AccentId = "violeta" | "azul" | "verde" | "coral" | "rosa";

export const ACCENTS: readonly { id: AccentId; label: string; swatch: string }[] = [
  { id: "violeta", label: "Violeta", swatch: "oklch(0.76 0.135 285)" },
  { id: "azul", label: "Azul", swatch: "oklch(0.76 0.135 250)" },
  { id: "verde", label: "Verde", swatch: "oklch(0.76 0.135 155)" },
  { id: "coral", label: "Coral", swatch: "oklch(0.76 0.135 35)" },
  { id: "rosa", label: "Rosa", swatch: "oklch(0.76 0.135 350)" },
];

export const ACCENT_STORAGE_KEY = "orgrow:accent";
export const DEFAULT_ACCENT: AccentId = "violeta";

export function parseAccent(value: string | null | undefined): AccentId {
  return ACCENTS.some((accent) => accent.id === value) ? (value as AccentId) : DEFAULT_ACCENT;
}

/** Pone el acento en <html>; el valor por defecto no necesita atributo. */
export function applyAccent(accent: AccentId, doc: Document): void {
  if (accent === DEFAULT_ACCENT) doc.documentElement.removeAttribute("data-accent");
  else doc.documentElement.setAttribute("data-accent", accent);
}
