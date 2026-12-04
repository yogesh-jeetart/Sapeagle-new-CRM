import { Translate } from "ra-core";
import type { ReactNode } from "react";

/** A titled group of filter toggles in the list sidebar / filter sheet. */
export const FilterCategory = ({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children?: ReactNode;
}) => (
  <div className="flex flex-col gap-1.5">
    <h3 className="flex flex-row items-center gap-2 px-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground [&_svg]:size-3.5">
      {icon}
      <Translate i18nKey={label} />
    </h3>
    <div className="flex flex-wrap items-start gap-1 lg:flex-col lg:gap-0.5">{children}</div>
  </div>
);
