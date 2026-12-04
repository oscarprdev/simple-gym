import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { BUTTON_HEIGHT, BUTTON_ICON_SIZE } from "./control-sizes";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0 text-sm font-medium whitespace-nowrap transition-[opacity,scale,background-color,color] duration-(--motion-press) active:scale-[0.98] outline-none select-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:opacity-90",
        secondary: "bg-secondary text-foreground hover:opacity-80",
        ghost: "text-muted-foreground hover:text-foreground",
        destructive: "bg-destructive text-primary-foreground hover:opacity-90",
      },
      size: {
        default: `${BUTTON_HEIGHT} px-6`,
        icon: `${BUTTON_ICON_SIZE} shrink-0`,
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
