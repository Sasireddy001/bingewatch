// Vercel Blob-based session store for admin authentication
// Production-safe for Vercel serverless architecture

import { put, del, list } from '@vercel/blob';

const blobStoreId = process.env.BLOB_STORE_ID || '';
const blobToken = process.env.BLOB_READ_WRITE_TOKEN || '';

const SESSION_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

interface Session {
  token: string;
  email: string;
  createdAt: number;
  expiresAt: number;
}

const SESSION_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

interface Session {
  token: string;
  email: string;
  createdAt: number;
  expiresAt: number;
}

export async function createSession(email: string): Promise<string> {
  if (!blobStoreId || !blobToken) {
    console.error('[Session] Vercel Blob not configured');
    throw new Error('Session management not configured');
  }

  // Generate a cryptographically random session token
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  
  const now = Date.now();
  const expiresAt = now + SESSION_DURATION;

  try {
    const key = `admin/sessions/${token}.json`;
    const content = JSON.stringify({
      token,
      email,
      createdAt: now,
      expiresAt,
    });
    const blob = new Blob([content], { type: 'application/json' });

    await put(key, blob, {
      access: 'public',
      addRandomSuffix: false,
    });

    console.log('[Session] Created session for:', email);
  } catch (error) {
    console.error('[Session] Error creating session:', error);
    throw new Error('Failed to create session');
  }

  return token;
}

export async function validateSession(token: string): Promise<{ valid: boolean; email?: string }> {
  if (!blobStoreId || !blobToken) {
    console.error('[Session] Vercel Blob not configured');
    return { valid: false };
  }

  try {
    const key = `admin/sessions/${token}.json`;
    const response = await fetch(`https://${blobStoreId}.public.blob.vercel-storage.com/${key}`);

    if (!response.ok) {
      if (response.status === 404) {
        return { valid: false };
      }
      throw new Error(`Failed to fetch session: ${response.status}`);
    }

    const session = await response.json();

    // Check if session is expired
    if (Date.now() > session.expiresAt) {
      // Clean up expired session
      await deleteSession(token);
      return { valid: false };
    }

    return { valid: true, email: session.email };
  } catch (error) {
    console.error('[Session] Exception validating session:', error);
    return { valid: false };
  }
}

export async function deleteSession(token: string): Promise<void> {
  if (!blobStoreId || !blobToken) {
    console.error('[Session] Vercel Blob not configured');
    return;
  }

  try {
    const key = `admin/sessions/${token}.json`;
    await del(key);
    console.log('[Session] Deleted session');
  } catch (error) {
    console.error('[Session] Error deleting session:', error);
  }
}

// Clean up expired sessions (call periodically)
export async function cleanupExpiredSessions(): Promise<void> {
  if (!blobStoreId || !blobToken) {
    console.error('[Session] Vercel Blob not configured');
    return;
  }

  try {
    const { blobs } = await list({ prefix: 'admin/sessions/' });
    
    const now = Date.now();
    for (const blob of blobs) {
      try {
        const response = await fetch(blob.url);
        if (!response.ok) continue;
        
        const session = await response.json();
        if (session.expiresAt < now) {
          await del(blob.pathname);
          console.log('[Session] Cleaned up expired session:', blob.pathname);
        }
      } catch (error) {
        // Skip if we can't read the session
        console.error('[Session] Error reading session:', blob.pathname);
      }
    }
  } catch (error) {
    console.error('[Session] Exception cleaning up expired sessions:', error);
  }
}
