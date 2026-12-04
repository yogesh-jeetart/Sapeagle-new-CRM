import { brand } from "@/content";
import { cn } from "@/lib/utils";

/**
 * The vane mark: a teal tile with an arrow pointing up and to the right and
 * an amber pivot. Drawn with theme colours, so it follows content.ts and dark
 * mode. Set `brand.logo.src` in content.ts to use an image instead.
 */
export const LogoMark = ({
  className,
  tone = "default",
}: {
  className?: string;
  /** "inverse" for use on a primary-coloured background. */
  tone?: "default" | "inverse";
}) => {
  const tile = tone === "inverse" ? "fill-primary-foreground" : "fill-primary";
  const arrow = tone === "inverse" ? "stroke-primary" : "stroke-primary-foreground";
  if (brand.logo.src) {
    return (
      <img
        src={brand.logo.src}
        alt={brand.logo.alt}
        className={cn("size-8 rounded-lg object-contain", className)}
      />
    );
  }
  return (
    <svg
      viewBox="0 0 32 32"
      role="img"
      aria-label={brand.logo.alt}
      className={cn("size-8 shrink-0", className)}
    >
      <rect width="32" height="32" rx="9" className={tile} />
      <path
        d="M10.6 21.4 21.2 10.8"
        className={arrow}
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M14.2 10.4h7.4v7.4"
        className={arrow}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="10.2" cy="21.8" r="3.3" className="fill-highlight" />
    </svg>
  );
};

/** Mark + wordmark. */
export const Logo = ({
  className,
  markClassName,
  hideWordmark,
  tone = "default",
}: {
  className?: string;
  markClassName?: string;
  hideWordmark?: boolean;
  tone?: "default" | "inverse";
}) => (
  <span className={cn("inline-flex items-center gap-2.5", className)}>
    <LogoMark className={markClassName} tone={tone} />
    {hideWordmark ? null : (
      <span
        className={cn(
          "font-display text-[1.2rem] font-bold tracking-[-0.03em]",
          tone === "inverse" ? "text-primary-foreground" : "text-foreground",
        )}
      >
        {brand.name}
      </span>
    )}
  </span>
);
