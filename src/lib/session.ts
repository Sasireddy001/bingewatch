// Vercel Blob-based session store for admin authentication
// Production-safe for Vercel serverless architecture
// Sessions are stored PRIVATE to prevent token exposure

import { storeSession as storeBlobSession, getSession as getBlobSession, deleteSession as deleteBlobSession } from '@/lib/blobStorage';

const SESSION_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

interface Session {
  token: string;
  email: string;
  createdAt: number;
  expiresAt: number;
}

export async function createSession(email: string): Promise<string> {
  // Generate a cryptographically random session token
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  
  try {
    await storeBlobSession(token, email);
    console.log('[Session] Created session (private) for:', email);
    return token;
  } catch (error) {
    console.error('[Session] Error creating session:', error);
    throw new Error('Failed to create session');
  }
}

export async function validateSession(token: string): Promise<{ valid: boolean; email?: string }> {
  try {
    const session = await getBlobSession(token);
    
    if (!session) {
      return { valid: false };
    }

    // Check if session is expired
    if (Date.now() > session.expiresAt) {
      await deleteBlobSession(token);
      return { valid: false };
    }

    return { valid: true, email: session.email };
  } catch (error) {
    console.error('[Session] Exception validating session:', error);
    return { valid: false };
  }
}

export async function deleteSession(token: string): Promise<void> {
  try {
    await deleteBlobSession(token);
    console.log('[Session] Deleted session');
  } catch (error) {
    console.error('[Session] Error deleting session:', error);
  }
}

// Clean up expired sessions (call periodically)
export async function cleanupExpiredSessions(): Promise<void> {
  // This is handled automatically by the blobStorage getSession function
  // which checks expiration and deletes expired sessions
  console.log('[Session] Expired sessions are cleaned up on validation');
}
