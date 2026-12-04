import { useCallback, useEffect, useState } from "react";

import { theme as appTheme } from "@/content";
import { safeStorage } from "@/lib/safeStorage";
import { syncThemeColor } from "@/lib/theme";

import { ThemeProviderContext, type Theme } from "./theme-context";

const STORAGE_KEY = "crm.theme";

const readStoredTheme = (fallback: Theme): Theme => {
  const stored = safeStorage.getItem(STORAGE_KEY);
  return stored === "light" || stored === "dark" || stored === "system"
    ? stored
    : fallback;
};

const systemPrefersDark = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-color-scheme: dark)").matches;

/**
 * Light, dark and system modes. The default comes from `theme.defaultMode`
 * in src/content.ts; the user's choice is remembered in localStorage.
 */
export function ThemeProvider({
  children,
  defaultTheme = appTheme.defaultMode,
}: {
  children: React.ReactNode;
  defaultTheme?: Theme;
}) {
  const [theme, setThemeState] = useState<Theme>(() =>
    readStoredTheme(defaultTheme),
  );

  const setTheme = useCallback((next: Theme) => {
    safeStorage.setItem(STORAGE_KEY, next);
    setThemeState(next);
  }, []);

  useEffect(() => {
    const apply = () => {
      const mode =
        theme === "system" ? (systemPrefersDark() ? "dark" : "light") : theme;
      const root = window.document.documentElement;
      root.classList.remove("light", "dark");
      root.classList.add(mode);
      syncThemeColor(mode);
    };
    apply();
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  return (
    <ThemeProviderContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeProviderContext.Provider>
  );
}
