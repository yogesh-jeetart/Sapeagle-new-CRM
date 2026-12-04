import { localStorageStore } from "ra-core";
import { Route } from "react-router";

import { CRM } from "@/components/crm/root/CRM";
import {
  getAuthProvider,
  getDataProvider,
} from "@/components/crm/providers/supabase";
import { ForgotPasswordPage } from "@/components/supabase/forgot-password-page";
import { SetPasswordPage } from "@/components/supabase/set-password-page";

/**
 * Supabase-backed CRM. Needs VITE_SUPABASE_URL and VITE_SB_PUBLISHABLE_KEY,
 * plus the schema from supabase/ applied to the project.
 */
const dataProvider = getDataProvider();
const authProvider = getAuthProvider();
const store = localStorageStore(undefined, "CRM");

const SupabaseApp = () => (
  <CRM
    dataProvider={dataProvider}
    authProvider={authProvider}
    store={store}
    authRoutes={
      <>
        <Route path={SetPasswordPage.path} element={<SetPasswordPage />} />
        <Route path={ForgotPasswordPage.path} element={<ForgotPasswordPage />} />
      </>
    }
  />
);

export default SupabaseApp;
