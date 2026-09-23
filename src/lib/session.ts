// Simple in-memory session store for admin authentication
// In production, this should be replaced with a proper session store (Redis, database, etc.)

interface Session {
  token: string;
  email: string;
  createdAt: number;
  expiresAt: number;
}

const sessions = new Map<string, Session>();
const SESSION_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

export function createSession(email: string): string {
  // Generate a cryptographically random session token
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  
  const now = Date.now();
  const session: Session = {
    token,
    email,
    createdAt: now,
    expiresAt: now + SESSION_DURATION
  };
  
  sessions.set(token, session);
  
  // Clean up expired sessions periodically
  cleanupExpiredSessions();
  
  return token;
}

export function validateSession(token: string): { valid: boolean; email?: string } {
  const session = sessions.get(token);
  
  if (!session) {
    return { valid: false };
  }
  
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return { valid: false };
  }
  
  return { valid: true, email: session.email };
}

export function deleteSession(token: string): void {
  sessions.delete(token);
}

function cleanupExpiredSessions(): void {
  const now = Date.now();
  for (const [token, session] of sessions.entries()) {
    if (now > session.expiresAt) {
      sessions.delete(token);
    }
  }
}
