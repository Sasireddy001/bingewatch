// Vercel Postgres-based session store for admin authentication
// Production-safe for Vercel serverless architecture
// Sessions are stored in PostgreSQL
// NO fallback to localStorage - all operations require Postgres
//
// Session Policy:
// - Maximum session duration: 24 hours
// - Inactivity timeout: 30 minutes (session expires if no activity for 30 minutes)
// - Automatic cleanup on each validation

import { sql } from '@vercel/postgres';

const SESSION_MAX_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes in milliseconds

// Set POSTGRES_URL to pooled connection string if not set
// This is required by @vercel/postgres library
if (!process.env.POSTGRES_URL && process.env.SASIHUB_DATABASE_URL_POOLED) {
  process.env.POSTGRES_URL = process.env.SASIHUB_DATABASE_URL_POOLED;
}

const databaseUrl = process.env.POSTGRES_URL || process.env.SASIHUB_DATABASE_URL_POOLED || process.env.SASIHUB_PRISMA_DATABASE_URL || process.env.SASIHUB_DATABASE_URL || process.env.DATABASE_URL;

interface Session {
  token: string;
  email: string;
  createdAt: number;
  lastActivity: number;
  expiresAt: number;
}

async function initializeSessionsTable(): Promise<void> {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        created_at BIGINT NOT NULL,
        last_activity BIGINT NOT NULL,
        expires_at BIGINT NOT NULL
      )
    `;
  } catch (error) {
    console.error('[Session] Error initializing sessions table:', error);
    // Don't throw - table might already exist
  }
}

export async function createSession(email: string): Promise<string> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  // Generate a cryptographically random session token
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

  const createdAt = Date.now();
  const expiresAt = createdAt + SESSION_MAX_DURATION;

  try {
    await initializeSessionsTable();

    await sql`
      INSERT INTO sessions (token, email, created_at, last_activity, expires_at)
      VALUES (${token}, ${email}, ${createdAt}, ${createdAt}, ${expiresAt})
    `;
  } catch (error) {
    console.error('[Session] Error storing session:', error);
    throw new Error(`Failed to store session: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return token;
}

export async function validateSession(token: string): Promise<{ valid: boolean; email?: string }> {
  if (!databaseUrl) {
    return { valid: false };
  }

  try {
    const result = await sql`
      SELECT email, last_activity, expires_at FROM sessions
      WHERE token = ${token}
    `;

    if (result.rows.length === 0) {
      return { valid: false };
    }

    const session = result.rows[0];
    const now = Date.now();

    // Check if session is expired (max duration)
    if (now > session.expires_at) {
      await sql`DELETE FROM sessions WHERE token = ${token}`;
      return { valid: false };
    }

    // Check if session has been inactive for too long
    const inactivityDuration = now - session.last_activity;
    if (inactivityDuration > INACTIVITY_TIMEOUT) {
      await sql`DELETE FROM sessions WHERE token = ${token}`;
      return { valid: false };
    }

    // Update last activity on successful validation
    await sql`
      UPDATE sessions
      SET last_activity = ${now}
      WHERE token = ${token}
    `;

    return { valid: true, email: session.email };
  } catch (error) {
    console.error('[Session] Error validating session:', error);
    return { valid: false };
  }
}

export async function deleteSession(token: string): Promise<void> {
  if (!databaseUrl) {
    return;
  }

  try {
    await sql`DELETE FROM sessions WHERE token = ${token}`;
  } catch (error) {
    console.error('[Session] Error deleting session:', error);
  }
}

// Clean up expired sessions (call periodically)
export async function cleanupExpiredSessions(): Promise<void> {
  if (!databaseUrl) {
    return;
  }

  try {
    const now = Date.now();
    await sql`
      DELETE FROM sessions
      WHERE expires_at < ${now} OR last_activity < ${now - INACTIVITY_TIMEOUT}
    `;
  } catch (error) {
    console.error('[Session] Error cleaning up expired sessions:', error);
  }
}

