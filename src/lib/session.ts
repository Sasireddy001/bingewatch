// Vercel Postgres-based session store for admin authentication
// Production-safe for Vercel serverless architecture
// Sessions are stored in PostgreSQL
// Falls back to in-memory if Postgres connection fails
//
// Session Policy:
// - Maximum session duration: 24 hours
// - Inactivity timeout: 30 minutes (session expires if no activity for 30 minutes)
// - Automatic cleanup on each validation

import { createClient } from '@vercel/postgres';

const SESSION_MAX_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes in milliseconds

const databaseUrl = process.env.SASI_POSTGRES_URL || process.env.SASIHUB_DATABASE_URL || process.env.POSTGRES_URL || process.env.SASIHUB_DATABASE_URL_POOLED || process.env.SASIHUB_PRISMA_DATABASE_URL || process.env.DATABASE_URL;

// In-memory fallback when database connection fails
const inMemorySessions = new Map<string, { email: string; createdAt: number; lastActivity: number; expiresAt: number }>();

interface Session {
  token: string;
  email: string;
  createdAt: number;
  lastActivity: number;
  expiresAt: number;
}

export async function createSession(email: string): Promise<string> {
  // Generate a cryptographically random session token
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

  const createdAt = Date.now();
  const expiresAt = createdAt + SESSION_MAX_DURATION;

  // Try Postgres first, fall back to in-memory
  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        created_at BIGINT NOT NULL,
        last_activity BIGINT NOT NULL,
        expires_at BIGINT NOT NULL
      )
    `;

    await client.sql`
      INSERT INTO sessions (token, email, created_at, last_activity, expires_at)
      VALUES (${token}, ${email}, ${createdAt}, ${createdAt}, ${expiresAt})
    `;
    await client.end();
    console.log('[Session] Created Postgres session:', token);
  } catch (error) {
    console.warn('[Session] Postgres failed, using in-memory session:', error);
    // Fall back to in-memory
    inMemorySessions.set(token, {
      email,
      createdAt,
      lastActivity: createdAt,
      expiresAt
    });
  }

  return token;
}

export async function validateSession(token: string): Promise<{ valid: boolean; email?: string }> {
  // Try in-memory first (faster)
  const memorySession = inMemorySessions.get(token);
  if (memorySession) {
    const now = Date.now();
    if (now > memorySession.expiresAt || now - memorySession.lastActivity > INACTIVITY_TIMEOUT) {
      inMemorySessions.delete(token);
      return { valid: false };
    }
    memorySession.lastActivity = now;
    return { valid: true, email: memorySession.email };
  }

  // Try Postgres
  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    const result = await client.sql`
      SELECT email, last_activity, expires_at FROM sessions
      WHERE token = ${token}
    `;

    if (result.rows.length === 0) {
      await client.end();
      return { valid: false };
    }

    const session = result.rows[0];
    const now = Date.now();

    // Check if session is expired (max duration)
    if (now > session.expires_at) {
      await client.sql`DELETE FROM sessions WHERE token = ${token}`;
      await client.end();
      return { valid: false };
    }

    // Check if session has been inactive for too long
    const inactivityDuration = now - session.last_activity;
    if (inactivityDuration > INACTIVITY_TIMEOUT) {
      await client.sql`DELETE FROM sessions WHERE token = ${token}`;
      await client.end();
      return { valid: false };
    }

    // Update last activity on successful validation
    await client.sql`
      UPDATE sessions
      SET last_activity = ${now}
      WHERE token = ${token}
    `;
    await client.end();

    return { valid: true, email: session.email };
  } catch (error) {
    console.error('[Session] Postgres validation failed:', error);
    return { valid: false };
  }
}

export async function deleteSession(token: string): Promise<void> {
  // Delete from both
  inMemorySessions.delete(token);

  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`DELETE FROM sessions WHERE token = ${token}`;
    await client.end();
  } catch (error) {
    console.error('[Session] Error deleting session:', error);
  }
}

// Clean up expired sessions (call periodically)
export async function cleanupExpiredSessions(): Promise<void> {
  // Clean up in-memory
  const now = Date.now();
  for (const [token, session] of inMemorySessions.entries()) {
    if (now > session.expiresAt || now - session.lastActivity > INACTIVITY_TIMEOUT) {
      inMemorySessions.delete(token);
    }
  }

  // Clean up Postgres
  try {
    const client = createClient({ connectionString: databaseUrl });
    await client.connect();
    await client.sql`
      DELETE FROM sessions
      WHERE expires_at < ${now} OR last_activity < ${now - INACTIVITY_TIMEOUT}
    `;
    await client.end();
  } catch (error) {
    console.error('[Session] Error cleaning up expired sessions:', error);
  }
}
