import { MotionConfig } from "motion/react";
import { Suspense, type ReactNode } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { Error } from "@/components/admin/error";
import { Notification } from "@/components/admin/notification";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import { nav } from "@/content";

import { DataImportProvider } from "../dataImport/DataImportProvider";
import { useConfigurationLoader } from "../root/useConfigurationLoader";
import { MobileTabBar, MobileTopBar } from "./MobileBars";
import { TopNav } from "./TopNav";

const PageSkeleton = () => (
  <div className="space-y-4" aria-hidden>
    <Skeleton className="h-9 w-56" />
    <Skeleton className="h-4 w-80" />
    <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-28 rounded-2xl" />
      ))}
    </div>
  </div>
);

/** App shell: sidebar (desktop), top bar + tab bar (phone), page content. */
export const Layout = ({ children }: { children: ReactNode }) => {
  useConfigurationLoader();
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={250}>
        <DataImportProvider>
          <a
            href="#main-content"
            className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            {nav.skipToContent}
          </a>
          <div className="min-h-dvh">
            <TopNav />
            <div className="min-w-0">
              <MobileTopBar />
              <main id="main-content" className="pb-28 md:pb-12">
                <div className="mx-auto w-full max-w-[1600px] px-4 pt-5 sm:px-6 md:pt-8 lg:px-8">
                  <ErrorBoundary FallbackComponent={Error}>
                    <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
                  </ErrorBoundary>
                </div>
              </main>
            </div>
          </div>
          <MobileTabBar />
          <Notification mobileOffset={{ bottom: "88px" }} />
        </DataImportProvider>
      </TooltipProvider>
    </MotionConfig>
  );
};
