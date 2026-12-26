import { CalendarClock, Flag, Gift, ListChecks, Target } from "lucide-react";
import { useState, type ReactNode } from "react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { t } from "@/lib/i18n";
import { usePlanner } from "@/store/planner-store";

interface AddMenuProps {
  /** El botón que abre la hoja (se usa tal cual, con `asChild`). */
  children: ReactNode;
}

/** "¿Qué quieres añadir?": pregunta si es una tarea o una actividad antes de abrir su formulario. */
export function AddMenu({ children }: AddMenuProps) {
  const { openAddTask, openAddActivity, openAddSpecialDate, openAddGoal, openAddDayMark } =
    usePlanner();
  const [open, setOpen] = useState(false);

  const choose = (open: () => void) => {
    setOpen(false);
    open();
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent side="bottom" className="rounded-t-3xl pb-safe md:mx-auto md:max-w-md">
        <SheetHeader className="text-left">
          <SheetTitle>{t("¿Qué quieres añadir?")}</SheetTitle>
          <SheetDescription className="sr-only">
            {t("Elige si es una tarea, una actividad, una fecha importante o un objetivo.")}
          </SheetDescription>
        </SheetHeader>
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
            icon={<Gift className="size-5" />}
            title={t("Fecha importante")}
            hint={t("Cumpleaños o aniversario que se repite cada año")}
            onClick={() => choose(() => openAddSpecialDate())}
          />
          <ChoiceButton
            icon={<Flag className="size-5" />}
            title={t("Marcar días")}
            hint={t("Colorea uno o varios días: festivo, exámenes, vacaciones…")}
            onClick={() => choose(() => openAddDayMark())}
          />
          <ChoiceButton
            icon={<Target className="size-5" />}
            title={t("Objetivo")}
            hint={t("Una meta a largo plazo dividida en hitos")}
            onClick={() => choose(() => openAddGoal())}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

function ChoiceButton({
  icon,
  title,
  hint,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 cursor-pointer rounded-3xl bg-secondary p-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-block text-on-block">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block font-display text-lg font-bold leading-tight text-foreground">
          {title}
        </span>
        <span className="block text-sm text-muted-foreground">{hint}</span>
      </span>
    </button>
  );
}
