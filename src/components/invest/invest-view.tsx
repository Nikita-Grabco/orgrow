import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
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
import {
  ArrowDownRight,
  ArrowUpRight,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Pencil,
  PiggyBank,
  Plus,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { SectionCard } from "@/components/common/section-card";
import { InvestmentDialog } from "@/components/invest/investment-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { portfolioSeries, tickerOf } from "@/lib/investments";
import { alignSeries, usdToEur, type MarketPoint } from "@/lib/market";
import { cn } from "@/lib/utils";
import { getMarketSeries, type MarketResult } from "@/services/market-data";
import { getSupabaseClient } from "@/services/supabase-client";
import { useInvestments } from "@/store/investments-store";
import type { Investment } from "@/types/investments";

/* Demo: si el servidor tiene clave de Twelve Data usa cotizaciones reales; si no, datos SIMULADOS (paseo aleatorio con semilla fija). */

type AssetType = "stock" | "etf" | "crypto";

interface Asset {
  id: string;
  symbol: string;
  /** Símbolo en Twelve Data. */
  api: string;
  name: string;
  type: AssetType;
  price: number;
  qty: number;
  avgCost: number;
  purchasedOn: string;
  volatility: number;
  drift: number;
}

const TYPE_META: Record<AssetType, { label: string; color: string }> = {
  stock: { label: "Acciones", color: "var(--chart-1)" },
  etf: { label: "ETF", color: "var(--chart-2)" },
  crypto: { label: "Cripto", color: "var(--chart-4)" },
};

/** Historial simulado: 5 años. "Todo" = todo el historial. */
const DAYS = 365 * 5;

const RANGES = [
  { id: "1S", days: 7 },
  { id: "1M", days: 30 },
  { id: "6M", days: 180 },
  { id: "1A", days: 365 },
  { id: "Todo", days: DAYS },
] as const;
type RangeId = (typeof RANGES)[number]["id"];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Serie diaria que termina exactamente en `asset.price`. */
function buildSeries(asset: Asset, seed: number): number[] {
  const rand = rng(seed);
  const raw: number[] = [1];
  for (let i = 1; i <= DAYS; i++) {
    const shock = (rand() + rand() + rand() - 1.5) * 2; // ~normal
    raw.push(raw[i - 1]! * (1 + asset.drift + shock * asset.volatility));
  }
  const k = asset.price / raw[DAYS]!;
  return raw.map((v) => v * k);
}

function dateOf(index: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - (DAYS - index));
  return d;
}

const eur = (n: number, digits = 2) =>
  new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(n);
