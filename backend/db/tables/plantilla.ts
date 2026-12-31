import { sqliteTable, text, integer, unique, foreignKey, index } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { departments } from './hr.js';

export const qualificationStandards = sqliteTable("qualification_standards", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	positionTitle: text("position_title").notNull(),
	salaryGrade: integer("salary_grade").notNull(),
	educationRequirement: text("education_requirement").notNull(),
	experienceYears: integer("experience_years").default(0),
	trainingHours: integer("training_hours").default(0),
	eligibilityRequired: text("eligibility_required").notNull(),
	competencyRequirements: text("competency_requirements"),
	isActive: integer("is_active", { mode: 'boolean' }).default(true),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_qs_position_title").on(table.positionTitle),
	index("idx_qs_salary_grade").on(table.salaryGrade),
	unique("unique_position_sg").on(table.positionTitle, table.salaryGrade),
]);

export const plantillaPositions = sqliteTable("plantilla_positions", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	itemNumber: text("item_number").notNull(),
	positionTitle: text("position_title").notNull(),
	salaryGrade: integer("salary_grade").notNull(),
	stepIncrement: integer("step_increment").default(1),
	department: text("department"),
	departmentId: integer("department_id").references(() => departments.id, { onDelete: "set null" }),
	isVacant: integer("is_vacant", { mode: 'boolean' }).default(true),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	incumbentId: integer("incumbent_id"),
	monthlySalary: text("monthly_salary"),
	filledDate: text("filled_date"),
	vacatedDate: text("vacated_date"),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
	ordinanceNumber: text("ordinance_number"),
	ordinanceDate: text("ordinance_date"),
	abolishmentOrdinance: text("abolishment_ordinance"),
	abolishmentDate: text("abolishment_date"),
	qualificationStandardsId: integer("qualification_standards_id"),
	budgetSource: text("budget_source").default('Regular'),
	isCoterminous: integer("is_coterminous", { mode: 'boolean' }).default(false),
	status: text("status", { enum: ['Active', 'Abolished', 'Frozen'] }).default('Active'),
	areaCode: text("area_code"),
	areaType: text("area_type", { enum: ['R', 'P', 'D', 'M', 'F', 'B'] }),
	areaLevel: text("area_level", { enum: ['K', 'T', 'S', 'A'] }),
	lastPromotionDate: text("last_promotion_date"),
},
(table) => [
	foreignKey({
		columns: [table.qualificationStandardsId],
		foreignColumns: [qualificationStandards.id],
		name: "fk_pp_qs"
	}).onDelete("set null"),
	unique("unique_plantilla_item_number").on(table.itemNumber),
]);

export const plantillaAuditLog = sqliteTable("plantilla_audit_log", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	positionId: integer("position_id").notNull(),
	action: text("action").notNull(),
	actorId: integer("actor_id").notNull(),
	oldValues: text("old_values", { mode: 'json' }),
	newValues: text("new_values", { mode: 'json' }),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_pal_position_id").on(table.positionId),
	index("idx_pal_actor_id").on(table.actorId),
	index("idx_pal_action").on(table.action),
]);

export const plantillaPositionHistory = sqliteTable("plantilla_position_history", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	positionId: integer("position_id").notNull(),
	employeeId: integer("employee_id").notNull(),
	employeeName: text("employee_name"),
	positionTitle: text("position_title"),
	startDate: text("start_date").notNull(),
	endDate: text("end_date"),
	reason: text("reason"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_pph_position_id").on(table.positionId),
	index("idx_pph_employee_id").on(table.employeeId),
]);

export const positionPublications = sqliteTable("position_publications", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	positionId: integer("position_id").notNull(),
	publicationDate: text("publication_date").notNull(),
	closingDate: text("closing_date").notNull(),
	publicationMedium: text("publication_medium").default('CSC Bulletin, LGU Website'),
	form9Path: text("form_9_path"),
	status: text("status", { enum: ['Draft', 'Published', 'Closed', 'Filled'] }).default('Draft'),
	applicantsCount: integer("applicants_count").default(0),
	notes: text("notes"),
	createdBy: integer("created_by"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_pub_position").on(table.positionId),
	index("idx_pub_status").on(table.status),
	index("idx_pub_publication_date").on(table.publicationDate),
	index("idx_pub_created_by").on(table.createdBy),
]);
