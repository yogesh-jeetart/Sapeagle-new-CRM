import type { AuthProvider, CoreAdminProps } from "ra-core";
import { CustomRoutes, memoryStore, Resource } from "ra-core";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Route } from "react-router";
import { Admin } from "@/components/admin/admin";

import companies from "../companies";
import contacts from "../contacts";
import { Dashboard } from "../dashboard/Dashboard";
import deals from "../deals";
import { Layout } from "../layout/Layout";
import { SignupPage } from "../login/SignupPage";
import { ConfirmationRequired } from "../login/ConfirmationRequired";
import { StartPage } from "../login/StartPage";
import { i18nProvider } from "../providers/commons/i18nProvider";
import type { CrmDataProvider } from "../providers/types";
import sales from "../sales";
import { ProfilePage } from "../settings/ProfilePage";
import { SettingsPage } from "../settings/SettingsPage";
import tasks from "../tasks";
import {
  CONFIGURATION_STORE_KEY,
  type ConfigurationContextValue,
} from "./ConfigurationContext";
import { defaultConfiguration } from "./defaultConfiguration";

export type CRMProps = {
  dataProvider: CrmDataProvider;
  authProvider: AuthProvider;
  store?: CoreAdminProps["store"];
  /** Extra full-screen routes (the Supabase password pages). */
  authRoutes?: ReactNode;
} & Partial<ConfigurationContextValue>;

/**
 * The CRM app: providers, routes and resources.
 *
 * Configuration (stages, sectors, task types…) defaults to `crm` in
 * src/content.ts; pass props to override. The demo uses an in-memory store
 * so edits in content.ts always show up on reload.
 */
export const CRM = ({
  dataProvider,
  authProvider,
  store: storeProp,
  authRoutes,
  ...configOverrides
}: CRMProps) => {
  const [store] = useState(() => storeProp ?? memoryStore());

  // Seed the store with the configuration from content.ts (+ prop overrides).
  useEffect(() => {
    if (!store.getItem(CONFIGURATION_STORE_KEY)) {
      store.setItem(CONFIGURATION_STORE_KEY, {
        ...defaultConfiguration,
        ...configOverrides,
      } satisfies ConfigurationContextValue);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store]);

  // On login, pre-fetch the stored configuration (Supabase) to avoid a flicker.
  const wrappedAuthProvider = useMemo<AuthProvider>(
    () => ({
      ...authProvider,
      login: async (params: any) => {
        const result = await authProvider.login(params);
        try {
          const config = await dataProvider.getConfiguration();
          if (Object.keys(config).length > 0) {
            store.setItem(CONFIGURATION_STORE_KEY, config);
          }
        } catch {
          // Non-critical: the configuration loader retries later.
        }
        return result;
      },
      logout: async (params: any) => {
        try {
          store.removeItem(CONFIGURATION_STORE_KEY);
        } catch {
          // Ignore
        }
        return authProvider.logout(params);
      },
    }),
    [authProvider, dataProvider, store],
  );

  return (
    <Admin
      dataProvider={dataProvider}
      authProvider={wrappedAuthProvider}
      i18nProvider={i18nProvider}
      store={store}
      layout={Layout}
      dashboard={Dashboard}
      loginPage={StartPage}
      title={defaultConfiguration.title}
      requireAuth
      disableTelemetry
    >
      <CustomRoutes noLayout>
        <Route path={SignupPage.path} element={<SignupPage />} />
        <Route
          path={ConfirmationRequired.path}
          element={<ConfirmationRequired />}
        />
        {authRoutes}
      </CustomRoutes>

      <CustomRoutes>
        <Route path={ProfilePage.path} element={<ProfilePage />} />
        <Route path={SettingsPage.path} element={<SettingsPage />} />
      </CustomRoutes>
      <Resource name="deals" {...deals} />
      <Resource name="contacts" {...contacts} />
      <Resource name="companies" {...companies} />
      <Resource name="tasks" {...tasks} />
      <Resource name="contact_notes" />
      <Resource name="deal_notes" />
      <Resource name="sales" {...sales} />
      <Resource name="tags" />
    </Admin>
  );
};
