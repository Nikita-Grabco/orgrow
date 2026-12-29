import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CalendarClock, ListChecks, NotebookPen, Repeat, Target } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LIST_KIND_IDS, LIST_KINDS } from "@/config/list-kinds";
import { focusNewList, useCreateList } from "@/hooks/use-new-list";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { usePlanner } from "@/store/planner-store";
import type { ListKind } from "@/types/planner";

interface AddMenuProps {
  /** El botón que abre la hoja (se usa tal cual, con `asChild`). */
  children: ReactNode;
}

/** "¿Qué quieres añadir?": abre el formulario elegido; una lista pregunta antes de qué es. */
export function AddMenu({ children }: AddMenuProps) {
  const { openAddTask, openAddActivity, openAddHabit, openAddGoal } = usePlanner();
  const createList = useCreateList();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [pickingList, setPickingList] = useState(false);
  const created = useRef<number | null>(null);

  const choose = (open: () => void) => {
    setOpen(false);
    open();
  };

  const chooseList = (kind: ListKind) => {
    setOpen(false);
    created.current = createList(kind);
    void navigate({ to: "/notas" });
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (next) setPickingList(false);
        setOpen(next);
      }}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent
        side="bottom"
        className="rounded-t-3xl pb-safe md:mx-auto md:max-w-md"
        onCloseAutoFocus={(event) => {
          if (created.current === null) return;
          event.preventDefault();
          focusNewList(created.current);
          created.current = null;
        }}
      >
        <SheetHeader className="text-left">
          <SheetTitle>
            {pickingList ? t("¿De qué es la lista?") : t("¿Qué quieres añadir?")}
          </SheetTitle>
          <SheetDescription className="sr-only">
            {pickingList
              ? t("Elige el tipo de lista.")
              : t("Elige si es una tarea, una actividad, un hábito, una lista o un objetivo.")}
          </SheetDescription>
        </SheetHeader>
        {pickingList ? (
          <div className="mt-4 grid gap-2">
            {LIST_KIND_IDS.map((id) => {
              const { icon: Icon, block, label } = LIST_KINDS[id];
              return (
                <ChoiceButton
                  key={id}
                  icon={<Icon className="size-5" />}
                  block={block}
                  title={label}
                  onClick={() => chooseList(id)}
                />
              );
            })}
            <Button
              variant="ghost"
              className="justify-self-start"
              onClick={() => setPickingList(false)}
            >
              <ArrowLeft /> {t("Volver")}
            </Button>
          </div>
        ) : (
          <div className="mt-4 grid gap-2">
            <ChoiceButton
              icon={<ListChecks className="size-5" />}
              title={t("Tarea")}
              hint={t("Algo por hacer, con fecha límite y prioridad")}
              onClick={() => choose(() => openAddTask())}
            />
            <ChoiceButton
              icon={<CalendarClock className="size-5" />}
              title={t("Actividad")}
              hint={t("Un evento con hora de inicio y fin, o lugar")}
              onClick={() => choose(() => openAddActivity())}
            />
            <ChoiceButton
              icon={<Repeat className="size-5" />}
              title={t("Hábito")}
              hint={t("Algo que quieres repetir, con su racha y progreso")}
              onClick={() => choose(() => openAddHabit())}
            />
            <ChoiceButton
              icon={<NotebookPen className="size-5" />}
              title={t("Lista")}
              hint={t("La compra, películas por ver o lo que quieras ir tachando")}
              onClick={() => setPickingList(true)}
            />
            <ChoiceButton
              icon={<Target className="size-5" />}
              title={t("Objetivo")}
              hint={t("Una meta a largo plazo dividida en hitos")}
              onClick={() => choose(() => openAddGoal())}
            />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function ChoiceButton({
  icon,
  title,
  hint,
  block = "bg-block",
  onClick,
}: {
  icon: ReactNode;
  title: string;
  hint?: string;
  /** Color de fondo del icono. */
  block?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 cursor-pointer rounded-3xl bg-secondary p-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span
        className={cn("grid size-12 shrink-0 place-items-center rounded-2xl text-on-block", block)}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block font-display text-lg font-bold leading-tight text-foreground">
          {title}
        </span>
        {hint && <span className="block text-sm text-muted-foreground">{hint}</span>}
      </span>
    </button>
  );
}
