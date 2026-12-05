"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, House, ListChecks, TrendingUp } from "lucide-react";
import { t } from "@/lib/texts";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", labelKey: "nav.home", Icon: House },
  { href: "/routine", labelKey: "nav.routine", Icon: ListChecks },
  { href: "/calendar", labelKey: "nav.calendar", Icon: CalendarDays },
  { href: "/progress", labelKey: "nav.progress", Icon: TrendingUp },
] as const;

function isActive(href: string, pathname: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function AppNav() {
  const pathname = usePathname();
  const activeIndex = LINKS.findIndex(({ href }) => isActive(href, pathname));
  // Off-nav pages (e.g. a workout) hide the bubble but keep its last slot, so it
  // slides back in from where it was instead of jumping.
  const slot = Math.max(activeIndex, 0);

  return (
    <nav
      aria-label={t("nav.label")}
      className="fixed inset-x-0 bottom-0 z-30 bg-background pb-[env(safe-area-inset-bottom)]"
    >
      <div
        className="relative mx-auto max-w-md px-4 md:max-w-sm"
        style={{ "--nav-slot": slot, "--nav-count": LINKS.length } as CSSProperties}
      >
        {/* One bubble behind the whole item; it travels between items. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-1 left-4 w-[calc((100%-2rem)/var(--nav-count))]"
        >
          <span
            className={cn(
              "block size-full translate-x-[calc(var(--nav-slot)*100%)] rounded-full bg-field transition-[translate,opacity] duration-(--motion-sheet) ease-(--ease-out)",
              activeIndex === -1 && "opacity-0",
            )}
          />
        </span>
        <ul className="relative grid grid-flow-col auto-cols-fr">
          {LINKS.map(({ href, labelKey, Icon }, index) => (
            <li key={href}>
              <Link
                href={href}
                aria-label={t(labelKey)}
                aria-current={index === activeIndex ? "page" : undefined}
                className={cn(
                  "flex min-h-(--nav-height) items-center justify-center rounded-full text-muted-foreground transition-[color,scale] duration-(--motion-press) outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95",
                  index === activeIndex && "text-foreground",
                )}
              >
                <Icon className="size-6" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
