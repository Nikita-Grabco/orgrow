import { createFileRoute } from "@tanstack/react-router";
import { ListChecks, NotebookPen, Plus, Search, SearchX, X } from "lucide-react";
import { useRef, useState } from "react";

import { Chip } from "@/components/common/chip";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { ChecklistCard } from "@/components/notes/checklist-card";
import { ListKindMenu } from "@/components/notes/list-kind-menu";
import { NoteCard } from "@/components/notes/note-card";
import { NoteComposer } from "@/components/notes/note-composer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NOTE_KIND_IDS, NOTE_KINDS } from "@/config/categories";
import { LIST_KINDS } from "@/config/list-kinds";
import { parseChecklist, serializeChecklist } from "@/lib/checklist";
import { filterNotes, sortNotes } from "@/lib/planner";
import { usePlanner } from "@/store/planner-store";
import type { ListKind, NoteKind } from "@/types/planner";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/notas")({
  head: () => ({
    meta: [
      { title: t("Notas e ideas — Orgrow") },
      {
        name: "description",
        content:
          "Apunta ideas y cosas que quieres hacer algún día, sin fecha, para que no se te olviden.",
      },
      { property: "og:title", content: t("Notas e ideas — Orgrow") },
      {
        property: "og:description",
        content: "Ideas y pendientes sin fecha, para que no se te olviden.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NotesPage,
});

function NotesPage() {
  const { notes, addNote } = usePlanner();
  const [filter, setFilter] = useState<NoteKind | "todas" | "listas">("todas");
  // Momento en que se creó la última lista. Recibe el foco cuando el menú termina de cerrarse;
  // antes, el propio menú se lo quitaría.
  const created = useRef<number | null>(null);
  const [focusSince, setFocusSince] = useState<number | null>(null);
  const [query, setQuery] = useState("");

  const searching = query.trim().length > 0;
  // Los contadores de los chips respetan la búsqueda: muestran cuántas notas verás al elegirlos.
  const matching = sortNotes(filterNotes(notes, { query })).map((note) => ({
    note,
    list: parseChecklist(note.content),
  }));
  const allLists = matching.flatMap(({ note, list }) => (list ? [{ note, list }] : []));
  const plain = matching.filter(({ list }) => !list).map(({ note }) => note);
  const lists = filter === "todas" || filter === "listas" ? allLists : [];
  const visible = plain.filter((note) => filter === "todas" || note.kind === filter);

  function createList(kind: ListKind) {
    setQuery("");
    setFilter((current) => (current === "listas" ? current : "todas"));
    created.current = Date.now();
    // Si quedara la marca de una lista anterior, esta pediría el foco con el menú aún abierto.
    setFocusSince(null);
    addNote({
      content: serializeChecklist({ kind, title: LIST_KINDS[kind].title, items: [] }),
      kind: "por-hacer",
    });
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title={t("Notas e ideas")}
        description={t(
          "Lo que tienes en mente para algún día. Conviértelo en tarea cuando llegue el momento.",
        )}
        actions={
          <ListKindMenu
            align="end"
            onSelect={createList}
            onCloseAutoFocus={(event) => {
              if (created.current === null) return;
              event.preventDefault();
              setFocusSince(created.current);
              created.current = null;
            }}
          >
            <Button>
              <Plus /> {t("Nueva lista")}
            </Button>
          </ListKindMenu>
        }
      />

      <NoteComposer className="max-w-2xl" />

      <div className="relative max-w-2xl">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === "Escape" && setQuery("")}
          placeholder={t("Buscar en tus notas…")}
          aria-label={t("Buscar notas")}
          className="h-12 rounded-full border-transparent bg-card pl-11 pr-11 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("Borrar búsqueda")}
            className="absolute right-2 top-1/2 -translate-y-1/2"
            onClick={() => setQuery("")}
          >
            <X />
          </Button>
        )}
      </div>

      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
        <Chip selected={filter === "todas"} onClick={() => setFilter("todas")}>
          Todas <span className="opacity-70">{matching.length}</span>
        </Chip>
        <Chip selected={filter === "listas"} onClick={() => setFilter("listas")}>
          <ListChecks className="size-3" />
          {t("Listas")} <span className="opacity-70">{allLists.length}</span>
        </Chip>
        {NOTE_KIND_IDS.map((id) => {
          const Icon = NOTE_KINDS[id].icon;
          return (
            <Chip key={id} selected={filter === id} onClick={() => setFilter(id)}>
              <Icon className="size-3" />
              {NOTE_KINDS[id].label}
              <span className="opacity-70">{plain.filter((n) => n.kind === id).length}</span>
            </Chip>
          );
        })}
      </div>

      {lists.length > 0 && (
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          {lists.map(({ note, list }) => (
            <ChecklistCard
              key={note.id}
              note={note}
              list={list}
              isNew={focusSince !== null && note.createdAt >= focusSince}
            />
          ))}
        </div>
      )}

      {visible.length ? (
        <div className="columns-1 gap-4 sm:columns-2 xl:columns-3">
          {visible.map((n) => (
            <NoteCard key={n.id} note={n} />
          ))}
        </div>
      ) : lists.length > 0 ? null : searching ? (
        <EmptyState
          icon={<SearchX />}
          title={t("Sin resultados")}
          description={
            filter === "todas" || filter === "listas"
              ? t('Ninguna nota contiene "{q}".', { q: query.trim() })
              : t('Ninguna nota de este tipo contiene "{q}".', { q: query.trim() })
          }
        />
      ) : filter === "listas" ? (
        <EmptyState
          icon={<ListChecks />}
          title={t("Aún no tienes listas")}
          description={t(
            "Crea una para la compra, películas por ver o lo que quieras, y ve tachando.",
          )}
        />
      ) : (
        <EmptyState
          icon={<NotebookPen />}
          title={t("Aún no hay notas aquí")}
          description={t("Escribe arriba tu primera idea.")}
        />
      )}
    </div>
  );
}
