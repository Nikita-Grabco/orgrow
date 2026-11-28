import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Target,
  TrendingDown,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { SectionCard } from "@/components/common/section-card";
import { CumulativeChart, ExpenseDonut } from "@/components/money/money-charts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryFor } from "@/config/money";
import { useToday } from "@/hooks/use-today";
import { monthLabel, shortDateLabel, toISODate } from "@/lib/dates";
import { t } from "@/lib/i18n";
import {
  cumulativeExpenseSeries,
  expenseChangePercent,
  forecastMonth,
  formatMoney,
  groupByDay,
  inMonth,
  monthKeyOf,
  shiftMonthKey,
  summarize,
} from "@/lib/money";
import { cn } from "@/lib/utils";
import { useMoney } from "@/store/money-store";

function StatCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone: "income" | "expense" | "balance";
}) {
  return (
    <div className="surface min-w-0 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="eyebrow">{label}</p>
        <span
          className={cn(
            "grid size-7 place-items-center rounded-full [&_svg]:size-4",
            tone === "income" && "bg-health-soft text-health-ink",
            tone === "expense" && "bg-priority-high/15 text-priority-high",
            tone === "balance" && "bg-primary-soft text-primary",
          )}
        >
          {icon}
        </span>
      </div>
      <p className="mt-2 truncate font-display text-2xl font-semibold tabular-nums text-foreground sm:text-3xl">
        {value}
      </p>
    </div>
  );
}

