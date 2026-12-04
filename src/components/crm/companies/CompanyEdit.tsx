import { EditBase, Form, useEditContext } from "ra-core";

import { copy } from "@/content";
import { FormToolbar } from "../layout/FormToolbar";
import { FormShell } from "../misc/FormShell";
import type { Company } from "../types";
import { CompanyInputs } from "./CompanyInputs";

const withHttps = (values: Partial<Company>) => {
  // add https:// before website if not present
  if (values.website && !values.website.startsWith("http")) {
    values.website = `https://${values.website}`;
  }
  return values;
};

export const CompanyEdit = () => (
  <EditBase actions={false} redirect="show" transform={withHttps}>
    <CompanyEditContent />
  </EditBase>
);

const CompanyEditContent = () => {
  const { record, isPending, defaultTitle } = useEditContext<Company>();
  if (isPending || !record) return null;
  return (
    <FormShell
      backTo={`/companies/${record.id}/show`}
      backLabel={record.name ?? copy.companies.title}
      title={defaultTitle}
    >
      <Form className="flex flex-col gap-4">
        <CompanyInputs />
        <FormToolbar />
      </Form>
    </FormShell>
  );
};
