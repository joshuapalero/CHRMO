import {
	sqliteTable,
	text,
	integer,
	index,
	unique,
} from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { authentication } from './auth.js';
import { departments } from './hr.js';
import { plantillaPositions } from './plantilla.js';

export const pdsEducation = sqliteTable('pds_education', {
	id:            integer('id').primaryKey({ autoIncrement: true }),
	employeeId:    integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	level:         text('level', { enum: ['Elementary', 'Secondary', 'Vocational', 'College', 'Graduate Studies'] }).notNull(),
	schoolName:    text('school_name').notNull(),
	degreeCourse:  text('degree_course'),
	yearGraduated: integer('year_graduated'),
	unitsEarned:   text('units_earned'),
	dateFrom:      text('date_from'),
	dateTo:        text('date_to'),
	honors:        text('honors'),
	createdAt:     text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_pds_edu_employee_id').on(table.employeeId),
]);

export const pdsEligibility = sqliteTable('pds_eligibility', {
	id:              integer('id').primaryKey({ autoIncrement: true }),
	employeeId:      integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	eligibilityName: text('eligibility_name').notNull(),
	rating:          text('rating'),
	examDate:        text('exam_date'),
	examPlace:       text('exam_place'),
	licenseNumber:   text('license_number'),
	validityDate:    text('validity_date'),
	createdAt:       text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_pds_elig_employee_id').on(table.employeeId),
]);

export const pdsFamily = sqliteTable('pds_family', {
	id:              integer('id').primaryKey({ autoIncrement: true }),
	employeeId:      integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	relationType:    text('relation_type', { enum: ['Spouse', 'Father', 'Mother', 'Child'] }).notNull(),
	lastName:        text('last_name'),
	firstName:       text('first_name'),
	middleName:      text('middle_name'),
	nameExtension:   text('name_extension'),
	occupation:      text('occupation'),
	employer:        text('employer'),
	businessAddress: text('business_address'),
	telephoneNo:     text('telephone_no'),
	dateOfBirth:     text('date_of_birth'),
	createdAt:       text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_pds_fam_employee_id').on(table.employeeId),
]);

export const pdsLearningDevelopment = sqliteTable('pds_learning_development', {
	id:          integer('id').primaryKey({ autoIncrement: true }),
	employeeId:  integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	title:       text('title').notNull(),
	dateFrom:    text('date_from'),
	dateTo:      text('date_to'),
	hoursNumber: integer('hours_number'),
	typeOfLd:    text('type_of_ld'),
	conductedBy: text('conducted_by'),
	createdAt:   text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_pds_ld_employee_id').on(table.employeeId),
]);

export const pdsOtherInfo = sqliteTable('pds_other_info', {
	id:          integer('id').primaryKey({ autoIncrement: true }),
	employeeId:  integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	type:        text('type', { enum: ['Skill', 'Recognition', 'Membership'] }).notNull(),
	description: text('description').notNull(),
	createdAt:   text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_pds_oi_employee_id').on(table.employeeId),
]);

export const pdsReferences = sqliteTable('pds_references', {
	id:         integer('id').primaryKey({ autoIncrement: true }),
	employeeId: integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	name:       text('name').notNull(),
	address:    text('address'),
	telNo:      text('tel_no'),
	createdAt:  text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_pds_ref_employee_id').on(table.employeeId),
]);

export const pdsVoluntaryWork = sqliteTable('pds_voluntary_work', {
	id:               integer('id').primaryKey({ autoIncrement: true }),
	employeeId:       integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	organizationName: text('organization_name').notNull(),
	address:          text('address'),
	dateFrom:         text('date_from'),
	dateTo:           text('date_to'),
	hoursNumber:      integer('hours_number'),
	position:         text('position'),
	createdAt:        text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_pds_vw_employee_id').on(table.employeeId),
]);

export const pdsWorkExperience = sqliteTable('pds_work_experience', {
	id:                integer('id').primaryKey({ autoIncrement: true }),
	employeeId:        integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	dateFrom:          text('date_from').notNull(),
	dateTo:            text('date_to'),
	positionTitle:     text('position_title').notNull(),
	companyName:       text('company_name').notNull(),
	monthlySalary:     text('monthly_salary'),
	salaryGrade:       text('salary_grade'),
	appointmentStatus: text('appointment_status'),
	isGovernment:      integer('is_government', { mode: 'boolean' }).default(false),
	createdAt:         text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_pds_we_employee_id').on(table.employeeId),
]);

