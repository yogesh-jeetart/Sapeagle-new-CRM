import { UsersRound } from "lucide-react";
import { useGetList, useListFilterContext } from "ra-core";

import { PersonAvatar } from "@/components/brand/PersonAvatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { copy } from "@/content";

import type { Sale } from "../types";

const ALL = "__all__";

/**
 * "Owner" filter for the pipeline. Writes `sales_id` straight to the list
 * filters (like OnlyMineInput), so it needs no form field.
 */
export const OwnerFilter = (_: { alwaysOn?: boolean; source: string }) => {
  const { filterValues, displayedFilters, setFilters } = useListFilterContext();
  const { data: sales } = useGetList<Sale>("sales", {
    pagination: { page: 1, perPage: 100 },
    sort: { field: "first_name", order: "ASC" },
    filter: { "disabled@neq": true },
  });
  const current = filterValues.sales_id != null ? String(filterValues.sales_id) : ALL;

  const handleChange = (value: string) => {
    const next = { ...filterValues };
    if (value === ALL) {
      delete next.sales_id;
    } else {
      next.sales_id = sales?.find((sale) => String(sale.id) === value)?.id ?? value;
    }
    setFilters(next, displayedFilters);
  };

  return (
    <Select value={current} onValueChange={handleChange}>
      <SelectTrigger className="h-9 w-48 bg-card" aria-label={copy.pipeline.ownerLabel}>
        <UsersRound className="size-4 text-muted-foreground" />
        <SelectValue placeholder={copy.pipeline.allOwners} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{copy.pipeline.allOwners}</SelectItem>
        {sales?.map((sale) => (
          <SelectItem key={sale.id} value={String(sale.id)}>
            <span className="flex items-center gap-2">
              <PersonAvatar firstName={sale.first_name} lastName={sale.last_name} size="xs" />
              {sale.first_name} {sale.last_name}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
