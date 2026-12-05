import { t } from "@/lib/texts";
import { Bento, BentoCard } from "@/components/ui/bento";
import { Page, PageHeader } from "@/components/ui/page";
import { todayInAppTimezone } from "@/lib/date";
import {
  isExerciseId,
  rangeStart,
  resolveProgressParams,
  summarizeProgress,
} from "@/lib/progress";
import { requireSession } from "@/lib/session";
import { ProgressChart } from "./_components/progress-chart";
import { ProgressFilters } from "./_components/progress-filters";
import { SummaryTiles } from "./_components/summary-tiles";
import { getExerciseOptions, getExerciseSeries } from "./_queries";

export default async function ProgressPage({ searchParams }: PageProps<"/progress">) {
  const [raw] = await Promise.all([searchParams, requireSession()]);
  // Read the clock only after request data so it is not prerendered.
  const today = todayInAppTimezone();
  // The range does not depend on the data, so the series can start early.
  const { range } = resolveProgressParams(raw, []);
  const from = rangeStart(today, range);
  // An explicit exercise id runs in parallel with the filter lists; the default
  // (most recent exercise) needs the lists first.
  const guess = isExerciseId(raw.exercise) ? raw.exercise : null;
  const [options, guessedSeries] = await Promise.all([
    getExerciseOptions(),
    guess ? getExerciseSeries(guess, from) : null,
  ]);

  const selection = resolveProgressParams(raw, options);
  const selected = options.find((option) => option.id === selection.exerciseId);

  if (!selected) {
    return (
      <Page>
        <PageHeader title={t("progress.title")} />
        <Bento>
          <BentoCard as="section" size="compact">
            <p className="py-6 text-center text-muted-foreground text-balance">
              {t("progress.empty")}
            </p>
          </BentoCard>
        </Bento>
      </Page>
    );
  }

  const points =
    guess === selected.id && guessedSeries
      ? guessedSeries
      : await getExerciseSeries(selected.id, from);
  const summary = summarizeProgress(points);

  return (
    <Page>
      <PageHeader title={t("progress.title")} />
      <Bento>
        <ProgressFilters options={options} selection={selection} />
        {summary ? <SummaryTiles summary={summary} /> : null}
        <ProgressChart exerciseName={selected.name} points={points} range={selection.range} />
      </Bento>
    </Page>
  );
}
