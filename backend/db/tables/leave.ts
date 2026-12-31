import { sqliteTable, text, integer, index, unique } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const leaveApplications = sqliteTable("leave_applications", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: text("employee_id").notNull(),
	leaveType: text("leave_type").notNull(),
	startDate: text("start_date").notNull(),
	endDate: text("end_date").notNull(),
	workingDays: text("working_days").notNull(),
	isWithPay: integer("is_with_pay", { mode: 'boolean' }).default(true).notNull(),
	isHalfDay: integer("is_half_day", { mode: 'boolean' }).default(false).notNull(),
	actualPaymentStatus: text("actual_payment_status", { enum: ['WITH_PAY', 'WITHOUT_PAY', 'PARTIAL'] }).default('WITH_PAY').notNull(),
	daysWithPay: text("days_with_pay").default('0.000'),
	daysWithoutPay: text("days_without_pay").default('0.000'),
	crossChargedFrom: text("cross_charged_from"),
	reason: text("reason").notNull(),
	status: text("status", { enum: ['Pending', 'Processing', 'Finalizing', 'Approved', 'Rejected', 'Cancelled'] }).default('Pending'),
	rejectionReason: text("rejection_reason"),
	rejectedBy: text("rejected_by"),
	rejectedAt: text("rejected_at"),
	approvedBy: text("approved_by"),
	approvedAt: text("approved_at"),
	adminFormPath: text("admin_form_path"),
	finalAttachmentPath: text("final_attachment_path"),
	attachmentPath: text("attachment_path"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_leave_apps_employee_status").on(table.employeeId, table.status),
	index("idx_leave_apps_dates").on(table.startDate, table.endDate),
	index("idx_leave_apps_type").on(table.leaveType),
]);

export const leaveBalances = sqliteTable("leave_balances", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: text("employee_id").notNull(),
	creditType: text("credit_type").notNull(),
	balance: text("balance").default('0.000').notNull(),
	year: integer("year").notNull(),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_leave_balances_employee").on(table.employeeId),
	unique("unique_balance").on(table.employeeId, table.creditType, table.year),
]);

export const leaveCredits = sqliteTable("leave_credits", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: text("employee_id").notNull(),
	creditType: text("credit_type").notNull(),
	balance: text("balance").default('0.00'),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	unique("unique_credit").on(table.employeeId, table.creditType),
]);

export const leaveLedger = sqliteTable("leave_ledger", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: text("employee_id").notNull(),
	creditType: text("credit_type").notNull(),
	transactionType: text("transaction_type", { enum: ['ACCRUAL', 'DEDUCTION', 'ADJUSTMENT', 'MONETIZATION', 'FORFEITURE', 'UNDERTIME_DEDUCTION', 'TARDINESS_DEDUCTION'] }).notNull(),
	amount: text("amount").notNull(),
	balanceAfter: text("balance_after").notNull(),
	referenceId: integer("reference_id"),
	referenceType: text("reference_type", { enum: ['leave_application', 'monetization', 'dtr', 'manual'] }),
	remarks: text("remarks"),
	createdBy: text("created_by"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_leave_ledger_employee_credit").on(table.employeeId, table.creditType),
	index("idx_leave_ledger_created").on(table.createdAt),
	index("idx_leave_ledger_reference").on(table.referenceId, table.referenceType),
]);

export const accrualRules = sqliteTable("accrual_rules", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	daysPresent: text("days_present").notNull(),
	earnedCredits: text("earned_credits").notNull(),
	ruleType: text("rule_type").default('CSC_STANDARD'),
},
(table) => [
	unique("unique_rule").on(table.daysPresent, table.ruleType),
]);

export const leaveMonetizationRequests = sqliteTable("leave_monetization_requests", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: text("employee_id").notNull(),
	creditType: text("credit_type").notNull(),
	requestedDays: text("requested_days").notNull(),
	dailyRate: text("daily_rate").notNull(),
	totalAmount: text("total_amount").notNull(),
	purpose: text("purpose", { enum: ['Health', 'Medical', 'Financial Emergency'] }).notNull(),
	status: text("status", { enum: ['Pending', 'Approved', 'Rejected'] }).default('Pending'),
	approvedBy: text("approved_by"),
	remarks: text("remarks"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_leave_monetization_employee").on(table.employeeId),
	index("idx_leave_monetization_status").on(table.status),
]);

export const lwopSummary = sqliteTable("lwop_summary", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId: text("employee_id").notNull(),
	year: integer("year").notNull(),
	totalLwopDays: text("total_lwop_days").default('0.000'),
	salaryDeduction: text("salary_deduction").default('0.00'),
	cumulativeLwopDays: text("cumulative_lwop_days").default('0.000'),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_lwop_summary_employee").on(table.employeeId),
	unique("unique_lwop").on(table.employeeId, table.year),
]);
