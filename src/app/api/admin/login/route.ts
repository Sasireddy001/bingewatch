import { NextResponse } from 'next/server';
import { createSession } from '@/lib/session';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

export async function POST(request: Request) {
  try {
    // Require admin credentials to be set
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      return NextResponse.json({
        error: 'Admin credentials not configured',
        details: 'ADMIN_EMAIL and ADMIN_PASSWORD environment variables must be set'
      }, { status: 500 });
    }

    const { email, password } = await request.json();

    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 });
    }

    if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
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
