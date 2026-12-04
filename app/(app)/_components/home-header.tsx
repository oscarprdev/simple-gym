import { getInitial } from "@/lib/format";
import { t } from "@/lib/texts";
import { cn } from "@/lib/utils";
import { USER_BUBBLE } from "./home-header-layout";
import { SignOutButton } from "./sign-out-button";

/** Home header: the user's initial in a bubble on the left, sign out on the right. */
export function HomeHeader({ name }: { name: string }) {
  return (
    <header className="animate-enter flex items-center justify-between gap-4">
      <h1 className="sr-only">{t("home.title")}</h1>
      <span
        role="img"
        aria-label={name}
        className={cn(
          USER_BUBBLE,
          "flex items-center justify-center bg-field text-lg font-semibold",
        )}
      >
        {getInitial(name)}
      </span>
      <SignOutButton />
    </header>
  );
}
