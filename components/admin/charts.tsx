"use client";

import { useState, type ReactNode } from "react";
import { cx, yen } from "@/lib/format";

/** 単系列の縦棒グラフ（凡例なし・ホバーでツールチップ・最新月のみ値ラベル） */
export function ColumnChart({
  data,
  height = 220,
  format = (v: number) => yen(v),
  tick = (v: number) => (v >= 10000 ? `${Math.round(v / 10000)}万` : `${v}`),
  highlightLast = true,
}: {
  data: { label: string; value: number; sub?: string }[];
  height?: number;
  format?: (v: number) => string;
  tick?: (v: number) => string;
  highlightLast?: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value), 1);
  const step = niceStep(max / 4);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const plotH = height - 28;

  return (
    <div className="relative select-none" style={{ height }}>
      {/* grid + y ticks */}
      <div className="absolute inset-x-0 top-0" style={{ height: plotH }}>
        {ticks.map((t) => (
          <div key={t} className="absolute inset-x-0 flex items-center" style={{ bottom: `${(t / top) * 100}%` }}>
            <span className="tabular w-10 shrink-0 -translate-y-0 pr-2 text-right text-[10px] leading-none text-ink-3">{tick(t)}</span>
            <span className={cx("h-px flex-1", t === 0 ? "bg-ink-4/60" : "bg-line-2")} />
          </div>
        ))}
      </div>
      {/* bars */}
      <div className="absolute bottom-0 left-10 right-0 flex" style={{ top: 0 }}>
        {data.map((d, i) => {
          const h = (d.value / top) * plotH;
          const isLast = i === data.length - 1;
          const active = hover === i;
          return (
            <div
              key={d.label}
              className="relative flex flex-1 flex-col items-center justify-end"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              tabIndex={0}
              aria-label={`${d.label} ${format(d.value)}`}
            >
              <div className="relative flex w-full flex-1 items-end justify-center" style={{ maxHeight: plotH }}>
                {active && <div className="absolute inset-x-1 bottom-0 top-0 rounded-md bg-navy-50/70" />}
                <div
                  className={cx("relative w-full max-w-6 rounded-t transition-colors", highlightLast && !isLast ? "bg-navy-300" : "bg-navy-700", active && "bg-navy-600")}
                  style={{ height: Math.max(2, h) }}
                />
                {isLast && !active && (
                  <span className="tabular absolute whitespace-nowrap text-[11px] font-bold text-ink" style={{ bottom: h + 6 }}>
                    {format(d.value)}
                  </span>
                )}
                {active && (
                  <div className="absolute z-10 -translate-y-2 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-white shadow-pop" style={{ bottom: h }}>
                    <p className="text-[10px] text-white/60">{d.sub ?? d.label}</p>
                    <p className="tabular text-sm font-bold">{format(d.value)}</p>
                  </div>
                )}
              </div>
              <span className={cx("mt-2 h-[18px] text-[11px]", isLast ? "font-bold text-ink" : "text-ink-3")}>{d.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function niceStep(raw: number) {
  const pow = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1))));
  const n = raw / pow;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return nice * pow;
}

/** 横向きのメーター（割合） */
export function Meter({ value, max, className }: { value: number; max: number; className?: string }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className={cx("h-2 w-full rounded-full bg-navy-50", className)}>
      <div className="h-2 rounded-full bg-navy-700 transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function StatTile({
  label,
  value,
  unit,
  delta,
  icon,
  tone = "default",
  foot,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  delta?: { text: string; good: boolean } | null;
  icon?: ReactNode;
  tone?: "default" | "critical";
  foot?: ReactNode;
}) {
  return (
    <div className={cx("rounded-xl bg-white p-5 shadow-card", tone === "critical" && "ring-1 ring-red-200")}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-ink-3">{label}</p>
        {icon && <span className={cx("grid h-8 w-8 place-items-center rounded-lg", tone === "critical" ? "bg-red-50 text-red-600" : "bg-navy-50 text-navy-700")}>{icon}</span>}
      </div>
      <p className="mt-2 flex items-baseline gap-1">
        <span className={cx("font-en text-[28px] font-bold leading-none tracking-tight", tone === "critical" ? "text-red-700" : "text-ink")}>{value}</span>
        {unit && <span className="text-xs font-bold text-ink-3">{unit}</span>}
      </p>
      <div className="mt-2 flex min-h-5 items-center gap-2 text-[11px]">
        {delta && <span className={cx("rounded px-1.5 py-0.5 font-bold", delta.good ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700")}>{delta.text}</span>}
        {foot && <span className="text-ink-3">{foot}</span>}
      </div>
    </div>
  );
}
