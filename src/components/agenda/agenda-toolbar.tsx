import { ChevronLeft, ChevronRight } from "lucide-react";

import { Chip } from "@/components/common/chip";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";

export type AgendaViewId = "dia" | "semana" | "mes";

const VIEWS: { id: AgendaViewId; label: string }[] = [
  { id: "dia", label: t("Día") },
  { id: "semana", label: t("Semana") },
  { id: "mes", label: t("Mes") },
];

interface AgendaToolbarProps {
  label: string;
  view: AgendaViewId;
  onViewChange: (view: AgendaViewId) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  isToday: boolean;
}

/** Navigation and view switcher shared by the three agenda views. */
export function AgendaToolbar({
  label,
  view,
  onViewChange,
  onPrev,
  onNext,
  onToday,
  isToday,
}: AgendaToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className="size-10 bg-card"
          aria-label={t("Anterior")}
          onClick={onPrev}
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-10 bg-card"
          aria-label={t("Siguiente")}
          onClick={onNext}
        >
          <ChevronRight />
        </Button>
        <p className="min-w-0 flex-1 truncate px-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {label}
        </p>
        {!isToday && <Chip onClick={onToday}>{t("Hoy")}</Chip>}
      </div>

      <div className="flex shrink-0 items-center gap-1 rounded-full self-start bg-card p-1 sm:self-auto">
        {VIEWS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onViewChange(item.id)}
            aria-pressed={view === item.id}
            className={
              view === item.id
                ? "cursor-pointer rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background"
                : "cursor-pointer rounded-full px-5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            }
          >
            {t(item.label)}
          </button>
        ))}
      </div>
    </div>
  );
}
