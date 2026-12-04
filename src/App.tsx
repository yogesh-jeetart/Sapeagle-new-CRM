import { lazy, Suspense } from "react";

import { AppLoader } from "@/components/brand/AppLoader";
import { authProvider, dataProvider } from "@/components/crm/providers/fakerest";
import { CRM } from "@/components/crm/root/CRM";
import { dataSource } from "./content";

// Loaded only when dataSource.mode is "supabase" (keeps supabase-js out of the demo).
const SupabaseApp = lazy(() => import("./SupabaseApp"));

/**
 * Demo mode runs entirely in the browser on the seeded data in src/data/.
 * Switch `dataSource.mode` in src/content.ts to "supabase" for a real backend.
 */
const App = () =>
  dataSource.mode === "supabase" ? (
    <Suspense fallback={<AppLoader />}>
      <SupabaseApp />
    </Suspense>
  ) : (
    <CRM dataProvider={dataProvider} authProvider={authProvider} />
  );

export default App;
