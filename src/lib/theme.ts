import { brand, theme } from "@/content";

type Colors = typeof theme.light;

/** content.ts colour names → the CSS variables used by Tailwind and shadcn/ui. */
const toCssVariables = (c: Colors): Record<string, string> => {
  const vars: Record<string, string> = {
    "--background": c.background,
    "--foreground": c.foreground,
    "--card": c.surface,
    "--card-foreground": c.foreground,
    "--popover": c.surface,
    "--popover-foreground": c.foreground,
    "--primary": c.primary,
    "--primary-foreground": c.primaryForeground,
    "--secondary": c.primarySoft,
    "--secondary-foreground": c.primarySoftForeground,
    "--muted": c.muted,
    "--muted-foreground": c.mutedForeground,
    "--accent": c.muted,
    "--accent-foreground": c.foreground,
    "--destructive": c.destructive,
    "--border": c.border,
    "--input": c.input,
    "--ring": c.ring,
    "--highlight": c.highlight,
    "--highlight-foreground": c.highlightForeground,
    "--highlight-soft": c.highlightSoft,
    "--highlight-soft-foreground": c.highlightSoftForeground,
    "--sidebar": c.sidebar,
    "--sidebar-foreground": c.foreground,
    "--sidebar-primary": c.primary,
    "--sidebar-primary-foreground": c.primaryForeground,
    "--sidebar-accent": c.muted,
    "--sidebar-accent-foreground": c.foreground,
    "--sidebar-border": c.border,
    "--sidebar-ring": c.ring,
  };
  c.chart.forEach((color, i) => (vars[`--chart-${i + 1}`] = color));
  c.avatars.forEach((color, i) => (vars[`--avatar-${i}`] = color));
  return vars;
};

const block = (selector: string, vars: Record<string, string>) =>
  `${selector}{${Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(";")}}`;

/**
 * Writes the colours, fonts and radius from src/content.ts (`theme`) into a
 * <style> tag, so editing content.ts re-skins the whole app. Also sets the
 * document title and description from `brand`.
 */
export function applyTheme() {
  const css = [
    block(":root", {
      ...toCssVariables(theme.light),
      "--radius": theme.radius,
      "--app-font-sans": theme.fonts.body,
      "--app-font-display": theme.fonts.display,
    }),
    block(".dark", toCssVariables(theme.dark)),
  ].join("\n");

  let style = document.getElementById("app-theme") as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement("style");
    style.id = "app-theme";
    document.head.appendChild(style);
  }
  style.textContent = css;

  document.title = brand.title;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", brand.description);
}

/** Keeps the browser UI colour in sync with light/dark mode. */
export function syncThemeColor(mode: "light" | "dark") {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme[mode].background);
}