export const pdsPersonalInformation = sqliteTable('pds_personal_information', {
	id:         integer('id').primaryKey({ autoIncrement: true }),
	employeeId: integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),

	birthDate:       text('birth_date'),
	placeOfBirth:    text('place_of_birth'),
	gender:          text('gender'),
	civilStatus:     text('civil_status'),
	heightM:         text('height_m'),
	weightKg:        text('weight_kg'),
	bloodType:       text('blood_type'),
	citizenship:     text('citizenship').default('Filipino'),
	citizenshipType: text('citizenship_type'),
	dualCountry:     text('dual_country'),

	telephoneNo: text('telephone_no'),
	mobileNo:    text('mobile_no'),

	gsisNumber:       text('gsis_number'),
	pagibigNumber:    text('pagibig_number'),
	philhealthNumber: text('philhealth_number'),
	sssNumber:        text('sss_number'),
	tinNumber:        text('tin_number'),
	umidNumber:       text('umid_no'),
	philsysId:        text('philsys_id'),
	agencyEmployeeNo: text('agency_employee_no'),

	resHouseBlockLot:   text('res_house_block_lot'),
	resStreet:          text('res_street'),
	resSubdivision:     text('res_subdivision'),
	resBarangay:        text('res_barangay'),
	resCity:            text('res_city'),
	resProvince:        text('res_province'),
	resRegion:          text('res_region'),
	residentialZipCode: text('residential_zip_code'),

	permHouseBlockLot: text('perm_house_block_lot'),
	permStreet:        text('perm_street'),
	permSubdivision:   text('perm_subdivision'),
	permBarangay:      text('perm_barangay'),
	permCity:          text('perm_city'),
	permProvince:      text('perm_province'),
	permRegion:        text('perm_region'),
	permanentZipCode:  text('permanent_zip_code'),

	createdAt: text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_pds_pi_employee_id').on(table.employeeId),
	unique('uq_pds_pi_employee_id').on(table.employeeId),
	unique('uq_pds_gsis_number').on(table.gsisNumber),
	unique('uq_pds_pagibig_number').on(table.pagibigNumber),
	unique('uq_pds_philhealth_number').on(table.philhealthNumber),
	unique('uq_pds_sss_number').on(table.sssNumber),
	unique('uq_pds_tin_number').on(table.tinNumber),
	unique('uq_pds_umid_number').on(table.umidNumber),
	unique('uq_pds_philsys_id').on(table.philsysId),
]);

export const pdsDeclarations = sqliteTable('pds_declarations', {
	id:         integer('id').primaryKey({ autoIncrement: true }),
	employeeId: integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),

	relatedThirdDegree:  integer('related_third_degree', { mode: 'boolean' }).default(false),
	relatedThirdDetails: text('related_third_details'),

	relatedFourthDegree:  integer('related_fourth_degree', { mode: 'boolean' }).default(false),
	relatedFourthDetails: text('related_fourth_details'),

	foundGuiltyAdmin:   integer('found_guilty_admin', { mode: 'boolean' }).default(false),
	foundGuiltyDetails: text('found_guilty_details'),

	criminallyCharged: integer('criminally_charged', { mode: 'boolean' }).default(false),
	dateFiled:         text('date_filed'),
	statusOfCase:      text('status_of_case'),

	convictedCrime:   integer('convicted_crime', { mode: 'boolean' }).default(false),
	convictedDetails: text('convicted_details'),

	separatedFromService: integer('separated_from_service', { mode: 'boolean' }).default(false),
	separatedDetails:     text('separated_details'),

	electionCandidate: integer('election_candidate', { mode: 'boolean' }).default(false),
	electionDetails:   text('election_details'),

	resignedToPromote: integer('resigned_to_promote', { mode: 'boolean' }).default(false),
	resignedDetails:   text('resigned_details'),

	immigrantStatus:  integer('immigrant_status', { mode: 'boolean' }).default(false),
	immigrantDetails: text('immigrant_details'),

	indigenousMember:  integer('indigenous_member', { mode: 'boolean' }).default(false),
	indigenousDetails: text('indigenous_details'),

	personWithDisability: integer('person_with_disability', { mode: 'boolean' }).default(false),
	disabilityIdNo:       text('disability_id_no'),

	soloParent:     integer('solo_parent', { mode: 'boolean' }).default(false),
	soloParentIdNo: text('solo_parent_id_no'),

	govtIdType:     text('govt_id_type'),
	govtIdNo:       text('govt_id_no'),
	govtIdIssuance: text('govt_id_issuance'),

	dateAccomplished: text('date_accomplished'),

	createdAt: text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text('updated_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_pds_decl_employee_id').on(table.employeeId),
]);

