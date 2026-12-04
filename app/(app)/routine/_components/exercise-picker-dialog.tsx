"use client";

import { useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { CatalogGroup } from "../_types";
import { useActionForm } from "@/hooks/use-action-form";
import { useExerciseSearch } from "../_hooks/use-exercise-search";
import { addExercises } from "../actions";
import { FormError } from "@/components/ui/form-error";

type PickerFormProps = {
  dayId: string;
  groups: CatalogGroup[];
  addedIds: string[];
  onDone: () => void;
};

function ExercisePickerForm({
  dayId,
  groups,
  addedIds,
  onDone,
}: PickerFormProps) {
  const { error, formAction, pending } = useActionForm(addExercises, onDone);
  const { query, setQuery, visibleIds } = useExerciseSearch(groups);
  const added = new Set(addedIds);

  return (
    <form action={formAction} className="flex min-h-0 flex-1 flex-col gap-4">
      <input type="hidden" name="dayId" value={dayId} />
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search exercises"
          aria-label="Search exercises"
          autoComplete="off"
          className="pl-12"
        />
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto">
        {groups.map((group) => {
          const items = group.exercises.filter((exercise) => !added.has(exercise.id));
          const hasMatch = items.some((exercise) => visibleIds.has(exercise.id));
          if (items.length === 0) return null;

          // Rows are hidden rather than unmounted so ticked boxes survive filtering.
          return (
            <section key={group.muscleGroup} hidden={!hasMatch} className="flex flex-col gap-1">
              <h3 className="pb-2 text-sm font-medium text-muted-foreground">{group.label}</h3>
              {items.map((exercise) => (
                <label
                  key={exercise.id}
                  hidden={!visibleIds.has(exercise.id)}
                  className="flex min-h-11 items-center justify-between gap-4 text-base"
                >
                  {exercise.name}
                  <Checkbox name="exerciseId" value={exercise.id} />
                </label>
              ))}
            </section>
          );
        })}
      </div>
      <FormError message={error} />
      <Button type="submit" disabled={pending}>
        <Plus aria-hidden />
        Add selected
      </Button>
    </form>
  );
}

export function ExercisePickerDialog({
  dayId,
  dayName,
  groups,
  addedIds,
}: Omit<PickerFormProps, "onDone"> & { dayName: string }) {
  // Open state must be controlled so the dialog can close after adding.
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="secondary" />}>
        <Plus aria-hidden />
        Add exercises
      </DialogTrigger>
      <DialogContent className="h-[85dvh]">
        <div className="flex items-center justify-between gap-2">
          <DialogTitle className="min-w-0 truncate">Add to {dayName}</DialogTitle>
          <DialogClose
            render={<Button variant="ghost" size="icon" aria-label="Close" />}
          >
            <X aria-hidden />
          </DialogClose>
        </div>
        <ExercisePickerForm
          dayId={dayId}
          groups={groups}
          addedIds={addedIds}
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
