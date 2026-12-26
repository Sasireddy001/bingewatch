import { NextRequest, NextResponse } from 'next/server';
import { validateSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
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

  const { searchParams } = new URL(request.url);
  const trackId = searchParams.get('trackId');

  // This endpoint can't access client-side store state directly
  // But we can return information about what the client should check
  return NextResponse.json({
    message: 'Client-side store state check',
    instructions: 'Check browser console for STEP 1-8 logs',
    trackId,
    note: 'Client logs are not being sent to server - check browser console directly',
  });
}
