import { NextResponse } from 'next/server';
import { createSession } from '@/lib/session';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'sasidharmopuru@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Sasi@1223';

export async function POST(request: Request) {
  try {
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
