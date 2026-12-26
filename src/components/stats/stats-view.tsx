import { ChevronLeft, ChevronRight, Flame, Target, TrendingDown, TrendingUp } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { Chip } from "@/components/common/chip";
import { EmptyState } from "@/components/common/empty-state";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToday } from "@/hooks/use-today";
import {
  dayOfMonth,
  monthDatesISO,
  monthGridISO,
  monthLabel,
  shiftISOMonths,
  shortDateLabel,
  toISODate,
  weekdayInitials,
} from "@/lib/dates";
import {
  bestHabitStreak,
  dayStats,
  habitRanking,
  habitWeeklySeries,
  monthlyRates,
  monthWeekRates,
  perfectDayStreaks,
  rangeStats,
  rateLevel,
  weekdayRates,
} from "@/lib/habit-stats";
import { currentStreak, formatAmount, heatmapWeeks, indexLogs, type HeatLevel } from "@/lib/habits";
import { getLanguage, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { usePlanner } from "@/store/planner-store";

/** Literal class names so Tailwind can detect them. Only theme tokens. */
const LEVEL_CLASS: Record<HeatLevel, string> = {
  0: "bg-muted",
  1: "bg-primary/25",
  2: "bg-primary/50",
  3: "bg-primary/75",
  4: "bg-primary",
};

const RATE_CONFIG = {
  rate: { label: "%", color: "var(--primary)" },
} satisfies ChartConfig;

const AMOUNT_CONFIG = {
  total: { label: "Total", color: "var(--chart-2)" },
} satisfies ChartConfig;

function shortMonth(iso: string): string {
  return new Date(`${iso}T00:00:00`)
    .toLocaleDateString(getLanguage() === "en" ? "en" : "es", { month: "short" })
    .replace(".", "");
}

function pct(rate: number | null): string {
  return rate === null ? "—" : `${rate}%`;
}

type Mode = "mes" | "general";

export function StatsView() {
  const { habits, habitLogs, isReady } = usePlanner();
  const today = useToday();
  const todayISO = today ? toISODate(today) : null;
  const index = useMemo(() => indexLogs(habitLogs), [habitLogs]);
  const active = useMemo(() => habits.filter((habit) => !habit.archived), [habits]);

  const [mode, setMode] = useState<Mode>("mes");

  if (!isReady || !todayISO) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
      </div>
    );
  }

  if (active.length === 0) {
    return (
      <EmptyState
        icon={<Target />}
        title={t("Aún no hay estadísticas")}
        description={t("Crea un hábito y márcalo unos días: aquí verás cómo evoluciona.")}
      />
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex gap-2">
        <Chip selected={mode === "mes"} onClick={() => setMode("mes")}>
          {t("Este mes")}
        </Chip>
        <Chip selected={mode === "general"} onClick={() => setMode("general")}>
          {t("General")}
        </Chip>
      </div>

      {mode === "mes" ? (
        <MonthStats habits={active} index={index} todayISO={todayISO} />
      ) : (
        <GeneralStats habits={active} index={index} todayISO={todayISO} />
      )}
    </div>
  );
}

type Habits = ReturnType<typeof usePlanner>["habits"];
type Index = ReturnType<typeof indexLogs>;

interface SectionProps {
  habits: Habits;
  index: Index;
  todayISO: string;
}

/* -------------------------------------------------------------------------- */
/* Este mes                                                                   */
/* -------------------------------------------------------------------------- */

