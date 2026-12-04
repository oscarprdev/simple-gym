import Link from "next/link";
import { requireSession } from "@/lib/session";
import { SignOutButton } from "./_components/sign-out-button";

export default async function HomePage() {
  const { user } = await requireSession();

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-between p-6 pb-28">
      <header className="flex justify-end">
        <SignOutButton />
      </header>
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">Welcome back</p>
          <h1 className="text-5xl font-semibold text-balance">{user.name}</h1>
        </div>
        <Link
          href="/routine"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          Plan your routine
        </Link>
      </section>
    </main>
  );
}
