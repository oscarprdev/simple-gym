import { config } from "dotenv";

config({ path: ".env.local" });
config({ path: ".env" });

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL must be set in .env");
  }

  // Imported after env is loaded so the DB client sees DATABASE_URL.
  const { db } = await import("@/db");
  const { exercises } = await import("@/db/schema");
  const { EXERCISES } = await import("@/db/exercises");

  const inserted = await db
    .insert(exercises)
    .values(EXERCISES.map(({ name, muscleGroup }) => ({ name, muscleGroup })))
    .onConflictDoNothing({ target: exercises.name })
    .returning({ id: exercises.id });

  console.log(
    `Inserted ${inserted.length} of ${EXERCISES.length} exercises (${
      EXERCISES.length - inserted.length
    } already existed).`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