function MonthStats({ habits, index, todayISO }: SectionProps) {
  const [offset, setOffset] = useState(0);
  const anchor = shiftISOMonths(todayISO, -offset);
  const previous = shiftISOMonths(anchor, -1);

  const stats = useMemo(
    () => rangeStats(habits, index, monthDatesISO(anchor), todayISO),
    [habits, index, anchor, todayISO],
  );
  const before = useMemo(
    () => rangeStats(habits, index, monthDatesISO(previous), todayISO),
    [habits, index, previous, todayISO],
  );
  const weeks = useMemo(
    () => monthWeekRates(habits, index, todayISO, anchor),
    [habits, index, todayISO, anchor],
  );
  const streaks = useMemo(
    () => perfectDayStreaks(habits, index, todayISO),
    [habits, index, todayISO],
  );
  const ranking = useMemo(() => {
    const dates = monthDatesISO(anchor);
    return habits
      .filter((habit) => habit.frequency.type !== "weekly")
      .map((habit) => ({ habit, rate: rangeStats([habit], index, dates, todayISO).rate }))
      .sort((a, b) => (b.rate ?? -1) - (a.rate ?? -1));
  }, [habits, index, anchor, todayISO]);

  const delta = stats.rate !== null && before.rate !== null ? stats.rate - before.rate : null;
  const weekData = weeks.map((week, position) => ({
    label: t("Sem. {n}", { n: position + 1 }),
    rate: week.rate,
  }));

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className="size-10 rounded-full bg-card"
          aria-label={t("Mes anterior")}
          onClick={() => setOffset((value) => Math.min(value + 1, 23))}
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-10 rounded-full bg-card"
          aria-label={t("Mes siguiente")}
          disabled={offset === 0}
          onClick={() => setOffset((value) => Math.max(value - 1, 0))}
        >
          <ChevronRight />
        </Button>
        <p className="px-1 text-sm font-bold text-foreground">{monthLabel(anchor)}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <Kpi
          label={t("Cumplimiento del mes")}
          value={pct(stats.rate)}
          sub={
            delta === null ? (
              t("Sin datos del mes anterior")
            ) : (
              <span
                className={cn(
                  "inline-flex items-center gap-1",
                  delta >= 0 ? "text-primary" : "text-destructive",
                )}
              >
                {delta >= 0 ? (
                  <TrendingUp className="size-3.5" />
                ) : (
                  <TrendingDown className="size-3.5" />
                )}
                {t("{n} pts vs. mes anterior", { n: `${delta > 0 ? "+" : ""}${delta}` })}
              </span>
            )
          }
        />
        <Kpi
          label={t("Hábitos cumplidos")}
          value={String(stats.done)}
          sub={t("de {n} previstos", { n: stats.scheduled })}
        />
        <Kpi
          label={t("Racha de días perfectos")}
          value={String(streaks.current)}
          sub={t("Mejor: {n}", { n: streaks.best })}
          icon={<Flame className="size-4 text-primary" />}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
        <Card title={t("Calendario del mes")}>
          <MonthHeatmap habits={habits} index={index} anchor={anchor} todayISO={todayISO} />
        </Card>

        <Card title={t("Cumplimiento por semana")}>
          <ChartContainer config={RATE_CONFIG} className="aspect-auto h-52 w-full">
            <BarChart data={weekData} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} hide />
              <ChartTooltip
                content={<ChartTooltipContent hideLabel formatter={percentFormatter} />}
              />
              <Bar dataKey="rate" fill="var(--color-rate)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </Card>
      </div>

      <Card title={t("Por hábito")}>
        <RankingList items={ranking} />
      </Card>
    </div>
  );
}

