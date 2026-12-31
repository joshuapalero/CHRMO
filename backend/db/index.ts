import { createClient, type Client } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { migrate } from 'drizzle-orm/libsql/migrator';
import * as schema from './schema.js';
import * as relations from './relations.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '..');

const combinedSchema = { ...schema, ...relations };

const resolveDatabaseUrl = (): string => {
  const rawUrl = process.env.DATABASE_URL || 'file:./data/chrmo.db';
  if (!rawUrl.startsWith('file:')) {
    return rawUrl;
  }

  const filePathPart = rawUrl.slice('file:'.length);
  if (filePathPart === ':memory:') {
    return rawUrl;
  }

  const absolutePath = path.isAbsolute(filePathPart)
    ? filePathPart
    : path.resolve(backendRoot, filePathPart);

  const dir = path.dirname(absolutePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  return `file:${absolutePath.replace(/\\/g, '/')}`;
};

const databaseUrl = resolveDatabaseUrl();

export const client: Client = createClient({
  url: databaseUrl,
  ...(process.env.DATABASE_AUTH_TOKEN ? { authToken: process.env.DATABASE_AUTH_TOKEN } : {}),
});

// Initialize Drizzle with libSQL / SQLite
export const db = drizzle(client, { schema: combinedSchema });

/**
 * Verifies SQLite/libSQL connectivity and enables WAL + foreign keys for local files.
 */
export const waitForDatabase = async (maxAttempts = 10, delayMs = 1000): Promise<boolean> => {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await client.execute('SELECT 1');
      if (databaseUrl.startsWith('file:') && !databaseUrl.includes(':memory:')) {
        await client.execute('PRAGMA foreign_keys = ON;');
        await client.execute('PRAGMA journal_mode = WAL;');
      }
      console.warn(`Database connected successfully (${databaseUrl})`);
      return true;
    } catch (error) {
      const err = error as Error;
      console.error(`Database connection attempt ${attempt}/${maxAttempts} failed: ${err.message}`);
      if (attempt < maxAttempts) {
        console.warn(`Retrying in ${delayMs / 1000}s...`);
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
  }
  return false;
};

/**
 * Runs pending Drizzle SQLite migrations.
 */
export const runMigrations = async (): Promise<void> => {
  console.warn('Running SQLite migrations...');
  try {
    await migrate(db, {
      migrationsFolder: path.join(__dirname, '../drizzle'),
    });
    console.warn('Migrations completed successfully');
  } catch (error) {
    const err = error as Error;
    if (err.message?.toLowerCase().includes('already exists')) {
      console.warn('Database schema is already initialized. Skipping creation steps.');
      return;
    }
    console.error('Migration failed:', err.message);
    throw err;
  }
};

export const closeDatabase = async (): Promise<void> => {
  try {
    client.close();
    console.warn('Database client closed successfully.');
  } catch (err: unknown) {
    const error = err as Error;
    console.error('Error closing database client:', error.message);
  }
};

export default client;
