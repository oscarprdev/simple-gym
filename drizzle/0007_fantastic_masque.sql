CREATE TABLE "exercise_goals" (
	"id" text PRIMARY KEY NOT NULL,
	"exercise_id" text NOT NULL,
	"target_weight" numeric(6, 2) NOT NULL,
	"target_reps" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "exercise_goals_exercise_id_unique" UNIQUE("exercise_id")
);
--> statement-breakpoint
ALTER TABLE "exercise_goals" ADD CONSTRAINT "exercise_goals_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE cascade ON UPDATE no action;