import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db } from './index.js';
import {
  authentication,
  departments,
  plantillaPositions,
  shiftTemplates,
  pdsHrDetails,
  pdsPersonalInformation,
} from './schema.js';

const HR_DEPT_NAME = 'Office of the City Human Resource Management Officer';

/**
 * Idempotently ensures required baseline records exist on a fresh SQLite DB:
 * - Official HR Department
 * - Two HR Setup Plantilla Positions (required by /setup-portal)
 * - Default Shift Template (08:00 AM - 05:00 PM)
 * - Verified default Administrator account (admin@chrmo.local / Admin@123) if no Admin exists
 */
export const bootstrapDatabase = async (): Promise<void> => {
  try {
    // 1. Ensure official HR Department exists
    let hrDept = await db.query.departments.findFirst({
      where: eq(departments.name, HR_DEPT_NAME),
    });

    if (!hrDept) {
      const [insertedDept] = await db
        .insert(departments)
        .values({
          name: HR_DEPT_NAME,
          description: 'City Human Resource Management Office',
          headOfDepartment: 'City Government Department Head I',
          location: 'City Hall, Meycauayan, Bulacan',
          budget: '0.00',
        })
        .returning();
      hrDept = insertedDept;
      console.warn(`[BOOTSTRAP] Created HR Department (ID: ${hrDept.id})`);
    }

    // 2. Ensure default HR Setup Plantilla Positions exist
    const existingPositions = await db.query.plantillaPositions.findMany({
      where: eq(plantillaPositions.departmentId, hrDept.id),
      limit: 2,
    });

    let headPositionId: number | null = existingPositions[0]?.id ?? null;

    if (existingPositions.length === 0) {
      const insertedPositions = await db
        .insert(plantillaPositions)
        .values([
          {
            itemNumber: 'CHRMO-001',
            positionTitle: 'City Government Department Head I',
            salaryGrade: 25,
            stepIncrement: 1,
            department: HR_DEPT_NAME,
            departmentId: hrDept.id,
            isVacant: true,
            monthlySalary: '102690.00',
            budgetSource: 'Regular',
            status: 'Active',
          },
          {
            itemNumber: 'CHRMO-002',
            positionTitle: 'Administrative Officer V (HRMO III)',
            salaryGrade: 18,
            stepIncrement: 1,
            department: HR_DEPT_NAME,
            departmentId: hrDept.id,
            isVacant: true,
            monthlySalary: '46725.00',
            budgetSource: 'Regular',
            status: 'Active',
          },
        ])
        .returning({ id: plantillaPositions.id });

      headPositionId = insertedPositions[0]?.id ?? null;
      console.warn(`[BOOTSTRAP] Created ${insertedPositions.length} HR setup plantilla positions`);
    }

    // 3. Ensure default Shift Template exists
    const existingDefaultShift = await db.query.shiftTemplates.findFirst({
      where: eq(shiftTemplates.isDefault, true),
    });

    if (!existingDefaultShift) {
      await db.insert(shiftTemplates).values({
        name: 'Standard Shift',
        startTime: '08:00:00',
        endTime: '17:00:00',
        description: 'Standard 8:00 AM - 5:00 PM government work schedule',
        departmentId: hrDept.id,
        isDefault: true,
        workingDays: 'Monday,Tuesday,Wednesday,Thursday,Friday',
      });
      console.warn('[BOOTSTRAP] Created default Shift Template (08:00:00 - 17:00:00)');
    }

    // 4. Ensure at least one verified Administrator exists for immediate login
    const existingAdmin = await db.query.authentication.findFirst({
      where: eq(authentication.role, 'Administrator'),
    });

    if (!existingAdmin) {
      const defaultEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@chrmo.local';
      const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123';
      const passwordHash = await bcrypt.hash(defaultPassword, 10);
      const today = new Date().toISOString().split('T')[0];

      await db.transaction(async (tx) => {
        const [adminUser] = await tx
          .insert(authentication)
          .values({
            firstName: 'System',
            lastName: 'Administrator',
            email: defaultEmail,
            role: 'Administrator',
            employeeId: 'Emp-001',
            passwordHash,
            isVerified: true,
            twoFactorEnabled: false,
          })
          .returning({ id: authentication.id });

        await tx.insert(pdsHrDetails).values({
          employeeId: adminUser.id,
          departmentId: hrDept!.id,
          positionId: headPositionId,
          jobTitle: 'System Administrator',
          positionTitle: 'City Government Department Head I',
          itemNumber: 'CHRMO-001',
          employmentStatus: 'Active',
          appointmentType: 'Permanent',
          dutyType: 'Standard',
          salaryGrade: '25',
          stepIncrement: 1,
          isRegular: true,
          isMeycauayan: true,
          profileStatus: 'Complete',
          dateHired: today,
          firstDayOfService: today,
        });

        await tx.insert(pdsPersonalInformation).values({
          employeeId: adminUser.id,
          citizenship: 'Filipino',
        });
      });

      console.warn(`[BOOTSTRAP] Seeded default verified Administrator: ${defaultEmail} (Emp-001)`);
    }
  } catch (error) {
    const err = error as Error;
    console.error('[BOOTSTRAP] Failed to bootstrap SQLite database:', err.message);
  }
};
