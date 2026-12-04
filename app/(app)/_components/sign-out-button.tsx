import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/texts";
import { signOut } from "../actions";

export function SignOutButton() {
  return (
    <form action={signOut}>
      <Button type="submit" variant="secondary" size="icon" aria-label={t("a11y.signOut")}>
        <LogOut aria-hidden />
      </Button>
    </form>
  );
}
