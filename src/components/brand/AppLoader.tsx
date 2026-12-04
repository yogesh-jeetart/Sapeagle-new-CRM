import { copy } from "@/content";

import { LogoMark } from "./Logo";

/** Full-screen loading state with a gently breathing logo. */
export const AppLoader = () => (
  <div
    className="fixed inset-0 grid place-items-center bg-background"
    role="status"
    aria-live="polite"
  >
    <div className="flex flex-col items-center gap-4">
      <LogoMark className="size-11 animate-pulse motion-reduce:animate-none" />
      <p className="text-sm text-muted-foreground">{copy.loading}</p>
    </div>
  </div>
);
