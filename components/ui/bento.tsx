import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Bento layout language: a 2-column grid on phones, 4 on md+ (12px gap).
 * Tiles are borderless, card-coloured, 14px radius; padding steps are 16/20px.
 * span: full = whole row, half = 1 col (2 on md+), stack = full on phones, half on md+.
 */
const bentoCardVariants = cva(
  "animate-enter flex min-w-0 flex-col rounded-card bg-card text-card-foreground",
  {
    variants: {
      span: {
        full: "col-span-2 md:col-span-4",
        half: "col-span-1 md:col-span-2",
        stack: "col-span-2 md:col-span-2",
      },
      size: {
        compact: "gap-3 p-4",
        default: "gap-5 p-5",
        tall: "justify-between gap-6 p-5",
      },
      interactive: {
        true: "outline-none transition-[background-color,scale] duration-(--motion-press) hover:bg-field active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-ring",
        false: "",
      },
    },
    defaultVariants: { span: "full", size: "default", interactive: false },
  },
);

type BentoProps = React.HTMLAttributes<HTMLElement> & { as?: "div" | "ul" | "ol" };

function Bento({ as: Tag = "div", className, ...props }: BentoProps) {
  return (
    <Tag
      data-slot="bento"
      className={cn("grid grid-cols-2 gap-3 md:grid-cols-4", className)}
      {...props}
    />
  );
}

type BentoCardProps = React.HTMLAttributes<HTMLElement> &
  VariantProps<typeof bentoCardVariants> & {
    as?: "div" | "section" | "li" | "article";
  };

function BentoCard({
  as: Tag = "div",
  span,
  size,
  interactive,
  className,
  ...props
}: BentoCardProps) {
  return (
    <Tag
      data-slot="bento-card"
      className={cn(bentoCardVariants({ span, size, interactive }), className)}
      {...props}
    />
  );
}

/** Small muted label that names a tile or a section. */
function BentoLabel({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="bento-label"
      className={cn("text-sm font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

export { Bento, BentoCard, BentoLabel, bentoCardVariants };
