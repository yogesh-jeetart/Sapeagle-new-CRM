/**
 * Company logos for the demo data: simple SVG glyphs on a coloured tile,
 * returned as data URIs (they work anywhere an <img> does, including after
 * switching to Supabase). Companies without a logo get a letter mark from
 * src/components/brand/CompanyLogo.tsx instead.
 */
export type LogoGlyph =
  | "wave"
  | "peak"
  | "hex"
  | "drop"
  | "kite"
  | "arch"
  | "bars"
  | "sun"
  | "orbit"
  | "leaf";

const W = "#FFFFFF";

const glyphs: Record<LogoGlyph, (color: string) => string> = {
  wave: () =>
    `<path d="M10 20c3.5-4 7-4 10.5 0s7 4 10.5 0 5.5-3.2 7-2" fill="none" stroke="${W}" stroke-width="3.4" stroke-linecap="round"/><path d="M10 29c3.5-4 7-4 10.5 0s7 4 10.5 0 5.5-3.2 7-2" fill="none" stroke="${W}" stroke-opacity=".62" stroke-width="3.4" stroke-linecap="round"/>`,
  peak: () =>
    `<path d="M8 35 19.5 17l6.5 10 4-6 10 14z" fill="${W}"/><circle cx="33" cy="13.5" r="3" fill="${W}" fill-opacity=".7"/>`,
  hex: () =>
    `<path d="M24 10.5 35.5 17v14L24 37.5 12.5 31V17z" fill="none" stroke="${W}" stroke-width="3.2" stroke-linejoin="round"/><circle cx="24" cy="24" r="4.2" fill="${W}"/>`,
  drop: () =>
    `<path d="M24 10s-10 11.2-10 18.2a10 10 0 0 0 20 0C34 21.2 24 10 24 10z" fill="${W}"/><path d="M19.5 29a4.6 4.6 0 0 0 4.5 4.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
  kite: () =>
    `<path d="M24 8.5 33.5 21 24 33.5 14.5 21z" fill="${W}"/><path d="M24 33.5c-2.4 2.2 2.4 3.4 0 5.8" fill="none" stroke="${W}" stroke-width="2.4" stroke-linecap="round"/><path d="M24 8.5v25M14.5 21h19" stroke="currentColor" stroke-opacity=".35" stroke-width="1.6"/>`,
  arch: () =>
    `<path d="M13 37V23a11 11 0 0 1 22 0v14" fill="none" stroke="${W}" stroke-width="3.4" stroke-linecap="round"/><path d="M20 37V25a4 4 0 0 1 8 0v12" fill="none" stroke="${W}" stroke-opacity=".65" stroke-width="3.4" stroke-linecap="round"/>`,
  bars: () =>
    `<rect x="11.5" y="25" width="6.5" height="13" rx="2" fill="${W}" fill-opacity=".6"/><rect x="20.8" y="18" width="6.5" height="20" rx="2" fill="${W}" fill-opacity=".8"/><rect x="30" y="10.5" width="6.5" height="27.5" rx="2" fill="${W}"/>`,
  sun: () =>
    `<path d="M15 31a9 9 0 0 1 18 0z" fill="${W}"/><path d="M24 12.5v4.5M12.7 17.2l3.1 3.1M35.3 17.2l-3.1 3.1M8.5 31h3.8M35.7 31h3.8M10 36.5h28" fill="none" stroke="${W}" stroke-width="3" stroke-linecap="round"/>`,
  orbit: () =>
    `<circle cx="24" cy="24" r="5.6" fill="${W}"/><ellipse cx="24" cy="24" rx="15" ry="6.4" fill="none" stroke="${W}" stroke-width="2.6" transform="rotate(-32 24 24)"/><circle cx="35.5" cy="15.8" r="2.3" fill="${W}"/>`,
  leaf: () =>
    `<path d="M12.5 35.5C12.5 20 22 11.5 36.5 11.5c0 15.5-9 24-24 24z" fill="${W}"/><path d="M13.5 34.5 27.5 20.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
};

/** SVG data URI for a glyph logo on a rounded tile of `color`. */
export const glyphLogoDataUri = (glyph: LogoGlyph, color: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" color="${color}"><rect width="48" height="48" rx="12" fill="${color}"/>${glyphs[glyph](color)}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

/** Up to two initials for a letter mark ("Cedar & Stone Architects" → "CS"). */
export const companyInitials = (name: string) => {
  const words = name
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
};

/** Stable palette index for a string (letter marks and initials avatars). */
export const hashIndex = (value: string, size: number) => {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash % size;
};
