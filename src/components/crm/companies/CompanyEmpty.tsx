import { Building2 } from "lucide-react";
import { useTranslate } from "ra-core";
import { CreateButton } from "@/components/admin/create-button";

import { DataImportButton } from "../dataImport/DataImportButton";
import { EmptyState } from "../misc/EmptyState";

export const CompanyEmpty = () => {
  const translate = useTranslate();
  return (
    <EmptyState
      icon={Building2}
      title={translate("resources.companies.empty.title", { _: "No companies found" })}
      description={translate("resources.companies.empty.description", {
        _: "It seems your company list is empty.",
      })}
    >
      <CreateButton label="resources.companies.action.create" />
      <DataImportButton resource="companies" />
    </EmptyState>
  );
};
