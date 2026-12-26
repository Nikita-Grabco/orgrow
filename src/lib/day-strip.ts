import { timeToMinutes } from "@/lib/time";
import type { Activity } from "@/types/planner";

/** Una actividad sin hora de fin (o muy corta) ocupa al menos esto, para poder pulsarla. */
const MIN_MINUTES = 60;

/** Coloca las actividades de un día en una tira horizontal; las que se pisan van en otra fila. */
export function layoutDayStrip(activities: Activity[]) {
  const starts = activities.map((a) => timeToMinutes(a.start));
  const ends = activities.map((a) => timeToMinutes(a.end ?? a.start) + (a.end ? 0 : MIN_MINUTES));
  // De 8 a 22 h, y se estira en tramos de 2 horas si hay algo antes o después.
  const firstHour = Math.min(8, ...starts.map((m) => Math.floor(m / 120) * 2));
  const lastHour = Math.min(24, Math.max(22, ...ends.map((m) => Math.ceil(m / 120) * 2)));
  const from = firstHour * 60;
  const to = lastHour * 60;
  const span = to - from;
  const position = (minutes: number) => ((minutes - from) / span) * 100;

  const laneEnds: number[] = [];
  const blocks = [...activities]
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((activity) => {
      const realStart = timeToMinutes(activity.start);
      const realEnd = activity.end ? timeToMinutes(activity.end) : realStart;
      const start = Math.min(realStart, to - MIN_MINUTES);
      const end = Math.min(to, Math.max(realEnd, start + MIN_MINUTES));
      let lane = laneEnds.findIndex((laneEnd) => laneEnd <= start);
      if (lane === -1) lane = laneEnds.length;
      laneEnds[lane] = end;
      return { activity, lane, left: position(start), width: position(end) - position(start) };
    });

  const hours: number[] = [];
  for (let hour = firstHour; hour <= lastHour; hour += 2) hours.push(hour);

  return { blocks, lanes: Math.max(1, laneEnds.length), hours, position };
}
