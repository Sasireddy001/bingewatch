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

  if (!trackId) {
    return NextResponse.json({ error: 'Missing trackId' }, { status: 400 });
  }

  // This endpoint returns the expected track state from the initial data
  // We can't access the client's localStorage from the server, but we can
  // check what the initial data looks like

  // For now, just return the trackId so we know the endpoint is working
  return NextResponse.json({
    trackId,
    message: 'Server-side check - cannot access client localStorage',
    note: 'Check browser console for client-side logs',
  });
}
