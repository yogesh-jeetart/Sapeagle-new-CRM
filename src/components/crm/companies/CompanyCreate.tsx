import { CreateBase, Form, useGetIdentity, useTranslate } from "ra-core";
import { CancelButton } from "@/components/admin/cancel-button";
import { SaveButton } from "@/components/admin/form";

import { copy } from "@/content";
import { FormShell } from "../misc/FormShell";
import { CompanyInputs } from "./CompanyInputs";

export const CompanyCreate = () => {
  const { identity } = useGetIdentity();
  const translate = useTranslate();
  return (
    <CreateBase
      redirect="show"
      transform={(values) => {
        // add https:// before website if not present
        if (values.website && !values.website.startsWith("http")) {
          values.website = `https://${values.website}`;
        }
        return values;
      }}
    >
      <FormShell
        backTo="/companies"
        backLabel={copy.companies.title}
        title={translate("resources.companies.action.new")}
      >
        <Form defaultValues={{ sales_id: identity?.id }}>
          <CompanyInputs />
          <div
            role="toolbar"
            className="sticky bottom-16 z-10 mt-6 flex flex-row justify-end gap-2 border-t bg-card py-4 md:bottom-0"
          >
            <CancelButton />
            <SaveButton
              label={translate("resources.companies.action.create", { _: "Create Company" })}
            />
          </div>
        </Form>
      </FormShell>
    </CreateBase>
  );
};
