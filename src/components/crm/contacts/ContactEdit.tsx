import { EditBase, Form, useEditContext, type MutationMode } from "ra-core";

import { FormToolbar } from "../layout/FormToolbar";
import { FormShell } from "../misc/FormShell";
import type { Contact } from "../types";
import { ContactInputs } from "./ContactInputs";
import {
  cleanupContactForEdit,
  defaultEmailJsonb,
  defaultPhoneJsonb,
} from "./contactModel";

export const ContactEdit = ({ mutationMode }: { mutationMode?: MutationMode }) => (
  <EditBase redirect="show" transform={cleanupContactForEdit} mutationMode={mutationMode}>
    <ContactEditContent />
  </EditBase>
);

const normalizeContactArrayFields = (record: Contact) => ({
  ...record,
  email_jsonb:
    record.email_jsonb && record.email_jsonb.length > 0 ? record.email_jsonb : defaultEmailJsonb,
  phone_jsonb:
    record.phone_jsonb && record.phone_jsonb.length > 0 ? record.phone_jsonb : defaultPhoneJsonb,
});

const ContactEditContent = () => {
  const { isPending, record, defaultTitle } = useEditContext<Contact>();
  if (isPending || !record) return null;
  return (
    <FormShell
      backTo={`/contacts/${record.id}/show`}
      backLabel={`${record.first_name} ${record.last_name}`}
      title={defaultTitle}
    >
      <Form className="flex flex-col gap-4" record={normalizeContactArrayFields(record)}>
        <ContactInputs />
        <FormToolbar />
      </Form>
    </FormShell>
  );
};

