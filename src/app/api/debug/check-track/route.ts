import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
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