/** Mes con flechas; el botón central vuelve al mes actual. */
function MonthNav({
  monthKey,
  currentKey,
  onChange,
}: {
  monthKey: string;
  currentKey: string | null;
  onChange: (key: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        onClick={() => onChange(shiftMonthKey(monthKey, -1))}
        aria-label={t("Mes anterior")}
      >
        <ChevronLeft />
      </Button>
      <p className="min-w-40 text-center font-display text-xl font-semibold text-foreground">
        {monthLabel(`${monthKey}-01`)}
      </p>
      <Button
        variant="outline"
        size="icon"
        onClick={() => onChange(shiftMonthKey(monthKey, 1))}
        aria-label={t("Mes siguiente")}
      >
        <ChevronRight />
      </Button>
      {currentKey && monthKey !== currentKey && (
        <Button variant="ghost" size="sm" onClick={() => onChange(currentKey)}>
          {t("Este mes")}
        </Button>
      )}
    </div>
  );
}

export function MoneyView() {
  const { transactions, isReady, loadError, openAdd, openEdit } = useMoney();
  const today = useToday();
  const todayISO = today ? toISODate(today) : null;
  const currentKey = todayISO ? monthKeyOf(todayISO) : null;
  const [chosenKey, setChosenKey] = useState<string | null>(null);
  const monthKey = chosenKey ?? currentKey;

  const summary = useMemo(
    () => (monthKey ? summarize(transactions, monthKey) : null),
    [transactions, monthKey],
  );
  const previous = useMemo(
    () => (monthKey ? summarize(transactions, shiftMonthKey(monthKey, -1)) : null),
    [transactions, monthKey],
  );
  const forecast = useMemo(
    () => (summary && monthKey ? forecastMonth(summary, monthKey, todayISO) : null),
    [summary, monthKey, todayISO],
  );
  const series = useMemo(
    () => (monthKey ? cumulativeExpenseSeries(transactions, monthKey, forecast) : []),
    [transactions, monthKey, forecast],
  );
  const days = useMemo(
    () => (monthKey ? groupByDay(inMonth(transactions, monthKey)) : []),
    [transactions, monthKey],
  );

  if (loadError) {
    return (
      <div role="alert" className="surface space-y-2 border-destructive/40 p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold text-foreground">
          {t("No se pudo cargar el dinero")}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t("Si es la primera vez, aplica docs/supabase-money.sql en Supabase y recarga.")}
        </p>
        <p className="break-words text-xs text-muted-foreground">{loadError}</p>
      </div>
    );
  }

  if (!isReady || !summary || !previous || !monthKey) {
    return <Skeleton className="h-96 rounded-3xl" />;
  }

  const change = expenseChangePercent(summary.expense, previous.expense);
  const isCurrent = monthKey === currentKey;

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <MonthNav monthKey={monthKey} currentKey={currentKey} onChange={setChosenKey} />
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => openAdd("income")}>
            <ArrowUpRight /> {t("Ingreso")}
          </Button>
          <Button onClick={() => openAdd("expense")}>
            <Plus /> {t("Gasto")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatCard
          label={t("Ingresos")}
          value={formatMoney(summary.income)}
          icon={<ArrowUpRight />}
          tone="income"
        />
        <StatCard
          label={t("Gastos")}
          value={formatMoney(summary.expense)}
          icon={<ArrowDownRight />}
          tone="expense"
        />
        <StatCard
          label={t("Saldo del mes")}
          value={formatMoney(summary.balance, { signed: true })}
          icon={<Wallet />}
          tone="balance"
        />
      </div>

      {forecast ? (
        <section
          className={cn(
            "surface space-y-4 p-5 sm:p-6",
            forecast.onTrack ? "border-health/40" : "border-priority-high/40",
          )}
        >
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-2xl [&_svg]:size-5",
                forecast.onTrack
                  ? "bg-health-soft text-health-ink"
                  : "bg-priority-high/15 text-priority-high",
              )}
            >
              {forecast.onTrack ? <Target /> : <TrendingDown />}
            </span>
            <div className="min-w-0">
              <p className="eyebrow">{t("Previsión de fin de mes")}</p>
              <p className="mt-1 font-display text-xl font-semibold leading-snug text-foreground sm:text-2xl">
                {forecast.onTrack
                  ? t("A este ritmo acabarás el mes con {amount}", {
                      amount: formatMoney(forecast.projectedBalance),
                    })
                  : t("A este ritmo te faltarán {amount} a fin de mes", {
                      amount: formatMoney(-forecast.projectedBalance),
                    })}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {forecast.daysRemaining === 1
                  ? t("Gastas {avg} al día de media; te queda 1 día.", {
                      avg: formatMoney(forecast.dailyAverage),
                    })
                  : t("Gastas {avg} al día de media; te quedan {days} días.", {
                      avg: formatMoney(forecast.dailyAverage),
                      days: forecast.daysRemaining,
                    })}{" "}
                {summary.balance > 0 && forecast.daysRemaining > 0
                  ? t("Para llegar bien, procura no pasar de {rec} al día.", {
                      rec: formatMoney(forecast.recommendedDaily),
                    })
                  : null}
              </p>
            </div>
          </div>
          <CumulativeChart series={series} />
          <p className="text-xs text-muted-foreground">
            {t(
              "Es una proyección de tu ritmo actual; no incluye gastos que aún no hayas apuntado ni ingresos futuros.",
            )}
          </p>
        </section>
      ) : isCurrent && summary.expense === 0 ? (
        <p className="surface p-5 text-sm text-muted-foreground sm:p-6">
          {t("Apunta tus gastos de este mes para ver la previsión de fin de mes.")}
        </p>
      ) : null}

      {summary.expense > 0 && (
        <SectionCard title="Gasto por categoría">
          <ExpenseDonut totals={summary.expenseByCategory} total={summary.expense} />
          {change !== null && (
            <p className="mt-4 text-xs text-muted-foreground">
              {change === 0
                ? t("Gastas lo mismo que el mes anterior.")
                : change > 0
                  ? t("Gastas un {n}% más que el mes anterior.", { n: change })
                  : t("Gastas un {n}% menos que el mes anterior.", { n: Math.abs(change) })}
            </p>
          )}
        </SectionCard>
      )}

      <SectionCard title="Movimientos">
        {days.length === 0 ? (
          <EmptyState
            icon={<Wallet />}
            title="Sin movimientos este mes"
            description="Apunta tu primer gasto o ingreso con los botones de arriba."
          />
        ) : (
          <div className="space-y-5">
            {days.map((group) => (
              <div key={group.date}>
                <div className="mb-1 flex items-center justify-between px-1">
                  <p className="eyebrow">{shortDateLabel(group.date)}</p>
                  <p className="text-xs font-semibold tabular-nums text-muted-foreground">
                    {formatMoney(group.net, { signed: true })}
                  </p>
                </div>
                <ul className="-mx-2 flex flex-col gap-0.5 sm:-mx-3">
                  {group.transactions.map((tx) => {
                    const category = categoryFor(tx.kind, tx.category);
                    return (
                      <li key={tx.id}>
                        <button
                          type="button"
                          onClick={() => openEdit(tx.id)}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3"
                        >
                          <span className={cn("size-2.5 shrink-0 rounded-full", category.dot)} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-foreground">
                              {tx.note || t(category.label)}
                            </span>
                            {tx.note && (
                              <span className="block truncate text-xs text-muted-foreground">
                                {t(category.label)}
                              </span>
                            )}
                          </span>
                          <span
                            className={cn(
                              "shrink-0 text-sm font-bold tabular-nums",
                              tx.kind === "income" ? "text-health-ink" : "text-foreground",
                            )}
                          >
                            {formatMoney(tx.kind === "income" ? tx.amountCents : -tx.amountCents, {
                              signed: true,
                            })}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
