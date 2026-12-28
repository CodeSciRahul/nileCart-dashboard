import { useId, useMemo, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  Wallet,
  Calendar,
  CalendarDays,
  CalendarRange,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.jsx";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/currency.js";

const PERIODS = [
  {
    id: "today",
    title: "Today's Earnings",
    shortLabel: "Today",
    rangeLabel: "Today (24h · EAT)",
    icon: Wallet,
  },
  {
    id: "weekly",
    title: "Weekly Earnings",
    shortLabel: "Weekly",
    rangeLabel: "Last 7 Days",
    icon: Calendar,
  },
  {
    id: "monthly",
    title: "Monthly Earnings",
    shortLabel: "Monthly",
    rangeLabel: "Last 30 Days",
    icon: CalendarDays,
  },
  {
    id: "yearly",
    title: "Yearly Earnings",
    shortLabel: "Yearly",
    rangeLabel: "Last 12 Months",
    icon: CalendarRange,
  },
];

const METRIC_OPTIONS = {
  admin: [
    { id: "grossAmount", label: "Marketplace Revenue (GMV)" },
    { id: "commissionAmount", label: "Platform Commission" },
  ],
  seller: [
    { id: "netAmount", label: "Net Earnings" },
    { id: "grossAmount", label: "Gross Sales" },
  ],
};

function formatCompactUGX(value) {
  const num = Number(value || 0);
  if (num === 0) return "USh 0";
  const abs = Math.abs(num);
  if (abs >= 1_000_000_000) return `USh ${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  if (abs >= 1_000_000) return `USh ${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (abs >= 1_000) return `USh ${(num / 1_000).toFixed(abs >= 10_000 ? 0 : 1).replace(/\.0$/, "")}k`;
  return `USh ${Math.round(num)}`;
}

function computeNiceAxisMax(rawMax) {
  if (!rawMax || rawMax <= 0) return 10_000;
  const roughStep = rawMax / 4;
  const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const normalized = roughStep / magnitude;
  let niceUnit = 10;
  if (normalized <= 1) niceUnit = 1;
  else if (normalized <= 2) niceUnit = 2;
  else if (normalized <= 2.5) niceUnit = 2.5;
  else if (normalized <= 5) niceUnit = 5;
  return niceUnit * magnitude * 4;
}

function shouldRenderXTick(period, index, total) {
  if (total <= 12) return true;
  if (period === "today") return index % 3 === 0 || index === total - 1;
  if (period === "monthly") return index % 5 === 0 || index === total - 1;
  return true;
}

function buildAreaPaths(points, baselineY) {
  if (points.length === 0) return { linePath: "", areaPath: "" };
  if (points.length === 1) {
    const p = points[0];
    return {
      linePath: `M ${p.x} ${p.y}`,
      areaPath: `M ${p.x} ${baselineY} L ${p.x} ${p.y} L ${p.x} ${baselineY} Z`,
    };
  }

  let linePath = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = ((p0.x + p1.x) / 2).toFixed(2);
    linePath += ` C ${midX} ${p0.y.toFixed(2)}, ${midX} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }

  const last = points[points.length - 1];
  const first = points[0];
  const areaPath = `${linePath} L ${last.x.toFixed(2)} ${baselineY.toFixed(2)} L ${first.x.toFixed(2)} ${baselineY.toFixed(2)} Z`;
  return { linePath, areaPath };
}

export function EarningsOverviewSection({
  earnings,
  isLoading,
  role = "seller",
}) {
  const uid = useId().replace(/:/g, "");
  const isAdmin = role === "admin";
  const [period, setPeriod] = useState("weekly");
  const [chartType, setChartType] = useState("bar");
  const [metric, setMetric] = useState(isAdmin ? "grossAmount" : "netAmount");
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const summary = earnings?.summary || {};
  const activePeriodMeta = PERIODS.find((p) => p.id === period) || PERIODS[1];
  const activeSummary = summary[period] || {
    grossAmount: 0,
    commissionAmount: 0,
    netAmount: 0,
    ordersCount: 0,
  };

  const buckets = useMemo(() => {
    const list = earnings?.charts?.[period];
    return Array.isArray(list) ? list : [];
  }, [earnings, period]);

  const metricLabel =
    METRIC_OPTIONS[role]?.find((m) => m.id === metric)?.label ||
    (isAdmin ? "Marketplace Revenue (GMV)" : "Net Earnings");

  const { axisMax, yTicks, points, chartBounds } = useMemo(() => {
    const width = 760;
    const height = 270;
    const padLeft = 72;
    const padRight = 20;
    const padTop = 20;
    const padBottom = 38;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const baselineY = padTop + plotH;

    const rawMax = buckets.reduce(
      (max, b) => Math.max(max, Number(b?.[metric] || 0)),
      0
    );
    const maxVal = computeNiceAxisMax(rawMax);
    const ticks = [0, 1, 2, 3, 4].map((step) => {
      const value = (maxVal / 4) * step;
      const y = baselineY - (step / 4) * plotH;
      return { value, y };
    });

    const n = buckets.length || 1;
    const slotW = plotW / n;
    const computedPoints = buckets.map((bucket, idx) => {
      const val = Number(bucket?.[metric] || 0);
      const ratio = maxVal > 0 ? Math.min(1, Math.max(0, val / maxVal)) : 0;
      const x = padLeft + slotW * idx + slotW / 2;
      const y = baselineY - ratio * plotH;
      return {
        idx,
        bucket,
        value: val,
        x,
        y,
        slotLeft: padLeft + slotW * idx,
        slotW,
        barH: baselineY - y,
      };
    });

    return {
      axisMax: maxVal,
      yTicks: ticks,
      points: computedPoints,
      chartBounds: { width, height, padLeft, padRight, padTop, padBottom, plotW, plotH, baselineY },
    };
  }, [buckets, metric]);

  const { linePath, areaPath } = useMemo(
    () => buildAreaPaths(points, chartBounds.baselineY),
    [points, chartBounds.baselineY]
  );

  const hoveredPoint =
    hoveredIndex !== null && hoveredIndex >= 0 && hoveredIndex < points.length
      ? points[hoveredIndex]
      : null;

  const peakPoint = useMemo(() => {
    if (points.length === 0) return null;
    return points.reduce(
      (best, curr) => (curr.value > best.value ? curr : best),
      points[0]
    );
  }, [points]);

  const getSecondarySubtext = (periodSummary) => {
    if (!periodSummary) return "0 orders";
    const ordersLabel = `${periodSummary.ordersCount || 0} ${
      periodSummary.ordersCount === 1 ? "order" : "orders"
    }`;
    if (isAdmin) {
      if (metric === "grossAmount") {
        return `Commission: ${formatCurrency(periodSummary.commissionAmount || 0)} · ${ordersLabel}`;
      }
      return `GMV: ${formatCurrency(periodSummary.grossAmount || 0)} · ${ordersLabel}`;
    }
    if (metric === "netAmount") {
      return `Gross: ${formatCurrency(periodSummary.grossAmount || 0)} · ${ordersLabel}`;
    }
    return `Net: ${formatCurrency(periodSummary.netAmount || 0)} · ${ordersLabel}`;
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            {isAdmin ? "Marketplace Earnings Overview" : "Store Earnings Overview"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {isAdmin
              ? "Revenue and platform commission across valid orders (UGX · Kampala time)."
              : "Your net earnings after commission across valid orders (UGX · Kampala time)."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-muted/40 p-1">
          {(METRIC_OPTIONS[role] || METRIC_OPTIONS.seller).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMetric(opt.id)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                metric === opt.id
                  ? "bg-background text-foreground shadow-xs ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Period Summary Cards (Today / Weekly / Monthly / Yearly) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PERIODS.map(({ id, title, rangeLabel, icon: Icon }) => {
          const item = summary[id] || {
            grossAmount: 0,
            commissionAmount: 0,
            netAmount: 0,
            ordersCount: 0,
          };
          const primaryValue = Number(item[metric] || 0);
          const isActive = period === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setPeriod(id);
                setHoveredIndex(null);
              }}
              className="text-left focus:outline-none"
            >
              <Card
                className={cn(
                  "h-full transition-all",
                  isActive
                    ? "border-amber-400 bg-brand-cream/35 ring-2 ring-brand-amber/30"
                    : "hover:border-amber-300/70"
                )}
              >
                <CardContent className="flex items-start justify-between gap-3 pt-0">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-brand-gray">
                        {title}
                      </p>
                    </div>
                    <p className="truncate text-2xl font-black tracking-tight text-foreground">
                      {isLoading ? (
                        <span className="inline-block h-7 w-28 animate-pulse rounded-lg bg-brand-cream" />
                      ) : (
                        formatCurrency(primaryValue)
                      )}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {isLoading ? "Loading…" : getSecondarySubtext(item)}
                    </p>
                    <p className="text-[11px] font-medium text-amber-700">
                      {rangeLabel}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-xl ring-1",
                      isActive
                        ? "bg-brand-amber text-slate-950 ring-amber-400"
                        : "bg-brand-amber/15 text-amber-700 ring-brand-amber/20"
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                </CardContent>
              </Card>
            </button>
          );
        })}
      </div>

      {/* Interactive Trend Chart Card */}
      <Card>
        <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base font-bold">
              {metricLabel} — {activePeriodMeta.rangeLabel}
            </CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Period total:{" "}
              <span className="font-semibold text-foreground">
                {formatCurrency(activeSummary[metric] || 0)}
              </span>
              {peakPoint && peakPoint.value > 0 ? (
                <>
                  {" · "}Peak:{" "}
                  <span className="font-semibold text-amber-700">
                    {peakPoint.bucket.fullLabel} ({formatCurrency(peakPoint.value)})
                  </span>
                </>
              ) : null}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-lg border border-border bg-muted/40 p-0.5">
              {PERIODS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPeriod(p.id);
                    setHoveredIndex(null);
                  }}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-semibold transition-colors",
                    period === p.id
                      ? "bg-brand-amber text-slate-950 shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {p.shortLabel}
                </button>
              ))}
            </div>

            <div className="flex items-center rounded-lg border border-border bg-muted/40 p-0.5">
              <button
                type="button"
                onClick={() => setChartType("bar")}
                title="Bar chart"
                className={cn(
                  "flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors",
                  chartType === "bar"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <BarChart3 className="size-3.5" />
                Bar
              </button>
              <button
                type="button"
                onClick={() => setChartType("area")}
                title="Trend line chart"
                className={cn(
                  "flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors",
                  chartType === "area"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <TrendingUp className="size-3.5" />
                Trend
              </button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="h-64 w-full animate-pulse rounded-xl bg-brand-cream/40" />
          ) : (
            <div className="relative select-none">
              <svg
                viewBox={`0 0 ${chartBounds.width} ${chartBounds.height}`}
                className="h-64 w-full overflow-visible"
                role="img"
                aria-label={`${metricLabel} chart for ${activePeriodMeta.rangeLabel}`}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <defs>
                  <linearGradient id={`barGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffbf00" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#d97706" stopOpacity="0.82" />
                  </linearGradient>
                  <linearGradient id={`areaGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffbf00" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#ffbf00" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines & Y-Axis Labels */}
                {yTicks.map((tick, i) => (
                  <g key={tick.value}>
                    <line
                      x1={chartBounds.padLeft}
                      x2={chartBounds.width - chartBounds.padRight}
                      y1={tick.y}
                      y2={tick.y}
                      stroke={i === 0 ? "#cbd5e1" : "#e2e8f0"}
                      strokeDasharray={i === 0 ? undefined : "4 4"}
                      strokeWidth="1"
                    />
                    <text
                      x={chartBounds.padLeft - 8}
                      y={tick.y + 4}
                      textAnchor="end"
                      className="fill-slate-500 text-[10px] font-medium"
                    >
                      {formatCompactUGX(tick.value)}
                    </text>
                  </g>
                ))}

                {/* Area & Line Mode */}
                {chartType === "area" && points.length > 0 && (
                  <>
                    <path d={areaPath} fill={`url(#areaGrad-${uid})`} />
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#d97706"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </>
                )}

                {/* Buckets (Bars or Interactive Hit Slots + X Labels) */}
                {points.map((pt) => {
                  const isHovered = hoveredIndex === pt.idx;
                  const barWidth = Math.max(
                    6,
                    Math.min(34, pt.slotW * (buckets.length > 16 ? 0.62 : 0.56))
                  );
                  const barX = pt.x - barWidth / 2;

                  return (
                    <g
                      key={pt.bucket.key}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIndex(pt.idx)}
                      onClick={() =>
                        setHoveredIndex((prev) => (prev === pt.idx ? null : pt.idx))
                      }
                    >
                      {/* Invisible full-column hit target */}
                      <rect
                        x={pt.slotLeft}
                        y={chartBounds.padTop}
                        width={pt.slotW}
                        height={chartBounds.plotH}
                        fill="transparent"
                      />

                      {isHovered && (
                        <line
                          x1={pt.x}
                          x2={pt.x}
                          y1={chartBounds.padTop}
                          y2={chartBounds.baselineY}
                          stroke="#d97706"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                          opacity="0.7"
                        />
                      )}

                      {chartType === "bar" && pt.barH > 0 && (
                        <rect
                          x={barX}
                          y={pt.y}
                          width={barWidth}
                          height={Math.max(2, pt.barH)}
                          rx={Math.min(5, barWidth / 2)}
                          fill={
                            isHovered ? "#b45309" : `url(#barGrad-${uid})`
                          }
                          opacity={hoveredIndex !== null && !isHovered ? 0.55 : 1}
                        />
                      )}

                      {chartType === "area" && (pt.value > 0 || isHovered) && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? 5.5 : 3.5}
                          fill={isHovered ? "#b45309" : "#ffbf00"}
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                      )}

                      {shouldRenderXTick(period, pt.idx, points.length) && (
                        <text
                          x={pt.x}
                          y={chartBounds.baselineY + 18}
                          textAnchor="middle"
                          className={cn(
                            "text-[10px]",
                            isHovered
                              ? "fill-slate-900 font-bold"
                              : "fill-slate-500 font-medium"
                          )}
                        >
                          {pt.bucket.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Hover / Active Bucket Tooltip */}
              {hoveredPoint && (
                <div
                  className="pointer-events-none absolute top-2 z-10 w-56 rounded-xl border border-amber-200 bg-white/95 p-3 text-xs shadow-lg backdrop-blur-xs"
                  style={{
                    left: `${Math.min(
                      Math.max((hoveredPoint.x / chartBounds.width) * 100, 14),
                      70
                    )}%`,
                    transform: "translateX(-50%)",
                  }}
                >
                  <p className="font-bold text-slate-900">
                    {hoveredPoint.bucket.fullLabel}
                  </p>
                  <div className="mt-1.5 space-y-1 text-[11px]">
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-500">
                        {isAdmin ? "Gross Sales (GMV)" : "Gross Sales"}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(hoveredPoint.bucket.grossAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-500">Platform Commission</span>
                      <span className="font-semibold text-amber-700">
                        {formatCurrency(hoveredPoint.bucket.commissionAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-500">Seller Net Earnings</span>
                      <span className="font-semibold text-emerald-700">
                        {formatCurrency(hoveredPoint.bucket.netAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3 border-t border-slate-100 pt-1">
                      <span className="text-slate-500">Orders</span>
                      <span className="font-semibold text-slate-900">
                        {hoveredPoint.bucket.ordersCount}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {Number(activeSummary[metric] || 0) === 0 && axisMax > 0 && (
                <p className="mt-2 text-center text-xs text-muted-foreground">
                  No recorded earnings for {activePeriodMeta.rangeLabel.toLowerCase()} yet.
                </p>
              )}
            </div>
          )}

          {/* Period Summary Strip */}
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 text-xs sm:grid-cols-4">
            <div>
              <p className="text-muted-foreground">
                {isAdmin ? "Gross Sales (GMV)" : "Gross Sales"}
              </p>
              <p className="mt-0.5 text-sm font-bold text-foreground">
                {isLoading ? "—" : formatCurrency(activeSummary.grossAmount || 0)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Platform Commission</p>
              <p className="mt-0.5 text-sm font-bold text-amber-700">
                {isLoading
                  ? "—"
                  : formatCurrency(activeSummary.commissionAmount || 0)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Seller Net Earnings</p>
              <p className="mt-0.5 text-sm font-bold text-emerald-700">
                {isLoading ? "—" : formatCurrency(activeSummary.netAmount || 0)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Valid Orders</p>
              <p className="mt-0.5 text-sm font-bold text-foreground">
                {isLoading ? "—" : activeSummary.ordersCount ?? 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
