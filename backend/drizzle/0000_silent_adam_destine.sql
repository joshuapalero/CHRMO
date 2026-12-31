CREATE TABLE `budget_allocation` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`year` integer NOT NULL,
	`department` text NOT NULL,
	`total_budget` text NOT NULL,
	`utilized_budget` text DEFAULT '0.00',
	`remaining_budget` text GENERATED ALWAYS AS (CAST((CAST("total_budget" AS REAL) - CAST("utilized_budget" AS REAL)) AS TEXT)) STORED,
	`utilization_rate` text GENERATED ALWAYS AS (CAST(((CAST("utilized_budget" AS REAL) / NULLIF(CAST("total_budget" AS REAL), 0)) * 100) AS TEXT)) STORED,
	`notes` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_budget_allocation_year` ON `budget_allocation` (`year`);--> statement-breakpoint
CREATE INDEX `idx_budget_allocation_department` ON `budget_allocation` (`department`);--> statement-breakpoint
CREATE UNIQUE INDEX `unique_year_dept` ON `budget_allocation` (`year`,`department`);--> statement-breakpoint
CREATE TABLE `departments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`head_of_department` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	`budget` text DEFAULT '0.00',
	`parent_department_id` integer,
	`location` text,
	FOREIGN KEY (`parent_department_id`) REFERENCES `departments`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_departments_name` ON `departments` (`name`);--> statement-breakpoint
CREATE TABLE `nepotism_relationships` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id_1` integer NOT NULL,
	`employee_id_2` integer NOT NULL,
	`relationship_type` text NOT NULL,
	`degree` integer NOT NULL,
	`verified_by` integer,
	`verified_at` text,
	`notes` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_nepotism_employee_1` ON `nepotism_relationships` (`employee_id_1`);--> statement-breakpoint
CREATE INDEX `idx_nepotism_employee_2` ON `nepotism_relationships` (`employee_id_2`);--> statement-breakpoint
CREATE INDEX `idx_nepotism_degree` ON `nepotism_relationships` (`degree`);--> statement-breakpoint
CREATE INDEX `idx_nepotism_verified_by` ON `nepotism_relationships` (`verified_by`);--> statement-breakpoint
CREATE TABLE `plantilla_audit_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`position_id` integer NOT NULL,
	`action` text NOT NULL,
	`actor_id` integer NOT NULL,
	`old_values` text,
	`new_values` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_pal_position_id` ON `plantilla_audit_log` (`position_id`);--> statement-breakpoint
CREATE INDEX `idx_pal_actor_id` ON `plantilla_audit_log` (`actor_id`);--> statement-breakpoint
CREATE INDEX `idx_pal_action` ON `plantilla_audit_log` (`action`);--> statement-breakpoint
CREATE TABLE `plantilla_position_history` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`position_id` integer NOT NULL,
	`employee_id` integer NOT NULL,
	`employee_name` text,
	`position_title` text,
	`start_date` text NOT NULL,
	`end_date` text,
	`reason` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_pph_position_id` ON `plantilla_position_history` (`position_id`);--> statement-breakpoint
CREATE INDEX `idx_pph_employee_id` ON `plantilla_position_history` (`employee_id`);--> statement-breakpoint
CREATE TABLE `plantilla_positions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`item_number` text NOT NULL,
	`position_title` text NOT NULL,
	`salary_grade` integer NOT NULL,
	`step_increment` integer DEFAULT 1,
	`department` text,
	`department_id` integer,
	`is_vacant` integer DEFAULT true,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`incumbent_id` integer,
	`monthly_salary` text,
	`filled_date` text,
	`vacated_date` text,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	`ordinance_number` text,
	`ordinance_date` text,
	`abolishment_ordinance` text,
	`abolishment_date` text,
	`qualification_standards_id` integer,
	`budget_source` text DEFAULT 'Regular',
	`is_coterminous` integer DEFAULT false,
	`status` text DEFAULT 'Active',
	`area_code` text,
	`area_type` text,
	`area_level` text,
	`last_promotion_date` text,
	FOREIGN KEY (`department_id`) REFERENCES `departments`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`qualification_standards_id`) REFERENCES `qualification_standards`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_plantilla_item_number` ON `plantilla_positions` (`item_number`);--> statement-breakpoint
CREATE TABLE `position_publications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`position_id` integer NOT NULL,
	`publication_date` text NOT NULL,
	`closing_date` text NOT NULL,
	`publication_medium` text DEFAULT 'CSC Bulletin, LGU Website',
	`form_9_path` text,
	`status` text DEFAULT 'Draft',
	`applicants_count` integer DEFAULT 0,
	`notes` text,
	`created_by` integer,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_pub_position` ON `position_publications` (`position_id`);--> statement-breakpoint
