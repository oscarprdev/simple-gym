"use client";

import { useState } from "react";
import { Plus, Search, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import { ToggleChip } from "@/components/ui/toggle-chip";
import { useActionForm } from "@/hooks/use-action-form";
import type { FormAction } from "@/lib/actions";
import { ROW_HOVER } from "@/components/ui/row-hover";
import { staggerStyle } from "@/lib/stagger";
import { t, tn } from "@/lib/texts";
import { useExercisePicker } from "../_hooks/use-exercise-picker";
import type { CatalogGroup } from "../_types";
import { sortStarredFirst } from "../_utils";

/** Server action the picker submits (`FormAction`); it receives the hidden `fields` plus one `exerciseId` per ticked row. */
type PickerFormProps = {
  action: FormAction;
  /** Hidden inputs identifying the target (e.g. `{ dayId }` or `{ workoutId }`). */
  fields: Record<string, string>;
  /** Shown when every exercise is already in the target. */
  allAddedText: string;
  groups: CatalogGroup[];
  addedIds: string[];
  /** exerciseId -> names of the OTHER days that already contain it. */
  otherDays: Record<string, string[]>;
  onDone: () => void;
};

function ExercisePickerForm({
  action,
  fields,
  allAddedText,
  groups,
  addedIds,
  otherDays,
  onDone,
}: PickerFormProps) {
  const { error, formAction, pending } = useActionForm(action, onDone);
  const picker = useExercisePicker(groups, addedIds);
  // Ticked ids drive the submit label; rows are hidden, never unmounted, so they survive filtering.
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const added = new Set(addedIds);
  const selectedCount = selectedIds.length;
  const noMatches = picker.visibleIds.size === 0;

  return (
    <form action={formAction} className="flex min-h-0 flex-1 flex-col gap-4">
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          value={picker.query}
          onChange={(event) => picker.setQuery(event.target.value)}
          placeholder={t("routine.picker.searchPlaceholder")}
          aria-label={t("routine.picker.searchLabel")}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          className="pl-12"
        />
      </div>
      <div
        role="group"
        aria-label={t("routine.picker.filterLabel")}
        className="-mx-5 -my-1 flex scroll-px-5 gap-2 overflow-x-auto overscroll-x-contain px-5 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <ToggleChip
          style={staggerStyle(0)}
          className="animate-list-item"
          pressed={picker.filters.length === 0}
          onPressedChange={() => picker.clearFilters()}
        >
          {t("routine.picker.all")}
        </ToggleChip>
        {groups.map((group, index) => (
          <ToggleChip
            key={group.muscleGroup}
            style={staggerStyle(index + 1)}
            className="animate-list-item"
            pressed={picker.filters.includes(group.muscleGroup)}
            onPressedChange={() => picker.toggleFilter(group.muscleGroup)}
          >
            {group.label}
          </ToggleChip>
        ))}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain">
        {noMatches ? (
          <div className="flex flex-col items-start gap-3 py-2">
            <p className="text-base text-muted-foreground">
              {picker.isFiltering
                ? t("routine.picker.noMatches")
                : allAddedText}
            </p>
            {picker.isFiltering ? (
              <Button type="button" variant="secondary" onClick={picker.reset}>
                <X aria-hidden />
                {t("routine.picker.clearFilters")}
              </Button>
            ) : null}
          </div>
        ) : null}
        <Accordion
          multiple
          value={picker.openGroups}
          onValueChange={picker.setOpenGroups}
          className="flex flex-col gap-1"
        >
          {groups.map((group, groupIndex) => {
            // Starred (in other days) first; keys are exercise ids so React reorders instead of remounting.
            const items = sortStarredFirst(
              group.exercises.filter((exercise) => !added.has(exercise.id)),
              otherDays,
            );
            const count = picker.counts.get(group.muscleGroup) ?? 0;
            if (items.length === 0) return null;

            return (
              <AccordionItem
                key={group.muscleGroup}
                value={group.muscleGroup}
                hidden={count === 0}
                style={staggerStyle(groupIndex)}
                className="animate-list-item"
              >
                <AccordionTrigger>
                  <span className="flex min-w-0 items-baseline gap-2">
                    <span className="truncate text-base font-medium">{group.label}</span>
                    <span className="text-sm text-muted-foreground tabular-nums transition-colors group-hover:text-highlight-muted">
                      {count}
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionPanel>
                  <div className="flex flex-col pb-2">
                    {items.map((exercise, itemIndex) => (
                      <label
                        key={exercise.id}
                        hidden={!picker.visibleIds.has(exercise.id)}
                        style={staggerStyle(itemIndex)}
                        className={`animate-list-item flex min-h-11 items-center justify-between gap-4 text-sm ${ROW_HOVER} has-focus-visible:text-highlight`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {exercise.name}
                          {otherDays[exercise.id] ? (
                            <>
                              <Star
                                className="size-4 shrink-0 fill-current text-muted-foreground"
                                aria-hidden
                              />
                              <span className="sr-only">
                                {t("routine.picker.alreadyIn", {
                                  days: otherDays[exercise.id].join(", "),
                                })}
                              </span>
                            </>
                          ) : null}
                        </span>
                        <Checkbox
                          name="exerciseId"
                          value={exercise.id}
                          checked={selectedIds.includes(exercise.id)}
                          onCheckedChange={(checked) =>
                            setSelectedIds((current) =>
                              checked
                                ? [...current, exercise.id]
                                : current.filter((id) => id !== exercise.id),
                            )
                          }
                        />
                      </label>
                    ))}
                  </div>
                </AccordionPanel>
              </AccordionItem>
            );
          })}
        </Accordion>
      </div>
      <FormError message={error} />
      <Button type="submit" disabled={pending}>
        <Plus aria-hidden />
        {selectedCount === 0
          ? t("routine.picker.add")
          : tn("routine.picker.addCount", selectedCount)}
      </Button>
    </form>
  );
}

/**
 * Exercise picker sheet shared by the routine (adds to a day) and the workout
 * (adds to one session): the caller picks the action, target fields and copy.
 */
export function ExercisePickerDialog({
  title,
  triggerLabel = t("routine.picker.add"),
  triggerVariant = "secondary",
  ...form
}: Omit<PickerFormProps, "onDone"> & {
  title: string;
  triggerLabel?: string;
  triggerVariant?: "default" | "secondary" | "ghost";
}) {
  // Open state must be controlled so the dialog can close after adding.
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant={triggerVariant} />}>
        <Plus aria-hidden />
        {triggerLabel}
      </DialogTrigger>
      <DialogContent className="h-[85dvh]">
        <div className="flex items-center justify-between gap-2">
          <DialogTitle className="min-w-0 truncate">{title}</DialogTitle>
          <DialogClose
            render={<Button variant="ghost" size="icon" aria-label={t("common.close")} />}
          >
            <X aria-hidden />
          </DialogClose>
        </div>
        <ExercisePickerForm {...form} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
