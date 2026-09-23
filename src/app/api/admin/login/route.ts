import { NextResponse } from 'next/server';
import { createSession } from '@/lib/session';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'sasidharmopuru@gmail.com';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
    }

    if (email !== ADMIN_EMAIL) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Create a session token
    const sessionToken = createSession(email);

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
