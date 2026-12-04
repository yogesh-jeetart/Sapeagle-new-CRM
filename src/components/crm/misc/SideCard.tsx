import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Compact card used in the right column of detail pages. */
export const SideCard = ({
  title,
  action,
  children,
  className,
}: {
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <section className={cn("surface p-4 sm:p-5", className)}>
    <header className="mb-3 flex min-h-7 items-center justify-between gap-2">
      <h2 className="font-display text-[0.95rem] font-semibold tracking-[-0.01em]">{title}</h2>
      {action}
    </header>
    {children}
  </section>
);

/** Icon + label + value row for "About" cards. */
export const InfoRow = ({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: ReactNode;
}) => (
  <div className="flex items-start gap-3 py-1.5">
    <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
    <div className="min-w-0 flex-1">
      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
        {label}
      </p>
      <div className="mt-0.5 break-words text-sm text-foreground">{children}</div>
    </div>
  </div>
);
