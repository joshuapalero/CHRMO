# City Government of Meycauayan — HRIS

A full-stack Human Resource Information System built for the City Human Resource Management Office (CHRMO) of the City Government of Meycauayan, Bulacan as Capstone 1 & 2.

Its goal is simple: **replace slow, error-prone manual paperwork across attendance, employee records, hiring, leave tracking, and government reporting—while keeping daily work moving smoothly even when physical biometric hardware fails.**

---

## Why This Project Exists

Before this system, HR staff had to juggle spreadsheets, paper Personal Data Sheets (PDS), emailed resumes, manual Daily Time Record (DTR) computations, and separate biometric logs. Worse, whenever a fingerprint scanner failed to read a finger, lost connection, or wasn't available during onboarding, records could stall or require manual re-entry across multiple files.

This platform brings the whole workflow into one connected system—automating routine HR work when the hardware is running, and providing clean, trackable fallbacks whenever it isn't.

---

## How It Eliminates Manual Processing

### 1. Hands-Free Biometric Attendance to Daily Time Records
- **Dedicated Fingerprint Terminal**: An Arduino-based scanner with a built-in LCD screen reads employee fingerprints directly and shows instant check-in and check-out status right at the device.
- **Silent Background Bridge**: A lightweight Windows tray service listens to the scanner over USB, records attendance with short cooldown protection against accidental double-taps, and sends live updates to the web portal over WebSockets.
- **Automatic 5-Second DTR Sync**: Every 5 seconds, the backend picks up new biometric logs in strict sequence, matches them with each employee's assigned shift schedule, grace period, and approved leaves, and calculates time-in, time-out, late minutes, undertime, overtime, and tardiness totals automatically.

### 2. Built-In Fallbacks When Existing Biometrics Fail
Physical scanners can misread worn fingerprints, lose their USB connection, or fail at the worst time. The system is built so daily HR work never grinds to a halt:
- **Non-Blocking Employee Onboarding**: HR staff can enroll an employee's fingerprint live from the browser when the scanner is connected, **or finish creating the employee's account without waiting on hardware** whenever a scanner is disconnected or enrollment fails.
- **Self-Service Time Correction Requests**: When a fingerprint scan fails, glitches, or is missed, employees can submit a DTR correction request online with their updated time and reason instead of filling out paper slips.
- **HR Review & Automatic Record Sync**: When an administrator approves a correction or edits a time log directly, the system recalculates late minutes, undertime, and attendance status automatically and updates both the DTR and biometric audit history together.
- **Safe Recovery & Never-Lock-Out Scans**: Repeat scans never lock employees out from logging their exit, re-enrollment safely overwrites the fingerprint slot on the sensor, stuck enrollment sessions time out cleanly after 60 seconds, and hardware faults show clear messages on the screen.

### 3. Automated Paperwork, Hiring & Civil Service Compliance
- **CS Form No. 212 (Revised 2025) PDS Excel Import**: Staff can upload an official `.xlsx` Personal Data Sheet to automatically fill personal details, government IDs, addresses, family background, education, eligibility, work history, trainings, and references—cutting out manual re-typing.
- **Automated Email Intake & Hiring Pipeline**: The system checks the recruitment inbox every 5 minutes, filters out junk mail, matches job titles, saves attached PDF or Word resumes, notifies HR, and tracks candidates through a Kanban board with Zoom, Jitsi, and Google Calendar interview scheduling.
- **Leave Accrual & Year-End Forced Leave**: Monthly leave credits, annual 5-day forced-leave deductions, leave-without-pay summaries, and leave approval workflows run automatically.
- **Civil Service Reports & Plantilla Compliance**: Prepares data and printable PDF/Excel outputs for CSC Form No. 9, CS Form 33, and PSIPOP, alongside salary tranches, step increments, qualification standards, and nepotism checks.
- **Performance Reviews & Digital Memos**: Automates review cycles, self and supervisor ratings, and employee memo acknowledgments, secured with email OTP verification, two-factor authentication, and Google sign-in.

---

## Technology Stack

- **Web Portal:** React 19, TypeScript, Vite, Tailwind CSS v4, TanStack Query, React Hook Form, Zod, `@dnd-kit`, Recharts
- **Backend & Automation:** Node.js, Express, TypeScript, Drizzle ORM, MySQL, scheduled cron jobs, Excel/PDF/Word document processing, IMAP/SMTP email, Google OAuth/Calendar, Zoom & Jitsi
- **Desktop & Hardware:** C# / .NET 8 Windows tray middleware (Fleck WebSockets, USB Serial, MySQL) and Arduino firmware (optical fingerprint sensor + 20×4 I2C LCD)
