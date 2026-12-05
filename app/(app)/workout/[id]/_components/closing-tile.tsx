import Link from "next/link";
import { CalendarDays, House } from "lucide-react";
import { BentoCard } from "@/components/ui/bento";
import { buttonVariants } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import { t } from "@/lib/texts";
import { cn } from "@/lib/utils";

export function ClosingTile({
  totals,
}: {
  totals: { exercises: number; sets: number };
}) {
  const stats = [
    { label: t("workout.closing.exercises"), value: formatNumber(totals.exercises) },
    { label: t("workout.closing.sets"), value: formatNumber(totals.sets) },
  ];

  return (
    <BentoCard as="section" aria-label={t("workout.closing.label")}>
      <h2 className="text-xl font-semibold text-balance">{t("workout.closing.title")}</h2>
      <dl className="grid grid-cols-2 gap-3">
        {stats.map(({ label, value }) => (
          <div key={label} className="flex min-w-0 flex-col gap-1">
            <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
            <dd className="text-xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-3">
        <Link href="/" className={cn(buttonVariants(), "h-12")}>
          <House aria-hidden />
          {t("nav.home")}
        </Link>
        <Link
          href="/calendar"
          className={cn(buttonVariants({ variant: "secondary" }), "h-12")}
        >
          <CalendarDays aria-hidden />
          {t("nav.calendar")}
        </Link>
      </div>
    </BentoCard>
  );
}
