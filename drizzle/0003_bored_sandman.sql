CREATE TABLE "routine_day_exercises" (
	"id" text PRIMARY KEY NOT NULL,
	"day_id" text NOT NULL,
	"exercise_id" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "routine_day_exercises_day_id_exercise_id_unique" UNIQUE("day_id","exercise_id")
);
--> statement-breakpoint
CREATE TABLE "routine_days" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"position" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "routine_day_exercises" ADD CONSTRAINT "routine_day_exercises_day_id_routine_days_id_fk" FOREIGN KEY ("day_id") REFERENCES "public"."routine_days"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "routine_day_exercises" ADD CONSTRAINT "routine_day_exercises_exercise_id_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercises"("id") ON DELETE no action ON UPDATE no action;