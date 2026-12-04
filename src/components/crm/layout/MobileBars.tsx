import { motion } from "motion/react";
import { Link } from "react-router";

import { Logo } from "@/components/brand/Logo";
import { brand, nav } from "@/content";
import { cn } from "@/lib/utils";

import { GlobalSearchButton } from "../search/GlobalSearchButton";
import { AccountMenu } from "./AccountMenu";
import { useActiveNav, useDueTaskCount } from "./useNavState";

/** Phone header: logo, search, account. */
export const MobileTopBar = () => (
  <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/85 px-4 backdrop-blur-md md:hidden">
    <Link to="/" aria-label={brand.name} className="rounded-lg">
      <Logo markClassName="size-7" />
    </Link>
    <div className="ml-auto flex items-center gap-1">
      <GlobalSearchButton variant="icon" shortcut={false} />
      <AccountMenu variant="avatar" side="bottom" />
    </div>
  </header>
);

/** Phone tab bar with the same items as the sidebar. */
export const MobileTabBar = () => {
  const active = useActiveNav();
  const dueCount = useDueTaskCount();
  return (
    <nav
      aria-label={nav.mainLabel}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {nav.primary.map((item) => {
          const isActive = active === item.to;
          const Icon = item.icon;
          const showDot = item.to === "/tasks" && dueCount > 0;
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground active:text-foreground",
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="tabbar-active"
                    className="absolute top-0 h-[3px] w-9 rounded-b-full bg-primary"
                    transition={{ type: "spring", stiffness: 520, damping: 40 }}
                  />
                ) : null}
                <span className="relative">
                  <Icon className="size-[22px]" strokeWidth={isActive ? 2.25 : 1.9} />
                  {showDot ? (
                    <span className="absolute -right-1 -top-0.5 size-2 rounded-full bg-highlight ring-2 ring-background" />
                  ) : null}
                </span>
                <span>{item.shortLabel}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
