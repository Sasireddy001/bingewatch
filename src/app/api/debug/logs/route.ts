import { NextRequest, NextResponse } from 'next/server';
import { validateSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  // Require authentication for debug endpoints
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const token = authHeader.substring(7);
  const isValid = await validateSession(token);
  if (!isValid) {
    return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 });
  }

  try {
    const logs = await request.json();
    console.log('=== CLIENT LOGS ===');
    console.log(JSON.stringify(logs, null, 2));
    console.log('=== END CLIENT LOGS ===');

    return NextResponse.json({ success: true, message: 'Logs received' });
  } catch (error) {
    console.error('Failed to receive logs:', error);
    return NextResponse.json({ error: 'Failed to receive logs' }, { status: 500 });
  }
}
