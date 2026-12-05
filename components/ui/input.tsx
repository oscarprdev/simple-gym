import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "@/lib/utils";
import { INPUT_HEIGHT } from "./control-sizes";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        `${INPUT_HEIGHT} w-full min-w-0 rounded-xl bg-field px-4 text-base text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 scroll-mt-40 scroll-mb-24`,
        className,
      )}
      {...props}
    />
  );
}

export { Input };