CREATE INDEX `idx_pub_status` ON `position_publications` (`status`);--> statement-breakpoint
CREATE INDEX `idx_pub_publication_date` ON `position_publications` (`publication_date`);--> statement-breakpoint
CREATE INDEX `idx_pub_created_by` ON `position_publications` (`created_by`);--> statement-breakpoint
CREATE TABLE `qualification_standards` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`position_title` text NOT NULL,
	`salary_grade` integer NOT NULL,
	`education_requirement` text NOT NULL,
	`experience_years` integer DEFAULT 0,
	`training_hours` integer DEFAULT 0,
	`eligibility_required` text NOT NULL,
	`competency_requirements` text,
	`is_active` integer DEFAULT true,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_qs_position_title` ON `qualification_standards` (`position_title`);--> statement-breakpoint
CREATE INDEX `idx_qs_salary_grade` ON `qualification_standards` (`salary_grade`);--> statement-breakpoint
CREATE UNIQUE INDEX `unique_position_sg` ON `qualification_standards` (`position_title`,`salary_grade`);--> statement-breakpoint
CREATE TABLE `authentication` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`first_name` text NOT NULL,
	`last_name` text NOT NULL,
	`middle_name` text,
	`suffix` text,
	`email` text NOT NULL,
	`role` text NOT NULL,
	`employee_id` text,
	`rfid_card_uid` text,
	`password_hash` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`is_verified` integer DEFAULT false,
	`verification_token` text,
	`reset_password_token` text,
	`reset_password_expires` text,
	`google_id` text,
	`avatar_url` text,
	`login_attempts` integer DEFAULT 0,
	`lock_until` text,
	`refresh_token` text,
	`two_factor_enabled` integer DEFAULT false,
	`two_factor_otp` text,
	`two_factor_otp_expires` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_auth_email` ON `authentication` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `unique_auth_employee_id` ON `authentication` (`employee_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `unique_auth_google_id` ON `authentication` (`google_id`);--> statement-breakpoint
CREATE TABLE `google_calendar_tokens` (
	`user_id` integer PRIMARY KEY NOT NULL,
	`access_token` text NOT NULL,
	`refresh_token` text NOT NULL,
	`token_expiry` text NOT NULL,
	`sync_enabled` integer DEFAULT true,
	`calendar_id` text DEFAULT 'primary',
	`last_sync` text DEFAULT (CURRENT_TIMESTAMP),
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`user_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `social_connections` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`provider` text NOT NULL,
	`provider_user_id` text NOT NULL,
	`provider_user_name` text,
	`access_token` text,
	`refresh_token` text,
	`expires_at` text,
	`metadata` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`user_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_user_provider` ON `social_connections` (`user_id`,`provider`);--> statement-breakpoint
CREATE TABLE `attendance_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` text NOT NULL,
	`scan_time` text NOT NULL,
	`type` text NOT NULL,
	`source` text DEFAULT 'MANUAL',
	`created_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_attendance_log` ON `attendance_logs` (`employee_id`,`scan_time`,`type`);--> statement-breakpoint
CREATE TABLE `daily_time_records` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` text NOT NULL,
	`date` text NOT NULL,
	`time_in` text,
	`time_out` text,
	`late_minutes` integer DEFAULT 0,
	`undertime_minutes` integer DEFAULT 0,
	`overtime_minutes` integer DEFAULT 0,
	`status` text DEFAULT 'Present',
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_dtr` ON `daily_time_records` (`employee_id`,`date`);--> statement-breakpoint
CREATE TABLE `dtr_corrections` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` text NOT NULL,
	`date_time` text NOT NULL,
	`original_time_in` text,
	`original_time_out` text,
	`corrected_time_in` text,
	`corrected_time_out` text,
	`reason` text,
	`status` text DEFAULT 'Pending',
	`rejection_reason` text,
	`approved_by` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE TABLE `schedules` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` text NOT NULL,
	`schedule_title` text DEFAULT 'Regular Schedule',
	`start_date` text,
	`end_date` text,
	`day_of_week` text NOT NULL,
	`start_time` text NOT NULL,
	`end_time` text NOT NULL,
	`repeat_pattern` text DEFAULT 'Weekly',
	`is_rest_day` integer DEFAULT false,
	`is_special` integer DEFAULT false,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_schedules_employee_day` ON `schedules` (`employee_id`,`day_of_week`);--> statement-breakpoint
CREATE TABLE `shift_templates` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`start_time` text NOT NULL,
	`end_time` text NOT NULL,
	`description` text,
	`department_id` integer,
	`is_default` integer DEFAULT false,
	`working_days` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE TABLE `tardiness_summary` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` text NOT NULL,
	`year` integer NOT NULL,
	`month` integer NOT NULL,
	`total_late_minutes` integer DEFAULT 0,
	`total_undertime_minutes` integer DEFAULT 0,
	`total_late_count` integer DEFAULT 0,
	`total_undertime_count` integer DEFAULT 0,
	`total_absence_count` integer DEFAULT 0,
	`total_minutes` integer GENERATED ALWAYS AS (("total_late_minutes" + "total_undertime_minutes")) STORED,
	`days_equivalent` text DEFAULT '0.000',
	`deducted_from_vl` text DEFAULT '0.000',
	`charged_as_lwop` text DEFAULT '0.000',
	`processed_at` text,
	`processed_by` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_tardiness_summary_employee` ON `tardiness_summary` (`employee_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `unique_tardiness` ON `tardiness_summary` (`employee_id`,`year`,`month`);--> statement-breakpoint
CREATE TABLE `accrual_rules` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`days_present` text NOT NULL,
	`earned_credits` text NOT NULL,
	`rule_type` text DEFAULT 'CSC_STANDARD'
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_rule` ON `accrual_rules` (`days_present`,`rule_type`);--> statement-breakpoint
CREATE TABLE `leave_applications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` text NOT NULL,
	`leave_type` text NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`working_days` text NOT NULL,
	`is_with_pay` integer DEFAULT true NOT NULL,
	`is_half_day` integer DEFAULT false NOT NULL,
	`actual_payment_status` text DEFAULT 'WITH_PAY' NOT NULL,
	`days_with_pay` text DEFAULT '0.000',
	`days_without_pay` text DEFAULT '0.000',
	`cross_charged_from` text,
	`reason` text NOT NULL,
	`status` text DEFAULT 'Pending',
	`rejection_reason` text,
	`rejected_by` text,
	`rejected_at` text,
	`approved_by` text,
	`approved_at` text,
	`admin_form_path` text,
	`final_attachment_path` text,
	`attachment_path` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_leave_apps_employee_status` ON `leave_applications` (`employee_id`,`status`);--> statement-breakpoint
CREATE INDEX `idx_leave_apps_dates` ON `leave_applications` (`start_date`,`end_date`);--> statement-breakpoint
CREATE INDEX `idx_leave_apps_type` ON `leave_applications` (`leave_type`);--> statement-breakpoint
CREATE TABLE `leave_balances` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` text NOT NULL,
	`credit_type` text NOT NULL,
	`balance` text DEFAULT '0.000' NOT NULL,
	`year` integer NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_leave_balances_employee` ON `leave_balances` (`employee_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `unique_balance` ON `leave_balances` (`employee_id`,`credit_type`,`year`);--> statement-breakpoint
CREATE TABLE `leave_credits` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` text NOT NULL,
	`credit_type` text NOT NULL,
	`balance` text DEFAULT '0.00',
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_credit` ON `leave_credits` (`employee_id`,`credit_type`);--> statement-breakpoint
CREATE TABLE `leave_ledger` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` text NOT NULL,
	`credit_type` text NOT NULL,
	`transaction_type` text NOT NULL,
	`amount` text NOT NULL,
	`balance_after` text NOT NULL,
	`reference_id` integer,
	`reference_type` text,
	`remarks` text,
	`created_by` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_leave_ledger_employee_credit` ON `leave_ledger` (`employee_id`,`credit_type`);--> statement-breakpoint
CREATE INDEX `idx_leave_ledger_created` ON `leave_ledger` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_leave_ledger_reference` ON `leave_ledger` (`reference_id`,`reference_type`);--> statement-breakpoint
CREATE TABLE `leave_monetization_requests` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` text NOT NULL,
	`credit_type` text NOT NULL,
	`requested_days` text NOT NULL,
	`daily_rate` text NOT NULL,
	`total_amount` text NOT NULL,
	`purpose` text NOT NULL,
	`status` text DEFAULT 'Pending',
	`approved_by` text,
	`remarks` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_leave_monetization_employee` ON `leave_monetization_requests` (`employee_id`);--> statement-breakpoint
CREATE INDEX `idx_leave_monetization_status` ON `leave_monetization_requests` (`status`);--> statement-breakpoint
CREATE TABLE `lwop_summary` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` text NOT NULL,
	`year` integer NOT NULL,
	`total_lwop_days` text DEFAULT '0.000',
	`salary_deduction` text DEFAULT '0.00',
	`cumulative_lwop_days` text DEFAULT '0.000',
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_lwop_summary_employee` ON `lwop_summary` (`employee_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `unique_lwop` ON `lwop_summary` (`employee_id`,`year`);--> statement-breakpoint
CREATE TABLE `applicant_documents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`applicant_id` integer NOT NULL,
	`document_name` text NOT NULL,
	`document_type` text,
	`file_path` text NOT NULL,
	`file_size` integer,
	`mime_type` text,
	`uploaded_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`applicant_id`) REFERENCES `recruitment_applicants`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_ad_applicant_id` ON `applicant_documents` (`applicant_id`);--> statement-breakpoint
CREATE TABLE `applicant_education` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`applicant_id` integer NOT NULL,
	`level` text NOT NULL,
	`school_name` text NOT NULL,
	`degree_course` text,
	`year_graduated` text,
	`units_earned` text,
	`date_from` text,
	`date_to` text,
	`honors` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`applicant_id`) REFERENCES `recruitment_applicants`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_app_edu_id` ON `applicant_education` (`applicant_id`);--> statement-breakpoint
CREATE TABLE `applicant_eligibility` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`applicant_id` integer NOT NULL,
	`eligibility_name` text NOT NULL,
	`rating` text,
	`exam_date` text,
	`exam_place` text,
	`license_number` text,
	`validity_date` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`applicant_id`) REFERENCES `recruitment_applicants`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_app_elig_id` ON `applicant_eligibility` (`applicant_id`);--> statement-breakpoint
CREATE TABLE `applicant_experience` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`applicant_id` integer NOT NULL,
	`date_from` text NOT NULL,
	`date_to` text,
	`position_title` text NOT NULL,
	`company_name` text NOT NULL,
	`monthly_salary` text,
	`salary_grade` text,
	`appointment_status` text,
	`is_government` integer DEFAULT false,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`applicant_id`) REFERENCES `recruitment_applicants`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_app_exp_id` ON `applicant_experience` (`applicant_id`);--> statement-breakpoint
CREATE TABLE `applicant_training` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`applicant_id` integer NOT NULL,
	`title` text NOT NULL,
	`date_from` text,
	`date_to` text,
	`hours_number` integer,
	`type_of_ld` text,
	`conducted_by` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`applicant_id`) REFERENCES `recruitment_applicants`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_app_train_id` ON `applicant_training` (`applicant_id`);--> statement-breakpoint
CREATE TABLE `chat_conversations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`applicant_name` text NOT NULL,
	`applicant_email` text NOT NULL,
	`status` text DEFAULT 'Active',
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_chat_conv_applicant_email` ON `chat_conversations` (`applicant_email`);--> statement-breakpoint
CREATE INDEX `idx_chat_conv_status` ON `chat_conversations` (`status`);--> statement-breakpoint
CREATE TABLE `chat_messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`conversation_id` integer NOT NULL,
	`sender_type` text NOT NULL,
	`sender_id` integer,
	`message` text NOT NULL,
	`is_read` integer DEFAULT false,
	`is_edited` integer DEFAULT false,
	`is_deleted_for_everyone` integer DEFAULT false,
	`deleted_by_applicant` integer DEFAULT false,
	`deleted_by_administrator` integer DEFAULT false,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`conversation_id`) REFERENCES `chat_conversations`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_chat_msg_conversation` ON `chat_messages` (`conversation_id`);--> statement-breakpoint
CREATE INDEX `idx_chat_msg_is_read` ON `chat_messages` (`is_read`);--> statement-breakpoint
CREATE TABLE `contact_inquiries` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`first_name` text NOT NULL,
	`last_name` text NOT NULL,
	`email` text NOT NULL,
	`message` text NOT NULL,
	`status` text DEFAULT 'Pending',
	`admin_notes` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_inquiries_status` ON `contact_inquiries` (`status`);--> statement-breakpoint
CREATE INDEX `idx_inquiries_email` ON `contact_inquiries` (`email`);--> statement-breakpoint
CREATE INDEX `idx_inquiries_created_at` ON `contact_inquiries` (`created_at`);--> statement-breakpoint
CREATE TABLE `recruitment_applicants` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`job_id` integer,
	`first_name` text NOT NULL,
	`last_name` text NOT NULL,
	`email` text NOT NULL,
	`phone_number` text,
	`resume_path` text,
	`photo_path` text,
	`status` text DEFAULT 'Applied',
	`source` text DEFAULT 'web',
	`email_subject` text,
	`email_received_at` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`stage` text DEFAULT 'Applied',
	`interview_date` text,
	`interview_link` text,
	`interview_platform` text DEFAULT 'Google Meet',
	`interview_notes` text,
	`interviewer_id` integer,
	`middle_name` text,
	`suffix` text,
	`zip_code` text,
	`birth_date` text,
	`birth_place` text,
	`sex` text,
	`civil_status` text,
	`height` text,
	`weight` text,
	`blood_type` text,
	`gsis_no` text,
	`pagibig_no` text,
	`philhealth_no` text,
	`umid_no` text,
	`philsys_id` text,
	`tin_no` text,
	`eligibility` text,
	`eligibility_type` text,
	`eligibility_date` text,
	`eligibility_rating` text,
	`eligibility_place` text,
	`license_no` text,
	`eligibility_path` text,
	`total_experience_years` integer,
	`address` text,
	`permanent_address` text,
	`permanent_zip_code` text,
	`educational_background` text,
	`school_name` text,
	`course` text,
	`year_graduated` text,
	`experience` text,
	`training` text,
	`skills` text,
	`emergency_contact` text,
	`emergency_contact_number` text,
	`telephone_number` text,
	`facebook_url` text,
	`linkedin_url` text,
	`twitter_handle` text,
	`agency_employee_no` text,
	`nationality` text DEFAULT 'Filipino',
	`photo1x1_path` text,
	`hired_date` text,
	`start_date` text,
	`is_confirmed` integer DEFAULT false,
	`is_registered` integer DEFAULT false,
	`registered_employee_id` text,
	`is_meycauayan_resident` integer DEFAULT false,
	`is_email_verified` integer DEFAULT false,
	`verification_token` text,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	`res_house_block_lot` text,
	`res_street` text,
	`res_subdivision` text,
	`res_barangay` text,
	`res_city` text,
	`res_province` text,
	`res_region` text,
	`perm_house_block_lot` text,
	`perm_street` text,
	`perm_subdivision` text,
	`perm_barangay` text,
	`perm_city` text,
	`perm_province` text,
	`perm_region` text,
	`citizenship_type` text,
	`dual_country` text,
	`govt_id_type` text,
	`govt_id_no` text,
	`govt_id_issuance` text,
	`family_background` text,
	`children` text,
	`voluntary_work` text,
	`pds_references` text,
	`other_info` text,
	`pds_questions` text,
	FOREIGN KEY (`job_id`) REFERENCES `recruitment_jobs`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`interviewer_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_applicants_job_id` ON `recruitment_applicants` (`job_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `email_unique` ON `recruitment_applicants` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `umid_no_unique` ON `recruitment_applicants` (`umid_no`);--> statement-breakpoint
CREATE UNIQUE INDEX `philsys_id_unique` ON `recruitment_applicants` (`philsys_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `philhealth_no_unique` ON `recruitment_applicants` (`philhealth_no`);--> statement-breakpoint
CREATE UNIQUE INDEX `pagibig_no_unique` ON `recruitment_applicants` (`pagibig_no`);--> statement-breakpoint
CREATE UNIQUE INDEX `tin_no_unique` ON `recruitment_applicants` (`tin_no`);--> statement-breakpoint
CREATE UNIQUE INDEX `gsis_no_unique` ON `recruitment_applicants` (`gsis_no`);--> statement-breakpoint
CREATE TABLE `recruitment_email_templates` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`stage_name` text NOT NULL,
	`subject_template` text NOT NULL,
	`body_template` text NOT NULL,
	`available_variables` text,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_stage_name` ON `recruitment_email_templates` (`stage_name`);--> statement-breakpoint
CREATE TABLE `recruitment_jobs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`department` text NOT NULL,
	`job_description` text NOT NULL,
	`requirements` text,
	`location` text DEFAULT 'Main Office',
	`employment_type` text DEFAULT 'Full-time',
	`duty_type` text DEFAULT 'Standard',
	`status` text DEFAULT 'Open',
	`application_email` text,
	`posted_by` integer,
	`posted_at` text,
	`fb_post_id` text,
	`linkedin_post_id` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	`attachment_path` text,
	`require_civil_service` integer DEFAULT false,
	`require_government_ids` integer DEFAULT false,
	`require_education_experience` integer DEFAULT false,
	`education` text,
	`experience` text,
	`training` text,
	`eligibility` text,
	`other_qualifications` text
);
--> statement-breakpoint
CREATE TABLE `recruitment_security_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`job_id` integer,
	`first_name` text,
	`last_name` text,
	`email` text,
	`violation_type` text,
	`details` text,
	`ip_address` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_security_logs_violation` ON `recruitment_security_logs` (`violation_type`);--> statement-breakpoint
CREATE TABLE `performance_audit_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`review_id` integer,
	`action` text NOT NULL,
	`actor_id` integer NOT NULL,
	`details` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`review_id`) REFERENCES `performance_reviews`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`actor_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_perf_audit_review_id` ON `performance_audit_log` (`review_id`);--> statement-breakpoint
CREATE INDEX `idx_perf_audit_actor_id` ON `performance_audit_log` (`actor_id`);--> statement-breakpoint
CREATE TABLE `performance_criteria` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`category` text DEFAULT 'General',
	`criteria_type` text DEFAULT 'core_function',
	`weight` text DEFAULT '1.00',
	`max_score` integer DEFAULT 5,
	`rating_definition_5` text,
	`rating_definition_4` text,
	`rating_definition_3` text,
	`rating_definition_2` text,
	`rating_definition_1` text,
	`evidence_requirements` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`is_active` integer DEFAULT true
);
--> statement-breakpoint
CREATE TABLE `performance_goals` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`review_cycle_id` integer,
	`title` text NOT NULL,
	`description` text,
	`metric` text,
	`target_value` text,
	`current_value` text DEFAULT '0.00',
	`weight` text DEFAULT '1.00',
	`start_date` text,
	`due_date` text,
	`status` text DEFAULT 'Not Started',
	`progress` integer DEFAULT 0,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`review_cycle_id`) REFERENCES `performance_review_cycles`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_perf_goals_employee_id` ON `performance_goals` (`employee_id`);--> statement-breakpoint
CREATE INDEX `idx_perf_goals_review_cycle_id` ON `performance_goals` (`review_cycle_id`);--> statement-breakpoint
CREATE TABLE `performance_improvement_plans` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`reviewer_id` integer NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`areas_of_concern` text NOT NULL,
	`action_plan` text NOT NULL,
	`status` text DEFAULT 'Active',
	`outcome_notes` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`reviewer_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_perf_pip_employee_id` ON `performance_improvement_plans` (`employee_id`);--> statement-breakpoint
CREATE INDEX `idx_perf_pip_reviewer_id` ON `performance_improvement_plans` (`reviewer_id`);--> statement-breakpoint
CREATE TABLE `performance_review_cycles` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`status` text DEFAULT 'Draft',
	`created_by` integer,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`rating_period` text DEFAULT 'annual',
	`is_active` integer DEFAULT true,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`created_by`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_perf_cycles_created_by` ON `performance_review_cycles` (`created_by`);--> statement-breakpoint
