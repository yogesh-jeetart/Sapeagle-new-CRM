import type { ReactNode } from "react";

import { PageHeader } from "../layout/PageHeader";
import { BackLink } from "./BackLink";

/** Page frame for create/edit forms: back link, title, one card. */
export const FormShell = ({
  backTo,
  backLabel,
  title,
  children,
}: {
  backTo: string;
  backLabel: string;
  title: ReactNode;
  children: ReactNode;
}) => (
  <div className="mx-auto max-w-4xl">
    <BackLink to={backTo} label={backLabel} />
    <PageHeader title={title} className="mb-5" />
    <div className="surface p-5 sm:p-7">{children}</div>
  </div>
);
