import * as React from "react";

import { AuthShell } from "@/components/crm/login/AuthShell";

/** Frame for the Supabase password pages (same as the sign-in page). */
export const Layout = ({ children }: React.PropsWithChildren) => (
  <AuthShell>
    <div className="flex flex-col gap-6">{children}</div>
  </AuthShell>
);
