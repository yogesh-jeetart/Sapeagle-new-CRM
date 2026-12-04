import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { Link } from "react-router";

import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { brand, nav } from "@/content";
import { cn } from "@/lib/utils";

import { GlobalSearchButton } from "../search/GlobalSearchButton";
import { useActiveNav } from "./useNavState";

/**
 * Desktop navigation: a horizontal tab bar across the top (from `md`).
 * Items come from `nav.primary` in src/content.ts.
 */
export const TopNav = () => {
  const active = useActiveNav();

  return (
    <header className="sticky top-0 z-30 hidden h-16 items-center gap-6 border-b border-border bg-background px-6 md:flex lg:px-8">
      <Link
        to="/"
        aria-label={brand.name}
        className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <Logo />
      </Link>

      <nav aria-label={nav.mainLabel} className="min-w-0 flex-1">
        <ul className="flex items-center gap-1">
          {nav.primary.map((item) => {
            const isActive = active === item.to;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex h-9 items-center rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="topnav-active"
                      className="absolute inset-0 rounded-lg bg-card shadow-card ring-1 ring-border"
                      transition={{ type: "spring", stiffness: 520, damping: 42 }}
                    />
                  ) : null}
                  <span className="relative">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex shrink-0 items-center gap-3">
        <GlobalSearchButton className="md:w-9 lg:w-60" />
        <Button asChild className="h-9 gap-2 rounded-lg shadow-sm">
          <Link to="/deals/create" aria-label={nav.newDeal}>
            <Plus className="size-4" />
            <span className="hidden lg:inline">{nav.newDeal}</span>
          </Link>
        </Button>
      </div>
    </header>
  );
};
