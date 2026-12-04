import { motion } from "motion/react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Card shell for dashboard sections; fades up on first render. */
export const DashCard = ({
  title,
  subtitle,
  action,
  children,
  className,
  bodyClassName,
  index = 0,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Position in the entrance stagger. */
  index?: number;
}) => (
  <motion.section
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.55, delay: 0.08 * index, ease: [0.22, 1, 0.36, 1] }}
    className={cn("surface flex min-w-0 flex-col", className)}
  >
    <header className="flex items-start justify-between gap-3 px-5 pt-5">
      <div className="min-w-0">
        <h2 className="font-display text-[1.02rem] font-semibold tracking-[-0.01em]">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
    <div className={cn("flex-1 px-5 pb-5 pt-4", bodyClassName)}>{children}</div>
  </motion.section>
);

/** Small text link for card headers ("All tasks →"). */
export const CardLink = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-secondary">
    {children}
  </span>
);
