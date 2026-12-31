import { sqliteTable, sqliteView, text, integer, unique, index } from 'drizzle-orm/sqlite-core';
import { authentication } from './auth.js';
import { sql } from 'drizzle-orm';

export const announcements = sqliteTable("announcements", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	title: text("title").notNull(),
	content: text("content").notNull(),
	priority: text("priority", { enum: ['normal', 'high', 'urgent'] }).default('normal'),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	startDate: text("start_date"),
	endDate: text("end_date"),
	startTime: text("start_time"),
	endTime: text("end_time"),
});

export const events = sqliteTable("events", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	title: text("title").notNull(),
	date: text("date").notNull(),
	startDate: text("start_date"),
	endDate: text("end_date"),
	department: text("department"),
	time: integer("time").default(9),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	recurringPattern: text("recurring_pattern").default('none'),
	recurringEndDate: text("recurring_end_date"),
	description: text("description"),
});

export const holidays = sqliteTable("holidays", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	name: text("name").notNull(),
	date: text("date").notNull(),
	type: text("type", { enum: ['Regular', 'Special Non-Working', 'Special Working'] }).notNull(),
	year: integer("year").notNull(),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	unique("unique_holiday").on(table.date),
]);

export const memoSequences = sqliteTable("memo_sequences", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	year: integer("year").notNull(),
	lastNumber: integer("last_number").default(0).notNull(),
},
(table) => [
	unique("unique_memo_seq_year").on(table.year),
]);

export const notifications = sqliteTable("notifications", {
	notificationId: integer("notification_id").primaryKey({ autoIncrement: true }),
	recipientId: text("recipient_id").notNull(),
	senderId: text("sender_id"),
	title: text("title"),
	message: text("message"),
	type: text("type"),
	referenceId: integer("reference_id"),
	status: text("status", { enum: ['read', 'unread'] }).default('unread'),
	link: text("link"),
	metadata: text("metadata"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
});

export const syncedEvents = sqliteTable("synced_events", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	localEventId: integer("local_event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
	googleEventId: text("google_event_id").notNull(),
	lastSynced: text("last_synced").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	unique("unique_synced_local_event_id").on(table.localEventId),
]);

export const systemSettings = sqliteTable("system_settings", {
	settingKey: text("setting_key").primaryKey().notNull(),
	settingValue: text("setting_value"),
	description: text("description"),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
});

export const employeeDirectory = sqliteView("employee_directory", {
	id: integer("id").default(0).notNull(),
	employeeId: text("employee_id").notNull(),
	rfidCardUid: text("rfid_card_uid"),
	firstName: text("first_name").notNull(),
	lastName: text("last_name").notNull(),
	fullName: text("full_name"),
	email: text("email").notNull(),
	role: text("role").notNull(),
	jobTitle: text("job_title"),
	employmentStatus: text("employment_status", { enum: ['Active', 'Probationary', 'Terminated', 'Resigned', 'On Leave', 'Suspended', 'Verbal Warning', 'Written Warning', 'Show Cause'] }).default('Active'),
	avatarUrl: text("avatar_url"),
	departmentId: integer("department_id").default(0),
	departmentName: text("department_name"),
	departmentLocation: text("department_location"),
	phoneNumber: text("phone_number"),
	positionTitle: text("position_title"),
}).as(sql`SELECT a.id AS id, a.employee_id AS employee_id, a.rfid_card_uid AS rfid_card_uid, a.first_name AS first_name, a.last_name AS last_name, (a.last_name || ', ' || a.first_name) AS full_name, a.email AS email, a.role AS role, h.job_title AS job_title, h.employment_status AS employment_status, a.avatar_url AS avatar_url, d.id AS department_id, d.name AS department_name, d.location AS department_location, p.mobile_no AS phone_number, h.position_title AS position_title FROM authentication a LEFT JOIN pds_hr_details h ON a.id = h.employee_id LEFT JOIN pds_personal_information p ON a.id = p.employee_id LEFT JOIN departments d ON h.department_id = d.id WHERE COALESCE(h.employment_status, 'Active') <> 'Terminated'`);

export const addressRefBarangays = sqliteTable("address_ref_barangays", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	name: text("name").notNull(),
	zipCode: text("zip_code").notNull(),
},
(table) => [
	unique("unique_barangay_name").on(table.name),
]);

/* eslint-disable-next-line @typescript-eslint/naming-convention */
export const audit_logs = sqliteTable("audit_logs", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	userId: integer("user_id").references(() => authentication.id, { onDelete: "set null" }),
	module: text("module").notNull(),
	action: text("action").notNull(),
	details: text("details"),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_audit_logs_user_id").on(table.userId),
	index("idx_audit_logs_module").on(table.module),
	index("idx_audit_logs_created_at").on(table.createdAt),
]);
