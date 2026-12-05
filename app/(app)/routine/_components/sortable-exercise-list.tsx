"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { FormError } from "@/components/ui/form-error";
import { ROW_META_HOVER, ROW_NAME_HOVER } from "@/components/ui/row-hover";
import { MUTABLE_STAGGER, staggerStyle } from "@/lib/stagger";
import { t } from "@/lib/texts";
import { cn } from "@/lib/utils";
import { useReorderExercises } from "../_hooks/use-reorder-exercises";
import type { RoutineExercise } from "../_types";
import { PlannedSetsPicker } from "./planned-sets-picker";
import { RemoveExerciseButton } from "./remove-exercise-button";

const screenReaderInstructions = {
  draggable: t("routine.reorder.instructions"),
};

export function SortableExerciseList({
  dayId,
  exercises,
}: {
  dayId: string;
  exercises: RoutineExercise[];
}) {
  const { ordered, move, pending, error } = useReorderExercises(
    dayId,
    exercises,
  );
  const sensors = useSensors(
    // Listeners live on the handle only, so scrolling elsewhere still works.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const nameOf = (id: string | number) =>
    ordered.find((item) => item.entryId === id)?.name ?? t("routine.exercise.fallbackName");
  const positionOf = (id: string | number) =>
    ordered.findIndex((item) => item.entryId === id) + 1;
  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      t("routine.reorder.pickedUp", {
        name: nameOf(active.id),
        position: positionOf(active.id),
        total: ordered.length,
      }),
    onDragOver: ({ active, over }) =>
      over
        ? t("routine.reorder.movedTo", {
            name: nameOf(active.id),
            position: positionOf(over.id),
            total: ordered.length,
          })
        : undefined,
    onDragEnd: ({ active, over }) =>
      over
        ? t("routine.reorder.droppedAt", {
            name: nameOf(active.id),
            position: positionOf(over.id),
            total: ordered.length,
          })
        : t("routine.reorder.dropped", { name: nameOf(active.id) }),
    onDragCancel: ({ active }) =>
      t("routine.reorder.cancelled", {
        name: nameOf(active.id),
        position: positionOf(active.id),
      }),
  };

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (over && active.id !== over.id) move(String(active.id), String(over.id));
  }

  return (
    <div className="flex flex-col gap-1">
      <DndContext
        id={`reorder-${dayId}`}
        sensors={sensors}
        collisionDetection={closestCenter}
        accessibility={{ announcements, screenReaderInstructions }}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={ordered.map((item) => item.entryId)}
          strategy={verticalListSortingStrategy}
        >
          <ul className="flex flex-col gap-1" aria-busy={pending}>
            {ordered.map((exercise, index) => (
              <SortableRow key={exercise.entryId} exercise={exercise} index={index} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      {error && <FormError message={error} />}
    </div>
  );
}

function SortableRow({ exercise, index }: { exercise: RoutineExercise; index: number }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: exercise.entryId,
    // Displacement and drop settle share the app easing; reduced motion is handled globally.
    transition: { duration: 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
  });

  return (
    <li
      ref={setNodeRef}
      style={{
        ...staggerStyle(index, MUTABLE_STAGGER),
        // Lock to the vertical axis and ignore scale so rows keep their size.
        transform: CSS.Transform.toString(
          transform && { ...transform, x: 0, scaleX: 1, scaleY: 1 },
        ),
        // Keep dnd-kit's transform transition and add a shadowless elevation (tint + slight scale).
        transition: [transition, "background-color 150ms, scale 150ms"]
          .filter(Boolean)
          .join(", "),
      }}
      className={cn(
        // Opacity-only entrance: a transform animation would fight dnd-kit's inline transform.
        "animate-list-fade group/row relative flex min-h-12 flex-col rounded-xl py-1",
        isDragging && "z-10 scale-[1.02] bg-secondary",
      )}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={t("routine.exercise.reorder", { name: exercise.name })}
          className="-ml-2 flex size-11 shrink-0 cursor-grab touch-none items-center justify-center rounded-full text-muted-foreground outline-none select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
        >
          <GripVertical className="size-5" aria-hidden />
        </button>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={`text-base leading-snug text-pretty ${ROW_NAME_HOVER}`}>{exercise.name}</span>
          <span className={`text-sm text-muted-foreground ${ROW_META_HOVER}`}>{exercise.groupLabel}</span>
        </span>
        <PlannedSetsPicker
          entryId={exercise.entryId}
          name={exercise.name}
          sets={exercise.sets}
        />
        <span className="-mr-2 shrink-0">
          <RemoveExerciseButton entryId={exercise.entryId} name={exercise.name} />
        </span>
      </div>
    </li>
  );
}
