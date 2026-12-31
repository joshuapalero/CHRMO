import { sqliteTable, text, integer, index, unique } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { authentication } from './auth.js';

export const salarySchedule = sqliteTable("salary_schedule", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	salaryGrade: integer("salary_grade").notNull(),
	step: integer("step").notNull(),
	monthlySalary: text("monthly_salary").notNull(),
	tranche: integer("tranche").default(2).notNull(),
},
(table) => [
	index("idx_salary_schedule_grade").on(table.salaryGrade),
	index("idx_salary_schedule_tranche").on(table.tranche),
	unique("unique_grade_step_tranche").on(table.salaryGrade, table.step, table.tranche),
]);

export const salaryTranches = sqliteTable("salary_tranches", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	trancheNumber: integer("tranche_number").notNull(),
	name: text("name").notNull(),
	circularNumber: text("circular_number"),
	effectiveDate: text("effective_date"),
	dateIssued: text("date_issued"),
	applicableTo: text("applicable_to"),
	isActive: integer("is_active", { mode: 'boolean' }).default(false),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	unique("unique_tranche_number").on(table.trancheNumber),
]);

export const stepIncrementTracker = sqliteTable("step_increment_tracker", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: integer("employee_id").notNull().references(() => authentication.id, { onDelete: "cascade" }),
	positionId: integer("position_id").notNull(),
	currentStep: integer("current_step").notNull(),
	previousStep: integer("previous_step"),
	eligibleDate: text("eligible_date").notNull(),
	status: text("status", { enum: ['Pending', 'Approved', 'Denied', 'Processed'] }).default('Pending'),
	processedAt: text("processed_at"),
	processedBy: integer("processed_by").references(() => authentication.id, { onDelete: "set null" }),
	remarks: text("remarks"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_step_increment_employee").on(table.employeeId),
	index("idx_step_increment_status").on(table.status),
	index("idx_step_increment_eligible_date").on(table.eligibleDate),
	index("idx_step_increment_processed_by").on(table.processedBy),
]);
