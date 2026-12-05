import Link from "next/link";
import { cn } from "@/lib/utils";
import { CHIP_BOX } from "./chip-layout";

/**
 * Borderless filter chip rendered as a real link (server-driven filters).
 * Selected = light surface and `aria-current="true"`; idle = field surface.
 * Same look and 44px height as `ToggleChip`.
 */
function LinkChip({
  selected,
  className,
  scroll = false,
  ...props
}: Omit<React.ComponentProps<typeof Link>, "aria-current"> & { selected: boolean }) {
  return (
    <Link
      data-slot="link-chip"
      scroll={scroll}
      aria-current={selected ? "true" : undefined}
      className={cn(
        CHIP_BOX,
        "bg-field text-foreground not-aria-[current=true]:hover:text-highlight outline-none transition-[background-color,color,scale] duration-(--motion-press) select-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { LinkChip };
