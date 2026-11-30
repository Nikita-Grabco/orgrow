import { ListChecks } from "lucide-react";

import { SectionCard } from "@/components/common/section-card";
import { DayPlan } from "@/components/day/day-plan";

interface DayViewProps {
  dateISO: string | null;
  label: string;
}

/** A single day, planned from top to bottom (tasks and activities together). */
export function DayView({ dateISO, label }: DayViewProps) {
  return (
    <SectionCard title={`Mi día · ${label}`} icon={<ListChecks />}>
      <DayPlan dateISO={dateISO} />
    </SectionCard>
  );
}
