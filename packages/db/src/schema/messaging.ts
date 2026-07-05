import { pgTable, uuid, text, timestamp, jsonb, pgEnum, boolean } from "drizzle-orm/pg-core";
import { workspaces } from "./tenancy";
import { channels } from "./channels";
import { user } from "./auth";

export const conversationStatusEnum = pgEnum('conversation_status', ['open', 'snoozed', 'closed']);
export const senderTypeEnum = pgEnum('sender_type', ['user', 'bot', 'agent']);

export const contacts = pgTable("contacts", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name"),
  identifiers: jsonb("identifiers").notNull().default({}),
  attributes: jsonb("attributes").notNull().default({}),
  optOut: boolean("opt_out").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const broadcastStatusEnum = pgEnum('broadcast_status', ['draft', 'sending', 'done', 'failed']);

export const broadcasts = pgTable("broadcasts", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  templateName: text("template_name").notNull(),
  language: text("language").notNull(),
  variables: jsonb("variables").notNull().default({}),
  audience: jsonb("audience").notNull().default({}),
  status: broadcastStatusEnum("status").notNull().default('draft'),
  counts: jsonb("counts").notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const broadcastRecipients = pgTable("broadcast_recipients", {
  id: uuid("id").primaryKey().defaultRandom(),
  broadcastId: uuid("broadcast_id").notNull().references(() => broadcasts.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  messageId: uuid("message_id"), // links to sent message
  status: text("status").notNull().default('queued'),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const conversationControllerEnum = pgEnum('conversation_controller', ['bot', 'human']);

export const conversations = pgTable("conversations", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  channelId: uuid("channel_id").notNull().references(() => channels.id, { onDelete: "cascade" }),
  status: conversationStatusEnum("status").notNull().default('open'),
  controller: conversationControllerEnum("controller").notNull().default('bot'),
  humanSince: timestamp("human_since"),
  botPaused: boolean("bot_paused").notNull().default(false),
  needsAttention: boolean("needs_attention").notNull().default(false),
  unread: boolean("unread").notNull().default(false),
  lastMessageAt: timestamp("last_message_at"),
  preview: text("preview"),
  assigneeId: text("assignee_id").references(() => user.id, { onDelete: "set null" }),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  conversationId: uuid("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  senderType: senderTypeEnum("sender_type").notNull(),
  senderId: text("sender_id"),
  text: text("text").notNull(),
  attachments: jsonb("attachments").notNull().default([]),
  aiMeta: jsonb("ai_meta"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").notNull().references(() => contacts.id, { onDelete: "cascade" }),
  formData: jsonb("form_data").notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
