import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

/**
 * Shared Gmail SMTP Transporter (used when EMAIL_USER + EMAIL_PASS are configured)
 */
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 465),
  secure: Number(process.env.SMTP_PORT || 465) === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  pool: true,
  maxConnections: 5,
  maxMessages: 100,
});

/**
 * Sanitize email header values to prevent header injection
 */
const sanitizeEmailHeader = (header: string): string => {
  return header.replace(/[\r\n]/g, '');
};

/**
 * Send email via Resend REST API (when RESEND_API_KEY is configured)
 */
const sendViaResend = async (
  to: string,
  subject: string,
  html: string,
  attachments: nodemailer.SendMailOptions['attachments'] = []
): Promise<boolean> => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const from = process.env.RESEND_FROM || process.env.EMAIL_FROM || 'CHRMO System <onboarding@resend.dev>';
  const payload: Record<string, unknown> = {
    from,
    to: [to],
    subject,
    html,
  };

  if (attachments && attachments.length > 0) {
    payload.attachments = attachments
      .filter((a) => a && a.filename && a.content)
      .map((a) => ({
        filename: a.filename,
        content: Buffer.isBuffer(a.content)
          ? a.content.toString('base64')
          : typeof a.content === 'string'
            ? Buffer.from(a.content).toString('base64')
            : undefined,
      }));
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Resend API error (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as { id?: string };
  console.warn(`[EMAIL] Sent via Resend to ${to} (id: ${data.id || 'ok'})`);
  return true;
};

/**
 * Send an email securely using Resend (preferred when RESEND_API_KEY is set)
 * with automatic fallback to Gmail SMTP (when EMAIL_USER + EMAIL_PASS are set).
 */
export const sendEmail = async (
  to: string,
  subject: string,
  html: string,
  attachments: nodemailer.SendMailOptions['attachments'] = []
): Promise<void> => {
  const safeTo = sanitizeEmailHeader(to);
  const safeSubject = sanitizeEmailHeader(subject);
  const errors: string[] = [];

  // 1. Try Resend first if configured
  if (process.env.RESEND_API_KEY) {
    try {
      const sent = await sendViaResend(safeTo, safeSubject, html, attachments);
      if (sent) return;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[EMAIL] Resend delivery failed for ${safeTo}:`, msg);
      errors.push(`Resend: ${msg}`);
    }
  }

  // 2. Try Gmail / SMTP if configured
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    try {
      const from = process.env.EMAIL_FROM || `"CHRMO System" <${process.env.EMAIL_USER}>`;
      const result = await transporter.sendMail({
        from,
        to: safeTo,
        subject: safeSubject,
        html,
        attachments: attachments as nodemailer.SendMailOptions['attachments'],
      });
      console.warn(`[EMAIL] Sent via SMTP to ${safeTo} (MessageId: ${result.messageId})`);
      return;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[EMAIL] SMTP delivery failed for ${safeTo}:`, msg);
      errors.push(`SMTP: ${msg}`);
    }
  }

  const combined = errors.length > 0
    ? errors.join(' | ')
    : 'No email provider configured (set RESEND_API_KEY or EMAIL_USER + EMAIL_PASS)';
  throw new Error(combined);
};

/**
 * Mask email for display in UI/Logs
 */
export const maskEmail = (email: string): string => {
  const [user, domain] = email.split('@');
  if (!user || !domain) return email;
  const maskedUser = user.length > 2
    ? user.substring(0, 2) + '*'.repeat(user.length - 2)
    : user + '*';
  return `${maskedUser}@${domain}`;
};

/**
 * Generate a 6-digit OTP
 */
export const generateOTP = (): string => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Send OTP email using Resend / Gmail SMTP.
 * In non-production, always logs the OTP if delivery fails so local dev is never locked out.
 */
export const sendOTPEmail = async (
  email: string,
  firstName: string,
  otp: string,
  subject: string,
  bodyMessage: string
): Promise<void> => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
      <h2 style="color: #0f172a; margin-bottom: 12px;">${subject}</h2>
      <p style="color: #334155;">Hello ${firstName || 'User'},</p>
      <p style="color: #334155;">${bodyMessage}</p>
      <div style="margin: 24px 0; padding: 16px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; text-align: center;">
        <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #0f172a;">${otp}</span>
      </div>
      <p style="color: #64748b; font-size: 12px;">This code expires in 10 minutes. If you did not request this, you can safely ignore this email.</p>
    </div>
  `;

  try {
    await sendEmail(email, subject, html);
  } catch (err: unknown) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`[AUTH DEV OTP] Email delivery unavailable — OTP for ${email}: ${otp}`);
    }
    throw err;
  }
};

export default transporter;
