import { CreateBase, Form, useGetIdentity, useTranslate, type MutationMode } from "ra-core";

import { copy } from "@/content";
import { FormToolbar } from "../layout/FormToolbar";
import { FormShell } from "../misc/FormShell";
import { ContactInputs } from "./ContactInputs";
import {
  cleanupContactForCreate,
  defaultEmailJsonb,
  defaultPhoneJsonb,
} from "./contactModel";

export const ContactCreate = ({ mutationMode }: { mutationMode?: MutationMode }) => {
  const { identity } = useGetIdentity();
  const translate = useTranslate();

  return (
    <CreateBase redirect="show" transform={cleanupContactForCreate} mutationMode={mutationMode}>
      <FormShell
        backTo="/contacts"
        backLabel={copy.contacts.title}
        title={translate("resources.contacts.action.new")}
      >
        <Form
          defaultValues={{
            sales_id: identity?.id,
            email_jsonb: defaultEmailJsonb,
            phone_jsonb: defaultPhoneJsonb,
          }}
        >
          <ContactInputs />
          <FormToolbar />
        </Form>
      </FormShell>
    </CreateBase>
  );
};
