// Simple in-memory session store for admin authentication
// TEMPORARY: Use in-memory sessions until Blob storage is configured
// TODO: Switch back to Blob storage when BLOB_READ_WRITE_TOKEN is configured

const SESSION_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

interface Session {
  token: string;
  email: string;
  createdAt: number;
  expiresAt: number;
}

// In-memory session storage (Note: this clears on server restart)
const sessions = new Map<string, Session>();

export async function createSession(email: string): Promise<string> {
  // Generate a cryptographically random session token
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

  const session: Session = {
    token,
    email,
    createdAt: Date.now(),
    expiresAt: Date.now() + SESSION_DURATION,
  };

  sessions.set(token, session);
  console.log('[Session] Created in-memory session for:', email);
  return token;
}

export async function validateSession(token: string): Promise<{ valid: boolean; email?: string }> {
  const session = sessions.get(token);

  if (!session) {
    return { valid: false };
  }

  // Check if session is expired
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return { valid: false };
  }

  return { valid: true, email: session.email };
}

export async function deleteSession(token: string): Promise<void> {
  sessions.delete(token);
  console.log('[Session] Deleted in-memory session');
}

// Clean up expired sessions (call periodically)
export async function cleanupExpiredSessions(): Promise<void> {
  const now = Date.now();
  for (const [token, session] of sessions.entries()) {
    if (now > session.expiresAt) {
      sessions.delete(token);
    }
  }
  console.log('[Session] Cleaned up expired sessions');
}
