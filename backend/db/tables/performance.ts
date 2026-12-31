import { sqliteTable, text, integer, index, foreignKey } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { authentication } from './auth.js';

export const performanceCriteria = sqliteTable("performance_criteria", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	title: text("title").notNull(),
	description: text("description"),
	category: text("category").default('General'),
	criteriaType: text("criteria_type", { enum: ['core_function', 'support_function', 'core_competency', 'organizational_competency'] }).default('core_function'),
	weight: text("weight").default('1.00'),
	maxScore: integer("max_score").default(5),
	ratingDefinition5: text("rating_definition_5"),
	ratingDefinition4: text("rating_definition_4"),
	ratingDefinition3: text("rating_definition_3"),
	ratingDefinition2: text("rating_definition_2"),
	ratingDefinition1: text("rating_definition_1"),
	evidenceRequirements: text("evidence_requirements"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	isActive: integer("is_active", { mode: 'boolean' }).default(true),
});

export const performanceReviewCycles = sqliteTable("performance_review_cycles", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	title: text("title").notNull(),
	description: text("description"),
	startDate: text("start_date").notNull(),
	endDate: text("end_date").notNull(),
	status: text("status", { enum: ['Draft', 'Active', 'Completed', 'Archived'] }).default('Draft'),
	createdBy: integer("created_by").references(() => authentication.id, { onDelete: "set null" }),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	ratingPeriod: text("rating_period", { enum: ['1st_sem', '2nd_sem', 'annual'] }).default('annual'),
	isActive: integer("is_active", { mode: 'boolean' }).default(true),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_perf_cycles_created_by").on(table.createdBy),
]);

export const performanceReviews = sqliteTable("performance_reviews", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: integer("employee_id").notNull().references(() => authentication.id),
	reviewerId: integer("reviewer_id").notNull().references(() => authentication.id),
	reviewPeriodStart: text("review_period_start").notNull(),
	reviewPeriodEnd: text("review_period_end").notNull(),
	status: text("status", { enum: ['Draft', 'Self-Rated', 'Submitted', 'Acknowledged', 'Approved', 'Finalized'] }).default('Draft'),
	totalScore: text("total_score"),
	selfRatingScore: text("self_rating_score"),
	reviewerRatingScore: text("reviewer_rating_score"),
	finalRatingScore: text("final_rating_score"),
	selfRatingStatus: text("self_rating_status", { enum: ['pending', 'submitted'] }).default('pending'),
	overallFeedback: text("overall_feedback"),
	reviewerRemarks: text("reviewer_remarks"),
	employeeRemarks: text("employee_remarks"),
	headRemarks: text("head_remarks"),
	disagreeRemarks: text("disagree_remarks"),
	approvedBy: integer("approved_by"),
	approvedAt: text("approved_at"),
	disagreed: integer("disagreed", { mode: 'boolean' }).default(false),
	ratingPeriod: text("rating_period", { enum: ['1st_sem', '2nd_sem', 'annual'] }).default('annual'),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
	reviewCycleId: integer("review_cycle_id"),
	isSelfAssessment: integer("is_self_assessment", { mode: 'boolean' }).default(false),
	cycleId: integer("cycle_id"),
	evaluationMode: text("evaluation_mode", { enum: ['CSC', 'IPCR', 'Senior'] }).default('CSC'),
},
(table) => [
	index("idx_perf_reviews_employee_id").on(table.employeeId),
	index("idx_perf_reviews_reviewer_id").on(table.reviewerId),
]);

export const performanceAuditLog = sqliteTable("performance_audit_log", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	reviewId: integer("review_id").references(() => performanceReviews.id, { onDelete: "cascade" }),
	action: text("action").notNull(),
	actorId: integer("actor_id").notNull().references(() => authentication.id, { onDelete: "cascade" }),
	details: text("details"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_perf_audit_review_id").on(table.reviewId),
	index("idx_perf_audit_actor_id").on(table.actorId),
]);

export const performanceGoals = sqliteTable("performance_goals", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: integer("employee_id").notNull().references(() => authentication.id, { onDelete: "cascade" }),
	reviewCycleId: integer("review_cycle_id"),
	title: text("title").notNull(),
	description: text("description"),
	metric: text("metric"),
	targetValue: text("target_value"),
	currentValue: text("current_value").default('0.00'),
	weight: text("weight").default('1.00'),
	startDate: text("start_date"),
	dueDate: text("due_date"),
	status: text("status", { enum: ['Not Started', 'In Progress', 'Completed', 'Cancelled'] }).default('Not Started'),
	progress: integer("progress").default(0),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_perf_goals_employee_id").on(table.employeeId),
	index("idx_perf_goals_review_cycle_id").on(table.reviewCycleId),
	foreignKey({
		columns: [table.reviewCycleId],
		foreignColumns: [performanceReviewCycles.id],
		name: "fk_pg_rc"
	}).onDelete("set null"),
]);

export const performanceImprovementPlans = sqliteTable("performance_improvement_plans", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: integer("employee_id").notNull().references(() => authentication.id, { onDelete: "cascade" }),
	reviewerId: integer("reviewer_id").notNull().references(() => authentication.id, { onDelete: "cascade" }),
	startDate: text("start_date").notNull(),
	endDate: text("end_date").notNull(),
	areasOfConcern: text("areas_of_concern").notNull(),
	actionPlan: text("action_plan").notNull(),
	status: text("status", { enum: ['Active', 'Completed', 'Failed', 'Terminated'] }).default('Active'),
	outcomeNotes: text("outcome_notes"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_perf_pip_employee_id").on(table.employeeId),
	index("idx_perf_pip_reviewer_id").on(table.reviewerId),
]);

export const performanceReviewItems = sqliteTable("performance_review_items", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	reviewId: integer("review_id").notNull().references(() => performanceReviews.id, { onDelete: "cascade" }),
	criteriaId: integer("criteria_id").references(() => performanceCriteria.id, { onDelete: "set null" }),
	score: text("score"),
	selfScore: text("self_score"),
	actualAccomplishments: text("actual_accomplishments"),
	comment: text("comment"),
	qScore: text("q_score"),
	eScore: text("e_score"),
	tScore: text("t_score"),
	criteriaTitle: text("criteria_title"),
	criteriaDescription: text("criteria_description"),
	weight: text("weight").default('0.00'),
	maxScore: integer("max_score").default(5),
	category: text("category").default('General'),
	evidenceFilePath: text("evidence_file_path"),
	evidenceDescription: text("evidence_description"),
},
(table) => [
	index("idx_perf_review_items_review_id").on(table.reviewId),
]);

export const performanceTemplates = sqliteTable("performance_templates", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	title: text("title").notNull(),
	description: text("description"),
	sections: text("sections", { mode: 'json' }),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
});
