import { NextResponse } from 'next/server';
import { createSession } from '@/lib/session';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'sasidharmopuru@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    console.log('[AdminLogin] Login attempt received');
    console.log('[AdminLogin] Email provided:', email);
    console.log('[AdminLogin] ADMIN_EMAIL configured:', !!ADMIN_EMAIL);
    console.log('[AdminLogin] ADMIN_EMAIL value:', ADMIN_EMAIL);
    console.log('[AdminLogin] ADMIN_PASSWORD configured:', !!ADMIN_PASSWORD);

    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      console.error('[AdminLogin] Invalid input format');
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 });
    }

    if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      console.error('[AdminLogin] Credentials mismatch');
      console.error('[AdminLogin] Email match:', email === ADMIN_EMAIL);
      console.error('[AdminLogin] Password match:', password === ADMIN_PASSWORD);
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    if (!ADMIN_PASSWORD) {
      console.error('[AdminLogin] ADMIN_PASSWORD not configured');
      return NextResponse.json({ 
        error: 'Server configuration error',
        details: 'ADMIN_PASSWORD not set'
      }, { status: 500 });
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
