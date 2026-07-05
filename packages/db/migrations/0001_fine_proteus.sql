DO $$ BEGIN
 CREATE TYPE "public"."conversation_controller" AS ENUM('bot', 'human');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "conversations" ADD COLUMN "controller" "conversation_controller" DEFAULT 'bot' NOT NULL;--> statement-breakpoint
ALTER TABLE "conversations" ADD COLUMN "human_since" timestamp;--> statement-breakpoint
ALTER TABLE "conversations" ADD COLUMN "bot_paused" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "conversations" ADD COLUMN "needs_attention" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "conversations" ADD COLUMN "unread" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "conversations" ADD COLUMN "last_message_at" timestamp;--> statement-breakpoint
ALTER TABLE "conversations" ADD COLUMN "preview" text;--> statement-breakpoint
ALTER TABLE "messages" ADD COLUMN "ai_meta" jsonb;