import { config } from "dotenv";

config({ path: ".env.local" });
config({ path: ".env" });

async function main() {
  const username = process.env.AUTH_USER?.trim().toLowerCase();
  const password = process.env.PASSWORD;
  if (!username || !password) {
    throw new Error("AUTH_USER and PASSWORD must be set in .env");
  }
  // Better Auth requires an email column; derive an internal placeholder.
  const email = `${username}@simple-gym.local`;

  // Imported after env is loaded so the DB client sees DATABASE_URL.
  const { betterAuth } = await import("better-auth");
  const { username: usernamePlugin } = await import(
    "better-auth/plugins/username"
  );
  const { drizzleAdapter } = await import("better-auth/adapters/drizzle");
  const { eq } = await import("drizzle-orm");
  const { db } = await import("@/db");
  const schema = await import("@/db/schema");

  const existing = await db.query.user.findFirst({
    where: eq(schema.user.username, username),
  });
  if (existing) {
    console.log(`User ${username} already exists, skipping.`);
    return;
  }

  // The app instance has sign-up disabled, so seeding uses a dedicated
  // instance with sign-up enabled. It is never exposed over HTTP.
  const seedAuth = betterAuth({
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: { enabled: true },
    plugins: [usernamePlugin()],
  });

  await seedAuth.api.signUpEmail({
    body: { email, password, name: username, username },
  });
  console.log(`User ${username} created.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
