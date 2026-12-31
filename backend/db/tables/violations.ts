import { sqliteTable, text, integer, index, unique } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const policyViolations = sqliteTable("policy_violations", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    employeeId: text("employee_id").notNull(),
    type: text('type', { enum: ['habitual_tardiness', 'habitual_undertime', 'consecutive_lateness', 'loafing', 'absence', 'misconduct', 'others'] }).notNull(),
    violationSubtype: text("violation_subtype"),
    offenseLevel: integer("offense_level").default(1),
    offenseNumber: integer("offense_number").default(1).notNull(),
    triggeredMonths: text("triggered_months"),
    fingerprint: text("fingerprint"),
    details: text("details").notNull(),
    memoId: integer("memo_id"),
    status: text('status', { enum: ['pending', 'notified', 'resolved', 'cancelled'] }).default('pending'),
    createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
    index("idx_policy_violations_employee").on(table.employeeId, table.type, table.memoId),
    unique("unique_fingerprint_violation").on(table.fingerprint),
]);
