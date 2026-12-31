import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const internalPolicies = sqliteTable("internal_policies", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    category: text('category', { enum: ['hours', 'tardiness', 'penalties', 'csc', 'leave', 'plantilla'] }).notNull(),
    title: text("title").notNull(),
    content: text("content").notNull(),
    versionLabel: text("version_label"),
    updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
});
