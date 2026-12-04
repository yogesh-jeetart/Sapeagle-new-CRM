import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Title row used by every page: display-font title, muted subtitle, actions. */
export const PageHeader = ({
  title,
  subtitle,
  actions,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) => (
  <header
    className={cn(
      "mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
      className,
    )}
  >
    <div className="min-w-0">
      <h1 className="font-display text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[2rem]">
        {title}
      </h1>
      {subtitle ? (
        <p className="mt-1.5 text-sm text-muted-foreground tabular">{subtitle}</p>
      ) : null}
    </div>
    {actions ? (
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">{actions}</div>
    ) : null}
  </header>
);
