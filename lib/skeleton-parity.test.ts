import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Drift guard for loading skeletons. Every size that is hard-coded in a real
 * component AND in its skeleton lives in a plain `*-layout.ts` module. This test
 * fails when a layout module is missing, is empty, or exports a constant that the
 * skeleton or the real component stopped using (which is how they drift apart).
 */
const root = fileURLToPath(new URL("../", import.meta.url));
const read = (path: string) => readFileSync(root + path, "utf8");

const app = "app/(app)";
const SETS = [
  {
    name: "ui control sizes",
    layout: "components/ui/control-sizes.ts",
    real: [
      "components/ui/button.tsx",
      "components/ui/input.tsx",
      "components/ui/select.tsx",
      "components/ui/form-error.tsx",
      "components/ui/progress-bar.tsx",
    ],
    skeletons: [
      `${app}/_components/home-skeleton.tsx`,
      `${app}/routine/_components/routine-skeleton.tsx`,
      `${app}/workout/[id]/_components/workout-skeleton.tsx`,
      `${app}/_dashboard/_components/dashboard-skeleton.tsx`,
    ],
  },
  {
    name: "home today card",
    layout: `${app}/_components/today-card-layout.ts`,
    real: [
      `${app}/_components/start-day-form.tsx`,
      `${app}/_components/free-workout-form.tsx`,
      `${app}/_components/today-card.tsx`,
    ],
    skeletons: [`${app}/_components/home-skeleton.tsx`],
  },
  {
    name: "home header",
    layout: `${app}/_components/home-header-layout.ts`,
    real: [`${app}/_components/home-header.tsx`],
    skeletons: [`${app}/_components/home-skeleton.tsx`],
  },
  {
    name: "dashboard tiles",
    layout: `${app}/_dashboard/_components/tile-layout.ts`,
    real: [
      `${app}/_dashboard/_components/week-tile.tsx`,
      `${app}/_dashboard/_components/streak-tile.tsx`,
      `${app}/_dashboard/_components/month-tile.tsx`,
      `${app}/_dashboard/_components/strength-tile.tsx`,
      `${app}/_dashboard/_components/weekly-sets-chart.tsx`,
      `${app}/_dashboard/_components/muscle-sets-tile.tsx`,
      `${app}/_dashboard/_components/records-tile.tsx`,
      `${app}/_dashboard/_components/goals-tile.tsx`,
    ],
    skeletons: [`${app}/_dashboard/_components/dashboard-skeleton.tsx`],
  },
  {
    name: "routine",
    layout: `${app}/routine/_components/routine-layout.ts`,
    real: [
      `${app}/routine/_components/day-card.tsx`,
      `${app}/routine/_components/add-day-form.tsx`,
    ],
    skeletons: [`${app}/routine/_components/routine-skeleton.tsx`],
  },
  {
    name: "calendar",
    layout: `${app}/calendar/_components/calendar-layout.ts`,
    real: [
      `${app}/calendar/_components/month-header.tsx`,
      `${app}/calendar/_components/month-grid.tsx`,
      `${app}/calendar/_components/month-workout-list.tsx`,
      `${app}/calendar/page.tsx`,
    ],
    skeletons: [`${app}/calendar/_components/calendar-skeleton.tsx`],
  },
  {
    name: "ui chips",
    layout: "components/ui/chip-layout.ts",
    real: ["components/ui/link-chip.tsx"],
    skeletons: [`${app}/progress/_components/progress-skeleton.tsx`],
  },
  {
    name: "progress",
    layout: `${app}/progress/_components/progress-layout.ts`,
    real: [
      `${app}/progress/_components/progress-filters.tsx`,
      `${app}/progress/_components/summary-tiles.tsx`,
      `${app}/progress/_components/progress-chart.tsx`,
    ],
    skeletons: [`${app}/progress/_components/progress-skeleton.tsx`],
  },
  {
    name: "workout",
    layout: `${app}/workout/[id]/_components/workout-layout.ts`,
    real: [
      `${app}/workout/[id]/_components/workout-header.tsx`,
      `${app}/workout/[id]/_components/workout-view.tsx`,
      `${app}/workout/[id]/_components/stopwatch.tsx`,
      `${app}/workout/[id]/_components/exercise-tile.tsx`,
      `${app}/workout/[id]/_components/plan-line.tsx`,
      `${app}/workout/[id]/_components/sets-counter.tsx`,
      `${app}/workout/[id]/_components/goal-row.tsx`,
      `${app}/workout/[id]/_components/previous-sessions.tsx`,
      `${app}/workout/[id]/_components/logged-sets.tsx`,
      `${app}/workout/[id]/_components/add-set-form.tsx`,
      `${app}/workout/[id]/_components/complete-exercise-button.tsx`,
    ],
    skeletons: [`${app}/workout/[id]/_components/workout-skeleton.tsx`],
  },
];

const uses = (source: string, name: string) =>
  new RegExp(`\\b${name}\\b`).test(source);

describe.each(SETS)("skeleton parity: $name", ({ layout, real, skeletons }) => {
  it("has a layout module with exported constants", () => {
    expect(existsSync(root + layout)).toBe(true);
    const names = [...read(layout).matchAll(/^export const (\w+)/gm)];
    expect(names.length).toBeGreaterThan(0);
  });

  it("uses every constant in both the real components and the skeleton", () => {
    const names = [...read(layout).matchAll(/^export const (\w+)/gm)].map(
      (match) => match[1],
    );
    const realSources = real.map(read);
    const skeletonSources = skeletons.map(read);

    for (const name of names) {
      expect(
        realSources.some((source) => uses(source, name)),
        `${name} is not used by any real component`,
      ).toBe(true);
      expect(
        skeletonSources.some((source) => uses(source, name)),
        `${name} is not used by any skeleton`,
      ).toBe(true);
    }
  });
});
