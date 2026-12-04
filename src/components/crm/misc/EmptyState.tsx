import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Friendly empty state: icon tile, title, text, actions. */
export const EmptyState = ({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) => (
  <div className="surface mx-auto flex max-w-lg flex-col items-center gap-3 px-6 py-14 text-center">
    <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
      <Icon className="size-6" />
    </span>
    <h2 className="mt-2 font-display text-xl font-semibold tracking-tight">{title}</h2>
    {description ? <p className="max-w-sm text-sm text-muted-foreground">{description}</p> : null}
    {children ? <div className="mt-3 flex flex-wrap justify-center gap-2">{children}</div> : null}
  </div>
);
