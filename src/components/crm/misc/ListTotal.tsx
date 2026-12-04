import { useListContext } from "ra-core";

import { fill } from "@/lib/format";

/** "64 people" — fills %{count} in a copy string with the list total. */
export const ListTotal = ({ template }: { template: string }) => {
  const { total, isPending } = useListContext();
  if (isPending || total == null) return <span className="opacity-0">·</span>;
  return <>{fill(template, { count: total.toLocaleString() })}</>;
};
