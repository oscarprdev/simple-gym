"use client";

import { EllipsisVertical, Trash2 } from "lucide-react";
import { Menu } from "@base-ui/react/menu";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/texts";
import { deleteWorkoutDialog } from "./delete-workout-dialog";

export function WorkoutMenu() {
  return (
    <Menu.Root>
      <Menu.Trigger
        render={
          <Button variant="ghost" size="icon" aria-label={t("workout.deleteWorkout.menuLabel")} />
        }
      >
        <EllipsisVertical aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={8} collisionPadding={8} className="z-50">
          <Menu.Popup className="ui-popover min-w-48 rounded-card bg-card p-1 text-card-foreground outline-none">
            <Menu.Item
              onClick={() => deleteWorkoutDialog.open(null)}
              className="flex min-h-11 cursor-default items-center gap-2 rounded-lg px-3 text-sm font-medium text-destructive outline-none select-none transition-colors data-highlighted:bg-field"
            >
              <Trash2 className="size-5" aria-hidden />
              {t("workout.deleteWorkout.confirm")}
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
