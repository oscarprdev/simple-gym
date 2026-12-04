import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatMonthLabel } from "@/lib/calendar";
import { cn } from "@/lib/utils";

const NAV_CLASS =
  "flex size-11 items-center justify-center rounded-full text-foreground outline-none transition-colors hover:bg-card focus-visible:ring-2 focus-visible:ring-ring";

type Props = { month: string; prev: string | null; next: string | null };

function MonthLink({
  month,
  label,
  children,
}: {
  month: string | null;
  label: string;
  children: React.ReactNode;
}) {
  if (!month) {
    return <span aria-hidden="true" className={cn(NAV_CLASS, "invisible")} />;
  }
  return (
    <Link href={`/calendar?month=${month}`} aria-label={label} className={NAV_CLASS}>
      {children}
    </Link>
  );
}

export function MonthHeader({ month, prev, next }: Props) {
  return (
    <header className="flex items-center justify-between pt-6">
      <MonthLink month={prev} label="Previous month">
        <ChevronLeft aria-hidden="true" className="size-5" />
      </MonthLink>
      <h1 className="text-2xl font-semibold text-balance">{formatMonthLabel(month)}</h1>
      <MonthLink month={next} label="Next month">
        <ChevronRight aria-hidden="true" className="size-5" />
      </MonthLink>
    </header>
  );
}
