import { ChevronRight, Clock, MapPin } from "lucide-react";
import { useState } from "react";

import { UpcomingDialog } from "@/components/dashboard/upcoming-dialog";
import { useToday } from "@/hooks/use-today";
import {
  currentTimeString,
  dueDateLabel,
  formatCountdown,
  minutesUntil,
  shiftISODate,
  toISODate,
} from "@/lib/dates";
import { getUpcomingActivities } from "@/lib/planner";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { usePlanner } from "@/store/planner-store";

/** Highlights the very next activity, with a countdown. */
export function NextUpCard() {
  const { activities } = usePlanner();
  const today = useToday();
  const [open, setOpen] = useState(false);
  const upcoming = getUpcomingActivities(
    activities,
    today ? toISODate(today) : null,
    today ? currentTimeString(today) : null,
  );
  const next = upcoming[0];
  // La ventana solo lista los 7 días siguientes; la tarjeta puede mostrar uno más lejano.
  const limit = today ? shiftISODate(toISODate(today), 7) : null;
  const week = limit ? upcoming.filter((activity) => activity.date <= limit) : [];
  const more = week.length - (week[0] === next ? 1 : 0);
  const countdown =
    next && today ? formatCountdown(minutesUntil(next.date, next.start, today)) : null;

  return (
    <>
      <section
        onClick={week.length > 0 ? () => setOpen(true) : undefined}
        className={cn(
          "flex h-full min-h-56 flex-col justify-between gap-6 rounded-4xl bg-sun p-5 text-on-block sm:p-7",
          week.length > 0 && "cursor-pointer",
        )}
      >
        <p className="text-base font-bold">{t("Siguiente evento")}</p>
        {next ? (
          <div>
            <p className="font-display text-7xl font-extrabold leading-none tracking-[-0.04em] tabular-nums">
              {next.start}
            </p>
            <p className="mt-2 text-sm font-semibold">
              {dueDateLabel(next.date, today)}
              {countdown && ` · ${countdown}`}
            </p>
            <h3 className="mt-4 font-display text-3xl font-bold leading-[1.05]">{next.title}</h3>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium">
              {next.end && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5" />
                  {next.start} – {next.end}
                </span>
              )}
              {next.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5" />
                  {next.location}
                </span>
              )}
            </div>
            {week.length > 0 && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setOpen(true);
                }}
                className="mt-4 inline-flex cursor-pointer items-center gap-1 rounded-full text-sm font-bold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-block"
              >
                {more > 0 ? t("Ver {n} más", { n: more }) : t("Ver próximos")}
                <ChevronRight className="size-3.5" />
              </button>
            )}
          </div>
        ) : (
          <p className="font-display text-3xl font-bold leading-tight">
            {t("Sin más actividades. Disfruta.")}
          </p>
        )}
      </section>
      <UpcomingDialog open={open} onOpenChange={setOpen} upcoming={week} today={today} />
    </>
  );
}
