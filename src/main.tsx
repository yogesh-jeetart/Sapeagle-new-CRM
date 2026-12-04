// Fonts (self-hosted via Fontsource). To change them, swap these imports and
// the family names in `theme.fonts` (src/content.ts).
import "@fontsource-variable/schibsted-grotesk";
import "@fontsource-variable/geist";
import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { applyTheme } from "./lib/theme";

// Colours, fonts, page title and description come from src/content.ts.
applyTheme();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
