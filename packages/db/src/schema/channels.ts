import { pgTable, uuid, text, timestamp, boolean, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { workspaces } from "./tenancy";

export const channelTypeEnum = pgEnum('channel_type', ['website', 'whatsapp', 'instagram']);

export const channels = pgTable("channels", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  type: channelTypeEnum("type").notNull(),
  name: text("name").notNull(),
  config: jsonb("config").notNull().default({}),
  credentialsEnc: text("credentials_enc"),
  platform: jsonb("platform").notNull().default({}),
  platformAccountId: text("platform_account_id"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const bots = pgTable("bots", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  avatarUrl: text("avatar_url"),
  systemPrompt: text("system_prompt").notNull().default('You are a helpful assistant.'),
  allowedSources: jsonb("allowed_sources").notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});
