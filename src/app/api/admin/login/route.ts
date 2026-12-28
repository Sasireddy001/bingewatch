import { NextResponse } from 'next/server';
import { createSession, cleanupExpiredSessions } from '@/lib/session';

// HARDCODED CREDENTIALS - Will make repo private after dev/testing
const ADMIN_EMAIL = 'sasidharmopuru@gmail.com';
const ADMIN_PASSWORD = 'Sasi@1223';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 });
    }

    if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Clean up expired sessions on login (housekeeping)
    try {
      await cleanupExpiredSessions();
    } catch (error) {
      console.error('[AdminLogin] Error cleaning up expired sessions:', error);
      // Don't fail login if cleanup fails
    }

    // Create a session token (async)
    const sessionToken = await createSession(email);

    return NextResponse.json({
      success: true,
      token: sessionToken,
      email: email
    });

  } catch (error) {
    console.error('[AdminLogin] Error:', error);
    return NextResponse.json({
      error: 'Login failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
