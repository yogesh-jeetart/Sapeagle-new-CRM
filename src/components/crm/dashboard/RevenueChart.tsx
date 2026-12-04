import { motion } from "motion/react";

import { copy } from "@/content";
import { formatMoney, formatMoneyCompact } from "@/lib/format";
import type { MonthRevenue } from "./useDashboardData";

/** Round a step up to a clean value (1, 2, 2.5, 5 × 10^n). */
const niceStep = (value: number) => {
  if (value <= 0) return 1;
  const exponent = 10 ** Math.floor(Math.log10(value));
  const fraction = value / exponent;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
  return nice * exponent;
};

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Column chart of won revenue per month. Earlier months use chart colour 1,
 * the current month colour 2 (content.ts → theme.*.chart). Each column is
 * focusable and shows its value on hover/focus; a table mirrors the data
 * for screen readers.
 */
export const RevenueChart = ({ data }: { data: MonthRevenue[] }) => {
  // Clean axis: 3–4 round steps above the tallest month.
  const highest = Math.max(...data.map((d) => d.total), 1);
  const step = niceStep(highest / 3);
  const max = step * Math.ceil((highest * 1.06) / step);
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);

  return (
    <figure className="flex flex-col">
      <div className="relative h-[210px] pl-11 sm:h-[230px]">
        {ticks.map((tick, i) => (
          <div
            key={i}
            className="absolute inset-x-0 left-11 border-t"
            style={{ bottom: `${(tick / max) * 100}%`, borderColor: "var(--chart-3)" }}
          >
            <span className="absolute -left-11 w-9 -translate-y-1/2 text-right text-[11px] text-muted-foreground tabular">
              {formatMoneyCompact(tick)}
            </span>
          </div>
        ))}
        <div className="absolute inset-y-0 left-11 right-0 flex items-end">
          {data.map((month, i) => {
            const pct = (month.total / max) * 100;
            return (
              <div
                key={month.key}
                tabIndex={0}
                aria-label={`${month.label}: ${formatMoney(month.total)}`}
                className="group relative flex h-full flex-1 items-end justify-center rounded-md outline-none focus-visible:bg-muted/60"
              >
                <motion.div
                  className="w-5 origin-bottom rounded-t-[4px] transition-[filter] group-hover:brightness-110 sm:w-6"
                  style={{
                    height: `${Math.max(pct, month.total > 0 ? 1.5 : 0)}%`,
                    backgroundColor: month.isCurrent ? "var(--chart-2)" : "var(--chart-1)",
                  }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.9, delay: 0.25 + i * 0.07, ease: EASE }}
                />
                {month.isCurrent ? (
                  <motion.span
                    className="absolute -translate-y-2 text-xs font-semibold text-foreground tabular"
                    style={{ bottom: `${pct}%` }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.1, duration: 0.4 }}
                  >
                    {formatMoneyCompact(month.total)}
                  </motion.span>
                ) : null}
                <span
                  role="tooltip"
                  className="pointer-events-none absolute z-10 mb-2 hidden min-w-24 -translate-y-1 flex-col items-center rounded-lg border bg-popover px-2.5 py-1.5 text-center shadow-lift group-hover:flex group-focus-visible:flex"
                  style={{ bottom: `${pct}%` }}
                >
                  <span className="text-sm font-semibold text-foreground tabular">
                    {formatMoney(month.total)}
                  </span>
                  <span className="text-[11px] text-muted-foreground">{month.label}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-2 flex pl-11" aria-hidden>
        {data.map((month) => (
          <span
            key={month.key}
            className={
              month.isCurrent
                ? "flex-1 text-center text-xs font-semibold text-foreground"
                : "flex-1 text-center text-xs text-muted-foreground"
            }
          >
            {month.label}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{copy.dashboard.revenue.tableCaption}</caption>
        <tbody>
          {data.map((month) => (
            <tr key={month.key}>
              <th scope="row">{month.label}</th>
              <td>{formatMoney(month.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};

/** Legend for the two revenue colours. */
export const RevenueLegend = () => (
  <ul className="flex items-center gap-3 text-xs text-muted-foreground">
    <li className="flex items-center gap-1.5">
      <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: "var(--chart-1)" }} />
      {copy.dashboard.revenue.earlier}
    </li>
    <li className="flex items-center gap-1.5">
      <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: "var(--chart-2)" }} />
      {copy.dashboard.revenue.thisMonth}
    </li>
  </ul>
);
