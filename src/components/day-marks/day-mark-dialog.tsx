import { Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Chip } from "@/components/common/chip";
import { confirmDelete } from "@/components/common/confirm-delete";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MARK_COLOR_IDS, MARK_COLORS } from "@/config/day-marks";
import { useToday } from "@/hooks/use-today";
import { isValidISODate, toISODate } from "@/lib/dates";
import { clampEnd, markLength } from "@/lib/day-marks";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { usePlanner } from "@/store/planner-store";
import type { DayMark, MarkColorId, NewDayMarkInput } from "@/types/planner";

/** Nombres que se usan a menudo: un toque y se rellena el título. */
const SUGGESTIONS = ["Festivo", "Vacaciones", "Semana de exámenes", "Viaje"] as const;

interface FormProps {
  mode: "create" | "edit";
  mark?: DayMark | undefined;
  initialDate: string;
  onSubmit: (input: NewDayMarkInput) => void;
  onDelete?: (() => void) | undefined;
}

function DayMarkForm({ mode, mark, initialDate, onSubmit, onDelete }: FormProps) {
  const [title, setTitle] = useState(mark?.title ?? "");
  const [color, setColor] = useState<MarkColorId>(mark?.color ?? "violeta");
  const [start, setStart] = useState(mark?.startDate ?? initialDate);
  const [end, setEnd] = useState(mark?.endDate ?? initialDate);

  const startValid = isValidISODate(start);
  const endValid = isValidISODate(end);
  const rangeInvalid = startValid && endValid && end < start;
  const days =
    startValid && endValid && !rangeInvalid ? markLength({ startDate: start, endDate: end }) : 0;
  const tooLong = days > 367;
  const canSave = title.trim() !== "" && startValid && endValid && !rangeInvalid && !tooLong;

  function changeStart(value: string) {
    setStart(value);
    // Si el fin quedaba antes del nuevo inicio, se arrastra con él.
    if (isValidISODate(value) && (!isValidISODate(end) || end < value)) setEnd(value);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSave) return;
    onSubmit({ title: title.trim(), color, startDate: start, endDate: clampEnd(start, end) });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        autoFocus
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder={t("Ej.: Semana de exámenes")}
        aria-label={t("Nombre")}
        maxLength={80}
        className="h-12 rounded-xl text-base"
      />

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((name) => (
          <Chip key={name} selected={title === t(name)} onClick={() => setTitle(t(name))}>
            {t(name)}
          </Chip>
        ))}
      </div>

      <div className="space-y-2">
        <p className="eyebrow">{t("Color")}</p>
        <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label={t("Color")}>
          {MARK_COLOR_IDS.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={color === id}
              aria-label={MARK_COLORS[id].label}
              title={MARK_COLORS[id].label}
              onClick={() => setColor(id)}
              className={cn(
                "size-8 cursor-pointer rounded-full transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                MARK_COLORS[id].dot,
                color === id
                  ? "scale-110 ring-2 ring-foreground/70 ring-offset-2 ring-offset-background"
                  : "opacity-80 hover:opacity-100",
              )}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="space-y-2">
          <p className="eyebrow">{t("Desde")}</p>
          <Input
            type="date"
            value={start}
            onChange={(event) => changeStart(event.target.value)}
            aria-label={t("Primer día")}
            className="h-10 w-44 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <p className="eyebrow">{t("Hasta")}</p>
          <Input
            type="date"
            value={end}
            min={startValid ? start : undefined}
            onChange={(event) => setEnd(event.target.value)}
            aria-label={t("Último día")}
            className="h-10 w-44 rounded-xl"
          />
        </div>
      </div>

      {(rangeInvalid || tooLong) && (
        <p role="alert" className="text-xs font-semibold text-priority-high">
          {rangeInvalid
            ? t("El último día no puede ser anterior al primero.")
            : t("Una marca puede cubrir como mucho un año.")}
        </p>
      )}
      {canSave && days > 1 && (
        <p className="text-xs font-medium text-muted-foreground">
          {t("{n} días seguidos", { n: days })}
        </p>
      )}

      <DialogFooter className="gap-2 pt-2 sm:gap-2">
        {mode === "edit" && onDelete && (
          <Button type="button" variant="ghost" onClick={onDelete} className="sm:mr-auto">
            <Trash2 /> {t("Eliminar")}
          </Button>
        )}
        <Button type="submit" disabled={!canSave}>
          {mode === "edit" ? t("Guardar cambios") : t("Añadir marca")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function DayMarkDialog() {
  const { dayMarks, addDayMark, editDayMark, deleteDayMark, dayMarkDialog, setDayMarkDialogOpen } =
    usePlanner();
  const today = useToday();
  const { open, mode, markId, date } = dayMarkDialog;
  const editing = mode === "edit" ? dayMarks.find((item) => item.id === markId) : undefined;
  const initialDate = date ?? (today ? toISODate(today) : "");

  useEffect(() => {
    if (open && mode === "edit" && !editing) setDayMarkDialogOpen(false);
  }, [open, mode, editing, setDayMarkDialogOpen]);

  function handleSubmit(input: NewDayMarkInput) {
    if (mode === "edit" && editing) {
      editDayMark(editing.id, input);
      toast.success(t("Marca actualizada"), { description: input.title });
    } else {
      addDayMark(input);
      toast.success(t("Marca añadida"), { description: input.title });
    }
    setDayMarkDialogOpen(false);
  }

  function handleDelete() {
    if (!editing) return;
    confirmDelete({
      title: t("¿Eliminar esta marca?"),
      description: editing.title,
      onConfirm: () => {
        deleteDayMark(editing.id);
        toast.success(t("Marca eliminada"), { description: editing.title });
        setDayMarkDialogOpen(false);
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={setDayMarkDialogOpen}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg sm:rounded-3xl">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-2xl font-semibold">
            {mode === "edit" ? t("Editar marca") : t("Marcar días")}
          </DialogTitle>
          <DialogDescription>
            {t("Colorea uno o varios días en el calendario: un festivo, vacaciones, exámenes…")}
          </DialogDescription>
        </DialogHeader>

        <DayMarkForm
          key={`${mode}:${markId ?? "new"}:${date ?? ""}`}
          mode={mode}
          mark={editing}
          initialDate={initialDate}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
        />
      </DialogContent>
    </Dialog>
  );
}
