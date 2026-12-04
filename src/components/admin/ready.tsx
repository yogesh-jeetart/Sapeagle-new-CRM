import { LayoutDashboard } from "lucide-react";

/**
 * Splash screen displayed when no resources are configured yet.
 *
 * Automatically shown when the admin app has no Resource children defined
 * (never in this template, which registers its resources in src/components/crm/root/CRM.tsx).
 */
export const Ready = () => (
  <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background text-center text-foreground">
    <LayoutDashboard className="mb-2 size-16 text-primary" />
    <h1 className="font-display text-3xl font-semibold">Your admin is ready</h1>
    <p className="text-lg text-muted-foreground">
      Add a &lt;Resource&gt; as a child of &lt;Admin&gt; to get started.
    </p>
  </div>
);
