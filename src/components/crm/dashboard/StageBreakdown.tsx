import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

import { copy } from "@/content";
import { fill, formatMoney, formatMoneyCompact, stageColor } from "@/lib/format";
import type { StageTotal } from "./useDashboardData";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Horizontal bars: open pipeline value per stage, in the stage colours. */
export const StageBreakdown = ({
  stages,
  weighted,
}: {
  stages: StageTotal[];
  weighted: number;
}) => {
  const max = Math.max(...stages.map((s) => s.total), 1);
  return (
    <div className="flex h-full flex-col">
      <ul className="flex flex-col gap-3.5">
        {stages.map((stage, i) => (
          <li key={stage.value}>
            <Link
              to="/deals"
              className="-mx-2 block rounded-lg px-2 py-1.5 transition-colors hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={`${stage.label}: ${formatMoney(stage.total)}, ${fill(copy.dashboard.stages.dealCount, { n: stage.count })}`}
            >
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: stageColor(stage.value) }}
                  />
                  <span className="truncate font-medium">{stage.label}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {fill(copy.dashboard.stages.dealCount, { n: stage.count })}
                  </span>
                </span>
                <span className="shrink-0 font-semibold tabular">
                  {formatMoneyCompact(stage.total)}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-r-[4px] bg-muted">
                <motion.div
                  className="h-full rounded-r-[4px]"
                  style={{ backgroundColor: stageColor(stage.value) }}
                  initial={{ width: 0 }}
                  animate={{ width: `${(stage.total / max) * 100}%` }}
                  transition={{ duration: 0.9, delay: 0.3 + i * 0.08, ease: EASE }}
                />
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4 text-sm">
        <span className="text-muted-foreground">
          {copy.dashboard.stages.weighted}
          <span className="ml-2 font-semibold text-foreground tabular">
            {formatMoney(weighted)}
          </span>
        </span>
        <Link
          to="/deals"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-secondary"
        >
          {copy.dashboard.stages.cta}
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
};
