// In-memory session store for testing
// TEMPORARY - Will switch back to Postgres once database connection is fixed

const SESSION_MAX_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes in milliseconds

const sessions = new Map<string, { email: string; createdAt: number; lastActivity: number; expiresAt: number }>();

export async function createSession(email: string): Promise<string> {
  // Generate a cryptographically random session token
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

  const createdAt = Date.now();
  const expiresAt = createdAt + SESSION_MAX_DURATION;

  sessions.set(token, {
    email,
    createdAt,
    lastActivity: createdAt,
    expiresAt
  });

  console.log('[Session] Created in-memory session:', token);
  return token;
}

export async function validateSession(token: string): Promise<{ valid: boolean; email?: string }> {
  const session = sessions.get(token);

  if (!session) {
    return { valid: false };
  }

  const now = Date.now();

  // Check if session is expired (max duration)
  if (now > session.expiresAt) {
    sessions.delete(token);
    return { valid: false };
  }

  // Check if session has been inactive for too long
  const inactivityDuration = now - session.lastActivity;
  if (inactivityDuration > INACTIVITY_TIMEOUT) {
    sessions.delete(token);
    return { valid: false };
  }

  // Update last activity on successful validation
  session.lastActivity = now;

  return { valid: true, email: session.email };
}

export async function deleteSession(token: string): Promise<void> {
  sessions.delete(token);
  console.log('[Session] Deleted in-memory session:', token);
}

export async function cleanupExpiredSessions(): Promise<void> {
  const now = Date.now();
  for (const [token, session] of sessions.entries()) {
    if (now > session.expiresAt || now - session.lastActivity > INACTIVITY_TIMEOUT) {
      sessions.delete(token);
    }
  }
}

