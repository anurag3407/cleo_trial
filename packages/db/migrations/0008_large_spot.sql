ALTER TABLE "bots" ADD COLUMN "allowed_sources" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "workspaces" ADD COLUMN "cname" text;--> statement-breakpoint
ALTER TABLE "workspaces" ADD COLUMN "white_label" boolean DEFAULT false NOT NULL;