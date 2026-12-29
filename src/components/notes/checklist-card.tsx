import {
  Check,
  ChevronDown,
  Eraser,
  ListPlus,
  Pencil,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { confirmDelete } from "@/components/common/confirm-delete";
import { ListKindMenu } from "@/components/notes/list-kind-menu";
import { Button } from "@/components/ui/button";
import { LIST_KINDS } from "@/config/list-kinds";
import { focusNewList } from "@/hooks/use-new-list";
import {
  addItems,
  MAX_NOTE_LENGTH,
  serializeChecklist,
  splitItems,
  type Checklist,
} from "@/lib/checklist";
import { toISODate } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { usePlanner } from "@/store/planner-store";
import type { ListKind, Note } from "@/types/planner";

const ACTION = "text-on-block hover:bg-on-block/15 hover:text-on-block";

/** Lista con casillas: tocar un elemento lo tacha y lo baja con los ya hechos. */
export function ChecklistCard({
  note,
  list,
  isNew = false,
}: {
  note: Note;
  list: Checklist;
  /** Recién creada: recibe el foco para empezar a escribir. */
  isNew?: boolean;
}) {
  const { editNote, deleteNote, addNote, addTask, togglePinNote } = usePlanner();
  const [draft, setDraft] = useState("");
  const [title, setTitle] = useState<string | null>(null);
  // Elemento que se está corrigiendo. `original` evita pisar otro si la lista cambia entretanto.
  const [editing, setEditing] = useState<{
    index: number;
    original: string;
    text: string;
  } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const titleInput = useRef<HTMLInputElement>(null);
  // "Otra cosa" no dice de qué va, así que lo primero es ponerle nombre.
  const [nameFirst] = useState(list.kind === "otra");

  const kind = LIST_KINDS[list.kind];
  const Icon = kind.icon;

  useEffect(() => {
    if (!isNew) return;
    if (nameFirst) titleInput.current?.select();
    else input.current?.focus();
    focusNewList(null);
  }, [isNew, nameFirst]);

  const rows = list.items.map((item, index) => ({ ...item, index }));
  const pending = rows.filter((row) => !row.done);
  const done = rows.filter((row) => row.done);

  function save(next: Checklist): boolean {
    const content = serializeChecklist(next);
    if (content.length > MAX_NOTE_LENGTH) {
      toast.error(t("La lista es demasiado larga. Crea otra."));
      return false;
    }
    return editNote(note.id, { content });
  }

  function add(text: string) {
    const texts = splitItems(text, kind.splitCommas);
    if (texts.length > 0 && save(addItems(list, texts))) setDraft("");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    add(draft);
    input.current?.focus();
  }

  function toggle(index: number) {
    save({
      ...list,
      items: list.items.map((item, i) => (i === index ? { ...item, done: !item.done } : item)),
    });
  }

  function saveEdit() {
    if (!editing) return;
    const { index, original } = editing;
    const text = editing.text.trim();
    // En blanco no se guarda: para quitarlo está la X, que pregunta antes.
    if (text && text !== original && list.items[index]?.text === original) {
      const items = list.items.map((item, i) => (i === index ? { ...item, text } : item));
      if (!save({ ...list, items })) return;
    }
    setEditing(null);
  }

  function removeItem(index: number, text: string) {
    confirmDelete({
      title: t("¿Quitar de la lista?"),
      description: text,
      onConfirm: () => save({ ...list, items: list.items.filter((_, i) => i !== index) }),
    });
  }

  function changeKind(next: ListKind) {
    // Un nombre puesto por la persona se respeta; el de serie cambia con el tipo.
    const title = list.title === kind.title ? LIST_KINDS[next].title : list.title;
    save({ ...list, kind: next, title });
  }

  function saveTitle() {
    const clean = title?.trim();
    if (clean && clean !== list.title) save({ ...list, title: clean });
    setTitle(null);
  }

  function clearDone() {
    const previous = note.content;
    confirmDelete({
      title: t("¿Quitar los marcados?"),
      description: done.map(({ text }) => text).join(", "),
      onConfirm: () => {
        if (!save({ ...list, items: pending.map(({ text }) => ({ text, done: false })) })) return;
        toast(t("Marcados quitados de la lista"), {
          action: { label: t("Deshacer"), onClick: () => editNote(note.id, { content: previous }) },
        });
      },
    });
  }

  function remove() {
    confirmDelete({
      title: t("¿Eliminar esta lista?"),
      description: list.title,
      onConfirm: () => {
        deleteNote(note.id);
        toast(t("Lista eliminada"), {
          description: list.title,
          action: {
            label: t("Deshacer"),
            onClick: () => addNote({ content: note.content, kind: note.kind }),
          },
        });
      },
    });
  }

  const editRow = (index: number, draftText: string) => (
    <li key={index}>
      <form
        className="flex min-h-11 items-center gap-1 py-0.5 pl-2"
        onSubmit={(event) => {
          event.preventDefault();
          saveEdit();
        }}
      >
        <input
          autoFocus
          value={draftText}
          onChange={(event) => {
            const text = event.target.value;
            setEditing((current) => current && { ...current, text });
          }}
          onBlur={saveEdit}
          onKeyDown={(event) => {
            if (event.key === "Escape") setEditing(null);
          }}
          enterKeyHint="done"
          autoComplete="off"
          aria-label={t("Editar elemento")}
          className="h-10 min-w-0 flex-1 rounded-xl bg-on-block/12 px-3 text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-block"
        />
        <Button
          type="submit"
          variant="ghost"
          size="icon-sm"
          className={cn(ACTION, "shrink-0")}
          aria-label={t("Guardar")}
          // Sin esto, el campo perdería el foco y la fila cambiaría antes de llegar el clic.
          onMouseDown={(event) => event.preventDefault()}
        >
          <Check />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className={cn(ACTION, "shrink-0")}
          aria-label={t("Cancelar")}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setEditing(null)}
        >
          <X />
        </Button>
      </form>
    </li>
  );

  const itemRow = ({ text, done: checked, index }: (typeof rows)[number]) => (
    <li key={index} className="flex items-center rounded-2xl hover:bg-on-block/8">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={() => toggle(index)}
        className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl px-2 py-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-block"
      >
        <span
          aria-hidden="true"
          className={cn(
            "grid size-6 shrink-0 place-items-center rounded-[7px] border-2 border-on-block",
            checked && cn("bg-on-block", kind.ink),
          )}
        >
          {checked && <Check className="size-4 animate-check-pop" strokeWidth={3} />}
        </span>
        <span
          className={cn(
            "min-w-0 break-words text-base font-semibold leading-snug",
            checked && "line-through opacity-65",
          )}
        >
          {text}
        </span>
      </button>
      <Button
        variant="ghost"
        size="icon-sm"
        className={cn(ACTION, "shrink-0")}
        aria-label={t("Editar {name}", { name: text })}
        onClick={() => setEditing({ index, original: text, text })}
      >
        <Pencil />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className={cn(ACTION, "shrink-0")}
        aria-label={t("Quitar {name}", { name: text })}
        onClick={() => removeItem(index, text)}
      >
        <X />
      </Button>
    </li>
  );

  const row = (item: (typeof rows)[number]) =>
    editing?.index === item.index && editing.original === item.text
      ? editRow(item.index, editing.text)
      : itemRow(item);

  return (
    <article className={cn("min-w-0 rounded-4xl p-5 text-on-block sm:p-6", kind.block)}>
      <div className="mb-2 flex items-center justify-between gap-3">
        <ListKindMenu current={list.kind} onSelect={changeKind}>
          <Button
            variant="ghost"
            size="sm"
            className={cn(ACTION, "bg-on-block/12")}
            aria-label={t("Tipo de lista: {name}", { name: kind.label })}
          >
            <Icon /> {kind.label} <ChevronDown />
          </Button>
        </ListKindMenu>
        <Button
          variant="ghost"
          size="icon"
          className={cn(ACTION, "-mr-2")}
          aria-label={note.pinned ? t("Desfijar lista") : t("Fijar lista")}
          onClick={() => togglePinNote(note.id)}
        >
          {note.pinned ? <PinOff /> : <Pin />}
        </Button>
      </div>
      <div className="min-w-0">
        <input
          ref={titleInput}
          value={title ?? list.title}
          maxLength={80}
          onChange={(event) => setTitle(event.target.value)}
          onBlur={saveTitle}
          onKeyDown={(event) => {
            if (event.key === "Enter") input.current?.focus();
          }}
          aria-label={t("Nombre de la lista")}
          className="w-full truncate rounded-md bg-transparent font-display text-2xl font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-block"
        />
        <p className="mt-0.5 text-sm font-medium" aria-live="polite">
          {rows.length === 0
            ? t("Lista vacía")
            : pending.length === 0
              ? kind.allDone
              : kind.progress(done.length, rows.length)}
        </p>
      </div>

      <form onSubmit={submit} className="mt-4 flex items-center gap-2">
        <input
          ref={input}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onPaste={(event) => {
            const pasted = event.clipboardData.getData("text");
            // Una lista pegada entra entera; un <input> normal juntaría las líneas.
            if (!/\n/.test(pasted.trim())) return;
            event.preventDefault();
            add(draft ? `${draft}\n${pasted}` : pasted);
          }}
          enterKeyHint="done"
          autoComplete="off"
          placeholder={kind.placeholder}
          aria-label={t("Añadir elemento")}
          className="h-11 min-w-0 flex-1 rounded-full bg-on-block/12 px-4 text-base font-medium placeholder:text-on-block/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-block"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!draft.trim()}
          aria-label={t("Añadir a la lista")}
          className={cn("size-11 shrink-0 bg-on-block hover:bg-on-block/85", kind.ink)}
        >
          <Plus strokeWidth={2.5} />
        </Button>
      </form>

      {rows.length > 0 && (
        <ul className="-mx-2 mt-3" aria-label={list.title}>
          {pending.map(row)}
          {done.map(row)}
        </ul>
      )}

      <div className="-mx-2 mt-3 flex flex-wrap items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          className={ACTION}
          onClick={() => {
            addTask({
              title: list.title,
              category: kind.category,
              priority: "media",
              dueDate: toISODate(new Date()),
            });
            toast.success(t("Añadida a tus tareas de hoy"), { description: list.title });
          }}
        >
          <ListPlus /> {t("Añadir a tareas")}
        </Button>
        {done.length > 0 && (
          <>
            <Button variant="ghost" size="sm" className={ACTION} onClick={clearDone}>
              <Eraser /> {kind.clear}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={ACTION}
              onClick={() =>
                save({ ...list, items: list.items.map((item) => ({ ...item, done: false })) })
              }
            >
              <RotateCcw /> {t("Desmarcar todo")}
            </Button>
          </>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          className={cn(ACTION, "ml-auto")}
          aria-label={t("Eliminar lista")}
          onClick={remove}
        >
          <Trash2 />
        </Button>
      </div>
    </article>
  );
}