CREATE TABLE `performance_review_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`review_id` integer NOT NULL,
	`criteria_id` integer,
	`score` text,
	`self_score` text,
	`actual_accomplishments` text,
	`comment` text,
	`q_score` text,
	`e_score` text,
	`t_score` text,
	`criteria_title` text,
	`criteria_description` text,
	`weight` text DEFAULT '0.00',
	`max_score` integer DEFAULT 5,
	`category` text DEFAULT 'General',
	`evidence_file_path` text,
	`evidence_description` text,
	FOREIGN KEY (`review_id`) REFERENCES `performance_reviews`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`criteria_id`) REFERENCES `performance_criteria`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_perf_review_items_review_id` ON `performance_review_items` (`review_id`);--> statement-breakpoint
CREATE TABLE `performance_reviews` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`reviewer_id` integer NOT NULL,
	`review_period_start` text NOT NULL,
	`review_period_end` text NOT NULL,
	`status` text DEFAULT 'Draft',
	`total_score` text,
	`self_rating_score` text,
	`reviewer_rating_score` text,
	`final_rating_score` text,
	`self_rating_status` text DEFAULT 'pending',
	`overall_feedback` text,
	`reviewer_remarks` text,
	`employee_remarks` text,
	`head_remarks` text,
	`disagree_remarks` text,
	`approved_by` integer,
	`approved_at` text,
	`disagreed` integer DEFAULT false,
	`rating_period` text DEFAULT 'annual',
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	`review_cycle_id` integer,
	`is_self_assessment` integer DEFAULT false,
	`cycle_id` integer,
	`evaluation_mode` text DEFAULT 'CSC',
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`reviewer_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_perf_reviews_employee_id` ON `performance_reviews` (`employee_id`);--> statement-breakpoint
CREATE INDEX `idx_perf_reviews_reviewer_id` ON `performance_reviews` (`reviewer_id`);--> statement-breakpoint
CREATE TABLE `performance_templates` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`sections` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE TABLE `employee_custom_fields` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`section` text NOT NULL,
	`field_name` text NOT NULL,
	`field_value` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_ecf_employee_id` ON `employee_custom_fields` (`employee_id`);--> statement-breakpoint
CREATE TABLE `employee_documents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`document_name` text NOT NULL,
	`document_type` text,
	`file_path` text NOT NULL,
	`file_size` integer,
	`mime_type` text,
	`uploaded_by` integer,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`uploaded_by`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_ed_employee_id` ON `employee_documents` (`employee_id`);--> statement-breakpoint
CREATE INDEX `idx_ed_uploaded_by` ON `employee_documents` (`uploaded_by`);--> statement-breakpoint
CREATE TABLE `employee_emergency_contacts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`name` text NOT NULL,
	`relationship` text NOT NULL,
	`phone_number` text NOT NULL,
	`email` text,
	`address` text,
	`is_primary` integer DEFAULT false,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_eec_employee_id` ON `employee_emergency_contacts` (`employee_id`);--> statement-breakpoint
CREATE TABLE `employee_memos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`memo_number` text NOT NULL,
	`employee_id` integer NOT NULL,
	`author_id` integer NOT NULL,
	`memo_type` text DEFAULT 'Written Warning' NOT NULL,
	`subject` text NOT NULL,
	`content` text NOT NULL,
	`priority` text DEFAULT 'Normal' NOT NULL,
	`severity` text DEFAULT 'minor' NOT NULL,
	`effective_date` text,
	`acknowledgment_required` integer DEFAULT false,
	`acknowledged_at` text,
	`status` text DEFAULT 'Draft' NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`author_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_em_author_id` ON `employee_memos` (`author_id`);--> statement-breakpoint
