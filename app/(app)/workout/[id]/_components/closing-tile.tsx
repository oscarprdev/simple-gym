import Link from "next/link";
import { CalendarDays, House } from "lucide-react";
import { BentoCard } from "@/components/ui/bento";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const numberFormat = new Intl.NumberFormat("en-GB");

export function ClosingTile({
  totals,
}: {
  totals: { exercises: number; sets: number; volume: number };
}) {
  const stats = [
    { label: "Exercises", value: numberFormat.format(totals.exercises) },
    { label: "Sets", value: numberFormat.format(totals.sets) },
    { label: "Volume", value: `${numberFormat.format(totals.volume)} kg` },
  ];

  return (
    <BentoCard as="section" aria-label="Workout summary">
      <h2 className="text-xl font-semibold text-balance">Workout complete</h2>
      <dl className="grid grid-cols-3 gap-3">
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
          Home
        </Link>
        <Link
          href="/calendar"
          className={cn(buttonVariants({ variant: "secondary" }), "h-12")}
        >
          <CalendarDays aria-hidden />
          Calendar
        </Link>
      </div>
    </BentoCard>
  );
}
