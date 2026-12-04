import { cn } from "@/lib/utils";

import { useConfigurationContext } from "../root/ConfigurationContext";

const useStatus = (status?: string) => {
  const { noteStatuses } = useConfigurationContext();
  return status ? noteStatuses?.find((s) => s.value === status) : undefined;
};

/** A coloured dot for a contact status (cold, warm, hot…), with a label for screen readers. */
export const Status = ({ status, className }: { status: string; className?: string }) => {
  const statusObject = useStatus(status);
  if (!statusObject) return null;
  return (
    <span
      className={cn("inline-block size-2.5 shrink-0 rounded-full", className)}
      style={{ backgroundColor: statusObject.color }}
      title={statusObject.label}
      role="img"
      aria-label={statusObject.label}
    />
  );
};

/** Status as a small pill: dot + label. */
export const StatusPill = ({ status, className }: { status?: string; className?: string }) => {
  const statusObject = useStatus(status);
  if (!statusObject) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border bg-card px-2 py-0.5 text-xs font-medium text-foreground/80",
        className,
      )}
    >
      <span className="size-2 rounded-full" style={{ backgroundColor: statusObject.color }} />
      {statusObject.label}
    </span>
  );
};
