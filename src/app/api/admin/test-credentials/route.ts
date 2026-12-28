import { NextResponse } from 'next/server';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({
        error: 'Email and password required'
      }, { status: 400 });
    }

    // Check if credentials are configured
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      return NextResponse.json({
        error: 'Admin credentials not configured',
        details: 'ADMIN_EMAIL and ADMIN_PASSWORD must be set in environment variables'
      }, { status: 500 });
    }

    // Test credentials
    const emailValid = email === ADMIN_EMAIL;
    const passwordValid = password === ADMIN_PASSWORD;

    return NextResponse.json({
      success: emailValid && passwordValid,
      emailValid,
      passwordValid,
      emailConfigured: !!ADMIN_EMAIL,
      passwordConfigured: !!ADMIN_PASSWORD,
      message: emailValid && passwordValid ? 'Credentials are correct' : 'Invalid credentials'
    });
  } catch (error) {
    console.error('[TestCredentials] Error:', error);
    return NextResponse.json({
      error: 'Failed to test credentials',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
