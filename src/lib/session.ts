// Vercel Postgres-based session store for admin authentication
// Production-safe for Vercel serverless architecture
// Sessions are stored in PostgreSQL
// NO fallback to localStorage - all operations require Postgres

import { sql } from '@vercel/postgres';

const SESSION_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

const databaseUrl = process.env.SASIHUB_PRISMA_DATABASE_URL || process.env.SASIHUB_DATABASE_URL || process.env.DATABASE_URL;

interface Session {
  token: string;
  email: string;
  createdAt: number;
  expiresAt: number;
}

async function initializeSessionsTable(): Promise<void> {
  if (!databaseUrl) {
    throw new Error('Vercel Postgres not configured');
  }

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        created_at BIGINT NOT NULL,
        expires_at BIGINT NOT NULL
      )
    `;
  } catch (error) {
    console.error('[Session] Error initializing sessions table:', error);
    throw error;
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
  const expiresAt = createdAt + SESSION_DURATION;

  try {
    await initializeSessionsTable();

    await sql`
      INSERT INTO sessions (token, email, created_at, expires_at)
      VALUES (${token}, ${email}, ${createdAt}, ${expiresAt})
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
      SELECT email, expires_at FROM sessions
      WHERE token = ${token}
    `;

    if (result.rows.length === 0) {
      return { valid: false };
    }

    const session = result.rows[0];

    // Check if session is expired
    if (Date.now() > session.expires_at) {
      await sql`DELETE FROM sessions WHERE token = ${token}`;
      return { valid: false };
    }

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
    await sql`
      DELETE FROM sessions
      WHERE expires_at < ${Date.now()}
    `;
  } catch (error) {
    console.error('[Session] Error cleaning up expired sessions:', error);
  }
}

