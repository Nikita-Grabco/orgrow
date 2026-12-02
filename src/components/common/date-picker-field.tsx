import { CalendarDays } from "lucide-react";
import { useState } from "react";

import { Chip } from "@/components/common/chip";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { dueDateLabel, isoFromOffset, isValidISODate, parseISODate, toISODate } from "@/lib/dates";
import { t } from "@/lib/i18n";

interface DatePickerFieldProps {
  value: string | null;
  onChange: (value: string | null) => void;
  /** `useToday()`: null while the date is unknown (server render). */
  today: Date | null;
  /** Show the "Sin fecha" chip. Tasks allow it; activities always have a day. */
  allowEmpty?: boolean;
  /** Momentos mostrados en el calendario al abrirse (por defecto, el día elegido). */
  defaultMonth?: Date | undefined;
}

/**
 * Quick chips (Hoy / Mañana / Sin fecha) plus a date picker: the shadcn calendar in a popover on
 * large screens and the system date picker on phones. En el iPhone el popover se abría debajo del
 * teclado y no se podía usar; el selector nativo siempre aparece encima y funciona con el dedo.
 */
export function DatePickerField({
  value,
  onChange,
  today,
  allowEmpty = true,
  defaultMonth,
}: DatePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();
  const todayISO = isoFromOffset(0, today);
  const tomorrowISO = isoFromOffset(1, today);
  const isCustom = value !== null && value !== todayISO && value !== tomorrowISO;
  const selected = value && isValidISODate(value) ? parseISODate(value) : undefined;
  const initialMonth = defaultMonth ?? selected;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Chip
        selected={value !== null && value === todayISO}
        disabled={!today}
        onClick={() => onChange(todayISO)}
      >
        {t("Hoy")}
      </Chip>
      <Chip
        selected={value !== null && value === tomorrowISO}
        disabled={!today}
        onClick={() => onChange(tomorrowISO)}
      >
        {t("Mañana")}
      </Chip>
      {allowEmpty && (
        <Chip selected={value === null} onClick={() => onChange(null)}>
          {t("Sin fecha")}
        </Chip>
      )}

      {isMobile ? (
        <label
          className={cn(
            "relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-muted-foreground transition-all focus-within:ring-2 focus-within:ring-ring",
            isCustom && "border-primary bg-primary text-primary-foreground",
          )}
        >
          <CalendarDays className="size-3" />
          {isCustom ? dueDateLabel(value, today) : t("Elegir fecha")}
          <input
            type="date"
            value={value && isValidISODate(value) ? value : ""}
            aria-label={t("Elegir una fecha")}
            onChange={(event) => {
              const next = event.target.value;
              if (isValidISODate(next)) onChange(next);
              else if (allowEmpty) onChange(null);
            }}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      ) : (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Chip selected={isCustom} aria-label={t("Elegir una fecha")}>
              <CalendarDays className="size-3" />
              {isCustom ? dueDateLabel(value, today) : t("Elegir fecha")}
            </Chip>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-0">
            <Calendar
              mode="single"
              autoFocus
              selected={selected}
              {...(initialMonth ? { defaultMonth: initialMonth } : {})}
              onSelect={(date) => {
                onChange(date ? toISODate(date) : null);
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