export const pdsHrDetails = sqliteTable('pds_hr_details', {
	id:         integer('id').primaryKey({ autoIncrement: true }),
	employeeId: integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),

	employmentStatus: text('employment_status', {
		enum: [
			'Active', 'Probationary', 'Terminated', 'Resigned',
			'On Leave', 'Suspended', 'Verbal Warning', 'Written Warning', 'Show Cause',
		],
	}).default('Active'),
	appointmentType: text('appointment_type', {
		enum: [
			'Permanent', 'Contractual', 'Casual', 'Job Order',
			'Coterminous', 'Temporary', 'Contract of Service', 'JO', 'COS',
		],
	}),

	jobTitle:      text('job_title'),
	positionTitle: text('position_title'),
	itemNumber:    text('item_number'),
	station:       text('station'),
	officeAddress: text('office_address'),
	departmentId:  integer('department_id').references(() => departments.id, { onDelete: 'set null' }),
	positionId:    integer('position_id').references(() => plantillaPositions.id, { onDelete: 'set null' }),
	managerId:     integer('manager_id'),

	salaryGrade:   text('salary_grade'),
	stepIncrement: integer('step_increment').default(1),
	salaryBasis:   text('salary_basis', { enum: ['Daily', 'Hourly'] }).default('Daily'),

	dateHired:               text('date_hired'),
	contractEndDate:         text('contract_end_date'),
	regularizationDate:      text('regularization_date'),
	firstDayOfService:       text('first_day_of_service'),
	originalAppointmentDate: text('original_appointment_date'),
	lastPromotionDate:       text('last_promotion_date'),

	dutyType:         text('duty_type', { enum: ['Standard', 'Irregular'] }).default('Standard'),
	dailyTargetHours: text('daily_target_hours').default('8.00'),
	startTime:        text('start_time'),
	endTime:          text('end_time'),

	isRegular:     integer('is_regular', { mode: 'boolean' }).default(false),
	isOldEmployee: integer('is_old_employee', { mode: 'boolean' }).default(false),
	isMeycauayan:  integer('is_meycauayan', { mode: 'boolean' }).default(false),
	profileStatus: text('profile_status', { enum: ['Initial', 'Complete'] }).default('Initial'),

	createdAt: text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt: text('updated_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_pds_hr_employee_id').on(table.employeeId),
	unique('uq_pds_hr_employee_id').on(table.employeeId),
]);

export const employeeEmergencyContacts = sqliteTable('employee_emergency_contacts', {
	id:           integer('id').primaryKey({ autoIncrement: true }),
	employeeId:   integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	name:         text('name').notNull(),
	relationship: text('relationship').notNull(),
	phoneNumber:  text('phone_number').notNull(),
	email:        text('email'),
	address:      text('address'),
	isPrimary:    integer('is_primary', { mode: 'boolean' }).default(false),
	createdAt:    text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_eec_employee_id').on(table.employeeId),
]);

export const employeeCustomFields = sqliteTable('employee_custom_fields', {
	id:         integer('id').primaryKey({ autoIncrement: true }),
	employeeId: integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	section:    text('section').notNull(),
	fieldName:  text('field_name').notNull(),
	fieldValue: text('field_value'),
	createdAt:  text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt:  text('updated_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_ecf_employee_id').on(table.employeeId),
]);

