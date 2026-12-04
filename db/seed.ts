import { config } from "dotenv";

config({ path: ".env.local" });
config({ path: ".env" });

async function main() {
  const email = process.env.AUTH_EMAIL;
  const password = process.env.AUTH_PASSWORD;
  if (!email || !password) {
    throw new Error("AUTH_EMAIL and AUTH_PASSWORD must be set");
  }

  // Imported after env is loaded so the DB client sees DATABASE_URL.
  const { betterAuth } = await import("better-auth");
  const { drizzleAdapter } = await import("better-auth/adapters/drizzle");
  const { eq } = await import("drizzle-orm");
  const { db } = await import("@/db");
  const schema = await import("@/db/schema");

  const existing = await db.query.user.findFirst({
    where: eq(schema.user.email, email),
  });
  if (existing) {
    console.log(`User ${email} already exists, skipping.`);
    return;
  }

  // The app instance has sign-up disabled, so seeding uses a dedicated
  // instance with sign-up enabled. It is never exposed over HTTP.
  const seedAuth = betterAuth({
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: { enabled: true },
  });

  await seedAuth.api.signUpEmail({
    body: { email, password, name: email.split("@")[0] },
  });
  console.log(`User ${email} created.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
