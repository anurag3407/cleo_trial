ALTER TABLE "channels" ADD COLUMN "credentials_enc" text;--> statement-breakpoint
ALTER TABLE "channels" ADD COLUMN "platform" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "channels" ADD COLUMN "platform_account_id" text;--> statement-breakpoint
ALTER TABLE "webhook_inbox" ADD COLUMN "provider" text NOT NULL;--> statement-breakpoint
ALTER TABLE "webhook_inbox" ADD COLUMN "topic" text NOT NULL;--> statement-breakpoint
ALTER TABLE "webhook_inbox" ADD COLUMN "event_key" text NOT NULL;--> statement-breakpoint
ALTER TABLE "webhook_inbox" ADD CONSTRAINT "webhook_inbox_event_key_unique" UNIQUE("event_key");