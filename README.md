# Simple Gym

A single-user, mobile-first web app to plan and log home/gym training sessions. Build a weekly routine from an exercise catalog, log workouts with progressive overload tracking, and review your strength progression and training metrics.

**Live:** [simple-gym.vercel.app](https://simple-gym.vercel.app)

## Features

- **Routine Planning:** Build weekly training splits from a 210+ exercise catalog, organized by muscle groups
- **Workout Logging:** Log sets and reps during training, with form submission and instant set capture
- **Progressive Overload:** Track weight and reps per exercise; see personal records and strength trends
- **Dashboard:** At-a-glance metrics: last workout date, weekly sessions vs. routine plan, muscle group distribution, strength trends, and goal progress
- **Goal Tracking:** Set target weight × reps per exercise and monitor progress (visual bars and PR badges)
- **Calendar:** Browse trained days by month; click any day to view or resume its workout
- **History:** Per-exercise progress charts showing best lifts over custom time windows (1M, 3M, 6M, 1Y, all time)

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS 4
- **Backend:** Next.js API routes, Better Auth (username + password)
- **Database:** Neon PostgreSQL, Drizzle ORM (neon-http, no transactions)
- **Components:** Base UI React (unstyled, accessible)
- **UI Primitives:** Lucide icons, custom Tailwind components
- **Testing:** Vitest, unit tests for stats, date, muscle load math
- **i18n:** Spanish (es-ES) UI; all copy lives in `lib/texts/es.json`

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- PostgreSQL 14+ (via [Neon](https://neon.tech)) or local Postgres

### Setup

1. **Clone & install:**
   ```bash
   git clone https://github.com/oscarprdev/simple-gym.git
   cd simple-gym
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` with your values:
   - `DATABASE_URL`: Neon PostgreSQL connection string
   - `BETTER_AUTH_SECRET`: Generate with `openssl rand -base64 32`
   - `BETTER_AUTH_URL`: `http://localhost:3000` (dev) or your deployed URL
   - `AUTH_USER` and `PASSWORD`: Single test user (seed only)

3. **Set up database:**
   ```bash
   npm run db:migrate        # Apply migrations
   npm run db:seed           # Create test user from env vars
   npm run db:seed:exercises # Seed the 210+ exercise catalog
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
app/(app)/                           # Protected routes (session guard + nav layout)
  ├── (home)/page.tsx               # Home: today card + dashboard summary
  ├── _dashboard/
  │   ├── _components/              # Last workout, strength trends, muscle load, records, goals
  │   ├── _queries.ts               # 6 aggregate queries: workouts, goals, PRs, muscle sets, etc.
  │   └── _config.ts                # Windows (8 weeks for trends)
  ├── routine/                       # Routine builder: days, exercises, drag-to-reorder
  ├── workout/[id]/                 # Workout logger: sets form, goal dialog, complete exercises
  ├── progress/                      # Per-exercise chart: weight over time, filters by group/range
  └── calendar/                      # Month view: trained days, workout summaries

components/ui/                       # Reusable primitives
  ├── bento.tsx                     # 2-col grid layout (4 on md+), span/size variants
  ├── button.tsx, input.tsx, select.tsx
  ├── drag-number.tsx               # Shared wheel picker (reps, weight, planned sets)
  ├── ring.tsx                      # SVG ring for progress (pre-drawn)
  └── skeleton.tsx                  # Pulse animating skeleton

lib/
  ├── texts/                        # Spanish copy: es.json + typed `t()` / `tn()` helpers
  ├── date.ts                       # Timezone-aware date math (APP_TIMEZONE = Europe/Madrid)
  ├── stats.ts                      # Pure math: weeks, streaks, pace, strength trends, ranking
  ├── muscle-load.ts                # Credit map: how exercises contribute to muscle groups
  ├── format.ts                     # es-ES number & date formatting
  ├── calendar.ts                   # UTC date grid building (Monday-first)
  ├── progress.ts                   # Chart geometry, weight ranges, progress summaries
  └── actions.ts                    # Shared server action utilities

db/
  ├── schema.ts                     # Drizzle tables: workouts, sets, exercises, goals, routine
  ├── exercises.ts                  # 210+ exercises with muscle groups (data)
  ├── seed.ts                       # Create test user
  └── seed-exercises.ts             # Seed exercise catalog

tests/
  ├── lib/**/*.test.ts              # Unit tests: stats, dates, muscle load, format, calendar
  └── lib/skeleton-parity.test.ts   # Guard: layout constants used in both real & skeleton components
```

## Available Scripts

```bash
npm run dev              # Start dev server (port 3000)
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint
npm test                 # Run Vitest once

npm run db:generate      # Create migration from schema changes
npm run db:migrate       # Apply pending migrations
npm run db:seed          # Create test user (AUTH_USER / PASSWORD from env)
npm run db:seed:exercises # Seed 210+ exercises
```

## Key Design Decisions

### Mobile-First, Touch-Friendly
- 390px minimum viewport; design at that width
- Touch targets ≥ 44px; spacing in 4px units
- Safe-area insets on sticky header, nav, sheets
- No horizontal page scroll

### Server-Driven Architecture
- Page containers fetch in parallel (`Promise.all`); pass data down
- Sets and completed exercises: no client state; form actions revalidate
- Route-level skeletons via `loading.tsx` (with whole-route fallback)
- Suspense boundaries for metrics and charts that stream in

### Spanish UI, English Code
- All user-visible text in `lib/texts/es.json` (typed, immutable keys)
- Numbers and dates: es-ES locale (comma decimals, Madrid timezone)
- Code, comments, commits: English only

### Minimal Motion, Respect Reduced Motion
- CSS-only animations: transform/opacity, no bounce
- `animate-enter` on tiles, `animate-grow-x/y` on bars
- One global rule: `prefers-reduced-motion` → durations ~0
- Fast tokens: 150ms default, 220ms enter, 180ms exit

### No Transactions; Idempotent Actions
- Neon serverless has no transaction support
- All writes are idempotent: add set twice → same DB state
- Multi-row updates use `UPDATE FROM` (single query)
- Revalidate paths to sync UI with DB

### Skeleton Parity
- Skeletons use the same primitives and layout constants as real components
- `lib/skeleton-parity.test.ts` fails if a constant drifts
- Prevents layout shift and keeps both sides maintainable

## Development Guidelines

### Adding a Route
1. Create `app/(app)/<feature>/page.tsx` (server container)
2. Create `app/(app)/<feature>/loading.tsx` (whole-route skeleton)
3. Keep data fetches in `_queries.ts` (plain module)
4. Use page-local `_components/`, `_hooks/`, `_types.ts`

### Adding UI Text
1. Add leaf to the right section in `lib/texts/es.json`
   - Plurals: sibling `one`/`other` keys with `{count}` placeholder
2. Use `t(key, vars?)` or `tn(key, count, vars?)`
3. `lib/texts/usage.test.ts` checks for hard-coded copy and dead keys

### Adding a Metric
1. Implement pure math in `lib/stats.ts` (UTC, no side effects)
2. Write unit tests in `lib/stats.test.ts`
3. Query in `app/(app)/_dashboard/_queries.ts`
4. Build tile in `app/(app)/_dashboard/_components/`
5. Add layout constants to `tile-layout.ts`; wire skeleton

### Database Migrations
1. Update `db/schema.ts` with new tables/columns
2. Run `npm run db:generate` → creates migration in `drizzle/`
3. Run `npm run db:migrate` to apply
4. Test with `npm test`

## Deployment

Deployments are automatic on push to `main` via Vercel.

**Setup Vercel:**
1. Import this repo
2. Set environment variables in Vercel project settings
3. Deploy

**Setup Neon database:**
1. Create a Neon project at [neon.tech](https://neon.tech)
2. Use the connection string as `DATABASE_URL`
3. Run migrations and seed after deploy

## Common Issues

| Issue | Solution |
|-------|----------|
| Auth fails at login | Check `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` match env |
| DB not migrated | Run `npm run db:migrate` and `npm run db:seed:exercises` |
| Skeleton doesn't match real component | Check `lib/skeleton-parity.test.ts` and sync layout constants |
| Weight/reps wheel doesn't move | Ensure `prefers-reduced-motion` is off; check DevTools gesture simulation |
| Timezone issues | Date math uses `APP_TIMEZONE` (Madrid); avoid `toISOString()` on local dates |

## Testing

```bash
npm test                 # Run all tests
npm test -- lib/stats   # Test one file
npm test -- --watch     # Watch mode
```

Coverage includes:
- Date math (UTC, DST safety)
- Stats and ranking (streaks, pace, PRs)
- Muscle load credit map
- Number/date formatting (es-ES)
- Calendar grid (Monday-first, UTC)
- Skeleton constant parity

## License

Private. Oscar Pérez Romero.

## Contributing

This is a personal project. Forks and PRs are welcome, but no guarantees on merge.

---

**Questions?** Check [CLAUDE.md](./CLAUDE.md) for architecture details, or open an issue.
