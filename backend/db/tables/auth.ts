import { sqliteTable, text, integer, unique } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const authentication = sqliteTable("authentication", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	firstName: text("first_name").notNull(),
	lastName: text("last_name").notNull(),
	middleName: text("middle_name"),
	suffix: text("suffix"),
	email: text("email").notNull(),
	role: text("role").notNull(),
	employeeId: text("employee_id"),
	rfidCardUid: text("rfid_card_uid"),
	passwordHash: text("password_hash"),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	isVerified: integer("is_verified", { mode: 'boolean' }).default(false),
	verificationToken: text("verification_token"),
	resetPasswordToken: text("reset_password_token"),
	resetPasswordExpires: text("reset_password_expires"),
	googleId: text("google_id"),
	avatarUrl: text("avatar_url"),
	loginAttempts: integer("login_attempts").default(0),
	lockUntil: text("lock_until"),
	refreshToken: text("refresh_token"),
	twoFactorEnabled: integer("two_factor_enabled", { mode: 'boolean' }).default(false),
	twoFactorOtp: text("two_factor_otp"),
	twoFactorOtpExpires: text("two_factor_otp_expires"),
},
(table) => [
	unique("unique_auth_email").on(table.email),
	unique("unique_auth_employee_id").on(table.employeeId),
	unique("unique_auth_google_id").on(table.googleId),
]);

export const googleCalendarTokens = sqliteTable("google_calendar_tokens", {
	userId: integer("user_id").primaryKey().notNull().references(() => authentication.id, { onDelete: "cascade" }),
	accessToken: text("access_token").notNull(),
	refreshToken: text("refresh_token").notNull(),
	tokenExpiry: text("token_expiry").notNull(),
	syncEnabled: integer("sync_enabled", { mode: 'boolean' }).default(true),
	calendarId: text("calendar_id").default('primary'),
	lastSync: text("last_sync").default(sql`(CURRENT_TIMESTAMP)`),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
});

export const socialConnections = sqliteTable("social_connections", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	userId: integer("user_id").notNull().references(() => authentication.id, { onDelete: "cascade" }),
	provider: text("provider", { enum: ['facebook', 'jobstreet'] }).notNull(),
	providerUserId: text("provider_user_id").notNull(),
	providerUserName: text("provider_user_name"),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	expiresAt: text("expires_at"),
	metadata: text("metadata", { mode: 'json' }),
	createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	unique("unique_user_provider").on(table.userId, table.provider),
]);