function MonthHeatmap({ habits, index, anchor, todayISO }: SectionProps & { anchor: string }) {
  const month = anchor.slice(0, 7);
  const dates = monthGridISO(anchor);
  const rows = dates.length / 7;
  const lastRow = dates.slice(-7).every((date) => date.slice(0, 7) !== month) ? rows - 1 : rows;

  return (
    <div className="mx-auto max-w-sm space-y-2">
      <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-muted-foreground">
        {weekdayInitials().map((initial, position) => (
          <span key={position}>{initial}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {dates.slice(0, lastRow * 7).map((date) => {
          const inMonth = date.slice(0, 7) === month;
          if (!inMonth) return <span key={date} />;
          const stats = dayStats(habits, index, date);
          const future = date > todayISO;
          const level = future ? null : rateLevel(stats.rate);
          return (
            <div
              key={date}
              title={`${shortDateLabel(date)}: ${future ? "—" : `${stats.done}/${stats.scheduled}`}`}
              className={cn(
                "flex aspect-square items-center justify-center rounded-lg text-[11px] font-semibold tabular-nums",
                level === null ? "bg-muted/40 text-muted-foreground/60" : LEVEL_CLASS[level],
                level !== null && level >= 3 ? "text-primary-foreground" : "text-foreground",
                date === todayISO && "ring-2 ring-foreground/60",
              )}
            >
              {dayOfMonth(date)}
            </div>
          );
        })}
      </div>
      <HeatLegend />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* General                                                                    */
/* -------------------------------------------------------------------------- */

function GeneralStats({ habits, index, todayISO }: SectionProps) {
  const [months, setMonths] = useState<6 | 12>(12);
  const [habitId, setHabitId] = useState<string | null>(null);

  const monthly = useMemo(
    () => monthlyRates(habits, index, todayISO, months),
    [habits, index, todayISO, months],
  );
  const streaks = useMemo(
    () => perfectDayStreaks(habits, index, todayISO),
    [habits, index, todayISO],
  );
  const weekdays = useMemo(
    () => weekdayRates(habits, index, todayISO, 90),
    [habits, index, todayISO],
  );
  const ranking = useMemo(() => habitRanking(habits, index, todayISO), [habits, index, todayISO]);

  const withData = monthly.filter((month) => month.rate !== null);
  const average = withData.length
    ? Math.round(withData.reduce((sum, month) => sum + (month.rate ?? 0), 0) / withData.length)
    : null;
  const totalDone = monthly.reduce((sum, month) => sum + month.done, 0);

  const monthData = monthly.map((month) => ({ label: shortMonth(month.anchor), rate: month.rate }));
  const weekdayData = weekdays.map((day, position) => ({
    label: weekdayInitials()[position] ?? "",
    rate: day.rate,
  }));
  const ranked = weekdays.filter((day) => day.rate !== null);
  const bestDay = ranked.length
    ? ranked.reduce((a, b) => ((b.rate ?? 0) > (a.rate ?? 0) ? b : a))
    : null;
  const worstDay = ranked.length
    ? ranked.reduce((a, b) => ((b.rate ?? 0) < (a.rate ?? 0) ? b : a))
    : null;
  const dayNames = [
    t("lunes"),
    t("martes"),
    t("miércoles"),
    t("jueves"),
    t("viernes"),
    t("sábado"),
    t("domingo"),
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <Kpi
          label={t("Media mensual")}
          value={pct(average)}
          sub={t("Últimos {n} meses", { n: months })}
        />
        <Kpi
          label={t("Hábitos cumplidos")}
          value={String(totalDone)}
          sub={t("Últimos {n} meses", { n: months })}
        />
        <Kpi
          label={t("Racha de días perfectos")}
          value={String(streaks.current)}
          sub={t("Récord: {n}", { n: streaks.best })}
          icon={<Flame className="size-4 text-primary" />}
        />
      </div>

      <Card
        title={t("Evolución mensual")}
        action={
          <div className="flex gap-2">
            <Chip selected={months === 6} onClick={() => setMonths(6)}>
              {t("6 meses")}
            </Chip>
            <Chip selected={months === 12} onClick={() => setMonths(12)}>
              {t("12 meses")}
            </Chip>
          </div>
        }
      >
        <ChartContainer config={RATE_CONFIG} className="aspect-auto h-56 w-full">
          <BarChart data={monthData} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} interval={0} />
            <YAxis domain={[0, 100]} hide />
            <ChartTooltip
              content={<ChartTooltipContent hideLabel formatter={percentFormatter} />}
            />
            <Bar dataKey="rate" fill="var(--color-rate)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </Card>

      <Card title={t("Mapa del último año")}>
        <YearHeatmap habits={habits} index={index} todayISO={todayISO} />
      </Card>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
        <Card title={t("Por día de la semana")} hint={t("Últimos 90 días")}>
          <ChartContainer config={RATE_CONFIG} className="aspect-auto h-44 w-full">
            <BarChart data={weekdayData} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} hide />
              <ChartTooltip
                content={<ChartTooltipContent hideLabel formatter={percentFormatter} />}
              />
              <Bar dataKey="rate" fill="var(--color-rate)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
          {bestDay && worstDay && bestDay.weekday !== worstDay.weekday && (
            <p className="mt-3 text-xs text-muted-foreground">
              {t("Mejor día: {best} · Más flojo: {worst}", {
                best: dayNames[bestDay.weekday] ?? "",
                worst: dayNames[worstDay.weekday] ?? "",
              })}
            </p>
          )}
        </Card>

        <Card title={t("Ranking de hábitos")} hint={t("Últimos 30 días")}>
          <RankingList items={ranking} />
        </Card>
      </div>

      <HabitDetail
        habits={habits}
        index={index}
        todayISO={todayISO}
        habitId={habitId}
        onSelect={setHabitId}
      />
    </div>
  );
}

function YearHeatmap({ habits, index, todayISO }: SectionProps) {
  const weeks = heatmapWeeks(todayISO, 53);
  return (
    <div className="space-y-2">
      <div className="overflow-x-auto pb-1">
        <div
          className="grid min-w-[36rem] grid-flow-col gap-[3px]"
          style={{
            gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
            gridTemplateRows: "repeat(7, minmax(0, 1fr))",
          }}
          role="group"
          aria-label={t("Cumplimiento diario del último año")}
        >
          {weeks.flatMap((week) =>
            week.map((date) => {
              if (date > todayISO) return <span key={date} className="aspect-square" />;
              const stats = dayStats(habits, index, date);
              const level = rateLevel(stats.rate);
              return (
                <span
                  key={date}
                  title={`${shortDateLabel(date)}: ${stats.done}/${stats.scheduled}`}
                  className={cn(
                    "aspect-square w-full rounded-[3px]",
                    level === null ? "bg-muted/40" : LEVEL_CLASS[level],
                    date === todayISO && "ring-1 ring-foreground/60",
                  )}
                />
              );
            }),
          )}
        </div>
      </div>
      <HeatLegend />
    </div>
  );
}

function HabitDetail({
  habits,
  index,
  todayISO,
  habitId,
  onSelect,
}: SectionProps & { habitId: string | null; onSelect: (id: string) => void }) {
  const habit = habits.find((item) => item.id === habitId) ?? habits[0];
  const [metric, setMetric] = useState<"rate" | "total">("rate");

  const series = useMemo(
    () => (habit ? habitWeeklySeries(habit, index, todayISO, 12) : []),
    [habit, index, todayISO],
  );
  if (!habit) return null;

  const streak = currentStreak(habit, index, todayISO);
  const best = bestHabitStreak(habit, index, todayISO);
  const weeklyRates = series
    .map((week) => week.rate)
    .filter((value): value is number => value !== null);
  const average = weeklyRates.length
    ? Math.round(weeklyRates.reduce((sum, value) => sum + value, 0) / weeklyRates.length)
    : null;
  const total = series.reduce((sum, week) => sum + week.total, 0);
  const showAmount = habit.kind !== "check" && metric === "total";
  const data = series.map((week) => ({
    label: shortDateLabel(week.start).split(" ").slice(1).join(" "),
    rate: week.rate,
    total: week.total,
  }));

  return (
    <Card title={t("Detalle por hábito")} hint={t("Últimas 12 semanas")}>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {habits.map((item) => (
            <Chip key={item.id} selected={item.id === habit.id} onClick={() => onSelect(item.id)}>
              {item.name}
            </Chip>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MiniStat label={t("Media semanal")} value={pct(average)} />
          <MiniStat
            label={habit.kind === "check" ? t("Días hechos") : t("Total")}
            value={habit.kind === "check" ? String(total) : formatAmount(habit, total)}
          />
          <MiniStat
            label={t("Racha actual")}
            value={habit.frequency.type === "weekly" ? "—" : String(streak)}
          />
          <MiniStat
            label={t("Mejor racha")}
            value={habit.frequency.type === "weekly" ? "—" : String(best)}
          />
        </div>

        {habit.kind !== "check" && (
          <div className="flex gap-2">
            <Chip selected={metric === "rate"} onClick={() => setMetric("rate")}>
              {t("Cumplimiento")}
            </Chip>
            <Chip selected={metric === "total"} onClick={() => setMetric("total")}>
              {t("Cantidad")}
            </Chip>
          </div>
        )}

        {showAmount ? (
          <ChartContainer config={AMOUNT_CONFIG} className="aspect-auto h-48 w-full">
            <BarChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis hide />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    hideLabel
                    formatter={(value) => (
                      <span className="font-semibold">{formatAmount(habit, Number(value))}</span>
                    )}
                  />
                }
              />
              <Bar dataKey="total" fill="var(--color-total)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        ) : (
          <ChartContainer config={RATE_CONFIG} className="aspect-auto h-48 w-full">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="statsRateFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-rate)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--color-rate)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis domain={[0, 100]} hide />
              <ChartTooltip
                content={<ChartTooltipContent hideLabel formatter={percentFormatter} />}
              />
              <Area
                dataKey="rate"
                type="monotone"
                stroke="var(--color-rate)"
                strokeWidth={2}
                fill="url(#statsRateFill)"
                connectNulls
              />
            </AreaChart>
          </ChartContainer>
        )}
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/* Piezas comunes                                                             */
/* -------------------------------------------------------------------------- */

function percentFormatter(value: unknown): ReactNode {
  return (
    <span className="font-semibold tabular-nums">
      {value === null || value === undefined ? "—" : `${String(value)}%`}
    </span>
  );
}

function Card({
  title,
  hint,
  action,
  children,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="surface space-y-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">{title}</h2>
        {action ?? (hint && <p className="text-xs font-medium text-muted-foreground">{hint}</p>)}
      </div>
      {children}
    </section>
  );
}

function Kpi({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="surface space-y-2 p-5 sm:p-6">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
        {icon}
        {label}
      </p>
      <p className="font-display text-5xl font-extrabold leading-none tracking-tight tabular-nums text-foreground">
        {value}
      </p>
      <p className="text-xs font-medium text-muted-foreground">{sub}</p>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-secondary px-4 py-3">
      <p className="text-[11px] font-semibold text-muted-foreground">{label}</p>
      <p className="font-display text-2xl font-bold tabular-nums text-foreground">{value}</p>
    </div>
  );
}

function HeatLegend() {
  return (
    <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
      <span>{t("Menos")}</span>
      {([0, 1, 2, 3, 4] as const).map((level) => (
        <span key={level} className={cn("size-2.5 rounded-[3px]", LEVEL_CLASS[level])} />
      ))}
      <span>{t("Más")}</span>
    </div>
  );
}

function RankingList({
  items,
}: {
  items: { habit: { id: string; name: string }; rate: number | null }[];
}) {
  if (items.length === 0) return null;
  return (
    <ul className="space-y-3">
      {items.map(({ habit, rate }) => (
        <li key={habit.id} className="space-y-1">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-semibold text-foreground">{habit.name}</span>
            <span className="shrink-0 text-xs font-bold tabular-nums text-muted-foreground">
              {pct(rate)}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${rate ?? 0}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
