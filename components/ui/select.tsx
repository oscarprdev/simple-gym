import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { SELECT_TRIGGER_MIN_HEIGHT } from "./control-sizes";

const Select = SelectPrimitive.Root;

/** Trigger shows the selected item's text. Give it an accessible name via `aria-label` or a `Select.Label`. */
function SelectTrigger({
  className,
  children,
  ...props
}: SelectPrimitive.Trigger.Props) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        `flex ${SELECT_TRIGGER_MIN_HEIGHT} w-full min-w-0 items-center justify-between gap-2 rounded-xl bg-field px-4 text-base text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50`,
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="text-muted-foreground">
        <ChevronDown className="size-5" aria-hidden />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("truncate", className)}
      {...props}
    />
  );
}

function SelectContent({
  className,
  children,
  ...props
}: SelectPrimitive.Popup.Props) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        alignItemWithTrigger={false}
        sideOffset={8}
        collisionPadding={8}
        className="z-50 w-(--anchor-width) min-w-48"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            "ui-popover max-h-(--available-height) overflow-y-auto overscroll-contain rounded-card bg-field p-1 text-foreground outline-none",
            className,
          )}
          {...props}
        >
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

function SelectItem({
  className,
  children,
  ...props
}: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "flex min-h-11 cursor-default items-center justify-between gap-3 rounded-lg px-3 text-base outline-none select-none transition-colors data-highlighted:bg-card data-highlighted:text-highlight",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.ItemIndicator>
        <Check className="size-5" aria-hidden />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

function SelectItemText(props: SelectPrimitive.ItemText.Props) {
  return <SelectPrimitive.ItemText {...props} />;
}

export {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectItemText,
};
