import { useState } from "react";

import { companyInitials, hashIndex } from "@/lib/logos";
import { cn } from "@/lib/utils";

export type LogoSize = "xs" | "sm" | "md" | "lg" | "xl";

const sizes: Record<LogoSize, { box: string; text: string; radius: string; px: number }> = {
  xs: { box: "size-5", text: "text-[8px]", radius: "rounded-[5px]", px: 20 },
  sm: { box: "size-6", text: "text-[9px]", radius: "rounded-md", px: 24 },
  md: { box: "size-8", text: "text-[11px]", radius: "rounded-lg", px: 32 },
  lg: { box: "size-10", text: "text-sm", radius: "rounded-[11px]", px: 40 },
  xl: { box: "size-14", text: "text-lg", radius: "rounded-2xl", px: 56 },
};

/**
 * A company's logo image, or a two-letter mark on a tinted tile. The demo
 * companies use small SVG glyph logos from src/lib/logos.ts.
 */
export const CompanyLogo = ({
  name,
  src,
  size = "lg",
  className,
}: {
  name: string;
  src?: string | null;
  size?: LogoSize;
  className?: string;
}) => {
  const [failed, setFailed] = useState(false);
  const { box, text, radius, px } = sizes[size];

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={`${name} logo`}
        width={px}
        height={px}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={cn(box, radius, "shrink-0 object-cover", className)}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={`${name} logo`}
      className={cn(
        box,
        text,
        radius,
        "inline-flex shrink-0 select-none items-center justify-center font-display font-bold tracking-tight text-foreground/75 ring-1 ring-inset ring-black/5 dark:ring-white/10",
        className,
      )}
      style={{ backgroundColor: `var(--avatar-${hashIndex(name, 8)})` }}
    >
      {companyInitials(name)}
    </span>
  );
};
