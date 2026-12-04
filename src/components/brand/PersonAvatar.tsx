import { useState } from "react";

import { hashIndex } from "@/lib/logos";
import { cn } from "@/lib/utils";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

const sizes: Record<AvatarSize, { box: string; text: string; px: number }> = {
  xs: { box: "size-5", text: "text-[9px]", px: 20 },
  sm: { box: "size-6", text: "text-[10px]", px: 24 },
  md: { box: "size-8", text: "text-xs", px: 32 },
  lg: { box: "size-10", text: "text-sm", px: 40 },
  xl: { box: "size-14", text: "text-lg", px: 56 },
  "2xl": { box: "size-[4.5rem]", text: "text-2xl", px: 72 },
};

/**
 * A person's photo, or their initials on a soft tint (palette in
 * content.ts → theme.light.avatars / theme.dark.avatars).
 */
export const PersonAvatar = ({
  firstName,
  lastName,
  src,
  size = "lg",
  className,
  title,
}: {
  firstName?: string | null;
  lastName?: string | null;
  src?: string | null;
  size?: AvatarSize;
  className?: string;
  title?: string;
}) => {
  const [failed, setFailed] = useState(false);
  const name = `${firstName ?? ""} ${lastName ?? ""}`.trim();
  const initials =
    `${firstName?.charAt(0) ?? ""}${lastName?.charAt(0) ?? ""}`.toUpperCase() || "?";
  const { box, text, px } = sizes[size];

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        title={title}
        width={px}
        height={px}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        data-slot="avatar"
        className={cn(
          box,
          "shrink-0 rounded-full object-cover bg-muted ring-1 ring-black/5 dark:ring-white/10",
          className,
        )}
      />
    );
  }

  return (
    <span
      title={title ?? name}
      aria-label={name || undefined}
      role="img"
      data-slot="avatar"
      className={cn(
        box,
        text,
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-display font-semibold text-foreground/80",
        className,
      )}
      style={{ backgroundColor: `var(--avatar-${hashIndex(name, 8)})` }}
    >
      {initials}
    </span>
  );
};
