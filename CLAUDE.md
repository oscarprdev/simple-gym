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
- Design: dark, calm, no borders. Hierarchy through spacing and font size/weight only. Tokens in `app/globals.css` (bg #0F120F, card #181B18, radius 14px, round buttons, inset inputs). No animation unless asked.
- Code, comments and UI copy in English. Exercise names stay Spanish (data).
- Conventional commits, no AI attribution.

## Environment variables

`DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `AUTH_USER`, `PASSWORD`

## Scripts

- `npm run dev | build | lint`
- `npm run db:generate` create a migration from `db/schema.ts`
- `npm run db:migrate` apply migrations
- `npm run db:seed` create the single user from env
- `npm run db:seed:exercises` seed the exercise catalog

## Features

Update this list when a slice ships.

- [x] Auth (username + password from env)
- [x] Exercise catalog (120 ES exercises)
- [x] Routine builder (days, exercises per day; no reordering yet)
- [ ] Workout logging with previous sessions per exercise
- [ ] Calendar of trained days
