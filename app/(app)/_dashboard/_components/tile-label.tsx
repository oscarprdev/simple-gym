import type { ComponentProps } from "react";

/** Muted label naming a dashboard tile (h3 under the section's h2). */
export function TileLabel(props: ComponentProps<"h3">) {
  return <h3 className="text-sm font-medium text-muted-foreground" {...props} />;
}
