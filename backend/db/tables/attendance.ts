import { sqliteTable, text, integer, unique, index } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const attendanceLogs = sqliteTable("attendance_logs", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: text("employee_id").notNull(),
	scanTime: text("scan_time").notNull(),
	type: text("type", { enum: ['IN', 'OUT'] }).notNull(),
	source: text("source").default('MANUAL'),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	unique("unique_attendance_log").on(table.employeeId, table.scanTime, table.type),
]);

export const dailyTimeRecords = sqliteTable("daily_time_records", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: text("employee_id").notNull(),
	date: text("date").notNull(),
	timeIn: text("time_in"),
	timeOut: text("time_out"),
	lateMinutes: integer("late_minutes").default(0),
	undertimeMinutes: integer("undertime_minutes").default(0),
	overtimeMinutes: integer("overtime_minutes").default(0),
	status: text("status").default('Present'),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	unique("unique_dtr").on(table.employeeId, table.date),
]);

export const dtrCorrections = sqliteTable("dtr_corrections", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: text("employee_id").notNull(),
	dateTime: text("date_time").notNull(),
	originalTimeIn: text("original_time_in"),
	originalTimeOut: text("original_time_out"),
	correctedTimeIn: text("corrected_time_in"),
	correctedTimeOut: text("corrected_time_out"),
	reason: text("reason"),
	status: text("status", { enum: ['Pending', 'Approved', 'Rejected'] }).default('Pending'),
	rejectionReason: text("rejection_reason"),
	approvedBy: text("approved_by"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
});

export const schedules = sqliteTable("schedules", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: text("employee_id").notNull(),
	scheduleTitle: text("schedule_title").default('Regular Schedule'),
	startDate: text("start_date"),
	endDate: text("end_date"),
	dayOfWeek: text("day_of_week").notNull(),
	startTime: text("start_time").notNull(),
	endTime: text("end_time").notNull(),
	repeatPattern: text("repeat_pattern").default('Weekly'),
	isRestDay: integer("is_rest_day", { mode: 'boolean' }).default(false),
	isSpecial: integer("is_special", { mode: 'boolean' }).default(false),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_schedules_employee_day").on(table.employeeId, table.dayOfWeek),
]);

export const tardinessSummary = sqliteTable("tardiness_summary", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: text("employee_id").notNull(),
	year: integer("year").notNull(),
	month: integer("month").notNull(),
	totalLateMinutes: integer("total_late_minutes").default(0),
	totalUndertimeMinutes: integer("total_undertime_minutes").default(0),
	totalLateCount: integer("total_late_count").default(0),
	totalUndertimeCount: integer("total_undertime_count").default(0),
	totalAbsenceCount: integer("total_absence_count").default(0),
	totalMinutes: integer("total_minutes").generatedAlwaysAs(sql`("total_late_minutes" + "total_undertime_minutes")`, { mode: "stored" }),
	daysEquivalent: text("days_equivalent").default('0.000'),
	deductedFromVl: text("deducted_from_vl").default('0.000'),
	chargedAsLwop: text("charged_as_lwop").default('0.000'),
	processedAt: text("processed_at"),
	processedBy: text("processed_by"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_tardiness_summary_employee").on(table.employeeId),
	unique("unique_tardiness").on(table.employeeId, table.year, table.month),
]);

export const shiftTemplates = sqliteTable("shift_templates", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	name: text("name").notNull(),
	startTime: text("start_time").notNull(),
	endTime: text("end_time").notNull(),
	description: text("description"),
	departmentId: integer("department_id"),
	isDefault: integer("is_default", { mode: 'boolean' }).default(false),
	workingDays: text("working_days"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
});
