import cron from 'node-cron';
import { db } from '../db/index.js';
import { authentication, pdsHrDetails } from '../db/schema.js';
import { eq, and, between, inArray, isNotNull } from 'drizzle-orm';

const checkEmploymentStatus = async () => {
  console.warn('Running daily employment status check...');

  try {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // 1. Check for Regularization (Probationary employees nearing 6 months)
    const probationary = await db
      .select({
        id: authentication.id,
        firstName: authentication.firstName,
        lastName: authentication.lastName,
        email: authentication.email,
        regularizationDate: pdsHrDetails.regularizationDate,
      })
      .from(authentication)
      .innerJoin(pdsHrDetails, eq(authentication.id, pdsHrDetails.employeeId))
      .where(
        and(
          eq(pdsHrDetails.employmentStatus, 'Probationary'),
          isNotNull(pdsHrDetails.regularizationDate),
          between(pdsHrDetails.regularizationDate, todayStr, in30Days),
          eq(pdsHrDetails.isRegular, false)
        )
      );

    if (probationary.length > 0) {
      console.warn(`Found ${probationary.length} employees due for regularization.`);
    }

    // 2. Check for Contract Expiry (Job Order/Contractual)
    const expiring = await db
      .select({
        id: authentication.id,
        firstName: authentication.firstName,
        lastName: authentication.lastName,
        email: authentication.email,
        contractEndDate: pdsHrDetails.contractEndDate,
      })
      .from(authentication)
      .innerJoin(pdsHrDetails, eq(authentication.id, pdsHrDetails.employeeId))
      .where(
        and(
          inArray(pdsHrDetails.appointmentType, ['Job Order', 'Contractual']),
          isNotNull(pdsHrDetails.contractEndDate),
          between(pdsHrDetails.contractEndDate, todayStr, in30Days)
        )
      );

    if (expiring.length > 0) {
      console.warn(`Found ${expiring.length} contracts expiring soon.`);
    }
  } catch (error) {
    console.error('Error in employment status check:', error);
  }
};

// Initialize Cron Job
export const initCronJobs = () => {
  // Run every day at 8:00 AM
  cron.schedule('0 8 * * *', () => {
    checkEmploymentStatus();
  });

  console.warn('Employment Check Cron Job initialized (Daily at 8:00 AM)');
};
