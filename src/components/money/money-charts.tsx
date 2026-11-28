import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { categoryFor } from "@/config/money";
import { t } from "@/lib/i18n";
import { formatMoney, type CategoryTotal, type CumulativePoint } from "@/lib/money";
import { cn } from "@/lib/utils";

const TOOLTIP_STYLE = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  color: "var(--foreground)",
  fontSize: 12,
} as const;

/** Gasto por categoría: anillo con el total en el centro y la lista con porcentajes. */
export function ExpenseDonut({ totals, total }: { totals: CategoryTotal[]; total: number }) {
  const data = totals.map((item) => {
    const category = categoryFor("expense", item.category);
    return { ...item, label: t(category.label), color: category.color, dot: category.dot };
  });

  return (
    <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,200px)_1fr]">
      <div className="relative mx-auto aspect-square w-full max-w-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="cents"
              nameKey="label"
              innerRadius="64%"
              outerRadius="100%"
              paddingAngle={data.length > 1 ? 2 : 0}
              stroke="none"
              isAnimationActive={false}
            >
              {data.map((item) => (
                <Cell key={item.category} fill={item.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(value) => formatMoney(Number(value))}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="eyebrow">{t("Gastado")}</p>
            <p className="text-base font-bold tabular-nums text-foreground">{formatMoney(total)}</p>
          </div>
        </div>
      </div>

      <ul className="space-y-2">
        {data.map((item) => (
          <li key={item.category} className="flex items-center gap-2.5 text-sm">
            <span className={cn("size-2.5 shrink-0 rounded-full", item.dot)} />
            <span className="min-w-0 flex-1 truncate font-semibold text-foreground">
              {item.label}
            </span>
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
              {total > 0 ? Math.round((item.cents / total) * 100) : 0}%
            </span>
            <span className="w-24 shrink-0 text-right text-sm font-semibold tabular-nums text-foreground">
              {formatMoney(item.cents)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Gasto acumulado del mes: línea continua lo real y discontinua lo previsto. */
export function CumulativeChart({ series }: { series: CumulativePoint[] }) {
  const hasProjection = series.some((point) => point.projected !== undefined);

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={24}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          />
          <YAxis
            width={52}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => formatMoney(value).replace(/[.,]00(?=\D*$)/, "")}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelFormatter={(day) => `${t("Día")} ${day}`}
            formatter={(value, name) => [
              formatMoney(Number(value)),
              name === "projected" ? t("Previsto") : t("Real"),
            ]}
          />
          <Line
            type="monotone"
            dataKey="actual"
            stroke="var(--primary)"
            strokeWidth={2.5}
            dot={false}
            isAnimationActive={false}
            connectNulls={false}
          />
          {hasProjection && (
            <Line
              type="linear"
              dataKey="projected"
              stroke="var(--muted-foreground)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              isAnimationActive={false}
              connectNulls={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
