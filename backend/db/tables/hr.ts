import { sqliteTable, text, integer, foreignKey, index, unique } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const departments = sqliteTable("departments", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	name: text("name").notNull(),
	description: text("description"),
	headOfDepartment: text("head_of_department"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
	budget: text("budget").default('0.00'),
	parentDepartmentId: integer("parent_department_id"),
	location: text("location"),
},
(table) => [
	foreignKey({
		columns: [table.parentDepartmentId],
		foreignColumns: [table.id],
		name: "fk_parent_dept"
	}).onDelete("set null"),
	unique("unique_departments_name").on(table.name),
]);

export const budgetAllocation = sqliteTable("budget_allocation", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	year: integer("year").notNull(),
	department: text("department").notNull(),
	totalBudget: text("total_budget").notNull(),
	utilizedBudget: text("utilized_budget").default('0.00'),
	remainingBudget: text("remaining_budget").generatedAlwaysAs(sql`CAST((CAST("total_budget" AS REAL) - CAST("utilized_budget" AS REAL)) AS TEXT)`, { mode: "stored" }),
	utilizationRate: text("utilization_rate").generatedAlwaysAs(sql`CAST(((CAST("utilized_budget" AS REAL) / NULLIF(CAST("total_budget" AS REAL), 0)) * 100) AS TEXT)`, { mode: "stored" }),
	notes: text("notes"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_budget_allocation_year").on(table.year),
	index("idx_budget_allocation_department").on(table.department),
	unique("unique_year_dept").on(table.year, table.department),
]);

export const nepotismRelationships = sqliteTable("nepotism_relationships", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	employeeId1: integer("employee_id_1").notNull(),
	employeeId2: integer("employee_id_2").notNull(),
	relationshipType: text("relationship_type", { enum: ['Parent', 'Child', 'Sibling', 'Spouse', 'Uncle/Aunt', 'Nephew/Niece', 'Cousin', 'Grandparent', 'Grandchild', 'In-Law'] }).notNull(),
	degree: integer("degree").notNull(),
	verifiedBy: integer("verified_by"),
	verifiedAt: text("verified_at"),
	notes: text("notes"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	index("idx_nepotism_employee_1").on(table.employeeId1),
	index("idx_nepotism_employee_2").on(table.employeeId2),
	index("idx_nepotism_degree").on(table.degree),
	index("idx_nepotism_verified_by").on(table.verifiedBy),
]);
