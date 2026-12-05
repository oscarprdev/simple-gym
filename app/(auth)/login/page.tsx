import { Dumbbell } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { t } from "@/lib/texts";
import { LoginContainer } from "./_components/login-container";

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <Card className="w-full max-w-sm gap-6 p-6">
        <CardHeader>
          <span className="mb-2 flex size-11 items-center justify-center rounded-full bg-field">
            <Dumbbell className="size-5" aria-hidden />
          </span>
          <CardTitle>{t("meta.title")}</CardTitle>
          <CardDescription>{t("auth.login.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginContainer />
        </CardContent>
      </Card>
    </main>
  );
}
