import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginContainer } from "./_components/login-container";

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Simple Gym</CardTitle>
          <CardDescription>Sign in to log your training.</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginContainer />
        </CardContent>
      </Card>
    </main>
  );
}