CREATE INDEX `idx_em_employee_id` ON `employee_memos` (`employee_id`);--> statement-breakpoint
CREATE INDEX `idx_em_memo_type` ON `employee_memos` (`memo_type`);--> statement-breakpoint
CREATE INDEX `idx_em_status` ON `employee_memos` (`status`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_memo_number` ON `employee_memos` (`memo_number`);--> statement-breakpoint
CREATE TABLE `employee_notes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`author_id` integer NOT NULL,
	`note_content` text NOT NULL,
	`category` text DEFAULT 'General',
	`is_private` integer DEFAULT true,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`author_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_en_employee_id` ON `employee_notes` (`employee_id`);--> statement-breakpoint
CREATE INDEX `idx_en_author_id` ON `employee_notes` (`author_id`);--> statement-breakpoint
CREATE TABLE `employee_skills` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`skill_name` text NOT NULL,
	`category` text DEFAULT 'Technical',
	`proficiency_level` text DEFAULT 'Intermediate',
	`years_experience` text,
	`endorsements` integer DEFAULT 0,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_es_employee_id` ON `employee_skills` (`employee_id`);--> statement-breakpoint
CREATE TABLE `pds_declarations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`related_third_degree` integer DEFAULT false,
	`related_third_details` text,
	`related_fourth_degree` integer DEFAULT false,
	`related_fourth_details` text,
	`found_guilty_admin` integer DEFAULT false,
	`found_guilty_details` text,
	`criminally_charged` integer DEFAULT false,
	`date_filed` text,
	`status_of_case` text,
	`convicted_crime` integer DEFAULT false,
	`convicted_details` text,
	`separated_from_service` integer DEFAULT false,
	`separated_details` text,
	`election_candidate` integer DEFAULT false,
	`election_details` text,
	`resigned_to_promote` integer DEFAULT false,
	`resigned_details` text,
	`immigrant_status` integer DEFAULT false,
	`immigrant_details` text,
	`indigenous_member` integer DEFAULT false,
	`indigenous_details` text,
	`person_with_disability` integer DEFAULT false,
	`disability_id_no` text,
	`solo_parent` integer DEFAULT false,
	`solo_parent_id_no` text,
	`govt_id_type` text,
	`govt_id_no` text,
	`govt_id_issuance` text,
	`date_accomplished` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_pds_decl_employee_id` ON `pds_declarations` (`employee_id`);--> statement-breakpoint
CREATE TABLE `pds_education` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`level` text NOT NULL,
	`school_name` text NOT NULL,
	`degree_course` text,
	`year_graduated` integer,
	`units_earned` text,
	`date_from` text,
	`date_to` text,
	`honors` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_pds_edu_employee_id` ON `pds_education` (`employee_id`);--> statement-breakpoint
CREATE TABLE `pds_eligibility` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`eligibility_name` text NOT NULL,
	`rating` text,
	`exam_date` text,
	`exam_place` text,
	`license_number` text,
	`validity_date` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_pds_elig_employee_id` ON `pds_eligibility` (`employee_id`);--> statement-breakpoint
CREATE TABLE `pds_family` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`relation_type` text NOT NULL,
	`last_name` text,
	`first_name` text,
	`middle_name` text,
	`name_extension` text,
	`occupation` text,
	`employer` text,
	`business_address` text,
	`telephone_no` text,
	`date_of_birth` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_pds_fam_employee_id` ON `pds_family` (`employee_id`);--> statement-breakpoint
CREATE TABLE `pds_hr_details` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`employment_status` text DEFAULT 'Active',
	`appointment_type` text,
	`job_title` text,
	`position_title` text,
	`item_number` text,
	`station` text,
	`office_address` text,
	`department_id` integer,
	`position_id` integer,
	`manager_id` integer,
	`salary_grade` text,
	`step_increment` integer DEFAULT 1,
	`salary_basis` text DEFAULT 'Daily',
	`date_hired` text,
	`contract_end_date` text,
	`regularization_date` text,
	`first_day_of_service` text,
	`original_appointment_date` text,
	`last_promotion_date` text,
	`duty_type` text DEFAULT 'Standard',
	`daily_target_hours` text DEFAULT '8.00',
	`start_time` text,
	`end_time` text,
	`is_regular` integer DEFAULT false,
	`is_old_employee` integer DEFAULT false,
	`is_meycauayan` integer DEFAULT false,
	`profile_status` text DEFAULT 'Initial',
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`department_id`) REFERENCES `departments`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`position_id`) REFERENCES `plantilla_positions`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_pds_hr_employee_id` ON `pds_hr_details` (`employee_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_pds_hr_employee_id` ON `pds_hr_details` (`employee_id`);--> statement-breakpoint
CREATE TABLE `pds_learning_development` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`title` text NOT NULL,
	`date_from` text,
	`date_to` text,
	`hours_number` integer,
	`type_of_ld` text,
	`conducted_by` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_pds_ld_employee_id` ON `pds_learning_development` (`employee_id`);--> statement-breakpoint