export const employeeDocuments = sqliteTable('employee_documents', {
	id:           integer('id').primaryKey({ autoIncrement: true }),
	employeeId:   integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	documentName: text('document_name').notNull(),
	documentType: text('document_type'),
	filePath:     text('file_path').notNull(),
	fileSize:     integer('file_size'),
	mimeType:     text('mime_type'),
	uploadedBy:   integer('uploaded_by').references(() => authentication.id, { onDelete: 'set null' }),
	createdAt:    text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_ed_employee_id').on(table.employeeId),
	index('idx_ed_uploaded_by').on(table.uploadedBy),
]);

export const employeeMemos = sqliteTable('employee_memos', {
	id:                     integer('id').primaryKey({ autoIncrement: true }),
	memoNumber:             text('memo_number').notNull(),
	employeeId:             integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	authorId:               integer('author_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	memoType:               text('memo_type', { enum: ['Verbal Warning', 'Written Warning', 'Reprimand', 'Suspension Notice', 'Termination Notice', 'Show Cause'] }).default('Written Warning').notNull(),
	subject:                text('subject').notNull(),
	content:                text('content').notNull(),
	priority:               text('priority', { enum: ['Low', 'Normal', 'High', 'Urgent'] }).default('Normal').notNull(),
	severity:               text('severity', { enum: ['minor', 'moderate', 'major', 'grave', 'terminal'] }).default('minor').notNull(),
	effectiveDate:          text('effective_date'),
	acknowledgmentRequired: integer('acknowledgment_required', { mode: 'boolean' }).default(false),
	acknowledgedAt:         text('acknowledged_at'),
	status:                 text('status', { enum: ['Draft', 'Sent', 'Acknowledged', 'Archived'] }).default('Draft').notNull(),
	createdAt:              text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt:              text('updated_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_em_author_id').on(table.authorId),
	index('idx_em_employee_id').on(table.employeeId),
	index('idx_em_memo_type').on(table.memoType),
	index('idx_em_status').on(table.status),
	unique('uq_memo_number').on(table.memoNumber),
]);

export const employeeNotes = sqliteTable('employee_notes', {
	id:          integer('id').primaryKey({ autoIncrement: true }),
	employeeId:  integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	authorId:    integer('author_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	noteContent: text('note_content').notNull(),
	category:    text('category').default('General'),
	isPrivate:   integer('is_private', { mode: 'boolean' }).default(true),
	createdAt:   text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_en_employee_id').on(table.employeeId),
	index('idx_en_author_id').on(table.authorId),
]);

export const employeeSkills = sqliteTable('employee_skills', {
	id:               integer('id').primaryKey({ autoIncrement: true }),
	employeeId:       integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	skillName:        text('skill_name').notNull(),
	category:         text('category').default('Technical'),
	proficiencyLevel: text('proficiency_level', { enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'] }).default('Intermediate'),
	yearsExperience:  text('years_experience'),
	endorsements:     integer('endorsements').default(0),
	createdAt:        text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_es_employee_id').on(table.employeeId),
]);

export const serviceRecords = sqliteTable('service_records', {
	id:            integer('id').primaryKey({ autoIncrement: true }),
	employeeId:    integer('employee_id').notNull().references(() => authentication.id, { onDelete: 'cascade' }),
	eventType:     text('event_type', {
		enum: [
			'Appointment', 'Promotion', 'Leave', 'LWOP',
			'Return from Leave', 'Transfer', 'Suspension',
			'Resignation', 'Retirement', 'Other',
		],
	}).notNull(),
	eventDate:     text('event_date').notNull(),
	endDate:       text('end_date'),
	leaveType:     text('leave_type'),
	daysCount:     text('days_count'),
	isWithPay:     integer('is_with_pay', { mode: 'boolean' }).default(true),
	remarks:       text('remarks'),
	referenceId:   integer('reference_id'),
	referenceType: text('reference_type'),
	processedBy:   text('processed_by'),
	createdAt:     text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
	updatedAt:     text('updated_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => [
	index('idx_sr_employee_id').on(table.employeeId),
	index('idx_sr_event_type').on(table.eventType),
	index('idx_sr_event_date').on(table.eventDate),
]);
