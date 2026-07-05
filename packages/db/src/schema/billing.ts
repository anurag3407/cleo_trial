import { pgTable, uuid, timestamp, integer, doublePrecision, text } from "drizzle-orm/pg-core";
import { workspaces } from "./tenancy";

export const usageLedger = pgTable("usage_ledger", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  month: text("month").notNull(),
  tokensIn: integer("tokens_in").notNull().default(0),
  tokensOut: integer("tokens_out").notNull().default(0),
  usdCost: doublePrecision("usd_cost").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
