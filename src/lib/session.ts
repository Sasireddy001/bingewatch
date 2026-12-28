// Vercel Blob-based session store for admin authentication
// Production-safe for Vercel serverless architecture
// Sessions are stored PRIVATE to prevent token exposure
// Falls back to localStorage if Blob is not configured

import { storeSession as storeBlobSession, getSession as getBlobSession, deleteSession as deleteBlobSession } from '@/lib/blobStorage';

const SESSION_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds
const LOCALSTORAGE_SESSIONS_KEY = 'admin_sessions';

interface Session {
  token: string;
  email: string;
  createdAt: number;
  expiresAt: number;
}

// localStorage helpers for session fallback
function saveSessionToLocalStorage(token: string, email: string): void {
  if (typeof window !== 'undefined') {
    try {
      const sessions = JSON.parse(localStorage.getItem(LOCALSTORAGE_SESSIONS_KEY) || '{}');
      sessions[token] = {
        token,
        email,
        createdAt: Date.now(),
        expiresAt: Date.now() + SESSION_DURATION,
      };
      localStorage.setItem(LOCALSTORAGE_SESSIONS_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.warn('[Session] Failed to save session to localStorage:', error);
    }
  }
}

function getSessionFromLocalStorage(token: string): Session | null {
  if (typeof window !== 'undefined') {
    try {
      const sessions = JSON.parse(localStorage.getItem(LOCALSTORAGE_SESSIONS_KEY) || '{}');
      const session = sessions[token];
      
      if (!session) return null;
      
      // Check if expired
      if (Date.now() > session.expiresAt) {
        deleteSessionFromLocalStorage(token);
        return null;
      }
      
      return session;
    } catch (error) {
      console.warn('[Session] Failed to get session from localStorage:', error);
      return null;
    }
  }
  return null;
}

function deleteSessionFromLocalStorage(token: string): void {
  if (typeof window !== 'undefined') {
    try {
      const sessions = JSON.parse(localStorage.getItem(LOCALSTORAGE_SESSIONS_KEY) || '{}');
      delete sessions[token];
      localStorage.setItem(LOCALSTORAGE_SESSIONS_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.warn('[Session] Failed to delete session from localStorage:', error);
    }
  }
}

export async function createSession(email: string): Promise<string> {
  // Generate a cryptographically random session token
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

  try {
    await storeBlobSession(token, email);
  } catch (error) {
    console.warn('[Session] Failed to store session in Blob, falling back to localStorage:', error);
    // Fallback to localStorage
    saveSessionToLocalStorage(token, email);
  }
  
  return token;
}

export async function validateSession(token: string): Promise<{ valid: boolean; email?: string }> {
  // Try Blob first
  try {
    const session = await getBlobSession(token);

    if (session) {
      // Check if session is expired
      if (Date.now() > session.expiresAt) {
        await deleteBlobSession(token);
        return { valid: false };
      }
      return { valid: true, email: session.email };
    }
  } catch (error) {
    console.warn('[Session] Failed to validate session in Blob, checking localStorage:', error);
  }

  // Fallback to localStorage
  const localSession = getSessionFromLocalStorage(token);
  if (localSession) {
    return { valid: true, email: localSession.email };
  }

  return { valid: false };
}

export async function deleteSession(token: string): Promise<void> {
  try {
    await deleteBlobSession(token);
  } catch (error) {
    console.warn('[Session] Failed to delete session from Blob:', error);
  }
  
  // Also try to delete from localStorage
  deleteSessionFromLocalStorage(token);
}

// Clean up expired sessions (call periodically)
export async function cleanupExpiredSessions(): Promise<void> {
  // This is handled automatically by the blobStorage getSession function
  // which checks expiration and deletes expired sessions
  // LocalStorage cleanup could be added here if needed
}
