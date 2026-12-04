import { motion } from "motion/react";
import type { ReactNode } from "react";

import { Logo } from "@/components/brand/Logo";
import { Notification } from "@/components/admin/notification";
import { brand, copy } from "@/content";

/**
 * Two-column frame for the sign-in, sign-up and password pages: a brand panel
 * on large screens and a centred form column.
 */
export const AuthShell = ({ children }: { children: ReactNode }) => (
  <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
    <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at 30% 40%, black 10%, transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-highlight/25 blur-3xl"
      />
      <Logo tone="inverse" className="relative" />
      <figure className="relative max-w-lg">
        <blockquote className="font-display text-[1.75rem] font-medium leading-snug tracking-[-0.02em]">
          “{copy.auth.quote}”
        </blockquote>
        <figcaption className="mt-5 text-sm text-primary-foreground/80">
          <span className="font-semibold text-primary-foreground">{copy.auth.quoteAuthor}</span>
          {" · "}
          {copy.auth.quoteRole}
        </figcaption>
      </figure>
      <ul className="relative grid grid-cols-3 gap-3">
        {copy.auth.highlights.map((item, i) => (
          <motion.li
            key={item.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10 p-4 backdrop-blur-sm"
          >
            <p className="font-display text-2xl font-semibold">{item.value}</p>
            <p className="mt-1 text-xs text-primary-foreground/80">{item.label}</p>
          </motion.li>
        ))}
      </ul>
    </aside>
    <div className="flex min-h-dvh flex-col px-5 py-8 sm:px-10 lg:px-16">
      <Logo className="lg:invisible" />
      <main className="m-auto w-full max-w-sm py-10">{children}</main>
      <p className="text-center text-xs text-muted-foreground lg:text-left">
        {brand.name} · {copy.auth.footer}
      </p>
    </div>
    <Notification />
  </div>
);