const pct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(2).replace(".", ",")}%`;
const shortDate = (d: Date, days = 0) =>
  days > 365
    ? d.toLocaleDateString("es-ES", { month: "short", year: "numeric" })
    : d.toLocaleDateString("es-ES", { day: "numeric", month: "short" });

const TOOLTIP_STYLE = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  color: "var(--foreground)",
  fontSize: 12,
} as const;

function Delta({ value, className }: { value: number; className?: string }) {
  const up = value >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-medium",
        up ? "text-health-ink" : "text-destructive",
        className,
      )}
    >
      {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
      {pct(value)}
    </span>
  );
}

function RangeTabs({ value, onChange }: { value: RangeId; onChange: (id: RangeId) => void }) {
  return (
    <div className="flex gap-1 rounded-xl border border-border bg-card p-1">
      {RANGES.map((r) => (
        <button
          key={r.id}
          type="button"
          onClick={() => onChange(r.id)}
          className={cn(
            "rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
            value === r.id
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {r.id}
        </button>
      ))}
    </div>
  );
}

function Kpi({
  label,
  value,
  sub,
  icon: Icon,
}: {
  label: string;
  value: string;
  sub: React.ReactNode;
  icon: typeof Wallet;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-start justify-between">
        <p className="eyebrow">{label}</p>
        <span className="grid size-8 place-items-center rounded-lg bg-muted text-muted-foreground">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

function Spark({ data, up }: { data: number[]; up: boolean }) {
  const pts = data.map((v, i) => ({ i, v }));
  return (
    <div className="h-8 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={pts}>
          <Line
            type="monotone"
            dataKey="v"
            dot={false}
            strokeWidth={1.5}
            stroke={up ? "var(--health)" : "var(--destructive)"}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const dateLabel = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const isoOf = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const labelOf = (iso: string, days: number) => shortDate(new Date(`${iso}T00:00:00`), days);

function simulatedSeries(asset: Asset, seed: number): MarketPoint[] {
  return buildSeries(asset, seed).map((v, i) => ({ t: isoOf(dateOf(i)), v }));
}

const DENIED: MarketResult = { allowed: false, configured: true, series: {}, errors: {} };

type Source = "loading" | "simulated" | "real" | "error";

/** Series en euros por símbolo de la app. Real si el servidor tiene clave; si no, simulada. */
function useSeries(holdings: Asset[]): {
  series: Record<string, MarketPoint[]>;
  source: Source;
  notice: string | null;
} {
  const sim = useMemo(
    () => Object.fromEntries(holdings.map((a, i) => [a.symbol, simulatedSeries(a, 1000 + i * 77)])),
    [holdings],
  );
  const [result, setResult] = useState<MarketResult | "error" | null>(null);
  const holdingsKey = useMemo(
    () =>
      holdings
        .map((a) => a.api)
        .sort()
        .join(","),
    [holdings],
  );

  useEffect(() => {
    if (holdingsKey === "") return;
    let cancelled = false;
    const symbols = [...holdingsKey.split(","), "EUR/USD"];
    // Sin sesión no hay cotizaciones reales: se queda en datos simulados.
    getSupabaseClient()
      .auth.getSession()
      .then(({ data }) => {
        const accessToken = data.session?.access_token;
        if (!accessToken) return null;
        return getMarketSeries({ data: { symbols, accessToken } });
      })
      .then((r) => !cancelled && setResult(r ?? DENIED))
      .catch(() => !cancelled && setResult("error"));
    return () => {
      cancelled = true;
    };
  }, [holdingsKey]);

  return useMemo(() => {
    if (result === null) return { series: sim, source: "loading" as const, notice: null };
    if (result === "error")
      return {
        series: sim,
        source: "error" as const,
        notice: "No se pudo contactar con el servidor; se muestran datos simulados.",
      };
    if (!result.allowed)
      return {
        series: sim,
        source: "simulated" as const,
        notice:
          "Cotizaciones reales: inicia sesión con una cuenta que tenga el permiso de inversiones.",
      };
    if (!result.configured)
      return {
        series: sim,
        source: "simulated" as const,
        notice:
          "El servidor no encuentra la clave TWELVE_DATA_API_KEY (revisa que esté en las variables del Worker, con ese nombre exacto).",
      };

    const fx = result.series["EUR/USD"]?.points;
    const out: Record<string, MarketPoint[]> = {};
    const missing: string[] = [];
    for (const a of holdings) {
      const s = result.series[a.api];
      if (!s) {
        missing.push(a.symbol);
        continue;
      }
      if (s.currency === "EUR") out[a.symbol] = s.points;
      else if (s.currency === "USD" && fx) out[a.symbol] = usdToEur(s.points, fx);
      else missing.push(a.symbol);
    }
    if (Object.keys(out).length === 0) {
      const first = Object.values(result.errors)[0];
      return {
        series: sim,
        source: "error" as const,
        notice: `${first ?? "Sin datos"}. Se muestran datos simulados.`,
      };
    }
    return {
      series: out,
      source: "real" as const,
      notice:
        [
          result.stale
            ? "No se pudo actualizar (límite del servicio): se muestran los últimos datos guardados."
            : null,
          missing.length
            ? `Sin datos para: ${missing.join(", ")} (no se incluyen en la cartera).`
            : null,
        ]
          .filter(Boolean)
          .join(" ") || null,
    };
  }, [result, sim]);
}

function InvestDashboard({ holdings }: { holdings: Asset[] }) {
  const { openAdd, openEdit } = useInvestments();
  const [range, setRange] = useState<RangeId>("1A");
  const [assetRange, setAssetRange] = useState<RangeId>("6M");
  const [selected, setSelected] = useState("");
  const [drill, setDrill] = useState<AssetType | null>(null);

  const { series, source, notice } = useSeries(holdings);
  const assets = useMemo(() => holdings.filter((a) => series[a.symbol]), [holdings, series]);
  const priceOf = (a: Asset) => {
    const s = series[a.symbol]!;
    return s[s.length - 1]!.v;
  };

  /** Valor de la cartera por día (calendario común, repitiendo el último valor conocido). */
  const portfolio = useMemo(() => {
    const aligned = alignSeries(
      Object.fromEntries(assets.map((a) => [a.symbol, series[a.symbol]!])),
    );
    return portfolioSeries(assets, aligned.dates, aligned.values);
  }, [assets, series]);

  const totals = useMemo(() => {
    const invested = assets.reduce((s, a) => s + a.qty * a.avgCost, 0);
    const value = assets.reduce((s, a) => s + a.qty * priceOf(a), 0);
    return {
      invested,
      value,
      total: value,
      gain: value - invested,
      gainPct: invested ? ((value - invested) / invested) * 100 : 0,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assets, series]);

  const cut = (points: MarketPoint[], r: RangeId) => {
    if (r === "Todo") return points;
    const days = RANGES.find((x) => x.id === r)!.days;
    const from = new Date();
    from.setDate(from.getDate() - days);
    const iso = isoOf(from);
    const sliced = points.filter((p) => p.t >= iso);
    return sliced.length >= 2 ? sliced : points.slice(-2);
  };
  const toChart = (points: MarketPoint[], r: RangeId) => {
    const days = r === "Todo" ? DAYS : RANGES.find((x) => x.id === r)!.days;
    return points.map((p) => ({ label: labelOf(p.t, days), value: Math.round(p.v * 100) / 100 }));
  };
  const change = (data: { value: number }[]) =>
    ((data[data.length - 1]!.value - data[0]!.value) / data[0]!.value) * 100;

  if (assets.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Sin cotizaciones para tus inversiones. Revisa los símbolos o inténtalo más tarde.
      </p>
    );
  }

  const perfData = toChart(cut(portfolio, range), range);
  const perfEnd = perfData[perfData.length - 1]!.value;
  const perfChange = change(perfData);

  const allocation = (["stock", "etf", "crypto"] as const)
    .map((type) => ({
      type,
      label: TYPE_META[type].label,
      color: TYPE_META[type].color,
      value: assets.filter((a) => a.type === type).reduce((s, a) => s + a.qty * priceOf(a), 0),
    }))
    .filter((a) => a.value > 0);

  const SHADES = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
  ];
  const rows = drill
    ? assets
        .filter((a) => a.type === drill)
        .map((a, i) => ({
          key: a.symbol,
          label: tickerOf(a.symbol),
          sub: a.name,
          color: SHADES[i % SHADES.length]!,
          value: a.qty * priceOf(a),
          drillable: false,
        }))
    : allocation.map((a) => ({
        key: a.type,
        label: a.label,
        sub: "",
        color: a.color,
        value: a.value,
        drillable: true,
      }));
  const rowsTotal = rows.reduce((s, r) => s + r.value, 0);
  const openRow = (r: (typeof rows)[number]) => {
    if (drill) setSelected(r.key);
    else if (r.drillable) setDrill(r.key as AssetType);
  };

  const asset = assets.find((a) => a.symbol === selected) ?? assets[0]!;
  const aPrice = priceOf(asset);
  const aData = toChart(cut(series[asset.symbol]!, assetRange), assetRange);
  const aChange = change(aData);
  const posValue = asset.qty * aPrice;
  const posGain = asset.qty * (aPrice - asset.avgCost);
  const posGainPct = ((aPrice - asset.avgCost) / asset.avgCost) * 100;
  const aUp = aChange >= 0;
  const pUp = perfChange >= 0;
  const axisTick = { fontSize: 11, fill: "var(--muted-foreground)" } as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {source === "real" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-medium">
            <span className="size-2 rounded-full bg-health" /> Datos reales · Twelve Data (pueden
            tener retraso)
          </span>
        ) : source === "loading" ? (
          <span className="rounded-full border border-border bg-card px-3 py-1 text-muted-foreground">
            Cargando cotizaciones…
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-medium text-muted-foreground">
            <span className="size-2 rounded-full bg-muted-foreground" /> Datos simulados
          </span>
        )}
        {notice && <span className="text-muted-foreground">{notice}</span>}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          label="Valor total"
          value={eur(totals.total)}
          icon={Wallet}
          sub={
            <>
              <Delta value={perfChange} /> en {range === "Todo" ? "todo el historial" : range}
            </>
          }
        />
        <Kpi
          label="Ganancia total"
          value={`${totals.gain >= 0 ? "+" : ""}${eur(totals.gain)}`}
          icon={TrendingUp}
          sub={<Delta value={totals.gainPct} />}
        />
        <Kpi
          label="Invertido"
          value={eur(totals.invested)}
          icon={Briefcase}
          sub="Lo que has puesto de tu bolsillo"
        />
        <Kpi
          label="Activos"
          value={String(assets.length)}
          icon={PiggyBank}
          sub="Posiciones en tu cartera"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <SectionCard title="Evolución de la cartera">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-2xl font-semibold">{eur(perfEnd)}</p>
              <Delta value={perfChange} className="text-xs" />
            </div>
            <RangeTabs value={range} onChange={setRange} />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={perfData} margin={{ left: 0, right: 4, top: 6 }}>
                <defs>
                  <linearGradient id="perfFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={pUp ? "var(--health)" : "var(--destructive)"}
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="100%"
                      stopColor={pUp ? "var(--health)" : "var(--destructive)"}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={axisTick}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={32}
                />
                <YAxis
                  domain={["auto", "auto"]}
                  tick={axisTick}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tickFormatter={(v) => `${Math.round(Number(v) / 100) / 10}k`}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  itemStyle={{ color: "var(--foreground)" }}
                  labelStyle={{ color: "var(--muted-foreground)" }}
                  formatter={(v) => eur(Number(v))}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={pUp ? "var(--health)" : "var(--destructive)"}
                  strokeWidth={2}
                  fill="url(#perfFill)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard
          title={drill ? TYPE_META[drill].label : "Reparto de la cartera"}
          action={
            drill ? (
              <button
                type="button"
                onClick={() => setDrill(null)}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <ChevronLeft className="size-3.5" /> Cartera
              </button>
            ) : (
              <span className="text-xs text-muted-foreground">
                Pulsa un tipo para ver su detalle
              </span>
            )
          }
        >
          <div className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col">
            <div className="relative size-[180px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={rows}
                    dataKey="value"
                    nameKey="label"
                    innerRadius="64%"
                    outerRadius="100%"
                    paddingAngle={2}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {rows.map((r) => (
                      <Cell
                        key={r.key}
                        fill={r.color}
                        className={
                          r.drillable || drill ? "cursor-pointer outline-none" : "outline-none"
                        }
                        onClick={() => openRow(r)}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    itemStyle={{ color: "var(--foreground)" }}
                    labelStyle={{ color: "var(--muted-foreground)" }}
                    formatter={(v) => eur(Number(v))}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                <div>
                  <p className="text-base font-semibold">{eur(rowsTotal, 0)}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {drill ? TYPE_META[drill].label : "Total"}
                  </p>
                </div>
              </div>
            </div>
            <ul className="w-full min-w-0 flex-1 space-y-1 text-sm">
              {rows.map((r) => (
                <li key={r.key}>
                  <button
                    type="button"
                    onClick={() => openRow(r)}
                    disabled={!drill && !r.drillable}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors enabled:hover:bg-muted/60 disabled:cursor-default"
                  >
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ background: r.color }}
                    />
                    <span className="min-w-0 flex-1 truncate">
                      {r.label}
                      {r.sub && (
                        <span className="ml-1.5 hidden text-xs text-muted-foreground 2xl:inline">
                          {r.sub}
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {((r.value / rowsTotal) * 100).toFixed(1).replace(".", ",")}%
                    </span>
                    <span className="w-20 shrink-0 text-right font-medium">{eur(r.value, 0)}</span>
                    {!drill && r.drillable && (
                      <ChevronRight className="size-3.5 text-muted-foreground" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Mercado"
        action={<span className="text-xs text-muted-foreground sm:hidden">Desliza →</span>}
      >
        <div
          className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-5 pb-3 [scrollbar-color:color-mix(in_oklab,var(--muted),var(--foreground)_28%)_var(--muted)] [scrollbar-width:thin] sm:-mx-6 sm:px-6"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0, #000 20px, #000 calc(100% - 28px), transparent 100%)",
            maskImage:
              "linear-gradient(to right, transparent 0, #000 20px, #000 calc(100% - 28px), transparent 100%)",
          }}
        >
          {assets.map((a) => {
            const s = series[a.symbol]!;
            const last = s[s.length - 1]!.v;
            const prev = s[s.length - 2]?.v ?? last;
            const day = ((last - prev) / prev) * 100;
            const spark = s.slice(-30);
            const active = asset.symbol === a.symbol;
            return (
              <button
                key={a.symbol}
                type="button"
                onClick={() => setSelected(a.symbol)}
                className={cn(
                  "group relative flex min-w-[185px] shrink-0 snap-start items-center justify-between gap-3 overflow-hidden rounded-2xl border p-3.5 text-left transition-all duration-200 active:scale-[0.98]",
                  active
                    ? "border-primary/60 bg-gradient-to-br from-primary/20 to-primary/5 shadow-[0_0_0_1px_var(--primary)]"
                    : "border-border bg-gradient-to-br from-card to-muted/30 hover:-translate-y-0.5 hover:border-primary/40",
                )}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="grid size-6 place-items-center rounded-md bg-muted text-[9px] font-bold">
                      {tickerOf(a.symbol).slice(0, 2)}
                    </span>
                    <p className="text-sm font-semibold">{tickerOf(a.symbol)}</p>
                  </div>
                  <p className="mt-1.5 text-sm font-medium">{eur(last, last > 1000 ? 0 : 2)}</p>
                  <Delta value={day} className="text-xs" />
                </div>
                <Spark
                  data={spark.map((p) => p.v)}
                  up={spark[spark.length - 1]!.v >= spark[0]!.v}
                />
              </button>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title={`${asset.name} (${tickerOf(asset.symbol)})`}>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-2xl font-semibold">{eur(aPrice)}</p>
                <Delta value={aChange} className="text-xs" />
              </div>
              <RangeTabs value={assetRange} onChange={setAssetRange} />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={aData} margin={{ left: 0, right: 4, top: 6 }}>
                  <defs>
                    <linearGradient id="assetFill" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor={aUp ? "var(--health)" : "var(--destructive)"}
                        stopOpacity={0.35}
                      />
                      <stop
                        offset="100%"
                        stopColor={aUp ? "var(--health)" : "var(--destructive)"}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={axisTick}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={32}
                  />
                  <YAxis
                    domain={["auto", "auto"]}
                    tick={axisTick}
                    tickLine={false}
                    axisLine={false}
                    width={56}
                    tickFormatter={(v) => String(Math.round(Number(v)))}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    itemStyle={{ color: "var(--foreground)" }}
                    labelStyle={{ color: "var(--muted-foreground)" }}
                    formatter={(v) => eur(Number(v))}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={aUp ? "var(--health)" : "var(--destructive)"}
                    strokeWidth={2}
                    fill="url(#assetFill)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="space-y-3 text-sm">
            <p className="eyebrow">Tu posición</p>
            {[
              ["Cantidad", String(asset.qty).replace(".", ",")],
              ["Primera compra", dateLabel(asset.purchasedOn)],
              ["Invertido", eur(asset.qty * asset.avgCost)],
              ["Precio medio de compra", eur(asset.avgCost)],
              ["Valor actual", eur(posValue)],
              ["Ganancia / pérdida", `${posGain >= 0 ? "+" : ""}${eur(posGain)}`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">{k}</span>
                <span className="font-medium">{v}</span>
              </div>
            ))}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Rentabilidad</span>
              <Delta value={posGainPct} />
            </div>
          </div>
        </div>
      </SectionCard>

      <div>
        <SectionCard
          title="Mis inversiones"
          action={
            <Button size="sm" onClick={openAdd}>
              <Plus /> Añadir
            </Button>
          }
        >
          <ul className="divide-y divide-border">
            {[...assets]
              .sort((a, b) => b.qty * priceOf(b) - a.qty * priceOf(a))
              .map((a) => {
                const value = a.qty * priceOf(a);
                const weight = (value / totals.value) * 100;
                const g = ((priceOf(a) - a.avgCost) / a.avgCost) * 100;
                return (
                  <li key={a.symbol} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setSelected(a.symbol)}
                      className="flex min-w-0 flex-1 items-center gap-3 py-3 text-left"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-[11px] font-bold">
                        {tickerOf(a.symbol).slice(0, 4)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{a.name}</p>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${weight}%`, background: TYPE_META[a.type].color }}
                          />
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">{eur(value)}</p>
                        <Delta value={g} className="text-xs" />
                      </div>
                    </button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Editar ${tickerOf(a.symbol)}`}
                      onClick={() => openEdit(a.id)}
                    >
                      <Pencil />
                    </Button>
                  </li>
                );
              })}
          </ul>
        </SectionCard>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        {source === "real"
          ? "Cotizaciones de Twelve Data, convertidas a euros con el tipo EUR/USD."
          : "Datos simulados."}{" "}
        No es asesoramiento financiero.
      </p>
    </div>
  );
}

function toAsset(item: Investment): Asset {
  return {
    id: item.id,
    symbol: item.symbol,
    api: item.symbol,
    name: item.name || tickerOf(item.symbol),
    type: item.kind,
    // Solo para la serie simulada (sin cotizaciones reales).
    price: item.avgCost * 1.15,
    qty: item.quantity,
    avgCost: item.avgCost,
    purchasedOn: item.purchasedOn,
    volatility: item.kind === "crypto" ? 0.032 : item.kind === "etf" ? 0.009 : 0.02,
    drift: 0.0005,
  };
}

export function InvestView() {
  const { investments, isReady, loadError, openAdd } = useInvestments();
  const holdings = useMemo(() => investments.map(toAsset), [investments]);

  if (loadError) {
    return (
      <div role="alert" className="surface space-y-2 border-destructive/40 p-5 sm:p-6">
        <h2 className="font-display text-xl font-semibold text-foreground">
          No se pudieron cargar tus inversiones
        </h2>
        <p className="text-sm text-muted-foreground">
          Si es la primera vez, aplica docs/supabase-investments.sql en Supabase y recarga.
        </p>
        <p className="break-words text-xs text-muted-foreground">{loadError}</p>
      </div>
    );
  }
  if (!isReady) return <Skeleton className="h-96 rounded-3xl" />;

  return (
    <>
      {holdings.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            icon={<Briefcase />}
            title="Aún no tienes inversiones apuntadas"
            description="Añade lo que tienes (acciones, ETF o cripto) y verás su valor, su gráfica y tu rentabilidad."
          />
          <div className="flex justify-center">
            <Button onClick={openAdd}>
              <Plus /> Añadir mi primera inversión
            </Button>
          </div>
        </div>
      ) : (
        <InvestDashboard holdings={holdings} />
      )}
      <InvestmentDialog />
    </>
  );
}
