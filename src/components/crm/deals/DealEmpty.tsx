import { KanbanSquare } from "lucide-react";
import { useGetList, useTranslate } from "ra-core";
import { Link, matchPath, useLocation } from "react-router";
import type { ReactNode } from "react";
import { CreateButton } from "@/components/admin/create-button";
import { Button } from "@/components/ui/button";

import { DataImportButton } from "../dataImport/DataImportButton";
import { EmptyState } from "../misc/EmptyState";
import type { Contact } from "../types";
import { DealCreate } from "./DealCreate";

export const DealEmpty = ({ children }: { children?: ReactNode }) => {
  const translate = useTranslate();
  const location = useLocation();
  const matchCreate = matchPath("/deals/create", location.pathname);
  const { data: contacts, isPending } = useGetList<Contact>("contacts", {
    pagination: { page: 1, perPage: 1 },
  });

  if (isPending) return null;

  return (
    <>
      <EmptyState
        icon={KanbanSquare}
        title={translate("resources.deals.empty.title")}
        description={
          contacts && contacts.length > 0
            ? translate("resources.deals.empty.description")
            : `${translate("resources.contacts.empty.description")} ${translate("resources.deals.empty.before_create")}`
        }
      >
        {contacts && contacts.length > 0 ? (
          <>
            <CreateButton label="resources.deals.action.create" />
            <DataImportButton resource="deals" />
          </>
        ) : (
          <Button asChild>
            <Link to="/contacts/create">{translate("resources.contacts.action.add_first")}</Link>
          </Button>
        )}
      </EmptyState>
      <DealCreate open={!!matchCreate} />
      {children}
    </>
  );
};
