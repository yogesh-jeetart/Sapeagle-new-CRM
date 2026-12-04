import { UsersRound } from "lucide-react";
import { useTranslate } from "ra-core";
import { CreateButton } from "@/components/admin/create-button";

import { DataImportButton } from "../dataImport/DataImportButton";
import { EmptyState } from "../misc/EmptyState";

export const ContactEmpty = () => {
  const translate = useTranslate();
  return (
    <EmptyState
      icon={UsersRound}
      title={translate("resources.contacts.empty.title")}
      description={translate("resources.contacts.empty.description")}
    >
      <CreateButton label="resources.contacts.action.new" />
      <DataImportButton resource="contacts" />
    </EmptyState>
  );
};
