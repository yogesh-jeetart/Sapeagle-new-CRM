import { Check, LogOut, Monitor, Moon, Settings, Sun, User, Users } from "lucide-react";
import { CanAccess, useGetIdentity, useLogout } from "ra-core";
import { Link } from "react-router";

import { PersonAvatar } from "@/components/brand/PersonAvatar";
import { useTheme } from "@/components/admin/use-theme";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { nav } from "@/content";
import { cn } from "@/lib/utils";

const themeIcons = { light: Sun, dark: Moon, system: Monitor } as const;

/**
 * The signed-in user: avatar trigger (phone, rail) or a full card (sidebar),
 * with profile, workspace settings, team, appearance and sign out.
 */
export const AccountMenu = ({
  variant = "card",
  side = "top",
}: {
  variant?: "card" | "avatar";
  side?: "top" | "bottom" | "right";
}) => {
  const { identity } = useGetIdentity();
  const logout = useLogout();
  const { theme, setTheme } = useTheme();
  const [first, ...rest] = (identity?.fullName ?? "").split(" ");
  const last = rest.join(" ");

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        {variant === "card" ? (
          <button
            type="button"
            className="group flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-ring"
          >
            <PersonAvatar firstName={first} lastName={last} src={identity?.avatar} size="md" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-foreground">
                {identity?.fullName}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {nav.menu.profile}
              </span>
            </span>
          </button>
        ) : (
          <button
            type="button"
            aria-label={identity?.fullName ?? nav.menu.profile}
            className="rounded-full transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <PersonAvatar firstName={first} lastName={last} src={identity?.avatar} size="md" />
          </button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={side}
        align={side === "bottom" ? "end" : "start"}
        sideOffset={8}
        className="w-60"
      >
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-medium">{identity?.fullName}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/profile">
            <User />
            {nav.menu.profile}
          </Link>
        </DropdownMenuItem>
        <CanAccess resource="configuration" action="edit">
          <DropdownMenuItem asChild>
            <Link to="/settings">
              <Settings />
              {nav.menu.settings}
            </Link>
          </DropdownMenuItem>
        </CanAccess>
        <CanAccess resource="sales" action="list">
          <DropdownMenuItem asChild>
            <Link to="/sales">
              <Users />
              {nav.menu.team}
            </Link>
          </DropdownMenuItem>
        </CanAccess>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
          {nav.menu.theme}
        </DropdownMenuLabel>
        {(["light", "dark", "system"] as const).map((mode) => {
          const Icon = themeIcons[mode];
          return (
            <DropdownMenuItem
              key={mode}
              onSelect={(event) => {
                event.preventDefault();
                setTheme(mode);
              }}
            >
              <Icon />
              {nav.themeModes[mode]}
              <Check className={cn("ml-auto", theme !== mode && "invisible")} />
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => logout()}>
          <LogOut />
          {nav.menu.logout}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
