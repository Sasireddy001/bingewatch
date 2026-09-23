// Supabase-based session store for admin authentication
// Production-safe for Vercel serverless architecture

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Service role key is REQUIRED for session management
// This ensures privileged operations bypass RLS
if (!supabaseServiceKey) {
  console.error('[Session] SUPABASE_SERVICE_ROLE_KEY not configured. Session management will fail.');
}

const supabase = supabaseServiceKey 
  ? createClient(supabaseUrl, supabaseServiceKey)
  : null;

const SESSION_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

interface Session {
  token: string;
  email: string;
  createdAt: number;
  expiresAt: number;
}

export async function createSession(email: string): Promise<string> {
  if (!supabase) {
    console.error('[Session] Supabase client not initialized. SUPABASE_SERVICE_ROLE_KEY required.');
    throw new Error('Session management not configured');
  }

  // Generate a cryptographically random session token
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  
  const now = Date.now();
  const expiresAt = now + SESSION_DURATION;

  try {
    // Store session in Supabase
    const { error } = await supabase
      .from('admin_sessions')
      .insert({
        token,
        email,
        created_at: new Date(now).toISOString(),
        expires_at: new Date(expiresAt).toISOString(),
      });

    if (error) {
      console.error('[Session] Error creating session:', error);
      throw new Error('Failed to create session');
    }
  } catch (error) {
    console.error('[Session] Exception creating session:', error);
    throw error;
  }

  return token;
}

export async function validateSession(token: string): Promise<{ valid: boolean; email?: string }> {
  if (!supabase) {
    console.error('[Session] Supabase client not initialized. SUPABASE_SERVICE_ROLE_KEY required.');
    return { valid: false };
  }

  try {
    const { data, error } = await supabase
      .from('admin_sessions')
      .select('email, expires_at')
      .eq('token', token)
      .single();

    if (error || !data) {
      return { valid: false };
    }

    // Check if session is expired
    const expiresAt = new Date(data.expires_at).getTime();
    if (Date.now() > expiresAt) {
      // Clean up expired session
      await deleteSession(token);
      return { valid: false };
    }

    return { valid: true, email: data.email };
  } catch (error) {
    console.error('[Session] Exception validating session:', error);
    return { valid: false };
  }
}

export async function deleteSession(token: string): Promise<void> {
  if (!supabase) {
    console.error('[Session] Supabase client not initialized. SUPABASE_SERVICE_ROLE_KEY required.');
    return;
  }

  try {
    const { error } = await supabase
      .from('admin_sessions')
      .delete()
      .eq('token', token);

    if (error) {
      console.error('[Session] Error deleting session:', error);
    }
  } catch (error) {
    console.error('[Session] Exception deleting session:', error);
  }
}

// Clean up expired sessions (call periodically)
export async function cleanupExpiredSessions(): Promise<void> {
  if (!supabase) {
    console.error('[Session] Supabase client not initialized. SUPABASE_SERVICE_ROLE_KEY required.');
    return;
  }

  try {
    const { error } = await supabase
      .from('admin_sessions')
      .delete()
      .lt('expires_at', new Date().toISOString());

    if (error) {
      console.error('[Session] Error cleaning up expired sessions:', error);
    }
  } catch (error) {
    console.error('[Session] Exception cleaning up expired sessions:', error);
  }
}
