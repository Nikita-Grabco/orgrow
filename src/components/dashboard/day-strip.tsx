import { CATEGORIES } from "@/config/categories";
import { t } from "@/lib/i18n";
import { layoutDayStrip } from "@/lib/day-strip";
import { cn } from "@/lib/utils";
import { usePlanner } from "@/store/planner-store";
import type { Activity } from "@/types/planner";

const LANE_PX = 38;

/** El día de un vistazo: cada actividad a su hora, con la línea de ahora. */
export function DayStrip({
  activities,
  nowMinutes,
}: {
  activities: Activity[];
  nowMinutes: number | null;
}) {
  const { openEditActivity } = usePlanner();
  const { blocks, lanes, hours, position } = layoutDayStrip(activities);
  const now = nowMinutes === null ? null : position(nowMinutes);

  return (
    <div
      className="rounded-3xl bg-on-block px-4 pb-2.5 pt-3"
      role="group"
      aria-label={t("Tu día por horas")}
    >
      <div className="relative" style={{ height: lanes * LANE_PX }}>
        {hours.map((hour) => (
          <span
            key={hour}
            aria-hidden="true"
            className="absolute inset-y-0 w-px bg-block/20"
            style={{ left: `${position(hour * 60)}%` }}
          />
        ))}
        {blocks.map(({ activity, left, width, lane }) => {
          const Icon = CATEGORIES[activity.category].icon;
          return (
            <button
              key={activity.id}
              type="button"
              onClick={() => openEditActivity(activity.id)}
              title={`${activity.start} ${activity.title}`}
              aria-label={`${activity.start} ${activity.title}`}
              className={cn(
                "absolute h-8 cursor-pointer overflow-hidden rounded-lg px-1 sm:px-2 text-left text-xs font-bold text-on-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sun",
                CATEGORIES[activity.category].dot,
              )}
              style={{ left: `${left}%`, width: `${width}%`, top: lane * LANE_PX + 3 }}
            >
              {width < 10 ? (
                <Icon className="mx-auto size-4" aria-hidden="true" />
              ) : (
                <>
                  <Icon className="mx-auto size-4 sm:hidden" aria-hidden="true" />
                  <span className="hidden truncate sm:block">{activity.title}</span>
                </>
              )}
            </button>
          );
        })}
        {now !== null && now >= 0 && now <= 100 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-1 w-0.5 rounded-full bg-sun"
            style={{ left: `${now}%` }}
          />
        )}
      </div>
      <div className="relative mt-1.5 h-4" aria-hidden="true">
        {hours.map((hour, i) => (
          <span
            key={hour}
            className={cn(
              "absolute text-[11px] font-semibold tabular-nums text-block",
              i === hours.length - 1 ? "-translate-x-full" : i > 0 && "-translate-x-1/2",
            )}
            style={{ left: `${position(hour * 60)}%` }}
          >
            {hour}h
          </span>
        ))}
      </div>
    </div>
  );
}
