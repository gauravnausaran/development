import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const linksTable = pgTable(
  "links",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    clerkUserId: text("clerk_user_id").notNull(),
    shortCode: text("short_code").notNull().unique(),
    destinationUrl: text("destination_url").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
  },
  (table) => [index("links_clerk_user_id_idx").on(table.clerkUserId)],
);

export const clickEventsTable = pgTable(
  "click_events",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    linkId: integer("link_id")
      .notNull()
      .references(() => linksTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("click_events_link_id_idx").on(table.linkId)],
);
