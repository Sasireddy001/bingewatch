import { NextResponse } from 'next/server';
import { createSession, cleanupExpiredSessions } from '@/lib/session';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_AUTH_PASSWORD || process.env.ADMIN_PASSWORD;

export async function POST(request: Request) {
  try {
    // Log all environment variables for debugging
    console.log('[AdminLogin] Environment check:', {
      hasAdminEmail: !!process.env.ADMIN_EMAIL,
      hasAdminPassword: !!process.env.ADMIN_PASSWORD,
      adminEmailLength: process.env.ADMIN_EMAIL?.length,
      adminPasswordLength: process.env.ADMIN_PASSWORD?.length,
      adminEmailValue: process.env.ADMIN_EMAIL,
      adminPasswordMasked: process.env.ADMIN_PASSWORD ? process.env.ADMIN_PASSWORD.substring(0, 3) + '...' : 'NOT SET',
      allEnvKeys: Object.keys(process.env).filter(k => k.includes('ADMIN') || k.includes('PASSWORD') || k.includes('PASS')),
      vercelEnv: process.env.VERCEL_ENV,
      nodeEnv: process.env.NODE_ENV
    });

    // Require admin credentials to be set
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      console.error('[AdminLogin] Credentials not configured:', {
        hasEmail: !!ADMIN_EMAIL,
        hasPassword: !!ADMIN_PASSWORD
      });
      return NextResponse.json({
        error: 'Admin credentials not configured',
        details: 'ADMIN_EMAIL and ADMIN_PASSWORD environment variables must be set'
      }, { status: 500 });
    }

    const { email, password } = await request.json();

    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 });
    }

    console.log('[AdminLogin] Attempting login:', {
      providedEmail: email,
      configuredEmail: ADMIN_EMAIL,
      emailMatch: email === ADMIN_EMAIL,
      passwordLength: password.length,
      configuredPasswordLength: ADMIN_PASSWORD.length,
      configuredPasswordFirstChars: ADMIN_PASSWORD.substring(0, 3) + '...',
      providedPasswordFirstChars: password.substring(0, 3) + '...'
    });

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
