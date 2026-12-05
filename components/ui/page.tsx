import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Page shell: centered column (max-w-md on phones, 3xl on md+), 16px gutters,
 * safe-area aware top, and bottom padding that clears the fixed nav
 * (`--nav-height` from globals.css + 40px + inset).
 */
function Page({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="page"
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-4 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(var(--nav-height)+2.5rem+env(safe-area-inset-bottom))] md:max-w-3xl md:px-6 md:pt-[calc(3rem+env(safe-area-inset-top))]",
        className,
      )}
      {...props}
    />
  );
}

/** Title (3xl) with optional muted lines above/below and an optional action on the right. */
function PageHeader({
  title,
  eyebrow,
  description,
  action,
}: {
  title: React.ReactNode;
  eyebrow?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <header className="animate-enter flex items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        {eyebrow ? <p className="text-sm text-muted-foreground">{eyebrow}</p> : null}
        <h1 className="text-3xl font-semibold text-balance">{title}</h1>
        {description ? (
          <div className="text-sm text-pretty text-muted-foreground">{description}</div>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}

export { Page, PageHeader };
