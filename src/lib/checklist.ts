import { LIST_KIND_IDS, LIST_KINDS } from "@/config/list-kinds";
import type { ListKind } from "@/types/planner";

/**
 * Listas con casillas (compra, películas…) guardadas dentro del texto de una nota:
 *
 *   🛒 Lista de la compra
 *   - [ ] Leche
 *   - [x] Pan
 *
 * El emoji del principio dice de qué es la lista; sin ninguno conocido es de tipo "otra".
 * Así no hace falta otra tabla y funcionan igual sin conexión, en las copias y en la búsqueda.
 * Una lista vacía conserva una casilla sin texto, que es lo que la distingue de una nota normal.
 */
export interface ChecklistItem {
  text: string;
  done: boolean;
}

export interface Checklist {
  kind: ListKind;
  title: string;
  items: ChecklistItem[];
}

/** Límite de la columna `notes.content`. */
export const MAX_NOTE_LENGTH = 4000;

const ITEM = /^- \[([ xX])\](?: (.*))?$/;

/** Devuelve la lista, o `null` si el texto es una nota normal. */
export function parseChecklist(content: string): Checklist | null {
  const [title = "", ...lines] = content.split(/\r?\n/);
  if (!title.trim() || ITEM.test(title) || lines.length === 0) return null;

  const items: ChecklistItem[] = [];
  for (const line of lines) {
    const match = ITEM.exec(line.trimEnd());
    if (!match) return null;
    const text = match[2]?.trim() ?? "";
    if (text) items.push({ text, done: match[1] !== " " });
  }
  const kind = LIST_KIND_IDS.find((id) => title.trimStart().startsWith(LIST_KINDS[id].emoji));
  const name = kind ? title.trimStart().slice(LIST_KINDS[kind].emoji.length) : title;
  return { kind: kind ?? "otra", title: name.trim(), items };
}

export function serializeChecklist({ kind, title, items }: Checklist): string {
  const lines = items.map((item) => `- [${item.done ? "x" : " "}] ${item.text}`);
  return [`${LIST_KINDS[kind].emoji} ${title}`, ...(lines.length ? lines : ["- [ ]"])].join("\n");
}

/**
 * Varias líneas pegadas son varios elementos. Con `commas`, "leche, pan" también (la coma
 * decimal de "1,5 L" no separa).
 */
export function splitItems(input: string, commas: boolean): string[] {
  return input
    .split(commas ? /\r?\n|;|,(?!\d)/ : /\r?\n/)
    .map((text) => text.replace(/^\s*(?:[-*•]\s+)?(?:\[[ xX]?\]\s*)?/, "").trim())
    .filter(Boolean);
}

/** Añade elementos al final. Si uno ya está, no se repite: vuelve a quedar pendiente. */
export function addItems(list: Checklist, texts: string[]): Checklist {
  const same = (a: string, b: string) => a.localeCompare(b, "es", { sensitivity: "base" }) === 0;
  let items = list.items;
  for (const text of texts) {
    items = items.some((item) => same(item.text, text))
      ? items.map((item) => (same(item.text, text) ? { ...item, done: false } : item))
      : [...items, { text, done: false }];
  }
  return { ...list, items };
}
