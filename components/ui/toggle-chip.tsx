import { Toggle } from "@base-ui/react/toggle";
import { cn } from "@/lib/utils";

/**
 * Borderless filter chip. A real toggle button (`aria-pressed`): pressed = light
 * surface, idle = field surface. 44px tall for touch.
 */
function ToggleChip({ className, ...props }: Toggle.Props) {
  return (
    <Toggle
      data-slot="toggle-chip"
      className={cn(
        "inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-field px-4 text-sm font-medium whitespace-nowrap text-foreground not-data-pressed:hover:text-highlight outline-none transition-[background-color,color,scale] duration-(--motion-press) select-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] data-pressed:bg-primary data-pressed:text-primary-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { ToggleChip };
