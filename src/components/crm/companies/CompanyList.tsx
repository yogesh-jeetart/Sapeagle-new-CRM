import { useGetIdentity, useListContext } from "ra-core";
import { CreateButton } from "@/components/admin/create-button";
import { ExportButton } from "@/components/admin/export-button";
import { List } from "@/components/admin/list";
import { ListPagination } from "@/components/admin/list-pagination";
import { SortButton } from "@/components/admin/sort-button";
import { Skeleton } from "@/components/ui/skeleton";
import { copy } from "@/content";

import { DataImportButton } from "../dataImport/DataImportButton";
import { TopToolbar } from "../layout/TopToolbar";
import { ListTotal } from "../misc/ListTotal";
import { CompanyEmpty } from "./CompanyEmpty";
import { CompanyGrid } from "./CompanyGrid";
import { CompanyListFilter } from "./CompanyListFilter";

export const CompanyList = () => {
  const { identity } = useGetIdentity();
  if (!identity) return null;
  return (
    <List
      title={copy.companies.title}
      subtitle={<ListTotal template={copy.companies.subtitle} />}
      perPage={24}
      sort={{ field: "name", order: "ASC" }}
      actions={<CompanyListActions />}
      pagination={<ListPagination rowsPerPageOptions={[12, 24, 48, 96]} />}
    >
      <CompanyListLayout />
    </List>
  );
};

const CompanyListLayout = () => {
  const { data, isPending, filterValues } = useListContext();
  const hasFilters = filterValues && Object.keys(filterValues).length > 0;

  if (isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden>
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-48 rounded-2xl" />
        ))}
      </div>
    );
  }
  if (!data?.length && !hasFilters) return <CompanyEmpty />;

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
      <CompanyListFilter />
      <div className="min-w-0 flex-1">
        <CompanyGrid />
      </div>
    </div>
  );
};

const CompanyListActions = () => (
  <TopToolbar className="flex-wrap justify-start sm:justify-end">
    <SortButton fields={["name", "created_at", "nb_contacts"]} />
    <span className="hidden sm:contents">
      <DataImportButton resource="companies" />
      <ExportButton />
    </span>
    <CreateButton label="resources.companies.action.new" />
  </TopToolbar>
);