CREATE TABLE `pds_other_info` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`type` text NOT NULL,
	`description` text NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_pds_oi_employee_id` ON `pds_other_info` (`employee_id`);--> statement-breakpoint
CREATE TABLE `pds_personal_information` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`birth_date` text,
	`place_of_birth` text,
	`gender` text,
	`civil_status` text,
	`height_m` text,
	`weight_kg` text,
	`blood_type` text,
	`citizenship` text DEFAULT 'Filipino',
	`citizenship_type` text,
	`dual_country` text,
	`telephone_no` text,
	`mobile_no` text,
	`gsis_number` text,
	`pagibig_number` text,
	`philhealth_number` text,
	`sss_number` text,
	`tin_number` text,
	`umid_no` text,
	`philsys_id` text,
	`agency_employee_no` text,
	`res_house_block_lot` text,
	`res_street` text,
	`res_subdivision` text,
	`res_barangay` text,
	`res_city` text,
	`res_province` text,
	`res_region` text,
	`residential_zip_code` text,
	`perm_house_block_lot` text,
	`perm_street` text,
	`perm_subdivision` text,
	`perm_barangay` text,
	`perm_city` text,
	`perm_province` text,
	`perm_region` text,
	`permanent_zip_code` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_pds_pi_employee_id` ON `pds_personal_information` (`employee_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_pds_pi_employee_id` ON `pds_personal_information` (`employee_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_pds_gsis_number` ON `pds_personal_information` (`gsis_number`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_pds_pagibig_number` ON `pds_personal_information` (`pagibig_number`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_pds_philhealth_number` ON `pds_personal_information` (`philhealth_number`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_pds_sss_number` ON `pds_personal_information` (`sss_number`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_pds_tin_number` ON `pds_personal_information` (`tin_number`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_pds_umid_number` ON `pds_personal_information` (`umid_no`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_pds_philsys_id` ON `pds_personal_information` (`philsys_id`);--> statement-breakpoint
CREATE TABLE `pds_references` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`name` text NOT NULL,
	`address` text,
	`tel_no` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_pds_ref_employee_id` ON `pds_references` (`employee_id`);--> statement-breakpoint
CREATE TABLE `pds_voluntary_work` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`organization_name` text NOT NULL,
	`address` text,
	`date_from` text,
	`date_to` text,
	`hours_number` integer,
	`position` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_pds_vw_employee_id` ON `pds_voluntary_work` (`employee_id`);--> statement-breakpoint
CREATE TABLE `pds_work_experience` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`date_from` text NOT NULL,
	`date_to` text,
	`position_title` text NOT NULL,
	`company_name` text NOT NULL,
	`monthly_salary` text,
	`salary_grade` text,
	`appointment_status` text,
	`is_government` integer DEFAULT false,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_pds_we_employee_id` ON `pds_work_experience` (`employee_id`);--> statement-breakpoint
CREATE TABLE `service_records` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`event_type` text NOT NULL,
	`event_date` text NOT NULL,
	`end_date` text,
	`leave_type` text,
	`days_count` text,
	`is_with_pay` integer DEFAULT true,
	`remarks` text,
	`reference_id` integer,
	`reference_type` text,
	`processed_by` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_sr_employee_id` ON `service_records` (`employee_id`);--> statement-breakpoint
CREATE INDEX `idx_sr_event_type` ON `service_records` (`event_type`);--> statement-breakpoint
CREATE INDEX `idx_sr_event_date` ON `service_records` (`event_date`);--> statement-breakpoint
CREATE TABLE `salary_schedule` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`salary_grade` integer NOT NULL,
	`step` integer NOT NULL,
	`monthly_salary` text NOT NULL,
	`tranche` integer DEFAULT 2 NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_salary_schedule_grade` ON `salary_schedule` (`salary_grade`);--> statement-breakpoint
CREATE INDEX `idx_salary_schedule_tranche` ON `salary_schedule` (`tranche`);--> statement-breakpoint
CREATE UNIQUE INDEX `unique_grade_step_tranche` ON `salary_schedule` (`salary_grade`,`step`,`tranche`);--> statement-breakpoint
CREATE TABLE `salary_tranches` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tranche_number` integer NOT NULL,
	`name` text NOT NULL,
	`circular_number` text,
	`effective_date` text,
	`date_issued` text,
	`applicable_to` text,
	`is_active` integer DEFAULT false,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_tranche_number` ON `salary_tranches` (`tranche_number`);--> statement-breakpoint
CREATE TABLE `step_increment_tracker` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` integer NOT NULL,
	`position_id` integer NOT NULL,
	`current_step` integer NOT NULL,
	`previous_step` integer,
	`eligible_date` text NOT NULL,
	`status` text DEFAULT 'Pending',
	`processed_at` text,
	`processed_by` integer,
	`remarks` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`employee_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`processed_by`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_step_increment_employee` ON `step_increment_tracker` (`employee_id`);--> statement-breakpoint
CREATE INDEX `idx_step_increment_status` ON `step_increment_tracker` (`status`);--> statement-breakpoint
CREATE INDEX `idx_step_increment_eligible_date` ON `step_increment_tracker` (`eligible_date`);--> statement-breakpoint
CREATE INDEX `idx_step_increment_processed_by` ON `step_increment_tracker` (`processed_by`);--> statement-breakpoint
CREATE TABLE `internal_policies` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`category` text NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`version_label` text,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE TABLE `policy_violations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`employee_id` text NOT NULL,
	`type` text NOT NULL,
	`violation_subtype` text,
	`offense_level` integer DEFAULT 1,
	`offense_number` integer DEFAULT 1 NOT NULL,
	`triggered_months` text,
	`fingerprint` text,
	`details` text NOT NULL,
	`memo_id` integer,
	`status` text DEFAULT 'pending',
	`created_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE INDEX `idx_policy_violations_employee` ON `policy_violations` (`employee_id`,`type`,`memo_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `unique_fingerprint_violation` ON `policy_violations` (`fingerprint`);--> statement-breakpoint
CREATE TABLE `address_ref_barangays` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`zip_code` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_barangay_name` ON `address_ref_barangays` (`name`);--> statement-breakpoint
CREATE TABLE `announcements` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`priority` text DEFAULT 'normal',
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`start_date` text,
	`end_date` text,
	`start_time` text,
	`end_time` text
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer,
	`module` text NOT NULL,
	`action` text NOT NULL,
	`details` text,
	`ip_address` text,
	`user_agent` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`user_id`) REFERENCES `authentication`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_audit_logs_user_id` ON `audit_logs` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_audit_logs_module` ON `audit_logs` (`module`);--> statement-breakpoint
CREATE INDEX `idx_audit_logs_created_at` ON `audit_logs` (`created_at`);--> statement-breakpoint
CREATE TABLE `events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`date` text NOT NULL,
	`start_date` text,
	`end_date` text,
	`department` text,
	`time` integer DEFAULT 9,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`recurring_pattern` text DEFAULT 'none',
	`recurring_end_date` text,
	`description` text
);
--> statement-breakpoint
CREATE TABLE `holidays` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`date` text NOT NULL,
	`type` text NOT NULL,
	`year` integer NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_holiday` ON `holidays` (`date`);--> statement-breakpoint
CREATE TABLE `memo_sequences` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`year` integer NOT NULL,
	`last_number` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_memo_seq_year` ON `memo_sequences` (`year`);--> statement-breakpoint
CREATE TABLE `notifications` (
	`notification_id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`recipient_id` text NOT NULL,
	`sender_id` text,
	`title` text,
	`message` text,
	`type` text,
	`reference_id` integer,
	`status` text DEFAULT 'unread',
	`link` text,
	`metadata` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE TABLE `synced_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`local_event_id` integer NOT NULL,
	`google_event_id` text NOT NULL,
	`last_synced` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`local_event_id`) REFERENCES `events`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_synced_local_event_id` ON `synced_events` (`local_event_id`);--> statement-breakpoint
CREATE TABLE `system_settings` (
	`setting_key` text PRIMARY KEY NOT NULL,
	`setting_value` text,
	`description` text,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP)
);
--> statement-breakpoint
CREATE VIEW `employee_directory` AS SELECT a.id AS id, a.employee_id AS employee_id, a.rfid_card_uid AS rfid_card_uid, a.first_name AS first_name, a.last_name AS last_name, (a.last_name || ', ' || a.first_name) AS full_name, a.email AS email, a.role AS role, h.job_title AS job_title, h.employment_status AS employment_status, a.avatar_url AS avatar_url, d.id AS department_id, d.name AS department_name, d.location AS department_location, p.mobile_no AS phone_number, h.position_title AS position_title FROM authentication a LEFT JOIN pds_hr_details h ON a.id = h.employee_id LEFT JOIN pds_personal_information p ON a.id = p.employee_id LEFT JOIN departments d ON h.department_id = d.id WHERE COALESCE(h.employment_status, 'Active') <> 'Terminated';