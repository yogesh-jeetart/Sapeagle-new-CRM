import { motion } from "motion/react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { CountUp } from "../misc/CountUp";

/**
 * Stat tile: label, big value (counts up), optional delta and hint, and an
 * optional meter (0–1) for ratios like win rate.
 */
export const KpiTile = ({
  label,
  icon: Icon,
  value,
  format,
  hint,
  delta,
  meter,
  tone = "primary",
  index = 0,
}: {
  label: string;
  icon: LucideIcon;
  value: number;
  format: (value: number) => string;
  hint?: ReactNode;
  delta?: { value: number; label: string };
  meter?: number;
  tone?: "primary" | "highlight";
  index?: number;
}) => {
  const up = (delta?.value ?? 0) >= 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.06 * index, ease: [0.22, 1, 0.36, 1] }}
      className="surface relative flex min-w-0 flex-col gap-3 overflow-hidden p-4 sm:p-5"
    >
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            "grid size-7 shrink-0 place-items-center rounded-lg",
            tone === "highlight"
              ? "bg-highlight-soft text-highlight-soft-foreground"
              : "bg-secondary text-secondary-foreground",
          )}
        >
          <Icon className="size-[15px]" strokeWidth={2.2} />
        </span>
        <p className="truncate text-[13px] font-medium text-muted-foreground">{label}</p>
      </div>
      <p className="font-display text-[1.65rem] font-semibold leading-none tracking-[-0.03em] text-foreground sm:text-[2rem]">
        <CountUp value={value} format={format} delay={0.1 + index * 0.06} />
      </p>
      {meter != null ? (
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(meter * 100)}
          aria-label={label}
        >
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${Math.round(meter * 100)}%` }}
            transition={{ duration: 1.1, delay: 0.2 + index * 0.06, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      ) : null}
      <div className="flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        {delta ? (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold",
              up
                ? "bg-secondary text-secondary-foreground"
                : "bg-destructive/10 text-destructive",
            )}
          >
            {up ? (
              <ArrowUpRight className="size-3" strokeWidth={2.5} />
            ) : (
              <ArrowDownRight className="size-3" strokeWidth={2.5} />
            )}
            {Math.abs(Math.round(delta.value * 100))}%
          </span>
        ) : null}
        {delta ? <span>{delta.label}</span> : null}
        {hint ? <span className="truncate">{hint}</span> : null}
      </div>
    </motion.div>
  );
};
