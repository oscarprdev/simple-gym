@AGENTS.md

# Simple Gym

Single-user, mobile-first app to plan and log home/gym training: build a weekly routine from an exercise catalog, log workouts and review progress.

## Stack

Next.js 16 (App Router, `cacheComponents` on), React 19, Better Auth (username + password), Drizzle ORM on Neon (`neon-http`, no transactions), Tailwind 4, shadcn-style components on `@base-ui/react`.

## Structure and conventions

- `app/(auth)/` public routes; `app/(app)/` protected group (session guard + nav in its layout).
- `app/(app)/<feature>/page.tsx` is a server container: fetches in parallel (`Promise.all`) and passes plain data down.
- `_components/` page-local presentational components; `_hooks/` holds logic; `_queries.ts` DB reads; `actions.ts` server actions; `_types.ts` shared types.
- Reusable primitives live in `components/ui` (borderless, token-driven). Add new ones there, not page-local.
- Minimal `useState`/`useEffect`: prefer server data, form actions, `useActionState`, derive during render. Justify any `useState` with a one-line comment.
- Every server action calls `requireSession()` first, then validates input by hand (no zod). Revalidate with `revalidatePath`.
- `cookies()`/`headers()` reads must sit inside `<Suspense>` (cacheComponents).
- Loading states: skeletons mirror the real layout (same spacing/heights, no shift). Primitive in `components/ui/skeleton.tsx`; compositions live in each route's `_components/` and are wired through the route's `loading.tsx` (whole-route fallback; keep real static text like headings). The `(app)` layout's `<Suspense>` uses `PageSkeleton`; the nav stays outside it.
- Skeletons are presentational (no state/effects), `role="status"` + `aria-busy` with an `sr-only` label. Pulse uses `motion-safe:` so it respects reduced motion. Don't stack `loading.tsx` and a `<Suspense>` around the same data.
- Skeletons must reuse, never re-measure: build them from the real primitives (`Page`, `PageHeader`, `Bento`, `BentoCard` with the same `span`/`size`, real static labels, icons and static components like `MonthLegend`), and put every size/spacing/typography class that is hard-coded in both a real component and its skeleton into a plain `*-layout.ts` module next to it (`components/ui/control-sizes.ts` for primitives). Layout modules must not be `"use client"` (a constant exported from a client file is a reference on the server). Text placeholders are `<Skeleton className="h-lh w-24 <real text classes>" />` so they are exactly one line tall; never write `h-5`/`h-7` guesses. Where real content is data-dependent (goal row, history, sets, PR rows, completed strip), render the most common populated case and say so in a comment. `lib/skeleton-parity.test.ts` fails when a layout constant is no longer used by both sides.
- Adding a skeleton: (1) read the real component and list the classes that fix its height; (2) move them to the layout module and import them in the real component; (3) build the skeleton from the same primitives and constants; (4) register the layout module, real files and skeleton in the `SETS` list of `lib/skeleton-parity.test.ts`; (5) wire it via the route's `loading.tsx` or a `<Suspense fallback>`.
- Design: dark, calm, no borders. Hierarchy through spacing and font size/weight only. Tokens in `app/globals.css` (bg #0F120F, card #181B18, radius 14px, round buttons, inset inputs). Motion follows the "Motion" section below.
- Layout: every screen is `Page` + `PageHeader` (`components/ui/page.tsx`: max-w-md, md:max-w-3xl, px-4, clears the fixed nav and safe-area insets) containing `Bento`/`BentoCard` tiles (`components/ui/bento.tsx`: 2-col grid, 4 on md+, gap-3; `span` full/half/stack, `size` compact p-4 / default p-5 / tall; use `bentoCardVariants` for link tiles). Page title text-3xl, tile title text-xl, label text-sm font-medium muted. Spacing base unit is 4px.
- Collapsible tiles use native `<details>/<summary>` (no JS state; `open` only sets the initial state). Never put buttons inside `<summary>`; actions go in the body. Routine day tiles start collapsed unless there is a single day.
- Home leads with ONE `TodayCard` (see Today card below); there is no list of days.
- Icons: `lucide-react` named imports only. 20px (`size-5`, Buttons set it themselves), stroke 1.75 set globally in `globals.css`. Decorative icons get `aria-hidden`; icon-only buttons need `aria-label`. Trash2 deletes data, X removes an item from a list.
- Mobile-first (design at 390px): touch targets >= 44px (`Button` has no smaller size), inputs >= 16px, `dvh` never `vh`, fixed elements respect `env(safe-area-inset-*)` (root `viewport` uses `viewportFit: "cover"`), dialogs are full-width bottom sheets below `sm`.
- Code, comments and commits in English. ALL user-visible copy is Spanish (castellano, tuteo) and lives in `lib/texts/es.json` (nested by area, English camelCase keys), read through `t(key, vars?)` / `tn(baseKey, count, vars?)` from `@/lib/texts` (typed keys: a wrong key fails `tsc`; works in server, client and `"use server"` files). Never hard-code JSX text, `aria-label`, `placeholder`, `title`, sr-only text, action error messages or metadata. Exercise names and muscle labels stay Spanish data in `db/exercises.ts` (not in the JSON).
- Adding a string: (1) add the leaf to the right area in `es.json`; plurals are sibling `one`/`other` keys with `{count}` (1 = one, 0 and the rest = other; both must use the same placeholders); (2) use `t`/`tn`; (3) `lib/texts/index.test.ts` rejects empty strings and mismatched plural placeholders. (4) `lib/texts/usage.test.ts` fails on JSX text nodes or `aria-label`/`title`/`placeholder`/`alt` literals in `.tsx` that are not `t()`/`tn()` calls (allowlist `ALLOWED` there, empty today) and on keys in `es.json` never referenced as `"key"` in the source; keys built at runtime must have their prefix added to `DYNAMIC_PREFIXES`.
- Numbers and dates use `es-ES` (`APP_LOCALE` in `lib/format.ts`): decimal comma via `formatDecimal` (`52,5 kg`), dates via `lib/date.ts` (`vie 4 dic`). No i18n library, no locale switching.
- i18n status: COMPLETE (3 batches): every screen, `components/ui`, `lib/calendar.ts` (`formatMonthLabel` = "Diciembre 2026") and `lib/progress.ts` (es-ES decimals) read from `es.json`. Remaining English is only code, comments and the unit "kg" (via `common.kg`).
- Conventional commits, no AI attribution.

## Environment variables

`DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `AUTH_USER`, `PASSWORD`

## Scripts

- `npm run dev | build | lint`
- `npm test` run unit tests once (vitest)
- `npm run db:generate` create a migration from `db/schema.ts`
- `npm run db:migrate` apply migrations
- `npm run db:seed` create the single user from env
- `npm run db:seed:exercises` seed the exercise catalog

## Workout logging

- Schema: `workouts` (dayId nullable fk set null, `dayName` snapshot, `date` as 'YYYY-MM-DD') and `workout_sets` (cascade on workout, `weight` numeric(6,2) in kg read as a JS number, index on `exercise_id`).
- "Today" always comes from `lib/date.ts` (`APP_TIMEZONE`, default Europe/Madrid); never `toISOString().slice(0, 10)`. Call it after `requireSession()` so the clock is not read during prerender.
- Home (`app/(app)/`) starts or resumes today's workout via the Today card; `/workout/[id]` logs sets. Sets list is server-driven (no client state); add/delete are server actions with `revalidatePath`.
- History per exercise comes from one window-function query (last 3 sessions, current workout excluded).
- Server actions import shared plumbing from `lib/actions.ts` (`ActionState`, `parseId`, `run`, `done`, `invalidRequest`; plain module, no `"use server"`). Keep `requireSession`, parsing, `revalidatePath` and `redirect` outside `run`. Feature-specific messages stay in the feature.
- Add-set form is a single row (`[Reps] [Peso] [round +]`, `grid-cols-[1fr_1fr_auto]`). Reps (1-100, step 1, 28px/step) and weight (0-500 kg, step 0.5, 20px/step, `formatDecimal`) are `SetNumberField`s (`workout/[id]/_components/set-number-field.tsx`): the shared `DragNumber` wheel (h-14 pill, `SET_PICKER_PILL`) plus a hidden input named `reps`/`weight` carrying the committed value (one justified `useState`), so `addSet`/`updateSet` and `parseReps`/`parseWeight` are unchanged. Prefill via `suggestSet` (`_utils.ts`): last set logged today, else last set of the most recent past session, else 10 x 20; remounted via `key={sets.length}` so it follows each add. `EditSetRow` uses the same fields. `FormError` takes no height when empty (`sr-only` live region, no reserved band or gap); it joins the flow only with a message.
- Forms use `hooks/use-action-form.ts` (`useActionForm`) and `components/ui/form-error.tsx` (`FormError`).

## Routine ordering

- Exercises in a day reorder with `@dnd-kit` (`core`, `sortable`, `utilities`; native HTML5 DnD does not work on touch). Only `routine/_components/sortable-exercise-list.tsx` is client-side dnd; the day tile stays a server component.
- Drag starts ONLY from the left grip handle (`touch-none` on the handle alone, so finger scrolling works elsewhere). Sensors: Pointer (distance 6) + Keyboard (`sortableKeyboardCoordinates`); announcements are custom (still English until the routine batch) using exercise names; reduced motion disables the sort transition.
- `reorderExercises(dayId, orderedEntryIds)` in `routine/actions.ts` takes `routine_day_exercises.id` values, requires the set to equal the day's current set, and writes all positions in ONE `UPDATE ... FROM (VALUES ...)` (neon-http has no transactions). Revalidates `/routine` and `/workout/[id]`.
- Client state is `useOptimistic` + `useTransition` in `_hooks/use-reorder-exercises.ts`: instant reorder, automatic rollback on failure, inline error. New exercises still append (max position + 1).

## Routine planning

- `routine_day_exercises.sets` (integer NOT NULL default 3, DB CHECK 1-20, migration `0008_equal_kingpin.sql`) = planned sets per exercise. New exercises from the picker take the default. `updatePlannedSets` (`routine/actions.ts`, validated by `parsePlannedSets` in `routine/_utils.ts`) is driven by `PlannedSetsPicker` (`routine/_components`): the shared `DragNumber` wheel (`components/ui/drag-number.tsx`, also used for reps and weight in the workout; props `min`/`max`/`step` (fractional ok)/`pxPerStep`/`format`/`unit`/`wheelWidth`/`className`; `role=spinbutton`, `touch-none` only on it, resting pill h-11 by default) you press and drag vertically like a wheel: on press an out-of-flow popover layer portalled to `document.body` as `fixed` at the pill centre (never changes row height, never clipped by tile or sheet `overflow`) shows the neighbours (value ±2, scale/opacity by distance via `wheelItems`/`wheelPose`) following the finger continuously (28px per step by default, up = more, `dragPosition`/`wheelItems` in `lib/drag-step.ts` work in integer step counts then `cleanNumber` to avoid float drift; gesture in `hooks/use-drag-number.ts`). Commits ONCE per gesture (or per arrow/PageUp/PageDown key) with `useOptimistic` + `useTransition`; the live wheel position is the one justified `useState`. After release the wheel stays open `WHEEL_HOLD_MS` (500ms; pressing again cancels the timer and continues from the shown value) and coasts up to 3 more numbers from the release velocity (`pointerVelocity` of the last 80ms, `momentumSteps` capped at `MAX_MOMENTUM_STEPS`, `easeOutCubic` over `momentumDuration`, all pure in `lib/drag-step.ts`) via rAF; the commit fires when it settles (immediately when there is no momentum). Momentum is skipped under `prefers-reduced-motion` (checked in JS) and rAF/timers are cancelled on press and unmount.
- Planned points per day = `computePlannedPoints([{ group, sets }])` in `lib/muscle-load.ts`, same `MUSCLE_CONTRIBUTIONS` credit map as the dashboard (each entry credits `sets` to its group, `sets * 0.5` to secondaries). Only groups > 0, fixed `MUSCLE_GROUPS` order. Collapsed summary: "N ejercicios · M series" (raw sum) + points line (`line-clamp-2`); when a day opens the points line collapses and fades out in lockstep with the details height (`.ui-swap-out`, grid rows 1fr to 0fr via CSS `details[open]`, no jump) and `PlannedPointsBreakdown` (+ the rule hint) takes its place at the TOP of the body, above the exercise list (`group-open:animate-enter`, no JS state).
- Removing an exercise from a day (`RemoveExerciseButton`) opens an AlertDialog ("Quitar ejercicio", Spanish copy under `routine.removeExercise`) before `removeExercise` runs; it is the only place routine exercises are deleted.
- Each row shows its muscle group label (resolved server-side in `getRoutineDays`). The picker shows a filled `Star` + sr-only "Ya está en X, Y" for exercises that belong to OTHER days: `exercisePlacements(days)` (`routine/_utils.ts`) is built once in `RoutineView` from the already-fetched days (no extra query) and each `DayCard` passes its slice (`otherDays`) to the picker, which lists starred exercises first in each group (`sortStarredFirst`, stable, catalog order inside each block).

## Workout session

- Model: table `workout_exercises` (unique `workout_id` + `exercise_id`, `completed_at`). A row means the exercise is completed; reopening deletes the row. No status column.
- `completeExercise` needs >= 1 set (validated server-side) and is idempotent (`onConflictDoNothing`); `reopenExercise`, `updateSet` (same parsers as `addSet`, scoped by workout) and add/delete set live in `workout/[id]/actions.ts`.
- `getWorkoutDetail` loads completions in the same parallel batch; each exercise carries `completedAt` (epoch ms). `splitExercises` gives pending (template order) and completed (completion order).
- Rest stopwatch: PURELY client side, nothing stored or derived from the DB. `Stopwatch` (header top right, `mm:ss` via `formatElapsed`, `tabular-nums`) reads a module store (`_hooks/stopwatch-store.ts`, `useSyncExternalStore`, state = `startedAt` epoch ms or null, pure `stopwatchReducer` in `_stopwatch.ts`) and ticks with the shared 1s clock `hooks/use-elapsed.ts` (paused while the tab is hidden). `useAddSetForm` starts it at submit (restarts from 00:00 every set; also in the edit sheet form) and undoes on error; `useCompleteExerciseForm` clears it at submit (undo on error). Hidden when the workout is fully completed. Unmounting the header resets it (reload or leaving the page forgets it). The slot (`STOPWATCH_SLOT`, `min-w-[5ch]`) is always reserved, in the skeleton too, so the header never changes height or reflows.
- Page layout: sticky `WorkoutHeader` (day, date, `Completed n/total` text with no bar, overflow menu with Delete workout via a detached AlertDialog handle) > `CompletedStrip` of chips (check icon + exercise name only; they open the edit sheet) > pending `ExerciseTile`s > `ClosingTile` when all are done.
- Auto-reopen: `deleteSet` is scoped by `workoutId` + `setId` (hidden fields) and, when the exercise has no sets left, deletes its `workout_exercises` row in the same action. `parseReps`/`parseWeight` live in `workout/[id]/_validation.ts` (plain module).
- Plan line (`PlanLine`, under the tile title and in the edit sheet): "Plan: N series · logged de N", or a Check + "Plan cumplido" once logged >= planned (`getPlanProgress` in `_utils.ts`). `WorkoutExercise.plannedSets` = `routine_day_exercises.sets`, read by the template query already in the `getWorkoutDetail` batch; null (no line) when the day was deleted or the exercise left the template.
- Sets counter (`SetsCounter`, `sets-counter.tsx`): pill pinned top right of each pending tile (`TILE_TITLE_ROW`: header block `min-w-0` + counter `shrink-0`) and between title and close in the edit sheet. Shows logged sets, `n/planned` with a plan (Check + foreground once met), muted otherwise; `role="img"` with `tn("workout.counter.aria"|"ariaPlan")`. 28px tall (`SETS_COUNTER`) so the title row height is unchanged; the skeleton uses the same constants.
- The plan is only a hint: it never blocks adding sets nor the Complete button, and the add-set prefill ignores it.
- Pending tiles stay compact: no history or no sets render a single muted line instead of a headed section.
- Sets per muscle group (`MuscleSetsSummary`, under the completed strip, above pending tiles): `getLoggedMuscleSets` (`_utils.ts`, tested) feeds every exercise's logged set count to `computePlannedPoints` (same credit map and fixed group order as the dashboard, groups > 0 only, `formatSets` decimals). Data comes from the already-loaded detail (`WorkoutExercise.muscleGroup` is selected in the existing queries, no extra query). Hidden while no set is logged; no skeleton (data-dependent height). No plan comparison.
- Table `workout_added_exercises` (migration `0009_small_taskmaster.sql`: workout_id fk cascade, exercise_id fk, position, created_at, unique workout_id + exercise_id) holds exercises added to ONE workout only (never the routine template).
- Table `workout_removed_exercises` (migration `0010_nervous_silvermane.sql`: workout_id fk cascade, exercise_id fk, created_at, unique workout_id + exercise_id) hides routine (template) exercises from ONE workout only; the routine day and its other workouts keep them.
- Adding exercises during a workout: `AddExerciseDialog` (bottom of the page) reuses the routine's `ExercisePickerDialog` through props (`action`, hidden `fields`, `title`, `triggerLabel`, `allAddedText`; no fork) with `addWorkoutExercises` (`workout/[id]/actions.ts`), which inserts into `workout_added_exercises` only (never the template) and rejects the whole request if any exercise is already in the template or added; a template exercise removed from this workout is restored instead (its removal row is cleared, it comes back as a template one), decided by the tested `planAddExercises` (`_utils.ts`). `getWorkoutDetail` merges template (minus `removed`), added (creation order) and logged leftovers through the tested `mergeWorkoutExercises`; `WorkoutExercise.added` shows an `AddedBadge` ("Añadido"), and `presentExerciseIds` feeds the picker so nothing already in the workout is offered. Added exercises count in `Completado n/total`, the closing tile and Home: `workoutExerciseTotal` (`app/(app)/_sql.ts`: template minus removed + added not already in the template) is the single SQL source for `getTodayWorkouts.templateCount` and the guarded DELETE in `switchWorkout`, so completed >= template + added everywhere.
- Removing: EVERY exercise has a "Quitar ejercicio" control in the workout (`RemoveExerciseDialog` at the bottom of each pending tile and in the edit sheet, AlertDialog stating the sets that will be lost, copy under `workout.removeExercise`); it affects this workout only. `removeWorkoutExercise` deletes sets and completion, then hides the exercise: a template one gets a `workout_removed_exercises` row (idempotent), an added one loses its added row, a leftover disappears with its sets (no transactions: hiding goes last, so a failure leaves a retryable exercise, never hidden orphan sets). Routine exercises are removed for good only in /routine, which asks for confirmation. New actions revalidate `/workout/[id]` (page), `/` and `/routine`.
- Chip opens `ExerciseSheet` (bottom sheet): edit/delete sets, add set, reopen. It renders from server props, so it stays in sync after each action's `revalidatePath`; no client state.

## Goals

- Table `exercise_goals` (one per exercise, unique + cascade on `exercise_id`, `target_weight` numeric(6,2), `target_reps`). `setGoal` (upsert) / `clearGoal` live in `workout/[id]/goal-actions.ts`, revalidate `/workout/[id]` and `/`.
- Progress is derived, never stored (`getGoalProgress` in `_utils.ts`): best = heaviest weight lifted with reps >= target reps across all history (including today); no such set falls back to the heaviest weight at any reps ("reps not reached yet"). Progress = min(1, best / target weight); percent caps at 99 until reached.
- Reached = a set with weight >= target weight AND reps >= target reps: Trophy icon + "Goal reached", row invites a new goal.
- New PR = today's heaviest set > heaviest ever excluding this workout (needs some prior history; `isNewPr`). Badge on the pending tile only (the completed chip shows just the check and the name).
- `getGoalsAndStats` runs ONE aggregate query (exercises left join goals and sets, FILTER clauses) in the `getWorkoutDetail` batch. `GoalRow` opens `GoalDialog` (pending tile and completed edit sheet).

## Calendar

- `/calendar` is a server page with no client state; month comes from `?month=YYYY-MM`, validated by `resolveMonth` in `lib/calendar.ts` (falls back to the current month; max 60 months back, never future). Prev/next are plain `Link`s.
- `lib/calendar.ts` holds pure UTC date math (`buildMonthGrid`, Monday-first); never build dates with local time.
- A day is "trained" when its workout has at least one set (inner join); one query per visible month on `workouts.date` (no extra index needed at this scale).

## Today card (Home)

- `getHomeCard` (`_queries.ts`) = routine days + template counts + `getTodayWorkouts` (ONE query, correlated counts: template exercises, completed exercises, sets) + last workout's day. State is decided by pure `getTodayCardState` in `app/(app)/_utils.ts` (tested): active = latest of today not completed, else the latest one. Completed = completed exercises >= template exercises and > 0 (a deleted day has 0 template exercises, so completions > 0 counts and it cannot be switched).
- States: none (day select + Start workout; default = day after the most recent workout in routine order, wrapping; first day without history; no days = link to /routine), in progress (`n/total exercises done`, Continue workout, `Change workout` select), completed (sets and exercises done, View workout, select to train another day with no warning).
- Free workout: `FreeWorkoutForm` (secondary "Crear entrenamiento libre" button) sits in the none, no-days and completed states (not in progress, which already has Continue/Change). `startFreeWorkout` (`actions.ts`) inserts a workout with `dayId` null and `dayName` = `home.freeWorkout.name` (the `(day_id, date)` unique does not apply to nulls), then the user adds exercises with the existing picker; while today has an unfinished workout it redirects there instead, so double submits never duplicate. `WorkoutDetail.fromRoutine` picks the empty text (`workout.emptyDay` vs `workout.emptyFree`).
- Switch rule: `switchWorkout` discards the active workout ONLY while it is not fully completed (the dialog states the sets that will be lost). Order matters (no transactions): create or reuse the new day's workout first, then delete the old one; refuses same day or an already completed workout.
- `components/ui/select.tsx` wraps base-ui Select (field surface, `.ui-popover`, hidden input via `name`). `StartDayForm` stays uncontrolled; `ChangeWorkout` holds one justified `useState` to hand the picked day to the dialog.

## Dashboard (Home)

- Home keeps the Today card on top (awaited by the page); the summary bento below streams in its own `<Suspense>` with `DashboardSkeleton`. The page starts `getDashboardData(today)` BEFORE awaiting `getHomeCard` and passes the promise to `<Dashboard>`, which awaits it, so both run in parallel (no waterfall). No schema change, no migration.
- Code: pure math in `lib/stats.ts` (Monday weeks as UTC string math, bucketing, streaks, week strip, pace, month totals, averages, strength trend, ranking), queries in `app/(app)/_dashboard/_queries.ts` (7 aggregate queries in one `Promise.all`: workouts+sets, routine day count, goals+lifts, PR window query, sets per muscle this week, planned sets per muscle from the routine, strength trend), windows in `_dashboard/_config.ts` (no db import, the skeleton reads it), tiles in `_dashboard/_components/`. Muscle credit map and math in `lib/muscle-load.ts`. Shared UI: `progress-bar.tsx` (also used by the workout goal row).
- Metrics: week = Monday to Sunday in `APP_TIMEZONE`. No kg totals anywhere: training load is measured in sets. A session = a workout with at least one set. Tile order goes from now to over time:
  - This week (full): Monday-Sunday strip (same look as the calendar: trained = solid circle, today = subtle fill, `aria-current="date"`), then Sessions (`done/routine days`, plain count without a routine), Sets (Monday to today) and Records (exercises with a PR this week), then a pace sentence: sets so far vs last week up to the SAME weekday (`compareWeekPace`), never vs the whole of last week (every Monday would look like a collapse).
  - Streak (half): consecutive weeks with >= 1 session. An empty current week does not break it (still in progress); a missed full week does. Best = longest ever.
  - This month (half, links to `/calendar`): sessions and sets from the 1st to today.
  - Sets per muscle (full): credited sets this week vs the routine's weekly plan (planned sets of every routine day through the same credit map), `done/plan` and a bar towards the plan (solid once met); groups outside the plan show only their number. Without any routine it falls back to comparing groups with each other. Fixed order (chest, back, shoulders, biceps, triceps, legs, glutes, abs, calves). Each logged set credits its exercise group through `MUSCLE_CONTRIBUTIONS` in `lib/muscle-load.ts` (chest: chest 1 + triceps 0.5; back: back 1 + biceps 0.5; every other group credits only itself). Extend the map there; the hint texts in the tile are written by hand and must follow it.
  - Strength trend (full): the 5 exercises with most sessions in the last `STRENGTH_WEEKS` (then sets), heaviest set of the latest session vs the first one in the window (same "change" as `/progress`); one session = "Primera sesión", weight 0 = "Peso corporal". Rows link to `/progress?exercise=<id>&range=90`.
  - Weekly sets: last 8 weeks of total sets, current highlighted, note = average of COMPLETE weeks since the first week with sets (`averageWeeklySets`), sr-only table as the accessible data.
  - Recent PRs: window function `max(weight) over (partition by exercise_id order by date range between unbounded preceding and interval '1 day' preceding)`; a PR beats every set of EARLIER days (same rule as the workout "New PR" badge), so warm-up ramps inside one session never count and the first day of an exercise is never a PR; last 30 days, best per exercise and day with its gain over the previous best, newest 5.
  - Goals tile: up to 3 unreached goals closest to done, using `getGoalProgress` from `workout/[id]/_utils.ts` (same definition as the workout screen).

## Mobile rules

- Viewport (`app/layout.tsx`): `width=device-width`, `initialScale 1`, `viewportFit cover`, `themeColor`; zoom is never disabled. `html` and `body` both paint `--background`; `body` is `min-h-dvh` with left/right inset padding.
- Safe areas: `Page` top/bottom, the sticky workout header, the nav and every sheet add `env(safe-area-inset-*)`. Page bottom padding = `var(--nav-height)` + 2.5rem + inset; change the nav height only through `--nav-height`.
- Targets >= 44px (`Button`, `LinkChip`, nav, handle, stepper, summary rows) with >= 8px between sibling controls. Only exceptions: contiguous list rows and the calendar grid (44px cells, 4px gaps; the card uses `px-2` so 7 columns fit 44px at 360).
- Inputs: text >= 16px (`Input`, `SelectTrigger` use `text-base`), set `inputMode`, `enterKeyHint`, `autoComplete`; text-like fields add `autoCapitalize="none" autoCorrect="off"`. `Input` has `scroll-mt-40` so a focused field clears the sticky header.
- Sheets (`Dialog`/`AlertDialog`): `max-h-[85dvh]`, own `overflow-y-auto overscroll-contain`, bottom inset padding; popups (`Select`, `Menu`) use `collisionPadding={8}`. z-order: header 20 < nav 30 < backdrop 40 < sheet/popover 50 (later portal wins).
- Scrollbars are hidden globally (base layer in `globals.css`, scrolling still works); never rely on a scrollbar gutter.
- No horizontal page scroll: chip rows are the only `overflow-x-auto`, bleed with the tile's own padding (`-mx-4 px-4` in p-4 tiles, `-mx-5 px-5` in sheets), keep `-my-1 py-1` so focus rings are not clipped. Long names use `min-w-0` + `truncate`, `line-clamp` or `wrap-break-word`.
- Known overflow causes (fixed, do not reintroduce): (1) `sr-only` `<table>`s kept their content width (`clip` only hides painting) and widened the page; `table.sr-only` is `display: block` in `globals.css`. (2) Rows of nowrap buttons must `flex-wrap` or shrink (day tile footer: 200px add button + two 44px icons does not fit 360px). (3) Flex children in sheets need `min-w-0` (edit-set pills). Safety net: `body { overflow-x: clip }` and sheets are `overflow-x-hidden`; it hides symptoms, so still check new rows at 320px (inner width = 320 - 32 page - 40 tile/sheet padding).
- `globals.css` base sets `touch-action: manipulation`, transparent tap highlight and `text-size-adjust`. Tailwind v4 `hover:` is already `@media (hover: hover)`; never write bare `:hover` CSS.
- Contrast: `--muted-foreground` #71726F is 3.90:1 on bg, 3.59:1 on card, 3.21:1 on field (below 4.5:1 for small text). Do not dim it further (no `/50`), and keep icon-only controls at full muted.

## Motion

- Fast and calm, CSS-first, no animation library. Tokens live in `app/globals.css` (`@theme static`): `--ease-out`, `--ease-in-out`, `--motion-press` 120ms, `--motion-fast` 150ms, `--motion-enter` 220ms, `--motion-sheet` 260ms, `--motion-exit` 180ms, `--motion-draw` 600ms. Tailwind's `transition-*` default to 150ms `--ease-out`.
- Animate only `transform`/`opacity` (`scale`, `translate`, `rotate` properties count); `block-size` only for `<details>` and the accordion panel (`.ui-accordion-panel` animates `--accordion-panel-height`, documented exception). No bounce, no always-on animation except the skeleton pulse, no lingering `will-change`.
- Reduced motion is ONE global rule at the end of `globals.css` (durations to ~0, view transitions off). Do not sprinkle per-component `motion-reduce:` fixes.
- Overlays: `.ui-backdrop`, `.ui-sheet` (bottom sheet below `sm`, scale+fade above) and `.ui-popover` are applied by `Dialog`/`AlertDialog`/menu primitives. Pattern: base-ui keeps a popup mounted until its transitions end, so the `transition` sits on the base class and `data-starting-style` / `data-ending-style` describe the hidden pose (`data-nested-dialog-open` dims the parent; `data-side` and `--transform-origin` orient popovers). New overlays reuse these classes.
- Entrance: `animate-enter` is on `BentoCard` and `PageHeader` (stagger up to 5 tiles via `nth-child` in `globals.css`); it is disabled inside `[aria-busy="true"]` so skeletons never enter.
- One-shot draws on mount: `animate-draw-ring` (needs `--ring-fraction`), `animate-grow-x` (ProgressBar), `animate-grow-y` (chart). Keyframes only declare `from`.
- List items: `animate-list-item` (opacity + 4px rise) or `animate-list-fade` (opacity only, for dnd-kit rows whose inline `transform` must not be touched) with `style={staggerStyle(index)}` from `lib/stagger.ts` (`--i` x `--motion-stagger` 50ms, index capped at 10; lists that grow after load use `staggerStyle(i, MUTABLE_STAGGER)` = 3 so a new row never waits). CSS runs on mount only, so keys must stay stable ids (never indexes) or rows replay. Covered: routine rows/breakdown/picker chips+groups+rows (picker rows only while their accordion panel is open), logged sets, history, dashboard goals/PRs/muscle rows, calendar workouts, progress chips; bento tiles stagger 50ms through `nth-child`. Not animated: completed chips (own ViewTransition enter), edit-set rows (key changes on save), select popovers, grid cells. Exit: `<ViewTransition exit="list-exit" default="none">` on day tiles and logged sets (not on sortable rows: dnd-kit and ViewTransition would fight). Skeleton status regions disable it.
- Row hover: `--highlight` (white) / `--highlight-muted` tokens; list rows brighten text via `components/ui/row-hover.ts` (`ROW_HOVER`, `ROW_NAME_HOVER`, `ROW_META_HOVER`), color only, `hover:` plus focus-visible parity.
- Press feedback: `active:scale-[0.98]` + `transition-[scale,...]` in `Button`, interactive `BentoCard`, chips, nav.
- Workout complete/reopen uses React `<ViewTransition default="none">` (`exit="exercise-exit"` on tiles, `enter="chip-enter"` on chips; CSS in `globals.css`). Always keep `default="none"` so unrelated updates do not animate.

## Testing

- Vitest (`vitest.config.mts`, node environment, `@` alias to the repo root). `npm test` = `vitest run`.
- Strict TDD: write the failing test first, then the code. Tests sit next to the code as `*.test.ts` and import from `vitest` explicitly (no globals).
- Only pure logic is unit tested (`lib/*`, `_utils.ts`, `_validation.ts`). Keep logic out of `"use server"` files and components so it stays testable; DB queries and components are not covered.

## Features

Update this list when a slice ships.

- [x] Auth (username + password from env)
- [x] Exercise catalog (210 ES exercises)
- [x] Routine builder (days, exercises per day, drag-and-drop exercise order)
- [x] Workout logging with previous sessions per exercise
- [x] Calendar of trained days (`/calendar?month=YYYY-MM`)
- [x] Workout session UX (complete exercise, completed strip, edit sheet)
- [x] Exercise goals (target weight x reps, progress, new PR badge)
- [x] Home summary dashboard (this week strip + pace, streak, month, sets per muscle vs routine plan, strength trend, weekly sets, PRs, goals) and unit tests (vitest)
- [x] Home: single today card with day selector and guarded switch; header shows only the user initial in a bubble
- [x] Routine picker: group filter chips, accordions per muscle group, search by name or group (`lib/exercise-search.ts`)
- [x] Progress chart (`/progress`: max weight per day for one exercise)
- [x] Free workout from Home (blank workout with no routine day, exercises added with the picker)

## Progress

- `/progress` is server-driven through `?group=<muscle group key>&exercise=<uuid>&range=30|90|180|365|all`, validated by `resolveProgressParams` in `lib/progress.ts` (invalid values fall back, never throw). With no params it opens the most recently logged exercise.
- Queries live in `app/(app)/progress/_queries.ts`: exercises with at least one logged set (+ last date) and the heaviest set per workout date for one exercise. Dates go out as `to_char(date, 'YYYY-MM-DD')`, weights are `max()` converted with `Number()`.
- The chart is hand-drawn SVG (`buildChartGeometry`: x proportional to the date, nice y scale, best and last points flagged). The data is also exposed through an sr-only table and a `role="img"` summary. Filter chips are `components/ui/link-chip.tsx` (links, `chip-layout.ts` holds the shared sizes).
- The bottom nav is icons only: `aria-label` per link, `size-6` icons, `min-h-(--nav-height)` (`--nav-height` 3.5rem in `globals.css`, also read by `Page` bottom padding). Items derive from `LINKS.length` through `--nav-count`; the sliding bubble width is `(100%-2rem)/var(--nav-count)`.
