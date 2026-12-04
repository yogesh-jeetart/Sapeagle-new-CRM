import { useEffect, useRef, useState } from "react";
import { Form, required, useLogin, useNotify, useTranslate } from "ra-core";
import type { SubmitHandler, FieldValues } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/admin/text-input";
import { copy, dataSource } from "@/content";
import { AuthShell } from "./AuthShell";
import { SSOAuthButton } from "./SSOAuthButton";
import {
  disableEmailPasswordAuthentication,
  googleWorkplaceDomain,
} from "./authConfig";

/**
 * Login page displayed when authentication is enabled and the user is not authenticated.
 *
 * Automatically shown when an unauthenticated user tries to access a protected route.
 * Handles login via authProvider.login() and displays error notifications on failure.
 *
 * @see {@link https://marmelab.com/shadcn-admin-kit/docs/loginpage LoginPage documentation}
 * @see {@link https://marmelab.com/shadcn-admin-kit/docs/security Security documentation}
 */
export const LoginPage = (props: { redirectTo?: string }) => {
  const { redirectTo } = props;
  const [loading, setLoading] = useState(false);
  const hasDisplayedRecoveryNotification = useRef(false);
  const location = useLocation();
  const navigate = useNavigate();
  const login = useLogin();
  const notify = useNotify();
  const translate = useTranslate();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const shouldNotify = searchParams.get("passwordRecoveryEmailSent") === "1";

    if (!shouldNotify || hasDisplayedRecoveryNotification.current) {
      return;
    }

    hasDisplayedRecoveryNotification.current = true;
    notify("crm.auth.recovery_email_sent", {
      type: "success",
      messageArgs: {
        _: "If you're a registered user, you should receive a password recovery email shortly.",
      },
    });

    searchParams.delete("passwordRecoveryEmailSent");
    const nextSearch = searchParams.toString();
    navigate(
      {
        pathname: location.pathname,
        search: nextSearch ? `?${nextSearch}` : "",
      },
      { replace: true },
    );
  }, [location.pathname, location.search, navigate, notify]);

  const handleSubmit: SubmitHandler<FieldValues> = (values) => {
    setLoading(true);
    login(values, redirectTo)
      .then(() => {
        setLoading(false);
      })
      .catch((error) => {
        setLoading(false);
        notify(
          typeof error === "string"
            ? error
            : typeof error === "undefined" || !error.message
              ? "ra.auth.sign_in_error"
              : error.message,
          {
            type: "error",
            messageArgs: {
              _:
                typeof error === "string"
                  ? error
                  : error && error.message
                    ? error.message
                    : undefined,
            },
          },
        );
      });
  };

  return (
    <AuthShell>
      <div className="space-y-7">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.025em]">
            {copy.auth.heading}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{copy.auth.subheading}</p>
        </div>
        {disableEmailPasswordAuthentication ? null : (
          <Form className="space-y-5" onSubmit={handleSubmit}>
            <TextInput
              label="ra.auth.email"
              source="email"
              type="email"
              autoComplete="email"
              validate={required()}
            />
            <TextInput
              label="ra.auth.password"
              source="password"
              type="password"
              autoComplete="current-password"
              validate={required()}
            />
            <Button type="submit" className="h-10 w-full" disabled={loading}>
              {translate("ra.auth.sign_in")}
            </Button>
          </Form>
        )}
        {googleWorkplaceDomain ? (
          <SSOAuthButton className="w-full" domain={googleWorkplaceDomain}>
            {translate("crm.auth.sign_in_google_workspace", {
              _: "Sign in with Google Workplace",
            })}
          </SSOAuthButton>
        ) : null}
        {disableEmailPasswordAuthentication ? null : (
          <Link
            to={"/forgot-password"}
            className="block text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {translate("ra-supabase.auth.forgot_password", {
              _: "Forgot password?",
            })}
          </Link>
        )}
        {dataSource.mode === "demo" ? (
          <p className="rounded-xl bg-highlight-soft px-4 py-3 text-sm text-highlight-soft-foreground">
            {copy.auth.demoHint}
          </p>
        ) : null}
      </div>
    </AuthShell>
  );
};
