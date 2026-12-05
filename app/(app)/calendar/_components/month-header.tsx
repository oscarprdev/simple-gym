import { t } from "@/lib/texts";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatMonthLabel } from "@/lib/calendar";
import { cn } from "@/lib/utils";
import { MONTH_HEADER_ROW, MONTH_NAV_SIZE, MONTH_TITLE_TEXT } from "./calendar-layout";

const NAV_CLASS =
  `flex ${MONTH_NAV_SIZE} items-center justify-center rounded-full text-foreground outline-none transition-[background-color,scale] duration-(--motion-press) hover:bg-field active:scale-95 focus-visible:ring-2 focus-visible:ring-ring`;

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
    <div className={MONTH_HEADER_ROW}>
      <MonthLink month={prev} label={t("calendar.prevMonth")}>
        <ChevronLeft aria-hidden="true" className="size-5" />
      </MonthLink>
      <h2 className={`${MONTH_TITLE_TEXT} text-balance`}>{formatMonthLabel(month)}</h2>
      <MonthLink month={next} label={t("calendar.nextMonth")}>
        <ChevronRight aria-hidden="true" className="size-5" />
      </MonthLink>
    </div>
  );
}
