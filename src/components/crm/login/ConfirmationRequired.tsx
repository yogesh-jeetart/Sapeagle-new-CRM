import { useTranslate } from "ra-core";

import { AuthShell } from "./AuthShell";

export const ConfirmationRequired = () => {
  const translate = useTranslate();
  return (
    <AuthShell>
      <div className="space-y-3 text-center lg:text-left">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.025em]">
          {translate("crm.auth.welcome_title")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {translate("crm.auth.confirmation_required", {
            _: "Please follow the link we just sent you by email to confirm your account.",
          })}
        </p>
      </div>
    </AuthShell>
  );
};

ConfirmationRequired.path = "/sign-up/confirm";
